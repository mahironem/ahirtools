/* Standard Travian Legends artefacts. Effects: official Help Center 102.
 * Names and numbered variants: supplied Turkish in-game treasury list.
 * Standard distribution: TravGuild artefact guide; not live server inventory.
 */
(function(root){"use strict";
const families=[
 {id:"architect",title:"Bina dayanıklılığı",image:"architect-artifact",names:["Mimar'ın küçük sırrı","Mimar'ın büyük sırrı","Mimar'ın eşsiz sırrı"],factors:[4,3,5],description:"Mancınık ve koçbaşı saldırılarında bina ve sur dayanıklılığını artırır. Dünya Harikası binasının kendisini korumaz; hesap kapsamlı etki o köyün diğer binalarında geçerlidir.",example:[100,"Dayanıklılık birimi","dayanıklılık"]},
 {id:"speed",title:"Asker hareket hızı",image:"titan-artifact",names:["Hafif titan çizmesi","Büyük titan çizmesi","Eşsiz titan çizmesi"],factors:[2,1.5,2],description:"Birliklerin yol hızını tüm mesafede artırır. Turnuva Yeri ve kahraman pabuçları ilk 20 birimden sonra uygulanır. Tılsım diğer geçerli hız çarpanlarıyla çarpılır.",example:[10,"Temel hareket hızı (birim/sa)","birim/sa"]},
 {id:"spy",title:"Casus gücü",image:"spy-artifact",names:["Daha iyi Casus","Daha iyi casus","Eşsiz Casus"],factors:[5,3,10],description:"Etkilenen köydeki ve o köyden çıkan casusların keşif ve karşı casusluk gücünü artırır. Askeri Üs gelen saldırının asker türlerini gösterir; miktarları göstermez.",example:[100,"Temel casus gücü","casus gücü"]},
 {id:"diet",title:"Tahıl tüketimi",image:"diet-artifact",names:["Hafif tahıl perhizi","Büyük tahıl perhizi","Eşsiz tahıl perhizi"],factors:[.5,.75,.5],description:"Askerlerin tahıl tüketimini azaltır; köy nüfusunun tüketimini azaltan bir bonus değildir.",example:[100000,"Ordunun tahıl tüketimi /sa","tahıl/sa"]},
 {id:"trainer",title:"Asker eğitim süresi",image:"trainer-artifact",names:["Küçük eğitmen becerisi","Büyük eğitmen becerisi","Eşsiz eğitmen becerisi"],factors:[.5,.75,.5],description:"Asker eğitiminin süresini kısaltır. Aynı eğitim süresinde küçük/eşsiz ile 2 kat, büyük ile 4/3 kat teorik üretim mümkündür; kaynak maliyeti değişmez.",example:[60,"Temel eğitim süresi (dakika)","dakika"]},
 {id:"storage",title:"Büyük depo ve ambar",image:"storage-artifact",names:["Daha büyük depo için inşa planı","Büyük depo inşa planı",null],factors:[null,null,null],description:"Büyük Depo ve Büyük Tahıl Ambarı inşa etme yetkisi verir. Küçük ve büyük sürüm arasındaki fark kapsamdır, kapasiteye doğrudan bir çarpan uygulanmaz. Dünya Harikası köylerinde bu binalar tılsım olmadan yapılabilir."},
 {id:"cranny",title:"Sığınak ve rastgele hedef",image:"cranny-artifact",names:["Büyük sığınak","Büyük sığınak","Eşsiz büyük sığınak"],factors:[200,100,500],description:"Sığınak kapasitesini artırır, mancınık hedeflerini rastgeleleştirir: hammadde alanı hedefi alanlar arasında, bina hedefi binalar arasında dağılır. Dünya Harikası her zaman hedeflenebilir. Küçük/büyük sürümde Hazine doğrudan hedeflenebilir; eşsiz sürümde sadece rastgele isabet alabilir. Etki savaş anında aktif olmalıdır.",example:[2000,"Temel sığınak kapasitesi","hammadde"]},
 {id:"fool",title:"Çılgın tılsım",image:"fool-artifact",names:["Küçük çılgın tılsım",null,"Eşsiz çılgın tılsım"],factors:[null,null,null],description:"Ele geçirilince ve sonrasında 24 saatte bir tam saat başında etkisi, değeri ve kapsamı değişir. Küçük sürüm negatif etki de verebilir; eşsiz yalnız olumlu etki verir. Depo/ambar planı çıkmaz. Sunucu hızı 24 saatlik değişim döngüsünü kısaltmaz."}
];
const sizes=[{id:"small",title:"Küçük",scope:"Köy",treasury:10},{id:"large",title:"Büyük",scope:"Hesap",treasury:20},{id:"unique",title:"Eşsiz",scope:"Hesap",treasury:20}];
const romans=["I","II","III","IV","V","VI","VII","VIII","IX","X"];
const rows=families.flatMap(f=>sizes.flatMap((s,i)=>!f.names[i]?[]:[{id:f.id+"-"+s.id,family:f.id,size:s.id,name:f.names[i],title:f.title,scope:f.id==="fool"?"Köy / hesap":s.scope,treasury:s.treasury,count:i===2?1:i===1?4:f.id==="fool"?10:6,numbering:i===2?[]:i===1?romans.slice(0,4):f.id==="fool"?romans:romans.slice(4),factor:f.factors[i]}]));
const speeds=[{speed:1,day:90,activation:24,plans:180},{speed:2,day:45,activation:16,plans:90},{speed:3,day:30,activation:12,plans:60},{speed:5,day:18,activation:8,plans:36},{speed:10,day:9,activation:4,plans:18}];
function filter(size="all",family="all"){return rows.filter(r=>(size==="all"||r.size===size||size==="fool"&&r.family==="fool")&&(family==="all"||r.family===family));}
function totals(list){return list.reduce((n,r)=>n+r.count,0);}
function effect(r){if(r.family==="storage")return "İnşa izni";if(r.family==="fool")return "Değişken";if(r.factor===.5)return "1/2 · −%50";if(r.factor===.75)return "3/4 · −%25";return r.factor.toLocaleString("tr-TR")+"×";}
function example(row,base){if(row.factor===null||!Number.isFinite(base)||base<0)return null;return base*row.factor;}
root.AHIR_ARTEFACTS={families,sizes,rows,speeds,filter,totals,effect,example};
})(typeof window!=="undefined"?window:globalThis);
