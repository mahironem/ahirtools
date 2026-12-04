/* Native portal army and archive: shared authenticated client, no frame or second Auth. */
(function(){
"use strict";
const markup="<!-- 1. ORDULAR SEKMESİ -->\n            <section id=\"tab-ordular\" class=\"space-y-6\">\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Sütun başlıklarına tıklayarak sıralayabilir, Durum başlığından filtreleyebilirsiniz.</p>\n                    </div>\n                    <div class=\"flex items-center gap-3\">\n                        <button onclick=\"modalOrduAc()\" class=\"bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 text-xs sm:text-sm\">\n                            <i data-lucide=\"plus-circle\" class=\"w-4 h-4\"></i> Ordu Ekle\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/80 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th onclick=\"kolonSirala('koord')\" class=\"p-3 cursor-pointer hover:text-white transition\">Koord <span id=\"sort-icon-koord\"></span></th>\n                                    <th onclick=\"kolonSirala('kullanici_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Oyuncu <span id=\"sort-icon-kullanici_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('koy_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Köy <span id=\"sort-icon-koy_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('birlik')\" class=\"p-3 cursor-pointer hover:text-white transition\">Birlik <span id=\"sort-icon-birlik\"></span></th>\n                                    <th onclick=\"kolonSirala('irk')\" class=\"p-3 cursor-pointer hover:text-white transition\">Irk <span id=\"sort-icon-irk\"></span></th>\n                                    <th onclick=\"kolonSirala('turnuva_yeri')\" class=\"p-3 text-amber-400 cursor-pointer hover:text-amber-300 transition\">TY <span id=\"sort-icon-turnuva_yeri\"></span></th>\n                                    <th onclick=\"kolonSirala('guc_puani')\" class=\"p-3 font-bold text-slate-100 cursor-pointer hover:text-emerald-400 transition\">Güç <span id=\"sort-icon-guc_puani\"></span></th>\n                                    <th onclick=\"kolonSirala('koc')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Koç <span id=\"sort-icon-koc\"></span></th>\n                                    <th onclick=\"kolonSirala('manco')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Manco <span id=\"sort-icon-manco\"></span></th>\n                                    <th onclick=\"kolonSirala('reis')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Reis <span id=\"sort-icon-reis\"></span></th>\n                                    <th onclick=\"kolonSirala('kp')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">KP <span id=\"sort-icon-kp\"></span></th>\n                                    <th onclick=\"kolonSirala('son_guncelleme')\" class=\"p-3 cursor-pointer hover:text-white transition\">Son Güncelleme <span id=\"sort-icon-son_guncelleme\"></span></th>\n                                    <th class=\"p-3 text-center\">\n                                        <div class=\"inline-flex items-center gap-1 bg-slate-900 border border-slate-700 px-2 py-1 rounded-lg\">\n                                            <select onchange=\"durumFiltrele(this.value)\" id=\"select-durum-filtre\" class=\"bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer\">\n                                                <option value=\"Tümü\">Durum (Tümü)</option>\n                                                <option value=\"Aktif\">Yalnızca Aktif</option>\n                                                <option value=\"Pasif\">Yalnızca Pasif</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"ordu-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Ordular yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- 2. ORDU ARŞİVİ SEKMESİ -->\n            <section id=\"tab-arsiv\" class=\"hidden space-y-6\">\n<section id=\"player-tracking\" class=\"player-tracking\">\n <div class=\"pt-head\"><div><h2>Oyuncu Takibi</h2><p>Oyuncunun tüm ordularını, güncelleme geçmişini ve yönetim notlarını birlikte incele.</p></div></div>\n <form id=\"pt-search\" class=\"pt-search\"><label for=\"pt-player\">Oyuncu adı</label><div class=\"pt-inputrow\"><input id=\"pt-player\" list=\"pt-player-list\" placeholder=\"Oyuncu seç veya tam adını yaz\" maxlength=\"200\" required autocomplete=\"off\"><datalist id=\"pt-player-list\"></datalist><button type=\"submit\" class=\"button primary\">Oyuncuyu göster</button></div></form>\n <div id=\"pt-detail\" hidden>\n  <h3 id=\"pt-name\"></h3><div id=\"pt-stats\" class=\"pt-stats\"></div>\n  <h3>Kayıtlı orduları</h3><div id=\"pt-armies\" class=\"pt-scroll\"></div>\n  <div class=\"pt-grid\"><div><h3>Ordu güncelleme geçmişi</h3><p class=\"pt-muted\">Her ordu için son 3 kayıt, mancınık farkı ve güç değişimi. Azalma veya artmama tek başına sebebi göstermez.</p><div id=\"pt-history\" role=\"status\"></div></div>\n  <div><h3>Oyuncu notları</h3><form id=\"pt-note-form\"><label for=\"pt-note\" class=\"pt-muted\">Yeni yönetim notu</label><textarea id=\"pt-note\" maxlength=\"2000\" rows=\"3\" required placeholder=\"Örn. Mancınık üretimini artırmasını istedim.\"></textarea><button type=\"submit\" class=\"button primary\">Notu kaydet</button></form><div id=\"pt-notes\" role=\"status\"></div></div></div>\n </div>\n <p id=\"pt-message\" role=\"status\" class=\"pt-muted\"></p>\n</section>\n<h2 class=\"pt-list-heading\">Ordu arşivi kayıtları</h2>\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Sütun altı kutulardan filtreleyebilir, başlıklara tıklayarak sıralayabilirsiniz.</p>\n                    </div>\n                    <div class=\"flex items-center gap-2\">\n                        <button onclick=\"arsivSayfaDegistir(-1)\" id=\"btn-arsiv-prev\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            &larr; Önceki\n                        </button>\n                        <span id=\"arsiv-sayfa-bilgi\" class=\"text-xs font-mono text-emerald-400 px-2\">Sayfa 1 / 1</span>\n                        <button onclick=\"arsivSayfaDegistir(1)\" id=\"btn-arsiv-next\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            Sonraki &rarr;\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/90 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th class=\"p-2.5 align-top min-w-[110px]\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200\">KOORD</span>\n                                            <input type=\"text\" placeholder=\"Koord ara...\" oninput=\"arsivFiltrele('koord', this.value)\" id=\"arsiv-filter-koord\" class=\"w-full bg-slate-900 border border-slate-700 text-emerald-400 text-[10px] font-mono rounded px-1.5 py-1 outline-none focus:border-emerald-500\">\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top min-w-[130px]\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200\">OYUNCU</span>\n                                            <select onchange=\"arsivFiltrele('oyuncu', this.value)\" id=\"arsiv-filter-oyuncu\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top min-w-[130px]\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200\">KÖY</span>\n                                            <input type=\"text\" placeholder=\"Köy ara...\" oninput=\"arsivFiltrele('koy', this.value)\" id=\"arsiv-filter-koy\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] rounded px-1.5 py-1 outline-none focus:border-emerald-500\">\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top min-w-[100px]\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200\">BİRLİK</span>\n                                            <select onchange=\"arsivFiltrele('birlik', this.value)\" id=\"arsiv-filter-birlik\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top min-w-[90px]\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200\">IRK</span>\n                                            <select onchange=\"arsivFiltrele('irk', this.value)\" id=\"arsiv-filter-irk\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"Galya\">Galya</option>\n                                                <option value=\"Roma\">Roma</option>\n                                                <option value=\"Cermen\">Cermen</option>\n                                                <option value=\"Hun\">Hun</option>\n                                                <option value=\"Mısır\">Mısır</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('turnuva_yeri')\" class=\"p-2.5 align-top cursor-pointer hover:text-amber-300 transition text-amber-400 font-bold\">\n                                        <span class=\"block pt-1\">TY <span id=\"arsiv-sort-turnuva_yeri\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('guc_puani')\" class=\"p-2.5 align-top cursor-pointer hover:text-emerald-300 transition text-slate-100 font-bold\">\n                                        <span class=\"block pt-1\">GÜÇ <span id=\"arsiv-sort-guc_puani\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('koc')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KOÇ <span id=\"arsiv-sort-koc\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('manco')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">MANCO <span id=\"arsiv-sort-manco\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('reis')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">REİS <span id=\"arsiv-sort-reis\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top min-w-[90px] text-center\">\n                                        <div class=\"space-y-1\">\n                                            <span class=\"font-bold text-slate-200 block\">KP</span>\n                                            <select onchange=\"arsivFiltrele('kp', this.value)\" id=\"arsiv-filter-kp\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"VAR\">VAR</option>\n                                                <option value=\"YOK\">YOK</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('son_guncelleme')\" class=\"p-2.5 align-top cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KAYIT TARİHİ <span id=\"arsiv-sort-son_guncelleme\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top text-center\">\n                                        <span class=\"block pt-1\">İŞLEM</span>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"arsiv-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Arşiv yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- MODAL 1: YENİ ORDU EKLE -->\n    <div id=\"modal-ordu\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"shield-plus\" class=\"w-5 h-5 text-emerald-400\"></i> Yeni Köy & Ordu Ekle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <div class=\"grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">X Koordinatı (-200..200)</label>\n                    <input type=\"number\" id=\"m-ordu-x\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"50\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">Y Koordinatı (-200..200)</label>\n                    <input type=\"number\" id=\"m-ordu-y\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"-20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">Turnuva Yeri (0..20)</label>\n                    <input type=\"number\" id=\"m-ordu-ty\" min=\"0\" max=\"20\" value=\"0\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-amber-400 font-bold outline-none focus:border-amber-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                    <select id=\"m-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white\">\n                        <option value=\"YOK\" selected>YOK</option>\n                        <option value=\"VAR\">VAR</option>\n                    </select>\n                </div>\n            </div>\n\n            <div class=\"grid grid-cols-3 gap-3\">\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                    <input type=\"text\" id=\"m-ordu-koy\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu Adı</label>\n                    <input type=\"text\" id=\"m-ordu-nick\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                    <input type=\"text\" id=\"m-ordu-birlik\" placeholder=\"Birlik Adı\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n            </div>\n\n            <input type=\"hidden\" id=\"m-ordu-irk\" value=\"Galya\">\n\n            <div class=\"border-t border-slate-800 pt-3\">\n                <span id=\"asker-baslik-etiket\" class=\"block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2\">Galya Saldırı Kadrosu</span>\n                <div id=\"asker-input-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n            </div>\n\n            <button type=\"button\" onclick=\"orduKaydet()\" class=\"w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-500/20\">\n                Orduyu Veritabanına Kaydet\n            </button>\n        </div>\n    </div>\n\n    <!-- MODAL 2: ORDU DÜZENLEME MODALI -->\n    <div id=\"modal-ordu-duzenle\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"edit-3\" class=\"w-5 h-5 text-amber-400\"></i> Ordu Kaydını Düzenle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu-duzenle')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"orduGuncelle(event)\" class=\"space-y-4\">\n                <input type=\"hidden\" id=\"edit-ordu-id\">\n                <input type=\"hidden\" id=\"edit-ordu-irk\">\n\n                <div class=\"grid grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">X (-200..200)</label>\n                        <input type=\"number\" id=\"edit-ordu-x\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">Y (-200..200)</label>\n                        <input type=\"number\" id=\"edit-ordu-y\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">TY (0..20)</label>\n                        <input type=\"number\" id=\"edit-ordu-ty\" min=\"0\" max=\"20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-amber-400 font-bold\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                        <select id=\"edit-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white\">\n                            <option value=\"YOK\">YOK</option>\n                            <option value=\"VAR\">VAR</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                        <input type=\"text\" id=\"edit-ordu-koy\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu</label>\n                        <input type=\"text\" id=\"edit-ordu-nick\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                        <input type=\"text\" id=\"edit-ordu-birlik\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                </div>\n\n                <div class=\"border-t border-slate-800 pt-3\">\n                    <span id=\"edit-asker-baslik\" class=\"block text-xs font-bold text-amber-400 uppercase tracking-wider mb-2\">Asker Kadrosunu Güncelle</span>\n                    <div id=\"edit-asker-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-500/20\">\n                    Değişiklikleri Kaydet\n                </button>\n            </form>\n        </div>\n    </div>\n\n    ";
const css="#portal-native-army{--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;color:var(--text);min-width:0}html[data-theme=light] #portal-native-army{--army-amber:#9a5800;--army-rose:#be123c;--army-indigo:#4338ca}#portal-native-army table{width:100%;border-collapse:collapse;white-space:nowrap}#portal-native-army table td,#portal-native-army table th{border-bottom:1px solid var(--line)}#portal-native-army input,#portal-native-army select,#portal-native-army textarea{font:inherit;color:var(--text);background:var(--panel);box-sizing:border-box;min-width:0}#portal-native-army select option{background:var(--panel);color:var(--text)}#portal-native-army input:focus,#portal-native-army select:focus{outline:1px solid var(--accent)}#portal-native-army button{font-family:inherit}#portal-native-army .bg-emerald-500,#portal-native-army .bg-amber-500{color:#081b17}#portal-native-army [id^=modal-]>div{max-height:90vh;overflow-y:auto}#portal-native-army .army-map-label{color:var(--muted);font-size:12px;margin:0 0 14px}#portal-native-army .army-map-dot{display:none}#portal-native-army .army-table-wrap{min-width:0}#portal-native-army p{margin-top:0}#portal-native-army svg{vertical-align:middle}#portal-native-army .space-y-6 > * + *{margin-top:24px}#portal-native-army .flex{display:flex}#portal-native-army .flex-col{flex-direction:column}@media(min-width:640px){#portal-native-army .sm\\:flex-row{flex-direction:row}}@media(min-width:640px){#portal-native-army .sm\\:items-center{align-items:center}}#portal-native-army .justify-between{justify-content:space-between}#portal-native-army .gap-4{gap:16px}#portal-native-army .text-xs{font-size:12px}@media(min-width:640px){#portal-native-army .sm\\:text-sm{font-size:13px}}#portal-native-army .text-slate-400{color:var(--muted)}#portal-native-army .mt-0\\.5{margin-top:2px}#portal-native-army .items-center{align-items:center}#portal-native-army .gap-3{gap:12px}#portal-native-army .bg-emerald-500{background-color:#10b981}#portal-native-army .hover\\:bg-emerald-600:hover{background-color:#059669}#portal-native-army .text-slate-950{color:#071e17}#portal-native-army .font-bold{font-weight:700}#portal-native-army .px-4{padding-inline:16px}#portal-native-army .py-2\\.5{padding-block:10px}#portal-native-army .rounded-xl{border-radius:12px}#portal-native-army .transition{transition:background .15s,color .15s,border-color .15s}#portal-native-army .gap-2{gap:8px}#portal-native-army .shadow-lg{box-shadow:var(--shadow)}#portal-native-army .w-4{width:16px}#portal-native-army .h-4{height:16px}#portal-native-army .bg-slate-900{background-color:var(--panel)}#portal-native-army .border{border:1px solid var(--line)}#portal-native-army .border-slate-800{border-color:var(--line)}#portal-native-army .rounded-2xl{border-radius:16px}#portal-native-army .overflow-hidden{overflow:hidden}#portal-native-army .shadow-xl{box-shadow:var(--shadow)}#portal-native-army .overflow-x-auto{overflow-x:auto}#portal-native-army .w-full{width:100%}#portal-native-army .text-left{text-align:left}#portal-native-army .text-slate-300{color:var(--text)}#portal-native-army .bg-slate-950\\/80{background-color:color-mix(in srgb,var(--bg) 80%,transparent)}#portal-native-army .uppercase{text-transform:uppercase}#portal-native-army .tracking-wider{letter-spacing:.04em}#portal-native-army .border-b{border-bottom:1px solid var(--line)}#portal-native-army .text-\\[10px\\]{font-size:10px}@media(min-width:640px){#portal-native-army .sm\\:text-\\[11px\\]{font-size:11px}}#portal-native-army .select-none{user-select:none}#portal-native-army .p-3{padding:12px}#portal-native-army .cursor-pointer{cursor:pointer}#portal-native-army .hover\\:text-white:hover{color:var(--text)}#portal-native-army .text-amber-400{color:var(--army-amber)}#portal-native-army .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-army .text-slate-100{color:var(--text)}#portal-native-army .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-army .text-center{text-align:center}#portal-native-army .inline-flex{display:inline-flex}#portal-native-army .gap-1{gap:4px}#portal-native-army .border-slate-700{border-color:var(--line)}#portal-native-army .px-2{padding-inline:8px}#portal-native-army .py-1{padding-block:4px}#portal-native-army .rounded-lg{border-radius:9px}#portal-native-army .bg-transparent{background-color:transparent}#portal-native-army .text-slate-200{color:var(--text)}#portal-native-army .outline-none{outline:none}#portal-native-army .font-medium{font-weight:500}#portal-native-army .p-8{padding:32px}#portal-native-army .text-slate-500{color:var(--muted2)}#portal-native-army .hidden{display:none!important}#portal-native-army .px-3{padding-inline:12px}#portal-native-army .py-1\\.5{padding-block:6px}#portal-native-army .bg-slate-800{background-color:var(--panel2)}#portal-native-army .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-army .text-white{color:var(--text)}#portal-native-army .font-semibold{font-weight:600}#portal-native-army .disabled\\:opacity-40:disabled{opacity:.4}#portal-native-army .disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}#portal-native-army .font-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}#portal-native-army .text-emerald-400{color:var(--accent)}#portal-native-army .bg-slate-950\\/90{background-color:color-mix(in srgb,var(--bg) 90%,transparent)}#portal-native-army .p-2\\.5{padding:10px}#portal-native-army .align-top{vertical-align:top}#portal-native-army .min-w-\\[110px\\]{min-width:110px}#portal-native-army .space-y-1 > * + *{margin-top:4px}#portal-native-army .rounded{border-radius:4px}#portal-native-army .px-1\\.5{padding-inline:6px}#portal-native-army .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-army .min-w-\\[130px\\]{min-width:130px}#portal-native-army .px-1{padding-inline:4px}#portal-native-army .min-w-\\[100px\\]{min-width:100px}#portal-native-army .min-w-\\[90px\\]{min-width:90px}#portal-native-army .block{display:block}#portal-native-army .pt-1{padding-top:4px}#portal-native-army .hover\\:text-emerald-300:hover{color:var(--accent)}#portal-native-army .fixed{position:fixed}#portal-native-army .inset-0{inset:0}#portal-native-army .bg-black\\/80{background-color:color-mix(in srgb,#000 80%,transparent)}#portal-native-army .backdrop-blur-sm{backdrop-filter:blur(4px)}#portal-native-army .z-50{z-index:90}#portal-native-army .justify-center{justify-content:center}#portal-native-army .p-4{padding:16px}#portal-native-army .overflow-y-auto{overflow-y:auto}#portal-native-army .max-w-xl{max-width:36rem}#portal-native-army .p-6{padding:24px}#portal-native-army .space-y-5 > * + *{margin-top:20px}#portal-native-army .my-8{margin-block:32px}#portal-native-army .shadow-2xl{box-shadow:var(--shadow)}#portal-native-army .pb-3{padding-bottom:12px}#portal-native-army .text-lg{font-size:18px}#portal-native-army .w-5{width:20px}#portal-native-army .h-5{height:20px}#portal-native-army .grid{display:grid}#portal-native-army .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:640px){#portal-native-army .sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}#portal-native-army .bg-slate-950{background-color:var(--bg)}#portal-native-army .border-slate-800\\/80{border-color:var(--line)}#portal-native-army .text-\\[11px\\]{font-size:11px}#portal-native-army .mb-1{margin-bottom:4px}#portal-native-army .py-2{padding-block:8px}#portal-native-army .text-sm{font-size:13px}#portal-native-army .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-army .text-indigo-400{color:var(--army-indigo)}#portal-native-army .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}#portal-native-army .border-t{border-top:1px solid var(--line)}#portal-native-army .pt-3{padding-top:12px}#portal-native-army .mb-2{margin-bottom:8px}#portal-native-army .gap-2\\.5{gap:10px}#portal-native-army .py-3\\.5{padding-block:14px}#portal-native-army .space-y-4 > * + *{margin-top:16px}#portal-native-army .grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}#portal-native-army .p-2{padding:8px}#portal-native-army .bg-amber-500{background-color:#f59e0b}#portal-native-army .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-army .mb-0\\.5{margin-bottom:2px}#portal-native-army .truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#portal-native-army .px-2\\.5{padding-inline:10px}#portal-native-army .rounded-md{border-radius:6px}#portal-native-army .hover\\:bg-slate-800\\/60:hover{background-color:var(--panel2)}#portal-native-army .py-0\\.5{padding-block:2px}#portal-native-army .border-y{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#portal-native-army .flex-wrap{flex-wrap:wrap}#portal-native-army .w-3\\.5{width:14px}#portal-native-army .h-3\\.5{height:14px}#portal-native-army .gap-1\\.5{gap:6px}#portal-native-army .p-1\\.5{padding:6px}#portal-native-army .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-army .text-rose-400{color:var(--army-rose)}#portal-native-army .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-army .bg-emerald-500\\/20{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-army .border-emerald-500\\/30{border-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .bg-rose-500\\/20{background-color:color-mix(in srgb,#e11d48 20%,transparent)}#portal-native-army .border-rose-500\\/30{border-color:color-mix(in srgb,#e11d48 30%,transparent)}#portal-native-army .hover\\:bg-rose-500\\/30:hover{background-color:color-mix(in srgb,#e11d48 30%,transparent)}\n#portal-native-army .divide-y > * + *{border-top:1px solid var(--line)}\n#portal-native-army .player-tracking{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px;display:grid;gap:16px;min-width:0}#portal-native-army .player-tracking [hidden]{display:none!important}#portal-native-army .player-tracking h2,#portal-native-army .pt-list-heading{font-size:20px;margin:0 0 8px;font-weight:750}#portal-native-army .player-tracking h3{font-size:15px;margin:16px 0 8px}#portal-native-army .pt-head p,#portal-native-army .pt-muted{font-size:13px;color:var(--muted);line-height:1.5}#portal-native-army .pt-search label{font-size:13px;font-weight:600;display:block;margin-bottom:6px}#portal-native-army .pt-inputrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#portal-native-army .player-tracking input,#portal-native-army .player-tracking textarea{border:1px solid var(--line);border-radius:9px;padding:10px;background:var(--bg);width:100%;font:inherit}#portal-native-army .pt-inputrow input{max-width:380px}#portal-native-army .pt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}#portal-native-army .pt-stat{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--panel2);display:grid;gap:5px}#portal-native-army .pt-stat strong{font-size:19px;color:var(--accent)}#portal-native-army .pt-stat span{font-size:12px;color:var(--muted)}#portal-native-army .pt-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px}#portal-native-army .pt-scroll{overflow-x:auto}#portal-native-army .pt-scroll th,#portal-native-army .pt-scroll td{padding:9px;text-align:left;font-size:12px}#portal-native-army .pt-history-card,#portal-native-army .pt-note{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:11px;margin:8px 0;font-size:13px;overflow-wrap:anywhere}#portal-native-army .pt-history-card p,#portal-native-army .pt-note p{white-space:pre-wrap;margin:6px 0}#portal-native-army .pt-note time,#portal-native-army .pt-history-card time{color:var(--muted);font-size:11px}#portal-native-army .pt-up{color:var(--accent)}#portal-native-army .pt-down{color:var(--army-rose)}#portal-native-army .pt-flat{color:var(--army-amber)}#portal-native-army #pt-note-form{display:grid;gap:8px}#portal-native-army #pt-note-form button{justify-self:start}#portal-native-army .pt-history-card table{white-space:normal}#portal-native-army .pt-history-card td,#portal-native-army .pt-history-card th{padding:6px;font-size:11px;text-align:left}@media(max-width:850px){#portal-native-army .pt-grid{grid-template-columns:1fr}#portal-native-army .pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}";
window.AhirNativeArmy={mount(root,db,AKTIF_DUNYA,tab){
 let alive=true,readSeq=0,haritaYuklemeNo=0;
 const HARITA_CACHE_KEY='ahir_harita_supabase_'+AKTIF_DUNYA.id+'_v1';
 const state={HARITA_BELLEGI:Object.create(null),HARITA_KAYDI:null,acikDetayId:null,acikArsivDetayId:null,tumArsivKayitlari:[],arsivSayfa:1,sayfaBasiKayit:50,aktifSortKolon:'guc_puani',aktifSortYon:'desc',durumFiltresi:'Tümü',arsivFilterKoord:'',arsivFilterOyuncu:'Tümü',arsivFilterKoy:'',arsivFilterBirlik:'Tümü',arsivFilterIrk:'Tümü',arsivFilterKP:'Tümü',arsivSortKolon:'son_guncelleme',arsivSortYon:'desc'};
 root.innerHTML='<div id="portal-native-army"><p id="map-status-text" class="army-map-label" aria-live="polite">Harita yükleniyor...</p><span id="map-status-dot" class="army-map-dot"></span>'+markup+'</div>';
 const style=document.createElement('style');style.textContent=css;root.prepend(style);
 const lucide={createIcons(){window.lucide?.createIcons();}};
 const IRK_ASKERLERI = {
            "Cermen": [
                { id: "tokmak", ad: "Tokmak", carpan: 40 },
                { id: "balta", ad: "Balta", carpan: 60 },
                { id: "toyton", ad: "Toyton", carpan: 150 },
                { id: "kocbasi", ad: "Koç", carpan: 60 },
                { id: "mancinik", ad: "Manco", carpan: 70 },
                { id: "reis", ad: "Reis", carpan: 500 }
            ],
            "Galya": [
                { id: "kilicli", ad: "Kılıçlı", carpan: 65 },
                { id: "toytat", ad: "Toytat", carpan: 100 },
                { id: "heduan", ad: "Heduan", carpan: 140 },
                { id: "kocbasi", ad: "Koç", carpan: 60 },
                { id: "mancinik", ad: "Manco", carpan: 70 },
                { id: "reis", ad: "Reis", carpan: 500 }
            ],
            "Roma": [
                { id: "lejyoner", ad: "Lejyoner", carpan: 40 },
                { id: "emperyan", ad: "Emperyan", carpan: 70 },
                { id: "imparator", ad: "İmparator", carpan: 120 },
                { id: "sezar", ad: "Sezar", carpan: 180 },
                { id: "kocbasi", ad: "Koç", carpan: 60 },
                { id: "mancinik", ad: "Manco", carpan: 70 },
                { id: "reis", ad: "Reis", carpan: 500 }
            ],
            "Hun": [
                { id: "nisanci", ad: "Nişancı", carpan: 50 },
                { id: "bozkir", ad: "Bozkır", carpan: 115 },
                { id: "kocbasi", ad: "Koç", carpan: 60 },
                { id: "mancinik", ad: "Manco", carpan: 70 },
                { id: "reis", ad: "Reis", carpan: 500 }
            ],
            "Mısır": [
                { id: "khopesh", ad: "Khopesh", carpan: 65 },
                { id: "reshef", ad: "Resheph", carpan: 110 },
                { id: "kocbasi", ad: "Koç", carpan: 60 },
                { id: "mancinik", ad: "Manco", carpan: 70 },
                { id: "reis", ad: "Reis", carpan: 500 }
            ]
        };

        function askerAlanlariniGuncelle(hedefAlaniId = 'asker-input-alani', irkDegeri = null) {
            let irk = irkDegeri || document.getElementById('m-ordu-irk').value;
            if (!IRK_ASKERLERI[irk]) irk = "Galya";

            const baslik = document.getElementById('asker-baslik-etiket');
            if (baslik && hedefAlaniId === 'asker-input-alani') {
                baslik.innerText = `${irk} Saldırı & Kuşatma Kadrosu`;
            }

            const govde = document.getElementById(hedefAlaniId);
            if (!govde) return;
            const liste = IRK_ASKERLERI[irk];

            govde.innerHTML = liste.map(a => `
                <div>
                    <label class="block text-[10px] text-slate-400 mb-0.5 truncate" title="${a.ad} (Saldırı: ${a.carpan})">${a.ad} (${a.carpan})</label>
                    <input type="number" id="${hedefAlaniId === 'asker-input-alani' ? 'asker-' : 'edit-asker-'}${a.id}" value="0" class="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono focus:border-emerald-500 outline-none">
                </div>
            `).join('');
        }

        // 4. ANLIK KOORDİNAT SORGUSU
        function koordSorgula(tur) {
            const xGirdi = document.getElementById(`m-${tur}-x`).value.trim();
            const yGirdi = document.getElementById(`m-${tur}-y`).value.trim();

            if (xGirdi === "" || yGirdi === "") return;

            const anahtar = `${xGirdi}|${yGirdi}`;
            const k = state.HARITA_BELLEGI[anahtar];

            if (k) {
                if (tur === 'ordu') {
                    document.getElementById('m-ordu-koy').value = k[0] || '';
                    document.getElementById('m-ordu-nick').value = k[1] || '';
                    document.getElementById('m-ordu-birlik').value = k[3] || '';
                    if (k[2]) {
                        document.getElementById('m-ordu-irk').value = k[2];
                        askerAlanlariniGuncelle();
                    }
                } else {
                    document.getElementById('m-rakip-koy').value = k[0] || '';
                    document.getElementById('m-rakip-nick').value = k[1] || '';
                    document.getElementById('m-rakip-birlik').value = k[3] || '';
                    if (k[2]) {
                        document.getElementById('m-rakip-irk').value = k[2];
                    }
                }
            }
        }

        // 5. MODAL & SEKME FONKSİYONLARI
        function modalAc(id) {
            const m = document.getElementById(id);
            if (m) m.classList.remove('hidden');
        };

        function modalKapat(id) {
            const m = document.getElementById(id);
            if (m) m.classList.add('hidden');
        };

        function modalOrduAc() {
            const tyInput = document.getElementById('m-ordu-ty');
            if (tyInput) tyInput.value = 0;
            askerAlanlariniGuncelle();
            modalAc('modal-ordu');
        };



        // 6. TEKİL ORDU KAYDET
        async function orduKaydet() {
            const x = parseInt(document.getElementById('m-ordu-x').value, 10);
            const y = parseInt(document.getElementById('m-ordu-y').value, 10);
            const koy = document.getElementById('m-ordu-koy').value.trim();
            const nick = document.getElementById('m-ordu-nick').value.trim();
            const birlik = document.getElementById('m-ordu-birlik').value.trim() || '-';
            let irk = document.getElementById('m-ordu-irk').value || 'Galya';
            const ty = parseInt(document.getElementById('m-ordu-ty').value, 10);
            const kp = document.getElementById('m-ordu-kp').value || 'YOK';

            if (isNaN(x) || x < -200 || x > 200) {
                alert("Hatalı Koordinat: X koordinatı -200 ile 200 arasında olmalıdır!");
                return;
            }
            if (isNaN(y) || y < -200 || y > 200) {
                alert("Hatalı Koordinat: Y koordinatı -200 ile 200 arasında olmalıdır!");
                return;
            }
            if (isNaN(ty) || ty < 0 || ty > 20) {
                alert("Hatalı Turnuva Yeri: Seviye en fazla 20 olabilir (0 ile 20 arası)!");
                return;
            }
            if (!koy || !nick) {
                alert("Lütfen köy adı ve oyuncu adını eksiksiz girin!");
                return;
            }

            const liste = IRK_ASKERLERI[irk] || IRK_ASKERLERI["Galya"];
            let toplamGuc = 0;
            let askerDökümü = {};
            let koc = 0, manco = 0, reis = 0;

            liste.forEach(a => {
                const adet = Math.max(0, parseInt(document.getElementById(`asker-${a.id}`)?.value, 10) || 0);
                askerDökümü[a.ad] = adet;
                toplamGuc += (adet * a.carpan);

                if (a.id === 'kocbasi') koc = adet;
                if (a.id === 'mancinik') manco = adet;
                if (a.id === 'reis') reis = adet;
            });

            const payloadData = {
                ...askerDökümü,
                _birlik: birlik,
                _kp: kp,
                _koc: koc,
                _manco: manco,
                _reis: reis
            };

            const { error } = await db.from('ordular').insert([{
                world_id: AKTIF_DUNYA.id,
                kullanici_adi: nick,
                koy_adi: koy,
                x_koordinat: x,
                y_koordinat: y,
                turnuva_yeri: ty,
                irk: irk,
                guc_puani: toplamGuc,
                asker_verileri: payloadData,
                durum: 'Aktif'
            }]);

            if (!alive) return;
            if (error) {
                alert("Kayıt Hatası: " + error.message);
            } else {
                modalKapat('modal-ordu');
                const ok = await verileriYukle();
                if (!alive) return;
                alert(ok ? "Ordu başarıyla kaydedildi!" : "Ordu kaydedildi, ancak listeler yenilenemedi. Sayfayı yenileyip kontrol et; tekrar kaydetme.");
            }
        }

        // 7. SIRALAMA & DURUM FİLTRELEME FONKSİYONLARI
        function kolonSirala(kolon) {
            if (state.aktifSortKolon === kolon) {
                state.aktifSortYon = state.aktifSortYon === 'asc' ? 'desc' : 'asc';
            } else {
                state.aktifSortKolon = kolon;
                state.aktifSortYon = (['guc_puani', 'turnuva_yeri', 'koc', 'manco', 'reis', 'son_guncelleme'].includes(kolon)) ? 'desc' : 'asc';
            }
            orduTablosunuCiz();
        }

        function durumFiltrele(deger) {
            state.durumFiltresi = deger;
            orduTablosunuCiz();
        }

        // 8. DETAY SATIRI AÇMA/KAPATMA
        function detaySatiriGoster(id) {
            const row = document.getElementById(`detay-satir-${id}`);
            if (!row) return;

            if (state.acikDetayId && state.acikDetayId !== id) {
                const eski = document.getElementById(`detay-satir-${state.acikDetayId}`);
                if (eski) eski.classList.add('hidden');
            }

            if (row.classList.contains('hidden')) {
                row.classList.remove('hidden');
                state.acikDetayId = id;
            } else {
                row.classList.add('hidden');
                state.acikDetayId = null;
            }
        }

        function arsivDetayGoster(id) {
            const row = document.getElementById(`arsiv-detay-satir-${id}`);
            if (!row) return;

            if (state.acikArsivDetayId && state.acikArsivDetayId !== id) {
                const eski = document.getElementById(`arsiv-detay-satir-${state.acikArsivDetayId}`);
                if (eski) eski.classList.add('hidden');
            }

            if (row.classList.contains('hidden')) {
                row.classList.remove('hidden');
                state.acikArsivDetayId = id;
            } else {
                row.classList.add('hidden');
                state.acikArsivDetayId = null;
            }
        }

        // 9. DURUM DEĞİŞTİR
        async function durumDegistir(id, yeniDurum, event) {
            if (event) event.stopPropagation();
            const { error } = await db.from('ordular').update({ durum: yeniDurum }).eq('world_id', AKTIF_DUNYA.id).eq('id', id);
            if (!alive) return;
            if (error) {
                alert("Durum güncellenemedi: " + error.message);
            } else {
                verileriYukle();
            }
        }

        // 10. ORDU SİLME & DÜZENLEME
        async function orduSil(id, event) {
            if (event) event.stopPropagation();
            if (!confirm("Bu ordu kaydını kalıcı olarak silmek istediğinize emin misiniz?")) return;

            const { error } = await db.from('ordular').delete().eq('world_id', AKTIF_DUNYA.id).eq('id', id);
            if (!alive) return;
            if (error) {
                alert("Silinemedi: " + error.message);
            } else {
                verileriYukle();
            }
        }

        function orduDuzenleModalAc(id, event) {
            if (event) event.stopPropagation();
            const o = state.tumArsivKayitlari.find(item => item.id === id);
            if (!o) return;

            const d = o.asker_verileri || {};
            document.getElementById('edit-ordu-id').value = o.id;
            document.getElementById('edit-ordu-x').value = o.x_koordinat;
            document.getElementById('edit-ordu-y').value = o.y_koordinat;
            document.getElementById('edit-ordu-ty').value = o.turnuva_yeri || 0;
            document.getElementById('edit-ordu-kp').value = d._kp || 'YOK';
            document.getElementById('edit-ordu-koy').value = o.koy_adi || '';
            document.getElementById('edit-ordu-nick').value = o.kullanici_adi || '';
            document.getElementById('edit-ordu-birlik').value = d._birlik || '-';
            document.getElementById('edit-ordu-irk').value = o.irk || 'Galya';

            askerAlanlariniGuncelle('edit-asker-alani', o.irk);

            const liste = IRK_ASKERLERI[o.irk] || IRK_ASKERLERI["Galya"];
            liste.forEach(a => {
                const inputEl = document.getElementById(`edit-asker-${a.id}`);
                if (inputEl && d[a.ad] !== undefined) {
                    inputEl.value = d[a.ad];
                }
            });

            modalAc('modal-ordu-duzenle');
        }

        async function orduGuncelle(e) {
            e.preventDefault();
            const id = parseInt(document.getElementById('edit-ordu-id').value, 10);
            const x = parseInt(document.getElementById('edit-ordu-x').value, 10);
            const y = parseInt(document.getElementById('edit-ordu-y').value, 10);
            const ty = parseInt(document.getElementById('edit-ordu-ty').value, 10);
            const kp = document.getElementById('edit-ordu-kp').value || 'YOK';
            const koy = document.getElementById('edit-ordu-koy').value.trim();
            const nick = document.getElementById('edit-ordu-nick').value.trim();
            const birlik = document.getElementById('edit-ordu-birlik').value.trim() || '-';
            const irk = document.getElementById('edit-ordu-irk').value || 'Galya';

            if (isNaN(x) || x < -200 || x > 200) {
                alert("Hatalı Koordinat: X koordinatı -200 ile 200 arasında olmalıdır!");
                return;
            }
            if (isNaN(y) || y < -200 || y > 200) {
                alert("Hatalı Koordinat: Y koordinatı -200 ile 200 arasında olmalıdır!");
                return;
            }
            if (isNaN(ty) || ty < 0 || ty > 20) {
                alert("Hatalı Turnuva Yeri: Seviye 0 ile 20 arasında olmalıdır!");
                return;
            }

            const liste = IRK_ASKERLERI[irk] || IRK_ASKERLERI["Galya"];
            let toplamGuc = 0;
            let askerDökümü = {};
            let koc = 0, manco = 0, reis = 0;

            liste.forEach(a => {
                const adet = Math.max(0, parseInt(document.getElementById(`edit-asker-${a.id}`)?.value, 10) || 0);
                askerDökümü[a.ad] = adet;
                toplamGuc += (adet * a.carpan);

                if (a.id === 'kocbasi') koc = adet;
                if (a.id === 'mancinik') manco = adet;
                if (a.id === 'reis') reis = adet;
            });

            const payloadData = {
                ...askerDökümü,
                _birlik: birlik,
                _kp: kp,
                _koc: koc,
                _manco: manco,
                _reis: reis
            };

            const { error } = await db.from('ordular').update({
                kullanici_adi: nick,
                koy_adi: koy,
                x_koordinat: x,
                y_koordinat: y,
                turnuva_yeri: ty,
                guc_puani: toplamGuc,
                asker_verileri: payloadData,
                son_guncelleme: new Date().toISOString()
            }).eq('world_id', AKTIF_DUNYA.id).eq('id', id);

            if (!alive) return;
            if (error) {
                alert("Güncelleme Hatası: " + error.message);
            } else {
                modalKapat('modal-ordu-duzenle');
                verileriYukle();
                alert("Ordu kaydı başarıyla güncellendi!");
            }
        }


function orduTablosunuCiz() {
            const orduGovde = document.getElementById('ordu-tablo-govde');
            if (!orduGovde) return;

            ['koord', 'kullanici_adi', 'koy_adi', 'birlik', 'irk', 'turnuva_yeri', 'guc_puani', 'koc', 'manco', 'reis', 'kp', 'son_guncelleme'].forEach(k => {
                const el = document.getElementById(`sort-icon-${k}`);
                if (el) el.innerHTML = '';
            });
            const aktifIkon = document.getElementById(`sort-icon-${state.aktifSortKolon}`);
            if (aktifIkon) {
                aktifIkon.innerHTML = state.aktifSortYon === 'asc' ? ' &uarr;' : ' &darr;';
            }

            const gorulenKoyler = new Set();
            let enGuncelOrdular = [];

            state.tumArsivKayitlari.forEach(o => {
                const koordKey = `${o.x_koordinat}|${o.y_koordinat}`;
                if (!gorulenKoyler.has(koordKey)) {
                    gorulenKoyler.add(koordKey);
                    enGuncelOrdular.push(o);
                }
            });

            if (state.durumFiltresi !== 'Tümü') {
                enGuncelOrdular = enGuncelOrdular.filter(o => (o.durum || 'Aktif') === state.durumFiltresi);
            }

            enGuncelOrdular.sort((a, b) => {
                const dA = a.asker_verileri || {};
                const dB = b.asker_verileri || {};
                let valA = a[state.aktifSortKolon];
                let valB = b[state.aktifSortKolon];

                if (state.aktifSortKolon === 'koord') {
                    valA = a.x_koordinat * 1000 + a.y_koordinat;
                    valB = b.x_koordinat * 1000 + b.y_koordinat;
                } else if (state.aktifSortKolon === 'birlik') {
                    valA = dA._birlik || '';
                    valB = dB._birlik || '';
                } else if (state.aktifSortKolon === 'kp') {
                    valA = dA._kp || 'YOK';
                    valB = dB._kp || 'YOK';
                } else if (state.aktifSortKolon === 'koc') {
                    valA = dA._koc !== undefined ? dA._koc : (dA['Koç'] || 0);
                    valB = dB._koc !== undefined ? dB._koc : (dB['Koç'] || 0);
                } else if (state.aktifSortKolon === 'manco') {
                    valA = dA._manco !== undefined ? dA._manco : (dA['Manco'] || 0);
                    valB = dB._manco !== undefined ? dB._manco : (dB['Manco'] || 0);
                } else if (state.aktifSortKolon === 'reis') {
                    valA = dA._reis !== undefined ? dA._reis : (dA['Reis'] || 0);
                    valB = dB._reis !== undefined ? dB._reis : (dB['Reis'] || 0);
                }

                if (typeof valA === 'string') {
                    return state.aktifSortYon === 'asc' ? String(valA).localeCompare(String(valB || '')) : String(valB || '').localeCompare(String(valA));
                } else {
                    return state.aktifSortYon === 'asc' ? (Number(valA) || 0) - (Number(valB) || 0) : (Number(valB) || 0) - (Number(valA) || 0);
                }
            });

            if (enGuncelOrdular.length > 0) {
                orduGovde.innerHTML = enGuncelOrdular.map(o => {
                    const d = o.asker_verileri || {};
                    const birlik = d._birlik || '-';
                    const kp = d._kp || 'YOK';
                    const koc = d._koc !== undefined ? d._koc : (d['Koç'] || d['Koçbaşı'] || 0);
                    const manco = d._manco !== undefined ? d._manco : (d['Manco'] || d['Mancınık'] || d['Trebüşe'] || d['Ateş Mancınığı'] || 0);
                    const reis = d._reis !== undefined ? d._reis : (d['Reis'] || d['Senatör'] || d['Kabile Reisi'] || 0);
                    const durum = o.durum || 'Aktif';
                    const tarih = new Date(o.son_guncelleme).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

                    const detayAskerler = Object.entries(d)
                        .filter(([k]) => !k.startsWith('_') && !['Koç', 'Koçbaşı', 'Manco', 'Mancınık', 'Trebüşe', 'Ateş Mancınığı', 'Reis', 'Senatör', 'Kabile Reisi'].includes(k))
                        .map(([k, v]) => `<span class="bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800 text-slate-300"><b class="text-white">${guvenliMetin(k)}:</b> ${Number(v).toLocaleString('tr-TR')}</span>`)
                        .join(' ');

                    return `
                        <tr onclick="detaySatiriGoster(${o.id})" class="hover:bg-slate-800/60 cursor-pointer transition select-none">
                            <td class="p-3 font-mono font-bold text-emerald-400">(${o.x_koordinat}|${o.y_koordinat})</td>
                            <td class="p-3 font-medium text-white">${guvenliMetin(o.kullanici_adi)}</td>
                            <td class="p-3 text-slate-300">${guvenliMetin(o.koy_adi)}</td>
                            <td class="p-3 text-slate-400">${guvenliMetin(birlik)}</td>
                            <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700">${guvenliMetin(o.irk)}</span></td>
                            <td class="p-3 font-bold text-amber-400">TY ${o.turnuva_yeri}</td>
                            <td class="p-3 font-mono font-bold text-slate-100">${(o.guc_puani || 0).toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center font-mono">${koc.toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center font-mono">${manco.toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center font-mono">${reis.toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center">
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${kp === 'VAR' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}">${guvenliMetin(kp)}</span>
                            </td>
                            <td class="p-3 text-slate-400 text-xs">${tarih}</td>
                            <td class="p-3 text-center">
                                <button onclick="durumDegistir(${o.id}, '${durum === 'Aktif' ? 'Pasif' : 'Aktif'}', event)" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${durum === 'Aktif' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'}">
                                    ${guvenliMetin(durum)}
                                </button>
                            </td>
                        </tr>
                        <tr id="detay-satir-${o.id}" class="hidden bg-slate-950/80 border-y border-slate-800">
                            <td colspan="13" class="p-3 text-xs">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-emerald-400 font-bold flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5"></i> Taarruz Kadrosu:</span>
                                    ${detayAskerler || '<span class="text-slate-500">Piyade/Süvari detayı yok</span>'}
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('');
            } else {
                orduGovde.innerHTML = `<tr><td colspan="13" class="p-8 text-center text-slate-500">Kayıtlı ordu bulunamadı.</td></tr>`;
            }
            lucide.createIcons();
        }

        // ==========================================
        // ORDU ARŞİVİ: FİLTRELEME, SIRALAMA & SAYFALAMA
        // ==========================================
        function arsivFiltrele(tur, val) {
            if (tur === 'koord') state.arsivFilterKoord = val.trim();
            if (tur === 'oyuncu') state.arsivFilterOyuncu = val;
            if (tur === 'koy') state.arsivFilterKoy = val.trim();
            if (tur === 'birlik') state.arsivFilterBirlik = val;
            if (tur === 'irk') state.arsivFilterIrk = val;
            if (tur === 'kp') state.arsivFilterKP = val;
            state.arsivSayfa = 1;
            arsivTablosunuCiz();
        }

        function arsivKolonSirala(kolon) {
            if (state.arsivSortKolon === kolon) {
                state.arsivSortYon = state.arsivSortYon === 'asc' ? 'desc' : 'asc';
            } else {
                state.arsivSortKolon = kolon;
                state.arsivSortYon = 'desc';
            }
            arsivTablosunuCiz();
        }

        function arsivSayfaDegistir(yon) {
            state.arsivSayfa += yon;
            arsivTablosunuCiz();
        }

        function arsivTablosunuCiz() {
            const arsivGovde = document.getElementById('arsiv-tablo-govde');
            const sayfaBilgi = document.getElementById('arsiv-sayfa-bilgi');
            const btnPrev = document.getElementById('btn-arsiv-prev');
            const btnNext = document.getElementById('btn-arsiv-next');
            if (!arsivGovde) return;

            let liste = [...(state.tumArsivKayitlari || [])];

            if (state.arsivFilterKoord) {
                liste = liste.filter(o => {
                    const kStr = `${o.x_koordinat}|${o.y_koordinat}`;
                    return kStr.includes(state.arsivFilterKoord) || `(${kStr})`.includes(state.arsivFilterKoord);
                });
            }
            if (state.arsivFilterOyuncu !== 'Tümü') {
                liste = liste.filter(o => o.kullanici_adi === state.arsivFilterOyuncu);
            }
            if (state.arsivFilterKoy) {
                liste = liste.filter(o => (o.koy_adi || '').toLowerCase().includes(state.arsivFilterKoy.toLowerCase()));
            }
            if (state.arsivFilterBirlik !== 'Tümü') {
                liste = liste.filter(o => {
                    const b = (o.asker_verileri && o.asker_verileri._birlik) || '-';
                    return b === state.arsivFilterBirlik;
                });
            }
            if (state.arsivFilterIrk !== 'Tümü') {
                liste = liste.filter(o => o.irk === state.arsivFilterIrk);
            }
            if (state.arsivFilterKP !== 'Tümü') {
                liste = liste.filter(o => {
                    const kp = (o.asker_verileri && o.asker_verileri._kp) || 'YOK';
                    return kp === state.arsivFilterKP;
                });
            }

            liste.sort((a, b) => {
                const dA = a.asker_verileri || {};
                const dB = b.asker_verileri || {};
                let valA = a[state.arsivSortKolon];
                let valB = b[state.arsivSortKolon];

                if (state.arsivSortKolon === 'turnuva_yeri') {
                    valA = a.turnuva_yeri || 0;
                    valB = b.turnuva_yeri || 0;
                } else if (state.arsivSortKolon === 'guc_puani') {
                    valA = a.guc_puani || 0;
                    valB = b.guc_puani || 0;
                } else if (state.arsivSortKolon === 'koc') {
                    valA = dA._koc !== undefined ? dA._koc : (dA['Koç'] || 0);
                    valB = dB._koc !== undefined ? dB._koc : (dB['Koç'] || 0);
                } else if (state.arsivSortKolon === 'manco') {
                    valA = dA._manco !== undefined ? dA._manco : (dA['Manco'] || 0);
                    valB = dB._manco !== undefined ? dB._manco : (dB['Manco'] || 0);
                } else if (state.arsivSortKolon === 'reis') {
                    valA = dA._reis !== undefined ? dA._reis : (dA['Reis'] || 0);
                    valB = dB._reis !== undefined ? dB._reis : (dB['Reis'] || 0);
                } else if (state.arsivSortKolon === 'son_guncelleme') {
                    valA = new Date(a.son_guncelleme).getTime() || 0;
                    valB = new Date(b.son_guncelleme).getTime() || 0;
                }

                return state.arsivSortYon === 'asc' ? valA - valB : valB - valA;
            });

            ['turnuva_yeri', 'guc_puani', 'koc', 'manco', 'reis', 'son_guncelleme'].forEach(k => {
                const el = document.getElementById(`arsiv-sort-${k}`);
                if (el) el.innerHTML = '';
            });
            const aktifIkon = document.getElementById(`arsiv-sort-${state.arsivSortKolon}`);
            if (aktifIkon) {
                aktifIkon.innerHTML = state.arsivSortYon === 'asc' ? ' &uarr;' : ' &darr;';
            }

            const toplamSayfa = Math.ceil(liste.length / state.sayfaBasiKayit) || 1;
            if (state.arsivSayfa > toplamSayfa) state.arsivSayfa = toplamSayfa;
            if (state.arsivSayfa < 1) state.arsivSayfa = 1;

            if (sayfaBilgi) sayfaBilgi.innerText = `Sayfa ${state.arsivSayfa} / ${toplamSayfa} (${liste.length} / ${state.tumArsivKayitlari.length} Kayıt)`;
            if (btnPrev) btnPrev.disabled = (state.arsivSayfa <= 1);
            if (btnNext) btnNext.disabled = (state.arsivSayfa >= toplamSayfa);

            const baslangic = (state.arsivSayfa - 1) * state.sayfaBasiKayit;
            const sayfaKayitlari = liste.slice(baslangic, baslangic + state.sayfaBasiKayit);

            if (sayfaKayitlari.length > 0) {
                arsivGovde.innerHTML = sayfaKayitlari.map(o => {
                    const d = o.asker_verileri || {};
                    const birlik = d._birlik || '-';
                    const kp = d._kp || 'YOK';
                    const koc = d._koc !== undefined ? d._koc : (d['Koç'] || d['Koçbaşı'] || 0);
                    const manco = d._manco !== undefined ? d._manco : (d['Manco'] || d['Mancınık'] || d['Trebüşe'] || d['Ateş Mancınığı'] || 0);
                    const reis = d._reis !== undefined ? d._reis : (d['Reis'] || d['Senatör'] || d['Kabile Reisi'] || 0);
                    const durum = o.durum || 'Aktif';
                    const tarih = new Date(o.son_guncelleme).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });

                    const detayAskerler = Object.entries(d)
                        .filter(([k]) => !k.startsWith('_') && !['Koç', 'Koçbaşı', 'Manco', 'Mancınık', 'Trebüşe', 'Ateş Mancınığı', 'Reis', 'Senatör', 'Kabile Reisi'].includes(k))
                        .map(([k, v]) => `<span class="bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800 text-slate-300"><b class="text-white">${guvenliMetin(k)}:</b> ${Number(v).toLocaleString('tr-TR')}</span>`)
                        .join(' ');

                    return `
                        <tr onclick="arsivDetayGoster(${o.id})" class="hover:bg-slate-800/60 cursor-pointer transition select-none">
                            <td class="p-2.5 font-mono font-bold text-emerald-400">(${o.x_koordinat}|${o.y_koordinat})</td>
                            <td class="p-2.5 font-medium text-white">${guvenliMetin(o.kullanici_adi)}</td>
                            <td class="p-2.5 text-slate-300">${guvenliMetin(o.koy_adi)}</td>
                            <td class="p-2.5 text-slate-400">${guvenliMetin(birlik)}</td>
                            <td class="p-2.5"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700">${guvenliMetin(o.irk)}</span></td>
                            <td class="p-2.5 font-bold text-amber-400">TY ${o.turnuva_yeri}</td>
                            <td class="p-2.5 font-mono font-bold text-slate-100">${(o.guc_puani || 0).toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center font-mono">${koc.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center font-mono">${manco.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center font-mono">${reis.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center">
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${kp === 'VAR' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}">${guvenliMetin(kp)}</span>
                            </td>
                            <td class="p-2.5 text-slate-400 text-xs">${tarih}</td>
                            <td class="p-2.5 text-center">
                                <div class="flex items-center justify-center gap-1.5" onclick="event.stopPropagation()">
                                    <button onclick="orduDuzenleModalAc(${o.id}, event)" title="Düzenle" class="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                                    </button>
                                    <button onclick="orduSil(${o.id}, event)" title="Sil" class="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                        <tr id="arsiv-detay-satir-${o.id}" class="hidden bg-slate-950/80 border-y border-slate-800">
                            <td colspan="13" class="p-3 text-xs">
                                <div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-emerald-400 font-bold flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5"></i> Taarruz Kadrosu:</span>
                                    ${detayAskerler || '<span class="text-slate-500">Piyade/Süvari detayı yok</span>'}
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('');
            } else {
                arsivGovde.innerHTML = `<tr><td colspan="13" class="p-8 text-center text-slate-500">Filtreye uygun arşiv kaydı bulunamadı.</td></tr>`;
            }
            lucide.createIcons();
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


 

 let trackedPlayer=null, trackingRevision=0, noteBusy=false;
 const pt=id=>document.getElementById(id);
 const fmt=n=>Number(n||0).toLocaleString('tr-TR');
 const safeNumber=n=>Number.isFinite(Number(n))?Number(n):0;
 const siege=(o,kind)=>{
   const d=o?.asker_verileri||{};
   const keys=kind==='manco'?['_manco','Manco','Mancınık','Trebüşe','Ateş Mancınığı']:['_koc','Koç','Koçbaşı'];
   for(const k of keys)if(d[k]!==undefined&&d[k]!==null)return safeNumber(d[k]);
   return 0;
 };
 const dateLabel=v=>{const d=new Date(v);return Number.isFinite(d.getTime())?d.toLocaleString('tr-TR'):'-';};
 function refreshPlayerList(){
   if(tab!=='arsiv'||!alive)return;
   const list=pt('pt-player-list');
   list.replaceChildren();
   for(const name of [...new Set(state.tumArsivKayitlari.map(o=>o.kullanici_adi).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'))){
     const opt=document.createElement('option');opt.value=name;list.appendChild(opt);
   }
 }
 function playerSummary(){
   if(!alive||!trackedPlayer)return;
   const rows=state.tumArsivKayitlari.filter(o=>o.kullanici_adi===trackedPlayer);
   pt('pt-name').textContent=trackedPlayer;
   pt('pt-stats').innerHTML=[['Kayıtlı ordu',rows.length],['Aktif ordu',rows.filter(o=>o.durum==='Aktif').length],['Toplam güç',rows.reduce((n,o)=>n+safeNumber(o.guc_puani),0)],['Toplam mancınık',rows.reduce((n,o)=>n+siege(o,'manco'),0)]].map(([label,n])=>'<div class="pt-stat"><span>'+label+'</span><strong>'+fmt(n)+'</strong></div>').join('');
   pt('pt-armies').innerHTML=rows.length?'<table><thead><tr><th>Köy</th><th>Koordinat</th><th>Durum</th><th>Güç</th><th>Koçbaşı</th><th>Mancınık</th><th>Son güncelleme</th></tr></thead><tbody>'+rows.map(o=>'<tr><td>'+guvenliMetin(o.koy_adi)+'</td><td>('+guvenliMetin(o.x_koordinat)+'|'+guvenliMetin(o.y_koordinat)+')</td><td>'+guvenliMetin(o.durum)+'</td><td>'+fmt(o.guc_puani)+'</td><td>'+fmt(siege(o,'koc'))+'</td><td>'+fmt(siege(o,'manco'))+'</td><td>'+guvenliMetin(dateLabel(o.son_guncelleme))+'</td></tr>').join('')+'</tbody></table>':'<p class="pt-muted">Bu tam adla güncel ordu kaydı bulunamadı. Eski kayıtlar ve notlar varsa aşağıda gösterilir.</p>';
 }
 function deltaCell(n){const c=n>0?'pt-up':n<0?'pt-down':'pt-flat';return '<span class="'+c+'">'+(n>0?'+':'')+fmt(n)+'</span>';}
 function renderPlayerHistory(rows){
   const groups=new Map();
   for(const row of rows){if(!groups.has(row.army_id))groups.set(row.army_id,[]);const g=groups.get(row.army_id);if(g.length<4)g.push(row);}
   if(!groups.size){pt('pt-history').textContent='Henüz kayıt geçmişi yok.';return;}
   const events={baseline:'Başlangıç kaydı',insert:'Yeni ordu',update:'Güncelleme',delete:'Silinen ordu'};
   const html=[...groups.entries()].map(([id,g])=>{
      const snap=g[0].snapshot||{},name=snap.koy_adi||'Ordu '+id;
      return '<div class="pt-history-card"><strong>'+guvenliMetin(name)+' ('+guvenliMetin(snap.x_koordinat)+'|'+guvenliMetin(snap.y_koordinat)+')</strong><div class="pt-scroll"><table><thead><tr><th>Tarih / işlem</th><th>Mancınık</th><th>Fark</th><th>Güç farkı</th></tr></thead><tbody>'+g.slice(0,3).map((r,i)=>{
        const cur=r.snapshot||{},prev=g[i+1]?.snapshot,canCompare=!!prev&&r.event_type==='update';
        return '<tr><td>'+guvenliMetin(dateLabel(r.recorded_at))+'<br>'+guvenliMetin(events[r.event_type]||r.event_type)+'</td><td>'+fmt(siege(cur,'manco'))+'</td><td>'+(canCompare?deltaCell(siege(cur,'manco')-siege(prev,'manco')):'—')+'</td><td>'+(canCompare?deltaCell(safeNumber(cur.guc_puani)-safeNumber(prev.guc_puani)):'—')+'</td></tr>';
      }).join('')+'</tbody></table></div></div>';
   }).join('');
   pt('pt-history').innerHTML=html+(rows.length===200?'<p class="pt-muted">Son 200 geçmiş kaydı gösteriliyor; daha eski kayıtlar bu görünümde yok.</p>':'');
 }
 async function loadPlayerTracking(){
   if(!alive||!trackedPlayer||tab!=='arsiv')return;
   const player=trackedPlayer,rev=++trackingRevision;
   pt('pt-history').textContent='Geçmiş yükleniyor...';pt('pt-notes').textContent='Notlar yükleniyor...';
   pt('pt-note-form').querySelector('button').disabled=true;
   try{
     const [history,notes]=await Promise.all([
       db.from('ordu_gecmisi').select('id,army_id,event_type,recorded_at,snapshot').eq('world_id',AKTIF_DUNYA.id).eq('player_name',player).order('id',{ascending:false}).limit(200),
       db.from('oyuncu_notlari').select('id,note_text,created_at').eq('world_id',AKTIF_DUNYA.id).eq('player_name',player).order('id',{ascending:false}).limit(50)
     ]);
     if(!alive||rev!==trackingRevision)return;
     if(history.error||notes.error)throw Error(history.error?.message||notes.error?.message);
     renderPlayerHistory(history.data||[]);
     const rows=notes.data||[];
     pt('pt-notes').innerHTML=rows.length?rows.map(n=>'<div class="pt-note"><time>'+guvenliMetin(dateLabel(n.created_at))+'</time><p>'+guvenliMetin(n.note_text)+'</p></div>').join('')+(rows.length===50?'<p class="pt-muted">Son 50 not gösteriliyor.</p>':''):'<p class="pt-muted">Henüz oyuncu notu yok.</p>';
     pt('pt-note-form').querySelector('button').disabled=noteBusy;
   }catch(err){
     if(!alive||rev!==trackingRevision)return;
     pt('pt-history').textContent='Geçmiş okunamadı. Veritabanı geçişini ve bağlantıyı kontrol et.';
     pt('pt-notes').textContent='Notlar okunamadı. Veritabanı geçişini ve bağlantıyı kontrol et.';
     console.warn('Oyuncu takibi:',err.message);
   }
 }
 function initPlayerTracking(){
   if(tab!=='arsiv')return;
   pt('pt-search').addEventListener('submit',e=>{
     e.preventDefault();
     if(noteBusy)return;
     const name=pt('pt-player').value.trim();
     if(!name)return;
     if(name!==trackedPlayer&&pt('pt-note').value.trim()&&!confirm('Kaydedilmemiş not silinsin mi?'))return;
     if(name!==trackedPlayer)pt('pt-note').value='';
     trackedPlayer=name;pt('pt-detail').hidden=false;pt('pt-message').textContent='';
     playerSummary();loadPlayerTracking();
   });
   pt('pt-note-form').addEventListener('submit',async e=>{
     e.preventDefault();
     if(!alive||!trackedPlayer||noteBusy)return;
     const note=pt('pt-note').value.trim(),player=trackedPlayer;
     if(!note||note.length>2000)return;
     noteBusy=true;const button=pt('pt-note-form').querySelector('button');button.disabled=true;
     try{
       const {error}=await db.from('oyuncu_notlari').insert({world_id:AKTIF_DUNYA.id,player_name:player,note_text:note});
       if(!alive)return;
       if(error)throw Error(error.message);
       pt('pt-note').value='';pt('pt-message').textContent='Not kaydedildi.';
       noteBusy=false;await loadPlayerTracking();
     }catch(err){if(alive){pt('pt-message').textContent='Not kaydedilemedi. '+err.message;button.disabled=false;}}
     finally{noteBusy=false;}
   });
 }

async function verileriYukle(){
 if(!alive)return false;
 const seq=++readSeq;
 try{
  const {data,error}=await db.from('ordular').select('*').eq('world_id',AKTIF_DUNYA.id).order('id',{ascending:false});
  if(!alive||seq!==readSeq)return false;
  if(error)throw Error(error.message);
  state.tumArsivKayitlari=(data||[]).filter(o=>Number.isSafeInteger(o.id)).map(o=>({...o, durum:o.durum==='Pasif'?'Pasif':'Aktif',asker_verileri:o.asker_verileri&&typeof o.asker_verileri==='object'?o.asker_verileri:{}}));
  for(const [id,key,values] of [['arsiv-filter-oyuncu','arsivFilterOyuncu',state.tumArsivKayitlari.map(o=>o.kullanici_adi)],['arsiv-filter-birlik','arsivFilterBirlik',state.tumArsivKayitlari.map(o=>o.asker_verileri._birlik||'-')]]){
    const select=document.getElementById(id);
    if(select){select.replaceChildren(new Option('Tümü','Tümü'));for(const v of [...new Set(values.filter(Boolean))])select.add(new Option(v,v));select.value=state[key];}
  }
  orduTablosunuCiz();arsivTablosunuCiz();refreshPlayerList();if(trackedPlayer){playerSummary();loadPlayerTracking();}return true;
 }catch(err){if(alive&&seq===readSeq){for(const id of ['ordu-tablo-govde','arsiv-tablo-govde']){const el=document.getElementById(id);if(el){el.innerHTML='<tr><td colspan="13" class="p-6 text-center">Kayıtlar alınamadı. Sayfayı yenile.</td></tr>';}}console.error('Ordular:',err.message);}return false;}
}

 const handlers={modalAc,modalKapat,modalOrduAc,askerAlanlariniGuncelle,koordSorgula,orduKaydet,kolonSirala,durumFiltrele,detaySatiriGoster,arsivDetayGoster,durumDegistir,orduSil,orduDuzenleModalAc,orduGuncelle,arsivFiltrele,arsivKolonSirala,arsivSayfaDegistir};
 for(const [name,fn] of Object.entries(handlers))window[name]=(...args)=>{if(alive)return fn(...args);};
 document.getElementById('tab-ordular').classList.toggle('hidden',tab==='arsiv');
 document.getElementById('tab-arsiv').classList.toggle('hidden',tab!=='arsiv');
 initPlayerTracking();lucide.createIcons();verileriYukle();haritayiIndirVeBellegeAl();
 return ()=>{alive=false;readSeq++;haritaYuklemeNo++;state.tumArsivKayitlari=[];state.HARITA_BELLEGI=Object.create(null);for(const name of Object.keys(handlers))delete window[name];root.replaceChildren();};
}};
})();