"use strict";
// Parses Travian's published x_world INSERT format as data; never executes SQL.
// Reference: https://support.travian.com/en/articles/156-what-is-mapsql
const TRIBES=Object.freeze({1:"Roma",2:"Cermen",3:"Galya",4:"Doğa",5:"Natar",6:"Mısır",7:"Hun",8:"Sparta",9:"Viking"});
const MAX_ROWS=100000;
const MAX_CHARS=64*1024*1024;
function parseMapSql(text){
  if(typeof text!=="string"||text.length>MAX_CHARS)throw Error("Invalid map file size");
  let i=0;
  const rows=[],ids=new Set(),tiles=new Set(),coords=new Set();
  const fail=msg=>{throw Error(msg+" (offset "+i+")");};
  const space=()=>{while(i<text.length&&/\s/u.test(text[i]))i++;};
  const eat=ch=>{space();if(text[i]!==ch)fail("Expected "+ch);i++;};
  function value(){
    space();
    const quote=text[i];
    if(quote==="'"||quote==='"'){
      i++;let out="";
      while(i<text.length){
        const ch=text[i++];
        if(ch===quote){
          if(text[i]===quote){out+=quote;i++;continue;}
          if(out.includes("\0"))fail("NUL in string");
          return out;
        }
        if(ch==="\\"){
          if(i>=text.length)fail("Unfinished escape");
          const c=text[i++];
          const escapes={"0":"\0",b:"\b",n:"\n",r:"\r",t:"\t",Z:"\x1a","\\":"\\","'":"'",'"':'"'};
          if(!Object.prototype.hasOwnProperty.call(escapes,c))fail("Unknown SQL escape");
          out+=escapes[c];
        }else out+=ch;
      }
      fail("Unclosed string");
    }
    const m=/^(NULL|TRUE|FALSE|-?\d+)(?=\s|,|\))/i.exec(text.slice(i,i+64));
    if(!m)fail("Unexpected SQL value");
    i+=m[0].length;
    switch(m[0].toUpperCase()){
      case "NULL":return null;
      case "TRUE":return true;
      case "FALSE":return false;
      default:{const n=Number(m[0]);if(!Number.isInteger(n)||n< -2147483648||n>2147483647)fail("Integer outside PostgreSQL range");return n;}
    }
  }
  function integer(v,name,min=-2147483648){if(!Number.isInteger(v)||v<min)fail("Invalid "+name);return v;}
  function string(v,name,nullable=false){if(nullable&&v===null)return null;if(typeof v!=="string")fail("Invalid "+name);return v;}
  function bool(v,name){if(v===null||typeof v==="boolean")return v;if(v===0||v===1)return Boolean(v);fail("Invalid "+name);}
  function row(v){
    if(v.length!==11&&v.length!==16)fail("Expected 11 or 16 fields");
    while(v.length<16)v.push(null);
    const [tile,x,y,tribe,id,village,player,playerName,alliance,tag,pop,region,capital,city,harbor,vp]=v;
    const r={tile_id:integer(tile,"tile ID",1),x:integer(x,"X"),y:integer(y,"Y"),tribe:integer(tribe,"tribe",1),village_id:integer(id,"village ID",1),village_name:string(village,"village name"),player_id:integer(player,"player ID",0),player_name:string(playerName,"player name"),alliance_id:integer(alliance,"alliance ID",0),alliance_tag:string(tag,"alliance tag"),population:integer(pop,"population",0),region:string(region,"region",true),is_capital:bool(capital,"capital"),is_city:bool(city,"city"),is_harbor:bool(harbor,"harbor"),victory_points:vp===null?null:integer(vp,"victory points",0)};
    if(!TRIBES[r.tribe])fail("Unknown tribe code");
    const xy=r.x+"|"+r.y;
    if(ids.has(id)||tiles.has(tile)||coords.has(xy))fail("Duplicate village, tile or coordinate");
    if(rows.length>=MAX_ROWS)fail("Too many villages");
    ids.add(id);tiles.add(tile);coords.add(xy);rows.push(r);
  }
  space();
  while(i<text.length){
    const m=/^INSERT\s+INTO\s+(?:\x60x_world\x60|x_world)\s+VALUES\s*/i.exec(text.slice(i,i+256));
    if(!m)fail("Unexpected statement");
    i+=m[0].length;
    while(true){
      eat("(");const vals=[value()];space();
      while(text[i]===","){i++;vals.push(value());space();if(vals.length>16)fail("Too many fields");}
      eat(")");row(vals);space();
      if(text[i]===","){i++;continue;}
      eat(";");break;
    }
    space();
  }
  if(!rows.length)fail("Empty map");
  return rows;
}
module.exports={parseMapSql,TRIBES,MAX_ROWS,MAX_CHARS};
