/* Native rivals module; shared authenticated portal client, no iframe. */
(function(){"use strict";
const markup="<!-- 3. RAKİPLER SEKMESİ -->\n            <section id=\"tab-rakipler\" class=\"space-y-6\">\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Operasyon hedefleri ve notlar.</p>\n                    </div>\n                    <div class=\"flex items-center gap-3\">\n                        <button onclick=\"seciliRakipleriSil()\" id=\"btn-toplu-rakip-sil\" class=\"hidden bg-rose-600/20 hover:bg-rose-600/30 text-rose-400 border border-rose-500/30 font-bold px-3.5 py-2.5 rounded-xl transition text-xs sm:text-sm flex items-center gap-1.5\">\n                            <i data-lucide=\"trash-2\" class=\"w-4 h-4\"></i> Seçilenleri Sil (<span id=\"secili-rakip-sayisi\">0</span>)\n                        </button>\n                        <button onclick=\"modalRakipAc()\" class=\"bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-blue-500/20 text-xs sm:text-sm\">\n                            <i data-lucide=\"crosshair\" class=\"w-4 h-4\"></i> Yeni Hedef Ekle\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/60 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[11px]\">\n                                <tr>\n                                    <th class=\"p-3 sm:p-4 text-center w-10\">\n                                        <input type=\"checkbox\" onchange=\"tumRakipleriSec(this.checked)\" class=\"rounded bg-slate-950 border-slate-800 cursor-pointer\">\n                                    </th>\n                                    <th class=\"p-3 sm:p-4\">Koordinat</th>\n                                    <th class=\"p-3 sm:p-4\">Rakip</th>\n                                    <th class=\"p-3 sm:p-4\">Köy Adı</th>\n                                    <th class=\"p-3 sm:p-4\">Birlik</th>\n                                    <th class=\"p-3 sm:p-4\">Irk</th>\n                                    <th class=\"p-3 sm:p-4\">Tür</th>\n                                    <th class=\"p-3 sm:p-4\">Notlar</th>\n                                    <th class=\"p-3 sm:p-4 text-center\">İşlemler</th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"rakip-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"9\" class=\"p-8 text-center text-slate-500\">Hedefler yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n<!-- MODAL 4: YENİ RAKİP EKLE -->\n    <div id=\"modal-rakip\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"crosshair\" class=\"w-5 h-5 text-blue-400\"></i> Yeni Rakip Hedef Ekle\n                </h3>\n                <button onclick=\"modalKapat('modal-rakip')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"rakipKaydet(event)\" class=\"space-y-4\">\n                <div class=\"grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-blue-400 mb-1\">X Koordinatı</label>\n                        <input type=\"number\" id=\"m-rakip-x\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('rakip')\" onkeyup=\"koordSorgula('rakip')\" required placeholder=\"10\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-blue-500\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-blue-400 mb-1\">Y Koordinatı</label>\n                        <input type=\"number\" id=\"m-rakip-y\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('rakip')\" onkeyup=\"koordSorgula('rakip')\" required placeholder=\"-45\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-blue-500\">\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-2 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Rakip Oyuncu</label>\n                        <input type=\"text\" id=\"m-rakip-nick\" required placeholder=\"Koordinatla otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                        <input type=\"text\" id=\"m-rakip-koy\" required placeholder=\"Koordinatla otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                        <input type=\"text\" id=\"m-rakip-birlik\" placeholder=\"Otomatik Birlik\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Irk</label>\n                        <select id=\"m-rakip-irk\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white\">\n                            <option value=\"Roma\">Roma</option>\n                            <option value=\"Cermen\">Cermen</option>\n                            <option value=\"Galya\">Galya</option>\n                            <option value=\"Hun\">Hun</option>\n                            <option value=\"Mısır\">Mısır</option>\n                        </select>\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Türü</label>\n                        <select id=\"m-rakip-tur\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white\">\n                            <option value=\"Merkez\">Merkez</option>\n                            <option value=\"15T\">15T</option>\n                            <option value=\"9T\">9T</option>\n                            <option value=\"Standart\">Standart</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">İstihbarat Notu</label>\n                    <textarea id=\"m-rakip-not\" rows=\"2\" placeholder=\"Gece çevrimdışı, sur seviyesi düşük...\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-sm text-white outline-none\"></textarea>\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-blue-500/20\">\n                    Hedefi Kaydet\n                </button>\n            </form>\n        </div>\n    </div>\n\n    <!-- MODAL 5: RAKİP DÜZENLEME MODALI -->\n    <div id=\"modal-rakip-duzenle\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-lg w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"edit\" class=\"w-5 h-5 text-blue-400\"></i> Rakip Hedefi Düzenle\n                </h3>\n                <button onclick=\"modalKapat('modal-rakip-duzenle')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"rakipGuncelle(event)\" class=\"space-y-4\">\n                <input type=\"hidden\" id=\"edit-rakip-id\">\n\n                <div class=\"grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-blue-400 mb-1\">X Koordinatı</label>\n                        <input type=\"number\" id=\"edit-rakip-x\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-blue-400 mb-1\">Y Koordinatı</label>\n                        <input type=\"number\" id=\"edit-rakip-y\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-2 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Rakip Oyuncu</label>\n                        <input type=\"text\" id=\"edit-rakip-nick\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                        <input type=\"text\" id=\"edit-rakip-koy\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                        <input type=\"text\" id=\"edit-rakip-birlik\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Irk</label>\n                        <select id=\"edit-rakip-irk\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                            <option value=\"Roma\">Roma</option>\n                            <option value=\"Cermen\">Cermen</option>\n                            <option value=\"Galya\">Galya</option>\n                            <option value=\"Hun\">Hun</option>\n                            <option value=\"Mısır\">Mısır</option>\n                        </select>\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Türü</label>\n                        <select id=\"edit-rakip-tur\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                            <option value=\"Merkez\">Merkez</option>\n                            <option value=\"15T\">15T</option>\n                            <option value=\"9T\">9T</option>\n                            <option value=\"Standart\">Standart</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">İstihbarat Notu</label>\n                    <textarea id=\"edit-rakip-not\" rows=\"3\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white outline-none focus:border-blue-500\"></textarea>\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-blue-500/20\">\n                    Hedef Bilgilerini Güncelle\n                </button>\n            </form>\n        </div>\n    </div>\n\n    ";
const css="#portal-native-rivals{--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;color:var(--text);min-width:0}html[data-theme=light] #portal-native-rivals{--army-amber:#9a5800;--army-rose:#be123c;--army-indigo:#4338ca}#portal-native-rivals table{width:100%;border-collapse:collapse;white-space:nowrap}#portal-native-rivals table td,#portal-native-rivals table th{border-bottom:1px solid var(--line)}#portal-native-rivals input,#portal-native-rivals select,#portal-native-rivals textarea{font:inherit;color:var(--text);background:var(--panel);box-sizing:border-box;min-width:0}#portal-native-rivals select option{background:var(--panel);color:var(--text)}#portal-native-rivals input:focus,#portal-native-rivals select:focus{outline:1px solid var(--accent)}#portal-native-rivals button{font-family:inherit}#portal-native-rivals .bg-emerald-500,#portal-native-rivals .bg-amber-500{color:#081b17}#portal-native-rivals [id^=modal-]>div{max-height:90vh;overflow-y:auto}#portal-native-rivals .army-map-label{color:var(--muted);font-size:12px;margin:0 0 14px}#portal-native-rivals .army-map-dot{display:none}#portal-native-rivals .army-table-wrap{min-width:0}#portal-native-rivals p{margin-top:0}#portal-native-rivals svg{vertical-align:middle}#portal-native-rivals .space-y-6 > * + *{margin-top:24px}#portal-native-rivals .flex{display:flex}#portal-native-rivals .flex-col{flex-direction:column}@media(min-width:640px){#portal-native-rivals .sm\\:flex-row{flex-direction:row}}@media(min-width:640px){#portal-native-rivals .sm\\:items-center{align-items:center}}#portal-native-rivals .justify-between{justify-content:space-between}#portal-native-rivals .gap-4{gap:16px}#portal-native-rivals .text-xs{font-size:12px}@media(min-width:640px){#portal-native-rivals .sm\\:text-sm{font-size:13px}}#portal-native-rivals .text-slate-400{color:var(--muted)}#portal-native-rivals .mt-0\\.5{margin-top:2px}#portal-native-rivals .items-center{align-items:center}#portal-native-rivals .gap-3{gap:12px}#portal-native-rivals .bg-emerald-500{background-color:#10b981}#portal-native-rivals .hover\\:bg-emerald-600:hover{background-color:#059669}#portal-native-rivals .text-slate-950{color:#071e17}#portal-native-rivals .font-bold{font-weight:700}#portal-native-rivals .px-4{padding-inline:16px}#portal-native-rivals .py-2\\.5{padding-block:10px}#portal-native-rivals .rounded-xl{border-radius:12px}#portal-native-rivals .transition{transition:background .15s,color .15s,border-color .15s}#portal-native-rivals .gap-2{gap:8px}#portal-native-rivals .shadow-lg{box-shadow:var(--shadow)}#portal-native-rivals .w-4{width:16px}#portal-native-rivals .h-4{height:16px}#portal-native-rivals .bg-slate-900{background-color:var(--panel)}#portal-native-rivals .border{border:1px solid var(--line)}#portal-native-rivals .border-slate-800{border-color:var(--line)}#portal-native-rivals .rounded-2xl{border-radius:16px}#portal-native-rivals .overflow-hidden{overflow:hidden}#portal-native-rivals .shadow-xl{box-shadow:var(--shadow)}#portal-native-rivals .overflow-x-auto{overflow-x:auto}#portal-native-rivals .w-full{width:100%}#portal-native-rivals .text-left{text-align:left}#portal-native-rivals .text-slate-300{color:var(--text)}#portal-native-rivals .bg-slate-950\\/80{background-color:color-mix(in srgb,var(--bg) 80%,transparent)}#portal-native-rivals .uppercase{text-transform:uppercase}#portal-native-rivals .tracking-wider{letter-spacing:.04em}#portal-native-rivals .border-b{border-bottom:1px solid var(--line)}#portal-native-rivals .text-\\[10px\\]{font-size:10px}@media(min-width:640px){#portal-native-rivals .sm\\:text-\\[11px\\]{font-size:11px}}#portal-native-rivals .select-none{user-select:none}#portal-native-rivals .p-3{padding:12px}#portal-native-rivals .cursor-pointer{cursor:pointer}#portal-native-rivals .hover\\:text-white:hover{color:var(--text)}#portal-native-rivals .text-amber-400{color:var(--army-amber)}#portal-native-rivals .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-rivals .text-slate-100{color:var(--text)}#portal-native-rivals .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-rivals .text-center{text-align:center}#portal-native-rivals .inline-flex{display:inline-flex}#portal-native-rivals .gap-1{gap:4px}#portal-native-rivals .border-slate-700{border-color:var(--line)}#portal-native-rivals .px-2{padding-inline:8px}#portal-native-rivals .py-1{padding-block:4px}#portal-native-rivals .rounded-lg{border-radius:9px}#portal-native-rivals .bg-transparent{background-color:transparent}#portal-native-rivals .text-slate-200{color:var(--text)}#portal-native-rivals .outline-none{outline:none}#portal-native-rivals .font-medium{font-weight:500}#portal-native-rivals .p-8{padding:32px}#portal-native-rivals .text-slate-500{color:var(--muted2)}#portal-native-rivals .hidden{display:none!important}#portal-native-rivals .px-3{padding-inline:12px}#portal-native-rivals .py-1\\.5{padding-block:6px}#portal-native-rivals .bg-slate-800{background-color:var(--panel2)}#portal-native-rivals .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-rivals .text-white{color:var(--text)}#portal-native-rivals .font-semibold{font-weight:600}#portal-native-rivals .disabled\\:opacity-40:disabled{opacity:.4}#portal-native-rivals .disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}#portal-native-rivals .font-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}#portal-native-rivals .text-emerald-400{color:var(--accent)}#portal-native-rivals .bg-slate-950\\/90{background-color:color-mix(in srgb,var(--bg) 90%,transparent)}#portal-native-rivals .p-2\\.5{padding:10px}#portal-native-rivals .align-top{vertical-align:top}#portal-native-rivals .min-w-\\[110px\\]{min-width:110px}#portal-native-rivals .space-y-1 > * + *{margin-top:4px}#portal-native-rivals .rounded{border-radius:4px}#portal-native-rivals .px-1\\.5{padding-inline:6px}#portal-native-rivals .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-rivals .min-w-\\[130px\\]{min-width:130px}#portal-native-rivals .px-1{padding-inline:4px}#portal-native-rivals .min-w-\\[100px\\]{min-width:100px}#portal-native-rivals .min-w-\\[90px\\]{min-width:90px}#portal-native-rivals .block{display:block}#portal-native-rivals .pt-1{padding-top:4px}#portal-native-rivals .hover\\:text-emerald-300:hover{color:var(--accent)}#portal-native-rivals .fixed{position:fixed}#portal-native-rivals .inset-0{inset:0}#portal-native-rivals .bg-black\\/80{background-color:color-mix(in srgb,#000 80%,transparent)}#portal-native-rivals .backdrop-blur-sm{backdrop-filter:blur(4px)}#portal-native-rivals .z-50{z-index:90}#portal-native-rivals .justify-center{justify-content:center}#portal-native-rivals .p-4{padding:16px}#portal-native-rivals .overflow-y-auto{overflow-y:auto}#portal-native-rivals .max-w-xl{max-width:36rem}#portal-native-rivals .p-6{padding:24px}#portal-native-rivals .space-y-5 > * + *{margin-top:20px}#portal-native-rivals .my-8{margin-block:32px}#portal-native-rivals .shadow-2xl{box-shadow:var(--shadow)}#portal-native-rivals .pb-3{padding-bottom:12px}#portal-native-rivals .text-lg{font-size:18px}#portal-native-rivals .w-5{width:20px}#portal-native-rivals .h-5{height:20px}#portal-native-rivals .grid{display:grid}#portal-native-rivals .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:640px){#portal-native-rivals .sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}#portal-native-rivals .bg-slate-950{background-color:var(--bg)}#portal-native-rivals .border-slate-800\\/80{border-color:var(--line)}#portal-native-rivals .text-\\[11px\\]{font-size:11px}#portal-native-rivals .mb-1{margin-bottom:4px}#portal-native-rivals .py-2{padding-block:8px}#portal-native-rivals .text-sm{font-size:13px}#portal-native-rivals .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-rivals .text-indigo-400{color:var(--army-indigo)}#portal-native-rivals .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}#portal-native-rivals .border-t{border-top:1px solid var(--line)}#portal-native-rivals .pt-3{padding-top:12px}#portal-native-rivals .mb-2{margin-bottom:8px}#portal-native-rivals .gap-2\\.5{gap:10px}#portal-native-rivals .py-3\\.5{padding-block:14px}#portal-native-rivals .space-y-4 > * + *{margin-top:16px}#portal-native-rivals .grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}#portal-native-rivals .p-2{padding:8px}#portal-native-rivals .bg-amber-500{background-color:#f59e0b}#portal-native-rivals .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-rivals .mb-0\\.5{margin-bottom:2px}#portal-native-rivals .truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#portal-native-rivals .px-2\\.5{padding-inline:10px}#portal-native-rivals .rounded-md{border-radius:6px}#portal-native-rivals .hover\\:bg-slate-800\\/60:hover{background-color:var(--panel2)}#portal-native-rivals .py-0\\.5{padding-block:2px}#portal-native-rivals .border-y{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#portal-native-rivals .flex-wrap{flex-wrap:wrap}#portal-native-rivals .w-3\\.5{width:14px}#portal-native-rivals .h-3\\.5{height:14px}#portal-native-rivals .gap-1\\.5{gap:6px}#portal-native-rivals .p-1\\.5{padding:6px}#portal-native-rivals .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-rivals .text-rose-400{color:var(--army-rose)}#portal-native-rivals .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-rivals .bg-emerald-500\\/20{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-rivals .border-emerald-500\\/30{border-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-rivals .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-rivals .bg-rose-500\\/20{background-color:color-mix(in srgb,#e11d48 20%,transparent)}#portal-native-rivals .border-rose-500\\/30{border-color:color-mix(in srgb,#e11d48 30%,transparent)}#portal-native-rivals .hover\\:bg-rose-500\\/30:hover{background-color:color-mix(in srgb,#e11d48 30%,transparent)}\n#portal-native-rivals .divide-y > * + *{border-top:1px solid var(--line)}\n#portal-native-rivals .max-w-lg{max-width:32rem}#portal-native-rivals .w-10{width:40px}#portal-native-rivals .bg-blue-600{background:var(--accent);color:#08251e}#portal-native-rivals .hover\\:bg-blue-700:hover{background:var(--accent2);color:#fff}#portal-native-rivals .text-blue-400{color:var(--accent)}#portal-native-rivals .focus\\:border-blue-500:focus{border-color:var(--accent)}#portal-native-rivals .bg-rose-600\\/20{background:color-mix(in srgb,var(--army-rose) 12%,transparent)}#portal-native-rivals .hover\\:bg-rose-600\\/30:hover{background:color-mix(in srgb,var(--army-rose) 20%,transparent)}#portal-native-rivals .hover\\:bg-blue-500\\/10:hover{background:var(--accentbg)}#portal-native-rivals .hover\\:bg-slate-800\\/40:hover{background:var(--panel2)}#portal-native-rivals .bg-slate-950\\/60{background:var(--bg)}#portal-native-rivals .sm\\:p-4{padding:12px}#portal-native-rivals input[type=checkbox]{accent-color:var(--accent)}#portal-native-rivals .bg-blue-600.text-white{color:#08251e}";
window.AhirNativeRivals={mount(root,db,AKTIF_DUNYA){
let alive=true,readSeq=0,haritaYuklemeNo=0;
const HARITA_CACHE_KEY='ahir_harita_supabase_'+AKTIF_DUNYA.id+'_v1';
const state={rows:[],HARITA_BELLEGI:Object.create(null),HARITA_KAYDI:null};
root.innerHTML='<div id="portal-native-rivals"><p id="map-status-text" class="army-map-label" aria-live="polite">Harita yükleniyor...</p><span id="map-status-dot" class="army-map-dot"></span>'+markup+'</div>';
const style=document.createElement('style');style.textContent=css;root.prepend(style);
const lucide={createIcons(){window.lucide?.createIcons();}};
function validCoords(x,y){return Number.isInteger(x)&&Number.isInteger(y)&&Math.abs(x)<=AKTIF_DUNYA.map_radius&&Math.abs(y)<=AKTIF_DUNYA.map_radius;}
function modalAc(id){document.getElementById(id)?.classList.remove('hidden');}
function modalKapat(id){document.getElementById(id)?.classList.add('hidden');}
function modalRakipAc(){modalAc('modal-rakip');}
function koordSorgula(){const x=document.getElementById('m-rakip-x').value.trim(),y=document.getElementById('m-rakip-y').value.trim();if(!x||!y)return;const k=state.HARITA_BELLEGI[Number(x)+'|'+Number(y)];if(!k)return;for(const [id,v] of [['koy',k[0]],['nick',k[1]],['birlik',k[3]],['irk',k[2]]]){const el=document.getElementById('m-rakip-'+id);if(el.tagName!=='SELECT'||Array.from(el.options).some(o=>o.value===v))el.value=v||'';}}
async function rakipSil(id) {
            if (!confirm("Bu hedefi silmek istediğinize emin misiniz?")) return;
            const { error } = await db.from('rakipler').delete().eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
            if(!alive)return;
            if (error) alert("Silinemedi: " + error.message);
            else verileriYukle();
        }

        function rakipDuzenleModalAc(id) {
            const r = state.rows.find(item => item.id === id);
            if (!r) return;

            document.getElementById('edit-rakip-id').value = r.id;
            document.getElementById('edit-rakip-x').value = r.x_koordinat;
            document.getElementById('edit-rakip-y').value = r.y_koordinat;
            document.getElementById('edit-rakip-nick').value = r.oyuncu_adi;
            document.getElementById('edit-rakip-koy').value = r.koy_adi;
            document.getElementById('edit-rakip-birlik').value = r.birlik || '';
            document.getElementById('edit-rakip-irk').value = r.irk || 'Roma';
            document.getElementById('edit-rakip-tur').value = r.koy_turu || 'Merkez';
            document.getElementById('edit-rakip-not').value = r.notlar || '';

            modalAc('modal-rakip-duzenle');
        }

        async function rakipGuncelle(e) {
            e.preventDefault();
            const id = parseInt(document.getElementById('edit-rakip-id').value, 10);
            const x = parseInt(document.getElementById('edit-rakip-x').value, 10);
            const y = parseInt(document.getElementById('edit-rakip-y').value, 10);
            const nick = document.getElementById('edit-rakip-nick').value;
            const koy = document.getElementById('edit-rakip-koy').value;
            const birlik = document.getElementById('edit-rakip-birlik').value;
            const irk = document.getElementById('edit-rakip-irk').value;
            const tur = document.getElementById('edit-rakip-tur').value;
            const not = document.getElementById('edit-rakip-not').value;

            if(!validCoords(x,y)||!nick.trim()||!koy.trim())return alert("Koordinat ve oyuncu/köy bilgilerini kontrol et.");
            const { error } = await db.from('rakipler').update({
                oyuncu_adi: nick,
                koy_adi: koy,
                x_koordinat: x,
                y_koordinat: y,
                birlik: birlik,
                irk: irk,
                koy_turu: tur,
                notlar: not
            }).eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
            if(!alive)return;

            if (error) {
                alert("Güncelleme Hatası: " + error.message);
            } else {
                modalKapat('modal-rakip-duzenle');
                verileriYukle();
                alert("Hedef başarıyla güncellendi!");
            }
        }

        function tumRakipleriSec(durum) {
            root.querySelectorAll('.rakip-cb').forEach(cb => cb.checked = durum);
            seciliRakipSayisiniGuncelle();
        }

        function seciliRakipSayisiniGuncelle() {
            const secilenler = root.querySelectorAll('.rakip-cb:checked');
            const btn = document.getElementById('btn-toplu-rakip-sil');
            const sayiEl = document.getElementById('secili-rakip-sayisi');

            if (secilenler.length > 0) {
                btn.classList.remove('hidden');
                sayiEl.innerText = secilenler.length;
            } else {
                btn.classList.add('hidden');
            }
        }

        async function seciliRakipleriSil() {
            const secilenler = Array.from(root.querySelectorAll('.rakip-cb:checked')).map(cb => parseInt(cb.value, 10));
            if (secilenler.length === 0) return;

            if (!confirm(`Seçilen ${secilenler.length} hedefi silmek istediğinize emin misiniz?`)) return;

            const { error } = await db.from('rakipler').delete().eq('world_id', AKTIF_DUNYA.id).is('group_id', null).in('id', secilenler);
            if(!alive)return;
            if (error) alert("Toplu silme hatası: " + error.message);
            else verileriYukle();
        }

async function rakipKaydet(e) {
            e.preventDefault();
            const x = parseInt(document.getElementById('m-rakip-x').value, 10);
            const y = parseInt(document.getElementById('m-rakip-y').value, 10);
            const nick = document.getElementById('m-rakip-nick').value;
            const koy = document.getElementById('m-rakip-koy').value;
            const birlik = document.getElementById('m-rakip-birlik').value;
            const irk = document.getElementById('m-rakip-irk').value;
            const tur = document.getElementById('m-rakip-tur').value;
            const not = document.getElementById('m-rakip-not').value;

            if(!validCoords(x,y)||!nick.trim()||!koy.trim())return alert("Koordinat ve oyuncu/köy bilgilerini kontrol et.");
            const { error } = await db.from('rakipler').insert([{
                world_id: AKTIF_DUNYA.id,
                oyuncu_adi: nick,
                koy_adi: koy,
                x_koordinat: x,
                y_koordinat: y,
                birlik: birlik,
                irk: irk,
                koy_turu: tur,
                notlar: not
            }]);
            if(!alive)return;

            if (error) {
                alert("Hata: " + error.message);
            } else {
                modalKapat('modal-rakip');
                verileriYukle();
                alert("Hedef başarıyla eklendi!");
            }
        }


function haritaVerisiniDogrula(data) {
    if (!data || data.success !== true || data.source !== 'supabase' ||
        !data.world || data.world.id !== AKTIF_DUNYA.id || data.world.hostname !== AKTIF_DUNYA.hostname ||
        data.world.map_radius !== AKTIF_DUNYA.map_radius || data.world.server_timezone !== AKTIF_DUNYA.server_timezone ||
        typeof data.snapshot_id !== 'string' || !data.snapshot_id ||
        typeof data.snapshot_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(data.snapshot_date) ||
        !Number.isFinite(Date.parse(data.snapshot_date)) ||
        !Number.isInteger(data.count) || data.count < 1 || data.count > 100000 ||
        !data.harita || typeof data.harita !== 'object' || Array.isArray(data.harita)) {
        throw new Error('Geçersiz harita kaydı');
    }
    const entries = Object.entries(data.harita);
    if (entries.length !== data.count) throw new Error('Eksik harita kaydı');
    const tribes = ['Roma','Cermen','Galya','Doğa','Natar','Mısır','Hun','Sparta','Viking'];
    const map = Object.create(null);
    for (const [key, row] of entries) {
        const coord = /^(-?\d+)\|(-?\d+)$/.exec(key);
        if (!coord || Math.abs(Number(coord[1])) > AKTIF_DUNYA.map_radius || Math.abs(Number(coord[2])) > AKTIF_DUNYA.map_radius ||
            !Array.isArray(row) || row.length !== 5 ||
            typeof row[0] !== 'string' || typeof row[1] !== 'string' ||
            !tribes.includes(row[2]) || typeof row[3] !== 'string' ||
            !Number.isInteger(row[4]) || row[4] < 0) {
            throw new Error('Geçersiz köy kaydı');
        }
        map[key] = row;
    }
    return {...data,harita:map};
}

        function haritaKayitEtiketi(data, cache) {
    const today = new Intl.DateTimeFormat('en-CA', {timeZone:AKTIF_DUNYA.server_timezone,year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
    const date = ['year','month','day'].map(k=>today.find(p=>p.type===k).value).join('-');
    const old = data.snapshot_date !== date;
    const label = data.snapshot_date.split('-').reverse().join('.');
    return {old, text: AKTIF_DUNYA.name+' · '+label+' · '+data.count.toLocaleString('tr-TR')+' Köy'+(cache?' (Önbellek)':old?' (Eski kayıt)':'')};
}

        async function haritayiIndirVeBellegeAl() {
            const no = ++haritaYuklemeNo;
            const durumEl = document.getElementById('map-status-text');
            function durumYaz(metin) { if(alive) durumEl.textContent = metin; }
            const dotEl = document.getElementById('map-status-dot');
            let cache = null;
            state.HARITA_BELLEGI = Object.create(null);
            state.HARITA_KAYDI = null;

            function goster(data, onbellek) {
                state.HARITA_BELLEGI = data.harita;
                state.HARITA_KAYDI = {world: data.world, snapshot_id: data.snapshot_id, snapshot_date: data.snapshot_date, count: data.count, source: data.source};
                const etiket = haritaKayitEtiketi(data, onbellek);
                durumYaz(etiket.text);
                dotEl.className = 'w-2 h-2 rounded-full ' + (onbellek || etiket.old ? 'bg-amber-400' : 'bg-emerald-400');
            }

            durumYaz(AKTIF_DUNYA.name + ' · Harita yükleniyor...');
            dotEl.className = 'w-2 h-2 rounded-full bg-amber-400 animate-pulse';
            try {
                const raw = localStorage.getItem(HARITA_CACHE_KEY);
                if (raw) {
                    cache = haritaVerisiniDogrula(JSON.parse(raw));
                    goster(cache, true);
                }
            } catch (_) { cache = null; }

            const controller = new AbortController();
            const timeout = setTimeout(() => controller.abort(), 45000);
            try {
                const res = await fetch('/api/map-read?world_id=' + encodeURIComponent(AKTIF_DUNYA.id), {cache: 'no-cache', signal: controller.signal});
                if (!res.ok) throw new Error('Harita yanıtı: ' + res.status);
                const data = haritaVerisiniDogrula(await res.json());
                if (!alive || no !== haritaYuklemeNo) return;
                if (cache && data.snapshot_date < cache.snapshot_date) throw new Error('Sunucu daha eski harita döndürdü');
                goster(data, false);
                try { localStorage.setItem(HARITA_CACHE_KEY, JSON.stringify(data)); } catch (_) {}
            } catch (err) {
                if (!alive || no !== haritaYuklemeNo) return;
                console.error('Harita okuma hatası:', err);
                if (!cache) {
                    durumYaz(AKTIF_DUNYA.name + ' · Harita alınamadı');
                    dotEl.className = 'w-2 h-2 rounded-full bg-rose-400';
                }
            } finally { clearTimeout(timeout); }
        }


function guvenliMetin(metin) {
            return String(metin || '').replace(/[&<>"']/g, ch => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[ch]);
        }


 

async function verileriYukle(){if(!alive)return false;const seq=++readSeq;try{const {data,error}=await db.from('rakipler').select('*').eq('world_id',AKTIF_DUNYA.id).is('group_id', null).order('id',{ascending:false});if(!alive||seq!==readSeq)return false;if(error)throw Error(error.message);state.rows=(data||[]).filter(r=>Number.isSafeInteger(r.id));const rakipGovde = document.getElementById('rakip-tablo-govde');
                if (rakipGovde) {
                    if (state.rows.length > 0) {
                        rakipGovde.innerHTML = state.rows.map(r => `
                            <tr class="hover:bg-slate-800/40 transition">
                                <td class="p-3 sm:p-4 text-center">
                                    <input type="checkbox" value="${r.id}" onchange="seciliRakipSayisiniGuncelle()" class="rakip-cb rounded bg-slate-950 border-slate-800 cursor-pointer">
                                </td>
                                <td class="p-3 sm:p-4 font-mono font-bold text-rose-400">(${guvenliMetin(r.x_koordinat)}|${guvenliMetin(r.y_koordinat)})</td>
                                <td class="p-3 sm:p-4 font-medium text-white">${guvenliMetin(r.oyuncu_adi)}</td>
                                <td class="p-3 sm:p-4 text-slate-300">${guvenliMetin(r.koy_adi)}</td>
                                <td class="p-3 sm:p-4">${guvenliMetin(r.birlik || '-')}</td>
                                <td class="p-3 sm:p-4"><span class="px-2 py-0.5 rounded text-[11px] bg-slate-800 border border-slate-700">${guvenliMetin(r.irk || '-')}</span></td>
                                <td class="p-3 sm:p-4">${guvenliMetin(r.koy_turu || '-')}</td>
                                <td class="p-3 sm:p-4 text-slate-400 text-xs">${guvenliMetin(r.notlar || '-')}</td>
                                <td class="p-3 sm:p-4 text-center">
                                    <div class="flex items-center justify-center gap-1.5">
                                        <button onclick="rakipDuzenleModalAc(${r.id})" title="Düzenle" class="p-1.5 text-blue-400 hover:bg-blue-500/10 rounded-lg border border-slate-700 transition">
                                            <i data-lucide="edit" class="w-3.5 h-3.5"></i>
                                        </button>
                                        <button onclick="rakipSil(${r.id})" title="Sil" class="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-700 transition">
                                            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('');
                    } else {
                        rakipGovde.innerHTML = `<tr><td colspan="9" class="p-8 text-center text-slate-500">Kayıtlı hedef bulunamadı.</td></tr>`;
                    }
                }


const master=root.querySelector('#tab-rakipler thead input[type=checkbox]');if(master)master.checked=false;seciliRakipSayisiniGuncelle();lucide.createIcons();return true;
}catch(err){if(alive&&seq===readSeq){document.getElementById('rakip-tablo-govde').innerHTML='<tr><td colspan="9" class="p-6 text-center">Kayıtlar alınamadı. Sayfayı yenile.</td></tr>';state.rows=[];seciliRakipSayisiniGuncelle();console.error('Rakipler:',err.message);}return false;}}
const handlers={rakipSil,rakipDuzenleModalAc,rakipGuncelle,tumRakipleriSec,seciliRakipSayisiniGuncelle,seciliRakipleriSil,rakipKaydet,modalRakipAc,modalKapat,koordSorgula};for(const [name,fn] of Object.entries(handlers))window[name]=(...args)=>{if(alive)return fn(...args);};lucide.createIcons();verileriYukle();haritayiIndirVeBellegeAl();
return ()=>{alive=false;readSeq++;haritaYuklemeNo++;state.rows=[];state.HARITA_BELLEGI=Object.create(null);for(const name of Object.keys(handlers))delete window[name];root.replaceChildren();};
}};})();