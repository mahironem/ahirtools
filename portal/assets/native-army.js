/* Native portal army and archive: shared authenticated client, no frame or second Auth. */
(function(){
"use strict";
const markup="<!-- 1. ORDULAR SEKMESİ -->\n            <section id=\"tab-ordular\" class=\"space-y-6\">\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Sütun başlıklarına tıklayarak sıralayabilir, Durum başlığından filtreleyebilirsiniz.</p>\n                    </div>\n                    <div class=\"flex items-center gap-3\">\n                        <button onclick=\"modalOrduAc()\" class=\"bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 text-xs sm:text-sm\">\n                            <i data-lucide=\"plus-circle\" class=\"w-4 h-4\"></i> Ordu Ekle\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/80 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th onclick=\"kolonSirala('koord')\" class=\"p-3 cursor-pointer hover:text-white transition\">Koord <span id=\"sort-icon-koord\"></span></th>\n                                    <th onclick=\"kolonSirala('kullanici_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Oyuncu <span id=\"sort-icon-kullanici_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('koy_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Köy <span id=\"sort-icon-koy_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('birlik')\" class=\"p-3 cursor-pointer hover:text-white transition\">Birlik <span id=\"sort-icon-birlik\"></span></th>\n                                    <th onclick=\"kolonSirala('irk')\" class=\"p-3 cursor-pointer hover:text-white transition\">Irk <span id=\"sort-icon-irk\"></span></th>\n                                    <th onclick=\"kolonSirala('turnuva_yeri')\" class=\"p-3 text-amber-400 cursor-pointer hover:text-amber-300 transition\">TY <span id=\"sort-icon-turnuva_yeri\"></span></th>\n                                    <th onclick=\"kolonSirala('guc_puani')\" class=\"p-3 font-bold text-slate-100 cursor-pointer hover:text-emerald-400 transition\">Güç <span id=\"sort-icon-guc_puani\"></span></th>\n                                    <th onclick=\"kolonSirala('koc')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Koç <span id=\"sort-icon-koc\"></span></th>\n                                    <th onclick=\"kolonSirala('manco')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Manco <span id=\"sort-icon-manco\"></span></th>\n                                    <th onclick=\"kolonSirala('reis')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Reis <span id=\"sort-icon-reis\"></span></th>\n                                    <th onclick=\"kolonSirala('kp')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">KP <span id=\"sort-icon-kp\"></span></th>\n                                    <th onclick=\"kolonSirala('son_guncelleme')\" class=\"p-3 cursor-pointer hover:text-white transition\">Son Güncelleme <span id=\"sort-icon-son_guncelleme\"></span></th>\n                                    <th class=\"p-3 text-center\">\n                                        <div class=\"inline-flex items-center gap-1 bg-slate-900 border border-slate-700 px-2 py-1 rounded-lg\">\n                                            <select onchange=\"durumFiltrele(this.value)\" id=\"select-durum-filtre\" class=\"bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer\">\n                                                <option value=\"Tümü\">Durum (Tümü)</option>\n                                                <option value=\"Aktif\">Yalnızca Aktif</option>\n                                                <option value=\"Pasif\">Yalnızca Pasif</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"ordu-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Ordular yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- 2. ORDU ARŞİVİ SEKMESİ -->\n            <section id=\"tab-arsiv\" class=\"hidden space-y-6\">\n<section id=\"player-tracking\" class=\"player-tracking\">\n <div class=\"pt-head\"><h2>Oyuncu Takibi</h2><p>Oyuncunun güncel orduları ve yönetim notları.</p></div>\n <form id=\"pt-search\" class=\"pt-search\">\n  <div class=\"pt-picker\"><label for=\"pt-player-select\">Oyuncu seç</label><select id=\"pt-player-select\"><option value=\"\">Oyuncu seçin…</option></select></div>\n  <div class=\"pt-picker\"><label for=\"pt-player\">Yazarak ara</label><input id=\"pt-player\" placeholder=\"Oyuncu adını yaz…\" maxlength=\"200\" autocomplete=\"off\"><div id=\"pt-player-suggestions\" class=\"pt-player-suggestions\" role=\"listbox\" aria-label=\"Oyuncu önerileri\" hidden></div></div>\n  <button type=\"submit\" class=\"button primary\">Oyuncuyu göster</button><button type=\"button\" id=\"pt-clear\" class=\"button subtle\">Seçimi temizle</button>\n </form>\n <div id=\"pt-detail\" hidden>\n  <h3 id=\"pt-name\" class=\"pt-player-name\"></h3>\n  <div id=\"pt-stats\" class=\"pt-stats\"></div>\n  <h3>Güncel orduları</h3><div id=\"pt-armies\"></div>\n  <div class=\"pt-notes-section\"><h3>Oyuncu notları</h3><form id=\"pt-note-form\"><label for=\"pt-note\" id=\"pt-note-label\">Yeni yönetim notu</label><textarea id=\"pt-note\" maxlength=\"2000\" rows=\"3\" required placeholder=\"Örn. Mancınık üretimini artırmasını istedim.\"></textarea><div class=\"pt-note-actions\"><button type=\"submit\" class=\"button primary\" id=\"pt-note-save\">Notu kaydet</button><button type=\"button\" id=\"pt-note-cancel\" class=\"button subtle\" hidden>Vazgeç</button></div></form><div id=\"pt-notes\" role=\"status\"></div><button type=\"button\" class=\"button subtle\" id=\"pt-older-notes\" hidden>Daha eski notları göster</button></div>\n </div>\n <p id=\"pt-message\" role=\"status\" class=\"pt-muted\"></p>\n</section>\n<div class=\"pt-archive-heading\"><h2 class=\"pt-list-heading\">Ordu arşivi kayıtları</h2><p id=\"pt-archive-scope\">Tüm oyuncuların geçmiş kayıtları</p></div>\n\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Koordinat, köy ve diğer sütunlardan seçim yaparak geçmiş kayıtları karşılaştırabilirsin.</p>\n                    </div>\n                    <div class=\"flex items-center gap-2\">\n                        <button onclick=\"arsivSayfaDegistir(-1)\" id=\"btn-arsiv-prev\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            &larr; Önceki\n                        </button>\n                        <span id=\"arsiv-sayfa-bilgi\" class=\"text-xs font-mono text-emerald-400 px-2\">Sayfa 1 / 1</span>\n                        <button onclick=\"arsivSayfaDegistir(1)\" id=\"btn-arsiv-next\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            Sonraki &rarr;\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table id=\"arsiv-kayit-tablosu\" class=\"w-full text-left text-slate-300\"><colgroup><col style=\"width:8.3673%\"><col style=\"width:11.4286%\"><col style=\"width:11.4286%\"><col style=\"width:7.5510%\"><col style=\"width:7.4490%\"><col style=\"width:4.2857%\"><col style=\"width:8.7755%\"><col style=\"width:5.6122%\"><col style=\"width:6.5306%\"><col style=\"width:5.0000%\"><col style=\"width:5.9184%\"><col style=\"width:9.7959%\"><col style=\"width:7.8571%\"></colgroup>\n                            <thead class=\"bg-slate-950/90 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">KOORD</span>\n                                            <select onchange=\"arsivFiltrele('koord', this.value)\" id=\"arsiv-filter-koord\" aria-label=\"Koordinat filtresi\" class=\"w-full\"><option value=\"\">Tümü</option></select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">OYUNCU</span>\n                                            <select onchange=\"arsivFiltrele('oyuncu', this.value)\" id=\"arsiv-filter-oyuncu\" aria-label=\"Oyuncu filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">KÖY</span>\n                                            <select onchange=\"arsivFiltrele('koy', this.value)\" id=\"arsiv-filter-koy\" aria-label=\"Köy filtresi\" class=\"w-full\"><option value=\"\">Tümü</option></select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">BİRLİK</span>\n                                            <select onchange=\"arsivFiltrele('birlik', this.value)\" id=\"arsiv-filter-birlik\" aria-label=\"Birlik filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">IRK</span>\n                                            <select onchange=\"arsivFiltrele('irk', this.value)\" id=\"arsiv-filter-irk\" aria-label=\"Irk filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"Galya\">Galya</option>\n                                                <option value=\"Roma\">Roma</option>\n                                                <option value=\"Cermen\">Cermen</option>\n                                                <option value=\"Hun\">Hun</option>\n                                                <option value=\"Mısır\">Mısır</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('turnuva_yeri')\" class=\"p-2.5 align-top cursor-pointer hover:text-amber-300 transition text-amber-400 font-bold\">\n                                        <span class=\"block pt-1\">TY <span id=\"arsiv-sort-turnuva_yeri\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('guc_puani')\" class=\"p-2.5 align-top cursor-pointer hover:text-emerald-300 transition text-slate-100 font-bold\">\n                                        <span class=\"block pt-1\">GÜÇ <span id=\"arsiv-sort-guc_puani\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('koc')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KOÇ <span id=\"arsiv-sort-koc\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('manco')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">MANCO <span id=\"arsiv-sort-manco\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('reis')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">REİS <span id=\"arsiv-sort-reis\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top text-center\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200 block\">KP</span>\n                                            <select onchange=\"arsivFiltrele('kp', this.value)\" id=\"arsiv-filter-kp\" aria-label=\"KP filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"VAR\">VAR</option>\n                                                <option value=\"YOK\">YOK</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('son_guncelleme')\" class=\"p-2.5 align-top cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KAYIT<br>TARİHİ <span id=\"arsiv-sort-son_guncelleme\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top text-center\">\n                                        <span class=\"block pt-1\">İŞLEM</span>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"arsiv-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Arşiv yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- MODAL 1: YENİ ORDU EKLE -->\n    <div id=\"modal-ordu\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"team-army-modal-dialog bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"shield-plus\" class=\"w-5 h-5 text-emerald-400\"></i> Yeni Köy & Ordu Ekle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <div class=\"team-army-coordinates-grid grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">X</label>\n                    <input type=\"number\" id=\"m-ordu-x\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"50\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">Y</label>\n                    <input type=\"number\" id=\"m-ordu-y\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"-20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">Turnuva</label>\n                    <input type=\"number\" id=\"m-ordu-ty\" min=\"0\" max=\"20\" value=\"0\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-amber-400 font-bold outline-none focus:border-amber-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                    <select id=\"m-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white\">\n                        <option value=\"YOK\" selected>YOK</option>\n                        <option value=\"VAR\">VAR</option>\n                    </select>\n                </div>\n            </div>\n\n            <div class=\"grid grid-cols-3 gap-3\">\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                    <input type=\"text\" id=\"m-ordu-koy\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu Adı</label>\n                    <input type=\"text\" id=\"m-ordu-nick\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                    <input type=\"text\" id=\"m-ordu-birlik\" placeholder=\"Birlik Adı\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n            </div>\n\n            <input type=\"hidden\" id=\"m-ordu-irk\" value=\"Galya\">\n\n            <div class=\"border-t border-slate-800 pt-3\">\n                <span id=\"asker-baslik-etiket\" class=\"block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2\">Galya Saldırı Kadrosu</span>\n                <div id=\"asker-input-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n            </div>\n\n            <button type=\"button\" onclick=\"orduKaydet()\" class=\"w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-500/20\">\n                Orduyu Veritabanına Kaydet\n            </button>\n        </div>\n    </div>\n\n    <!-- MODAL 2: ORDU DÜZENLEME MODALI -->\n    <div id=\"modal-ordu-duzenle\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"team-army-modal-dialog bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"edit-3\" class=\"w-5 h-5 text-amber-400\"></i> Ordu Kaydını Düzenle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu-duzenle')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"orduGuncelle(event)\" class=\"space-y-4\">\n                <input type=\"hidden\" id=\"edit-ordu-id\">\n                <input type=\"hidden\" id=\"edit-ordu-irk\">\n\n                <div class=\"grid grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">X</label>\n                        <input type=\"number\" id=\"edit-ordu-x\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">Y</label>\n                        <input type=\"number\" id=\"edit-ordu-y\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">Turnuva</label>\n                        <input type=\"number\" id=\"edit-ordu-ty\" min=\"0\" max=\"20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-amber-400 font-bold\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                        <select id=\"edit-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white\">\n                            <option value=\"YOK\">YOK</option>\n                            <option value=\"VAR\">VAR</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                        <input type=\"text\" id=\"edit-ordu-koy\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu</label>\n                        <input type=\"text\" id=\"edit-ordu-nick\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                        <input type=\"text\" id=\"edit-ordu-birlik\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                </div>\n\n                <div class=\"border-t border-slate-800 pt-3\">\n                    <span id=\"edit-asker-baslik\" class=\"block text-xs font-bold text-amber-400 uppercase tracking-wider mb-2\">Asker Kadrosunu Güncelle</span>\n                    <div id=\"edit-asker-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-500/20\">\n                    Değişiklikleri Kaydet\n                </button>\n            </form>\n        </div>\n    </div>\n\n    ";
const css="#portal-native-army{--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;color:var(--text);min-width:0}html[data-theme=light] #portal-native-army{--army-amber:#9a5800;--army-rose:#be123c;--army-indigo:#4338ca}#portal-native-army table{width:100%;border-collapse:collapse;white-space:nowrap}#portal-native-army table td,#portal-native-army table th{border-bottom:1px solid var(--line)}#portal-native-army input,#portal-native-army select,#portal-native-army textarea{font:inherit;color:var(--text);background:var(--panel);box-sizing:border-box;min-width:0}#portal-native-army select option{background:var(--panel);color:var(--text)}#portal-native-army input:focus,#portal-native-army select:focus{outline:1px solid var(--accent)}#portal-native-army button{font-family:inherit}#portal-native-army .bg-emerald-500,#portal-native-army .bg-amber-500{color:#081b17}#portal-native-army [id^=modal-]>div{max-height:90vh;overflow-y:auto}#portal-native-army .army-map-label{color:var(--muted);font-size:12px;margin:0 0 14px}#portal-native-army .army-map-dot{display:none}#portal-native-army .army-table-wrap{min-width:0}#portal-native-army p{margin-top:0}#portal-native-army svg{vertical-align:middle}#portal-native-army .space-y-6 > * + *{margin-top:24px}#portal-native-army .flex{display:flex}#portal-native-army .flex-col{flex-direction:column}@media(min-width:640px){#portal-native-army .sm\\:flex-row{flex-direction:row}}@media(min-width:640px){#portal-native-army .sm\\:items-center{align-items:center}}#portal-native-army .justify-between{justify-content:space-between}#portal-native-army .gap-4{gap:16px}#portal-native-army .text-xs{font-size:12px}@media(min-width:640px){#portal-native-army .sm\\:text-sm{font-size:13px}}#portal-native-army .text-slate-400{color:var(--muted)}#portal-native-army .mt-0\\.5{margin-top:2px}#portal-native-army .items-center{align-items:center}#portal-native-army .gap-3{gap:12px}#portal-native-army .bg-emerald-500{background-color:#10b981}#portal-native-army .hover\\:bg-emerald-600:hover{background-color:#059669}#portal-native-army .text-slate-950{color:#071e17}#portal-native-army .font-bold{font-weight:700}#portal-native-army .px-4{padding-inline:16px}#portal-native-army .py-2\\.5{padding-block:10px}#portal-native-army .rounded-xl{border-radius:12px}#portal-native-army .transition{transition:background .15s,color .15s,border-color .15s}#portal-native-army .gap-2{gap:8px}#portal-native-army .shadow-lg{box-shadow:var(--shadow)}#portal-native-army .w-4{width:16px}#portal-native-army .h-4{height:16px}#portal-native-army .bg-slate-900{background-color:var(--panel)}#portal-native-army .border{border:1px solid var(--line)}#portal-native-army .border-slate-800{border-color:var(--line)}#portal-native-army .rounded-2xl{border-radius:16px}#portal-native-army .overflow-hidden{overflow:hidden}#portal-native-army .shadow-xl{box-shadow:var(--shadow)}#portal-native-army .overflow-x-auto{overflow-x:auto}#portal-native-army .w-full{width:100%}#portal-native-army .text-left{text-align:left}#portal-native-army .text-slate-300{color:var(--text)}#portal-native-army .bg-slate-950\\/80{background-color:color-mix(in srgb,var(--bg) 80%,transparent)}#portal-native-army .uppercase{text-transform:uppercase}#portal-native-army .tracking-wider{letter-spacing:.04em}#portal-native-army .border-b{border-bottom:1px solid var(--line)}#portal-native-army .text-\\[10px\\]{font-size:10px}@media(min-width:640px){#portal-native-army .sm\\:text-\\[11px\\]{font-size:11px}}#portal-native-army .select-none{user-select:none}#portal-native-army .p-3{padding:12px}#portal-native-army .cursor-pointer{cursor:pointer}#portal-native-army .hover\\:text-white:hover{color:var(--text)}#portal-native-army .text-amber-400{color:var(--army-amber)}#portal-native-army .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-army .text-slate-100{color:var(--text)}#portal-native-army .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-army .text-center{text-align:center}#portal-native-army .inline-flex{display:inline-flex}#portal-native-army .gap-1{gap:4px}#portal-native-army .border-slate-700{border-color:var(--line)}#portal-native-army .px-2{padding-inline:8px}#portal-native-army .py-1{padding-block:4px}#portal-native-army .rounded-lg{border-radius:9px}#portal-native-army .bg-transparent{background-color:transparent}#portal-native-army .text-slate-200{color:var(--text)}#portal-native-army .outline-none{outline:none}#portal-native-army .font-medium{font-weight:500}#portal-native-army .p-8{padding:32px}#portal-native-army .text-slate-500{color:var(--muted2)}#portal-native-army .hidden{display:none!important}#portal-native-army .px-3{padding-inline:12px}#portal-native-army .py-1\\.5{padding-block:6px}#portal-native-army .bg-slate-800{background-color:var(--panel2)}#portal-native-army .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-army .text-white{color:var(--text)}#portal-native-army .font-semibold{font-weight:600}#portal-native-army .disabled\\:opacity-40:disabled{opacity:.4}#portal-native-army .disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}#portal-native-army .font-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}#portal-native-army .text-emerald-400{color:var(--accent)}#portal-native-army .bg-slate-950\\/90{background-color:color-mix(in srgb,var(--bg) 90%,transparent)}#portal-native-army .p-2\\.5{padding:10px}#portal-native-army .align-top{vertical-align:top}#portal-native-army .min-w-\\[110px\\]{min-width:110px}#portal-native-army .space-y-1 > * + *{margin-top:4px}#portal-native-army .rounded{border-radius:4px}#portal-native-army .px-1\\.5{padding-inline:6px}#portal-native-army .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-army .min-w-\\[130px\\]{min-width:130px}#portal-native-army .px-1{padding-inline:4px}#portal-native-army .min-w-\\[100px\\]{min-width:100px}#portal-native-army .min-w-\\[90px\\]{min-width:90px}#portal-native-army .block{display:block}#portal-native-army .pt-1{padding-top:4px}#portal-native-army .hover\\:text-emerald-300:hover{color:var(--accent)}#portal-native-army .fixed{position:fixed}#portal-native-army .inset-0{inset:0}#portal-native-army .bg-black\\/80{background-color:color-mix(in srgb,#000 80%,transparent)}#portal-native-army .backdrop-blur-sm{backdrop-filter:blur(4px)}#portal-native-army .z-50{z-index:90}#portal-native-army .justify-center{justify-content:center}#portal-native-army .p-4{padding:16px}#portal-native-army .overflow-y-auto{overflow-y:auto}#portal-native-army .max-w-xl{max-width:36rem}#portal-native-army .p-6{padding:24px}#portal-native-army .space-y-5 > * + *{margin-top:20px}#portal-native-army .my-8{margin-block:32px}#portal-native-army .shadow-2xl{box-shadow:var(--shadow)}#portal-native-army .pb-3{padding-bottom:12px}#portal-native-army .text-lg{font-size:18px}#portal-native-army .w-5{width:20px}#portal-native-army .h-5{height:20px}#portal-native-army .grid{display:grid}#portal-native-army .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:640px){#portal-native-army .sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}#portal-native-army .bg-slate-950{background-color:var(--bg)}#portal-native-army .border-slate-800\\/80{border-color:var(--line)}#portal-native-army .text-\\[11px\\]{font-size:11px}#portal-native-army .mb-1{margin-bottom:4px}#portal-native-army .py-2{padding-block:8px}#portal-native-army .text-sm{font-size:13px}#portal-native-army .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-army .text-indigo-400{color:var(--army-indigo)}#portal-native-army .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}#portal-native-army .border-t{border-top:1px solid var(--line)}#portal-native-army .pt-3{padding-top:12px}#portal-native-army .mb-2{margin-bottom:8px}#portal-native-army .gap-2\\.5{gap:10px}#portal-native-army .py-3\\.5{padding-block:14px}#portal-native-army .space-y-4 > * + *{margin-top:16px}#portal-native-army .grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}#portal-native-army .p-2{padding:8px}#portal-native-army .bg-amber-500{background-color:#f59e0b}#portal-native-army .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-army .mb-0\\.5{margin-bottom:2px}#portal-native-army .truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#portal-native-army .px-2\\.5{padding-inline:10px}#portal-native-army .rounded-md{border-radius:6px}#portal-native-army .hover\\:bg-slate-800\\/60:hover{background-color:var(--panel2)}#portal-native-army .py-0\\.5{padding-block:2px}#portal-native-army .border-y{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#portal-native-army .flex-wrap{flex-wrap:wrap}#portal-native-army .w-3\\.5{width:14px}#portal-native-army .h-3\\.5{height:14px}#portal-native-army .gap-1\\.5{gap:6px}#portal-native-army .p-1\\.5{padding:6px}#portal-native-army .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-army .text-rose-400{color:var(--army-rose)}#portal-native-army .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-army .bg-emerald-500\\/20{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-army .border-emerald-500\\/30{border-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .bg-rose-500\\/20{background-color:color-mix(in srgb,#e11d48 20%,transparent)}#portal-native-army .border-rose-500\\/30{border-color:color-mix(in srgb,#e11d48 30%,transparent)}#portal-native-army .hover\\:bg-rose-500\\/30:hover{background-color:color-mix(in srgb,#e11d48 30%,transparent)}\n#portal-native-army .divide-y > * + *{border-top:1px solid var(--line)}\n#portal-native-army .player-tracking{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px;display:grid;gap:16px;min-width:0}#portal-native-army .player-tracking [hidden]{display:none!important}#portal-native-army .player-tracking h2,#portal-native-army .pt-list-heading{font-size:20px;margin:0 0 8px;font-weight:750}#portal-native-army .player-tracking h3{font-size:15px;margin:16px 0 8px}#portal-native-army .pt-head p,#portal-native-army .pt-muted{font-size:13px;color:var(--muted);line-height:1.5}#portal-native-army .pt-search label{font-size:13px;font-weight:600;display:block;margin-bottom:6px}#portal-native-army .pt-inputrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#portal-native-army .player-tracking input,#portal-native-army .player-tracking textarea{border:1px solid var(--line);border-radius:9px;padding:10px;background:var(--bg);width:100%;font:inherit}#portal-native-army .pt-inputrow input{max-width:380px}#portal-native-army .pt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}#portal-native-army .pt-stat{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--panel2);display:grid;gap:5px}#portal-native-army .pt-stat strong{font-size:19px;color:var(--accent)}#portal-native-army .pt-stat span{font-size:12px;color:var(--muted)}#portal-native-army .pt-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px}#portal-native-army .pt-scroll{overflow-x:auto}#portal-native-army .pt-scroll th,#portal-native-army .pt-scroll td{padding:9px;text-align:left;font-size:12px}#portal-native-army .pt-history-card,#portal-native-army .pt-note{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:11px;margin:8px 0;font-size:13px;overflow-wrap:anywhere}#portal-native-army .pt-history-card p,#portal-native-army .pt-note p{white-space:pre-wrap;margin:6px 0}#portal-native-army .pt-note time,#portal-native-army .pt-history-card time{color:var(--muted);font-size:11px}#portal-native-army .pt-up{color:var(--accent)}#portal-native-army .pt-down{color:var(--army-rose)}#portal-native-army .pt-flat{color:var(--army-amber)}#portal-native-army #pt-note-form{display:grid;gap:8px}#portal-native-army #pt-note-form button{justify-self:start}#portal-native-army .pt-history-card table{white-space:normal}#portal-native-army .pt-history-card td,#portal-native-army .pt-history-card th{padding:6px;font-size:11px;text-align:left}@media(max-width:850px){#portal-native-army .pt-grid{grid-template-columns:1fr}#portal-native-army .pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}\n/* Readable archive and player tracking, in both portal themes. */\n#portal-native-army #tab-arsiv{font-size:14px;line-height:1.5;--pt-secondary:#c2d0e2}\nhtml[data-theme=light] #portal-native-army #tab-arsiv{--pt-secondary:#43536a}\n#portal-native-army #tab-arsiv .player-tracking{padding:18px;gap:14px}\n#portal-native-army #tab-arsiv h2{font-size:20px;color:var(--text);font-weight:750}\n#portal-native-army #tab-arsiv h3{font-size:17px;color:var(--text);margin:16px 0 9px}\n#portal-native-army #tab-arsiv .pt-player-name{font-size:19px}\n#portal-native-army #tab-arsiv p,#portal-native-army #tab-arsiv .pt-muted,#portal-native-army #tab-arsiv .text-slate-400,#portal-native-army #tab-arsiv .text-slate-500{color:var(--pt-secondary);font-size:14px;line-height:1.55}\n#portal-native-army #tab-arsiv .pt-search{display:flex;align-items:end;flex-wrap:wrap;gap:12px}\n#portal-native-army #tab-arsiv .pt-picker{flex:1 1 225px;max-width:350px;min-width:0}\n#portal-native-army #tab-arsiv .pt-picker label,#portal-native-army #tab-arsiv #pt-note-form label{font-size:14px;color:var(--text);font-weight:650}\n#portal-native-army #tab-arsiv select,#portal-native-army #tab-arsiv input:not([type=checkbox]),#portal-native-army #tab-arsiv textarea{font-size:14px;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 12px;min-height:36px;width:100%}\n#portal-native-army #tab-arsiv select option{font-size:14px;color:var(--text);background:var(--panel)}\n#portal-native-army #tab-arsiv button{font-size:13px;min-height:36px;font-weight:650}\n#portal-native-army #tab-arsiv .pt-stats{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n#portal-native-army #tab-arsiv .pt-stat{padding:12px}\n#portal-native-army #tab-arsiv .pt-stat span{font-size:14px;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv .pt-stat strong{font-size:22px;font-variant-numeric:tabular-nums}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-card{width:900px;max-width:100%;box-sizing:border-box;padding:10px;margin:9px 0;border:1px solid var(--line);border-radius:12px;background:var(--panel2);min-width:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-head strong{font-size:14px;color:var(--text)}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-meta{color:var(--pt-secondary);font-size:13px}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table{border-collapse:separate;border-spacing:0;table-layout:fixed;width:100%;min-width:820px;box-sizing:border-box;white-space:normal;border:1px solid var(--line);border-radius:9px;overflow:hidden}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th,#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{box-sizing:border-box;min-width:0;width:10%;padding:6px 3px;text-align:center;border-right:1px solid var(--line)}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th:last-child,#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td:last-child{border-right:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th{background:var(--bg);font-size:13px;color:var(--text);font-weight:650}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;border-bottom:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table img{display:block;width:30px;height:30px;object-fit:contain;margin:0 auto 6px;image-rendering:auto}\n#portal-native-army #tab-arsiv .pt-notes-section{margin-top:16px;border-top:1px solid var(--line);padding-top:8px}\n#portal-native-army #tab-arsiv .pt-note{padding:12px;font-size:14px}\n#portal-native-army #tab-arsiv .pt-note time{font-size:13px;font-weight:650;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv .pt-note p{color:var(--text);font-size:14px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) th{font-size:14px;color:var(--text);padding:8px 7px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) td{font-size:14px;padding:8px 7px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) select{font-size:14px;min-width:90px;padding:7px 6px;min-height:36px}\n#portal-native-army #tab-arsiv .pt-list-heading{margin-top:24px}\n#portal-native-army #tab-arsiv .pt-archive-heading p{margin:0 0 8px}\n#portal-native-army #tab-arsiv .pt-note [hidden],#portal-native-army #tab-arsiv #pt-older-notes[hidden]{display:none!important}\n@media(max-width:850px){#portal-native-army #tab-arsiv .pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}#portal-native-army #tab-arsiv .player-tracking{padding:16px}}\n\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th{font-size:12px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{font-size:16px;overflow-wrap:anywhere}\n#portal-native-army #tab-arsiv .pt-note-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n#portal-native-army #tab-arsiv .pt-note-actions [hidden]{display:none!important}\n#portal-native-army #tab-arsiv .pt-note-header{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}\n#portal-native-army #tab-arsiv .pt-note-header button{font-size:13px;min-height:32px;padding:5px 10px}\n#portal-native-army #tab-arsiv .pt-delete-note{color:var(--army-rose)}\n\n/* Archive records: content-sized columns, vertically stacked filter controls. */\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu{width:100%;min-width:990px;table-layout:fixed;white-space:normal;border-collapse:collapse}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu th,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td{box-sizing:border-box;min-width:0;padding:8px 5px;vertical-align:middle;font-size:14px;line-height:1.35}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu th{vertical-align:top;font-size:12px;letter-spacing:0;white-space:normal;text-align:center}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-filter-head{display:flex;flex-direction:column;align-items:stretch;gap:5px;width:100%;min-width:0}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-filter-head>span{display:block;min-height:16px;line-height:16px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu select{display:block;width:100%;max-width:100%;min-width:0;min-height:29px;height:29px;margin:0;padding:3px 4px;font-size:12px;font-weight:500;box-sizing:border-box;text-overflow:ellipsis;border-radius:6px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu select:disabled{opacity:1;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(1),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(n+5){text-align:center}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(2),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(3),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(4){overflow-wrap:anywhere;word-break:normal}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(1),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(n+6):nth-child(-n+11){white-space:nowrap;font-variant-numeric:tabular-nums;font-size:13px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(5)>span,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(11)>span{display:inline-block;max-width:100%;padding:2px 5px;font-size:11px;overflow-wrap:anywhere;box-sizing:border-box}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(12){font-size:12px;line-height:1.4;white-space:nowrap}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-date,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-time{display:block}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(13)>div{gap:4px;flex-wrap:nowrap}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(13) button{padding:4px;min-height:29px;min-width:28px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td[colspan]{white-space:normal;text-align:left;padding:12px}\n\n/* Identical army card sizes; keep the familiar ten-slot row on narrow screens. */\n#portal-native-army #tab-arsiv #pt-armies{min-width:0;max-width:100%}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-card .pt-scroll{width:100%;max-width:100%;min-width:0;overflow-x:auto}\n\n/* The expanded army row uses exactly the same card as player tracking. */\n#portal-native-army #tab-ordular{--pt-secondary:#c2d0e2}\nhtml[data-theme=light] #portal-native-army #tab-ordular{--pt-secondary:#43536a}\n#portal-native-army #tab-ordular .pt-expanded-army{min-width:0;max-width:100%;white-space:normal}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-card{width:648px;max-width:100%;margin:0;padding:7px;border-radius:10px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th,#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{vertical-align:middle}\n\n/* Compact expanded rows only: 648px, 20% larger than the previous 540px card. */\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-head{gap:6px;margin-bottom:5px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-head strong{font-size:14.4px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-meta{font-size:13.2px;line-height:1.35}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table{width:100%;min-width:624px;border-radius:7px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th,#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{padding:5px 2.4px;line-height:1.25}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th{font-size:12px;font-weight:600;overflow-wrap:anywhere}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{font-size:14.4px;overflow-wrap:anywhere}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table img{width:21.6px;height:21.6px;margin:0 auto 4px}\n";
window.AhirNativeArmy={mount(root,db,AKTIF_DUNYA,tab,options={}){
 let alive=true,readSeq=0,haritaYuklemeNo=0,teamVillageSort='map',managerArmyCoordKey=null,personalArmyCoordKey=null,personalArmyRecord=null;
 const groupCanEdit=options.canEdit||(()=>true),teamMode=options.teamMode===true,combinedArmyView=options.combinedArmyView===true;
 const TEAM_TRIBES={1:{name:'Roma',id:'romans'},2:{name:'Cermen',id:'teutons'},3:{name:'Galya',id:'gauls'},6:{name:'Mısır',id:'egyptians'},7:{name:'Hun',id:'huns'}};
 const HARITA_CACHE_KEY='ahir_harita_supabase_'+AKTIF_DUNYA.id+'_v1';
  const state={HARITA_BELLEGI:Object.create(null),HARITA_KAYDI:null,acikDetayId:null,acikArsivDetayId:null,tumArsivKayitlari:[],gecmisKayitlari:[],arsivSayfa:1,sayfaBasiKayit:50,aktifSortKolon:'guc_puani',aktifSortYon:'desc',durumFiltresi:'Tümü',teamRoleFilter:'Tümü',arsivFilterKoord:'',arsivFilterOyuncu:'Tümü',arsivFilterKoy:'',arsivFilterBirlik:'Tümü',arsivFilterIrk:'Tümü',arsivFilterKP:'Tümü',arsivSortKolon:'son_guncelleme',arsivSortYon:'desc'};
 const selectedHistory=new Set();let filteredHistory=[];
 root.innerHTML='<div id="portal-native-army"><p id="map-status-text" class="army-map-label" aria-live="polite">Harita yükleniyor...</p><span id="map-status-dot" class="army-map-dot"></span>'+markup+'</div>';
 if(tab==='arsiv'&&!teamMode){
  root.querySelector('#pt-name')?.remove();root.querySelector('#pt-stats')?.remove();
  const table=root.querySelector('#arsiv-kayit-tablosu'),attack=table?.querySelector('#arsiv-sort-guc_puani')?.closest('th');
  if(attack){
   table.classList.add('personal-archive-powers');
   attack.querySelector('span').innerHTML='SALDIRI<br>GÜCÜ <span id="arsiv-sort-guc_puani"></span>';
   const defense=document.createElement('th');defense.className=attack.className;defense.innerHTML='<span class="block pt-1">SAVUNMA<br>GÜCÜ <span id="arsiv-sort-defense_power"></span></span>';defense.onclick=()=>arsivKolonSirala('defense_power');attack.after(defense);
   table.querySelector('colgroup')?.remove();
   const selectHead=document.createElement('th');selectHead.textContent='SEÇ';selectHead.className='p-2.5 text-center';table.querySelector('thead tr').prepend(selectHead);
   const bulk=document.createElement('div');bulk.className='history-bulk-actions';bulk.innerHTML='<button type="button" id="history-select-filtered" title="Geçerli filtrelere uyan tüm kayıtları seç">Tümünü seç</button><button type="button" id="history-clear-selection" disabled>Seçimi temizle</button><span id="history-selection-count" aria-live="polite">0 kayıt seçildi</span><button type="button" id="history-delete-selected" disabled>Seçilenleri sil</button><span id="history-selection-message" role="status"></span>';root.querySelector('.pt-archive-heading').after(bulk);
   const bulkStyle=document.createElement('style');bulkStyle.textContent='#portal-native-army .history-bulk-actions{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:16px 0;color:var(--muted);font-size:13px}#portal-native-army .history-bulk-actions button{padding:8px 11px;border:1px solid var(--line);border-radius:8px;background:var(--panel);color:var(--text);font:inherit;cursor:pointer}#portal-native-army .history-bulk-actions button:disabled{opacity:.45;cursor:not-allowed}#portal-native-army .history-bulk-actions #history-delete-selected:not(:disabled){color:#fb7185;border-color:#9f3451}#portal-native-army .history-bulk-actions #history-selection-message{color:#fb7185}#portal-native-army .history-select-cell input{width:17px;height:17px;accent-color:#10b981;cursor:pointer}';root.append(bulkStyle);
   const style=document.createElement('style');style.textContent='#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers{min-width:1250px;table-layout:auto}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers th:nth-child(8),#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers th:nth-child(9){min-width:105px}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers td:nth-child(8){color:#fb923c}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers td:nth-child(9){color:#60a5fa}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers td:nth-child(14){font-size:12px;line-height:1.4;white-space:nowrap}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers td:nth-child(15)>div{display:flex;gap:4px;justify-content:center;flex-wrap:nowrap}#portal-native-army #arsiv-kayit-tablosu.personal-archive-powers td:nth-child(15) button{padding:4px;min-height:29px;min-width:28px}';root.append(style);
  }
 }
 if(!teamMode){
  const equipment=(prefix)=>`<div class="personal-equipment"><label>Pabuç <select id="${prefix}-boots"><option value="0">%0</option><option value="25">%25</option><option value="50">%50</option><option value="75">%75</option></select></label><label>Sancak <select id="${prefix}-standard"><option value="0">%0</option><option value="15">%15</option><option value="20">%20</option><option value="25">%25</option></select></label></div>`;
  for(const [modal,prefix,anchor] of [['modal-ordu','m-ordu','asker-baslik-etiket'],['modal-ordu-duzenle','edit-ordu','edit-asker-baslik']]){const el=root.querySelector('#'+modal+' #'+anchor);if(el)el.parentElement.insertAdjacentHTML('beforebegin',equipment(prefix));}
  const st=document.createElement('style');st.textContent='.personal-equipment{display:flex;gap:12px;flex-wrap:wrap}.personal-equipment label{display:grid;gap:4px;color:var(--muted);font-size:12px}.personal-equipment select{width:100px;padding:7px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text)}#tab-ordular .personal-equipment-table{min-width:1200px!important;max-width:none!important}#tab-ordular .personal-equipment-table th:nth-child(9),#tab-ordular .personal-equipment-table td:nth-child(9),#tab-ordular .personal-equipment-table th:nth-child(10),#tab-ordular .personal-equipment-table td:nth-child(10){width:65px!important;text-align:center}#tab-ordular .personal-equipment-table th:nth-child(13),#tab-ordular .personal-equipment-table td:nth-child(13){width:100px!important}';root.append(st);
 }

  if((teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview){
   const armyTab=root.querySelector('#tab-ordular'),table=armyTab?.querySelector('table');
   if(table){
    const attackHeader=[...table.querySelectorAll('thead th')].find(th=>th.textContent.trim().startsWith('Güç'));
    if(attackHeader){attackHeader.innerHTML='<span>Saldırı</span><span>gücü</span><span id="sort-icon-guc_puani"></span>';attackHeader.classList.add('team-stacked-heading');attackHeader.setAttribute('aria-label','Saldırı gücü');const defenseHeader=document.createElement('th');defenseHeader.className=attackHeader.className;defenseHeader.innerHTML='<span>Savunma</span><span>gücü</span><span id="sort-icon-team_defense_power"></span>';defenseHeader.setAttribute('aria-label','Savunma gücü');defenseHeader.onclick=()=>kolonSirala('team_defense_power');attackHeader.after(defenseHeader);}
    const updatedHeader=[...table.querySelectorAll('thead th')].find(th=>th.querySelector('#sort-icon-son_guncelleme'));
     if(updatedHeader){updatedHeader.innerHTML='<span>Son</span><span>güncelleme</span><span id="sort-icon-son_guncelleme"></span>';updatedHeader.classList.add('team-stacked-heading');const roleHeader=document.createElement('th');roleHeader.className='p-3 text-center';roleHeader.textContent='Tür';updatedHeader.after(roleHeader);}
      const armyHeaders=[...table.querySelectorAll('thead th')];if(armyHeaders.length>=15){table.classList.add('team-authorized-army-table');armyHeaders[0].innerHTML='OYUNCU / KÖY <span id="sort-icon-koord"></span>';armyHeaders[0].setAttribute('aria-label','Oyuncu, koordinat ve köy');[armyHeaders[1],armyHeaders[2],armyHeaders[5]].forEach(th=>th.remove());const loadingCell=table.querySelector('#ordu-tablo-govde td[colspan]');if(loadingCell)loadingCell.colSpan=12;}
      const statusFilter=table.querySelector('#select-durum-filtre');if(statusFilter){const filterBox=statusFilter.parentElement;filterBox.classList.add('team-status-filter-box');const label=document.createElement('span');label.className='team-status-filter-label';label.textContent='Durum';filterBox.prepend(label);if(statusFilter.options.length>=3){statusFilter.options[0].textContent='Tümü';statusFilter.options[1].textContent='Aktif';statusFilter.options[2].textContent='Pasif';}}
    const wrapper=table.parentElement,panel=wrapper?.parentElement;
     if(wrapper&&panel){wrapper.style.width='100%';wrapper.style.maxWidth='100%';wrapper.style.overflowX='auto';wrapper.style.overscrollBehaviorX='contain';panel.style.width='100%';panel.style.maxWidth='100%';panel.style.overflow='hidden';table.style.width='100%';table.style.minWidth='1084px';table.style.tableLayout='fixed';table.style.fontSize='13px';panel.parentElement.style.width='100%';panel.parentElement.style.maxWidth='100%';const controls=document.createElement('div');controls.className='team-army-role-filter';controls.setAttribute('role','group');controls.setAttribute('aria-label','Ordu rolü filtresi');controls.innerHTML='<span>Göster:</span><button type="button" data-team-army-filter="Tümü" aria-pressed="true">Tüm ordular</button><button type="button" data-team-army-filter="attack" aria-pressed="false">Saldırı orduları</button><button type="button" data-team-army-filter="defense" aria-pressed="false">Savunma orduları</button>';const addButton=armyTab.querySelector('button[onclick="modalOrduAc()"]'),addButtonWrap=addButton?.parentElement;if(addButton){addButton.classList.add('team-army-add-button');controls.append(addButton);if(addButtonWrap&&!addButtonWrap.children.length)addButtonWrap.remove();}panel.parentElement.insertBefore(controls,panel);controls.querySelectorAll('[data-team-army-filter]').forEach(button=>button.onclick=()=>{state.teamRoleFilter=button.dataset.teamArmyFilter;controls.querySelectorAll('[data-team-army-filter]').forEach(item=>item.setAttribute('aria-pressed',String(item===button)));orduTablosunuCiz();});}
     if(combinedArmyView){const table=root.querySelector('#tab-ordular table'),kp=[...table.querySelectorAll('thead th')].find(th=>th.textContent.trim()==='KP');if(kp){for(const label of ['Pabuç','Sancak']){const th=document.createElement('th');th.textContent=label;th.className='p-3 text-center';kp.before(th);}table.classList.add('personal-equipment-table');}}
     const teamTableStyle=document.createElement('style');teamTableStyle.textContent='#tab-ordular .team-army-role-filter{display:flex;align-items:center;gap:7px;flex-wrap:wrap;width:fit-content;max-width:100%;padding:8px 10px;border:1px solid var(--line);border-radius:10px;background:var(--panel);color:var(--muted);font-size:12px;font-weight:650}#tab-ordular .team-army-role-filter button{padding:7px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit;white-space:nowrap;cursor:pointer}#tab-ordular .team-army-role-filter button[aria-pressed=true]{border-color:var(--accent);background:var(--accentbg);color:var(--accent);box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--accent) 20%,transparent)}#tab-ordular th,#tab-ordular td{padding:8px 6px;vertical-align:middle}#tab-ordular th{white-space:normal;line-height:1.2;font-size:12px}#tab-ordular .team-stacked-heading span{display:block}#tab-ordular td{overflow:hidden;text-overflow:ellipsis}#tab-ordular th:nth-child(1),#tab-ordular td:nth-child(1){width:86px}#tab-ordular th:nth-child(2),#tab-ordular td:nth-child(2){width:94px}#tab-ordular th:nth-child(3),#tab-ordular td:nth-child(3){width:130px}#tab-ordular th:nth-child(4),#tab-ordular td:nth-child(4){width:66px}#tab-ordular th:nth-child(5),#tab-ordular td:nth-child(5){width:76px}#tab-ordular th:nth-child(6),#tab-ordular td:nth-child(6){width:56px}#tab-ordular th:nth-child(7),#tab-ordular td:nth-child(7),#tab-ordular th:nth-child(8),#tab-ordular td:nth-child(8){width:94px}#tab-ordular th:nth-child(9),#tab-ordular td:nth-child(9),#tab-ordular th:nth-child(10),#tab-ordular td:nth-child(10),#tab-ordular th:nth-child(11),#tab-ordular td:nth-child(11){width:56px}#tab-ordular th:nth-child(12),#tab-ordular td:nth-child(12){width:64px}#tab-ordular th:nth-child(13),#tab-ordular td:nth-child(13){width:108px}#tab-ordular th:nth-child(14),#tab-ordular td:nth-child(14){width:150px}#tab-ordular th:nth-child(15),#tab-ordular td:nth-child(15){width:132px}#tab-ordular td:nth-child(5),#tab-ordular td:nth-child(12),#tab-ordular td:nth-child(15){overflow:visible;text-overflow:clip;white-space:nowrap}#tab-ordular td:nth-child(5)>span,#tab-ordular td:nth-child(12)>span{font-size:11px;white-space:nowrap}#tab-ordular td:nth-child(15) select{max-width:100%}#tab-ordular :is([data-team-manager-role],[data-personal-army-role]){width:132px;margin:3px auto;padding:5px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--text);font-size:11px}#tab-ordular td:nth-child(14)>small{display:block;white-space:normal;vertical-align:middle;font-size:10px}#tab-ordular td:nth-child(14) .button{padding:4px 6px;font-size:10px;white-space:normal}#tab-ordular .team-power-attack{color:#fb923c;font-weight:750;white-space:nowrap;font-size:12px}#tab-ordular .team-power-defense{color:#60a5fa;font-weight:750;white-space:nowrap;font-size:12px}#tab-ordular .team-updated-date,#tab-ordular .team-updated-time{display:block;white-space:nowrap}#tab-ordular .team-updated-time{margin-top:2px;color:var(--muted);font-size:11px}';root.prepend(teamTableStyle);
     const teamRoleStyle=document.createElement('style');teamRoleStyle.textContent='#tab-ordular table{min-width:1084px!important}#tab-ordular th:nth-child(1),#tab-ordular td:nth-child(1){width:205px!important}#tab-ordular th:nth-child(2),#tab-ordular td:nth-child(2){width:65px!important}#tab-ordular th:nth-child(3),#tab-ordular td:nth-child(3){width:72px!important}#tab-ordular th:nth-child(4),#tab-ordular td:nth-child(4),#tab-ordular th:nth-child(5),#tab-ordular td:nth-child(5){width:90px!important}#tab-ordular th:nth-child(6),#tab-ordular td:nth-child(6),#tab-ordular th:nth-child(7),#tab-ordular td:nth-child(7),#tab-ordular th:nth-child(8),#tab-ordular td:nth-child(8){width:52px!important}#tab-ordular th:nth-child(9),#tab-ordular td:nth-child(9){width:60px!important}#tab-ordular th:nth-child(10),#tab-ordular td:nth-child(10){width:108px!important}#tab-ordular th:nth-child(11),#tab-ordular td:nth-child(11){width:118px!important}#tab-ordular th:nth-child(12),#tab-ordular td:nth-child(12){width:120px!important}#tab-ordular .team-army-add-button{margin-left:8px!important;padding:9px 14px!important;background:#10b981!important;border-color:#10b981!important;color:#020617!important;font-weight:750!important}#tab-ordular td:nth-child(1){overflow:visible;text-overflow:clip;white-space:normal}#tab-ordular .team-army-summary{display:grid;gap:3px;line-height:1.25}#tab-ordular .team-army-player-line{display:flex;align-items:baseline;gap:7px;min-width:0}#tab-ordular .team-army-player{overflow:hidden;color:#f8fafc;font-size:13px;font-weight:750;text-overflow:ellipsis;white-space:nowrap}#tab-ordular .team-army-ty{color:#fbbf24;font-size:11px;font-weight:750;white-space:nowrap}#tab-ordular .team-army-coordinate{color:#10b981;font-family:ui-monospace,monospace;font-size:12px;font-weight:700}#tab-ordular .team-army-village{display:flex;align-items:center;gap:5px;color:#38bdf8;font-size:12px;line-height:1.2}#tab-ordular .team-army-village-name{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#tab-ordular td:nth-child(11){overflow:visible;text-align:center}#tab-ordular td:nth-child(11)>small{display:none!important}#tab-ordular td:nth-child(11) :is([data-team-manager-role],[data-personal-army-role]){box-sizing:border-box;width:104px!important;max-width:104px!important;font-size:10px!important;padding:5px 2px!important}#tab-ordular td:nth-child(11) .team-role-summary{margin:0 0 2px}#tab-ordular td:nth-child(11) .team-role-reset{display:flex;align-items:center;justify-content:center;width:22px;height:22px;margin:2px auto 0;padding:0;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--muted);cursor:pointer;font-size:14px;line-height:1}#tab-ordular th:nth-child(12) #select-durum-filtre{max-width:100%;font-size:11px}';root.prepend(teamRoleStyle);
      const authorizedCompactStyle=document.createElement('style');authorizedCompactStyle.textContent='#tab-ordular .team-authorized-army-table{width:100%!important;max-width:1180px!important;min-width:1084px!important;table-layout:fixed!important}#tab-ordular .team-authorized-army-table th:nth-child(1),#tab-ordular .team-authorized-army-table td:nth-child(1){width:170px!important}#tab-ordular .team-authorized-army-table th:nth-child(6),#tab-ordular .team-authorized-army-table td:nth-child(6),#tab-ordular .team-authorized-army-table th:nth-child(7),#tab-ordular .team-authorized-army-table td:nth-child(7),#tab-ordular .team-authorized-army-table th:nth-child(8),#tab-ordular .team-authorized-army-table td:nth-child(8){width:42px!important}#tab-ordular .team-authorized-army-table th:nth-child(11),#tab-ordular .team-authorized-army-table td:nth-child(11){width:90px!important}#tab-ordular .team-authorized-army-table th:nth-child(12),#tab-ordular .team-authorized-army-table td:nth-child(12){width:90px!important}#tab-ordular .team-authorized-army-table td:nth-child(11) :is([data-team-manager-role],[data-personal-army-role]){width:82px!important;max-width:82px!important;padding:4px 1px!important;font-size:10px!important}#tab-ordular .team-authorized-army-table th,#tab-ordular .team-authorized-army-table td{padding-left:5px!important;padding-right:5px!important}#tab-ordular .team-status-filter-box{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:3px 4px!important}#tab-ordular .team-status-filter-label{font-size:11px;line-height:1;font-weight:750;color:var(--muted)}#tab-ordular .team-status-filter-box select{max-width:100%;font-size:10px!important}#portal-native-army #tab-ordular .pt-expanded-army .pt-scroll{width:100%;max-width:100%;overflow-x:hidden!important}#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table{width:100%!important;min-width:0!important;max-width:100%!important;table-layout:fixed!important}#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th,#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{width:calc(100% / var(--unit-count))!important;min-width:0!important;padding:4px 1px!important;overflow-wrap:anywhere;word-break:normal}#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th{font-size:10px!important;line-height:1.15}#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{font-size:12px!important}#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table img{width:17px!important;height:17px!important;margin:0 auto 2px!important}';root.append(authorizedCompactStyle);
   }
  }
 if(combinedArmyView&&tab==='ordular'){const st=document.createElement('style');st.textContent='#portal-native-army #tab-ordular .personal-equipment-table{min-width:1200px!important;max-width:none!important}#portal-native-army #tab-ordular .personal-equipment-table th:nth-child(11),#portal-native-army #tab-ordular .personal-equipment-table td:nth-child(11){width:54px!important}#portal-native-army #tab-ordular .personal-equipment-table th:nth-child(12),#portal-native-army #tab-ordular .personal-equipment-table td:nth-child(12){width:100px!important}#portal-native-army #tab-ordular .personal-equipment-table th:nth-child(13),#portal-native-army #tab-ordular .personal-equipment-table td:nth-child(13){width:100px!important}#portal-native-army #tab-ordular .personal-equipment-table td:nth-child(13) select{width:82px;max-width:100%}';root.append(st);}
 if(teamMode){const scope=root.querySelector('.pt-archive-heading p');if(scope)scope.textContent=options.archiveScope||'Grup üyelerinin geçmiş kayıtları';}
 if(tab==='arsiv'&&!teamMode){const compact=document.createElement('style');compact.textContent='#portal-native-army :is(#pt-armies,.pt-archive-expanded) .pt-army-card{width:620px;max-width:100%;padding:10px}#portal-native-army :is(#pt-armies,.pt-archive-expanded) .pt-unit-table{min-width:500px;table-layout:fixed}#portal-native-army :is(#pt-armies,.pt-archive-expanded) .pt-unit-table th,#portal-native-army :is(#pt-armies,.pt-archive-expanded) .pt-unit-table td{padding:4px 2px;font-size:13px}#portal-native-army :is(#pt-armies,.pt-archive-expanded) .pt-unit-table img{width:23px;height:23px;margin:0 auto}';root.append(compact);}
 const style=document.createElement('style');style.textContent=css+(teamMode?'#portal-native-army #player-tracking{display:none!important}':'')+(teamMode&&options.villageOverview?'.team-village-table{border-collapse:collapse;min-width:1380px;width:100%;font-size:12px}.team-village-table th,.team-village-table td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:center;white-space:nowrap}.team-village-table th:first-child,.team-village-table td:first-child{text-align:left;position:sticky;left:0;background:var(--panel);z-index:1}.team-village-table th{color:var(--muted);font-size:10px;background:var(--bg)}.team-village-table th img{display:block;width:27px;height:27px;object-fit:contain;margin:0 auto 4px}.team-village-table th span{display:block}.team-village-table td small{display:block;color:var(--muted);margin-top:3px}.team-village-table select,.team-role-summary+select{max-width:170px;padding:6px;border:1px solid var(--line);border-radius:7px;background:var(--bg);color:var(--text);font-size:11px}.team-village-table select:disabled{opacity:.75}.team-role-summary{display:flex;justify-content:center;gap:4px;margin-bottom:4px}.team-role-muted{color:var(--muted)}#tab-ordular :is([data-team-manager-role],[data-personal-army-role]){max-width:160px;margin:3px auto;padding:4px;border:1px solid var(--line);border-radius:6px;background:var(--bg);color:var(--text);font-size:10px}.team-import-dialog{width:min(560px,calc(100vw - 2rem));max-width:560px;max-height:calc(100vh - 2rem);box-sizing:border-box;overflow:auto;margin:0;padding:1rem;background:var(--panel);border:1px solid var(--line);border-radius:1rem;display:grid;gap:.8rem}.team-import-dialog textarea{width:100%;height:160px;min-height:100px;max-height:35vh;box-sizing:border-box;resize:vertical;overflow:auto;background:var(--bg);color:var(--text);border:1px solid var(--line);border-radius:.7rem;padding:.8rem;font:12px/1.5 ui-monospace,monospace}.team-import-warning{color:#fbbf24}#team-import-modal.hidden{display:none!important}#team-import-modal:not(.hidden){display:flex!important;align-items:center;justify-content:center;background:rgba(2,6,23,.72);padding:1rem}':'');root.prepend(style);
 if(teamMode&&options.villageOverview){const compact=document.createElement('style');compact.textContent='#portal-native-army .team-village-table{width:100%;min-width:1048px;table-layout:fixed;font-size:11px}#portal-native-army .team-village-table th,#portal-native-army .team-village-table td{padding:6px 3px;white-space:normal;overflow-wrap:anywhere;line-height:1.2}#portal-native-army .team-village-table th:first-child,#portal-native-army .team-village-table td:first-child{width:160px}#portal-native-army .team-village-table th:nth-child(n+2):nth-child(-n+12),#portal-native-army .team-village-table td:nth-child(n+2):nth-child(-n+12){width:52px}#portal-native-army .team-village-table th:nth-child(13),#portal-native-army .team-village-table td:nth-child(13){width:42px}#portal-native-army .team-village-table th:nth-child(14),#portal-native-army .team-village-table td:nth-child(14){width:82px}#portal-native-army .team-village-table th:nth-child(15),#portal-native-army .team-village-table td:nth-child(15){width:84px}#portal-native-army .team-village-table th:nth-child(16),#portal-native-army .team-village-table td:nth-child(16){width:104px}#portal-native-army .team-village-table th img{width:22px;height:22px;margin-bottom:3px}#portal-native-army .team-village-table th:first-child{overflow-wrap:normal}#portal-native-army .team-village-table .button{min-width:0;padding:6px 7px;font-size:11px;white-space:nowrap}#portal-native-army .team-village-table select{width:98px;max-width:100%;padding:4px 3px;font-size:10px}#portal-native-army .team-village-table td small{font-size:9px}#portal-native-army .team-share-control{display:flex;flex-direction:column;align-items:center;gap:2px!important;margin:0}#portal-native-army .team-share-control input{margin:0}#portal-native-army .team-share-control span{font-size:9px;line-height:1.1}#portal-native-army .team-village-sort{display:flex;align-items:center;gap:7px;color:var(--muted);font-size:12px;white-space:nowrap}#portal-native-army .team-village-sort select{max-width:220px;padding:7px 9px;border:1px solid var(--line);border-radius:8px;background:var(--bg);color:var(--text);font:inherit}@media(max-width:1100px){#portal-native-army .team-village-sort{flex-wrap:wrap}#portal-native-army .team-village-table{min-width:1048px}}';root.prepend(compact);const add=root.querySelector('#tab-ordular button[onclick="modalOrduAc()"]');if(add)add.innerHTML='<i data-lucide="plus" class="w-4 h-4"></i> Tüm orduları yapıştır';}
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

        function teamTroops(irk){
            const tribeId=Object.values(TEAM_TRIBES).find(t=>t.name===irk)?.id;
            const tribe=window.AHIR_TROOPS?.tribes?.find(t=>t.id===tribeId);
            if(!tribe)return IRK_ASKERLERI[irk]||IRK_ASKERLERI.Galya;
            return [...tribe.units.map(u=>({id:u.id,ad:u.name,carpan:Number(u.a)||0,savunmaYaya:Number(u.di)||0,savunmaAtli:Number(u.dc)||0,tahil:Number(u.u)||0,type:u.type})),{id:'hero',ad:'Kahraman',carpan:0,savunmaYaya:0,savunmaAtli:0,tahil:0,type:'hero'}];
        }
        function ensureArmyEntryStyles(){
            if(!document.getElementById('team-army-entry-styles')){
            const style=document.createElement('style');style.id='team-army-entry-styles';style.textContent=`
                .team-army-modal-dialog{width:min(640px,calc(100vw - 32px))!important;max-width:min(640px,calc(100vw - 32px))!important}
                .team-army-seven-fields{display:grid;width:max-content;max-width:100%;grid-template-columns:52px 52px 76px 78px 100px 100px 82px;gap:4px;padding:7px;background:#080e19;border:1px solid #263449;border-radius:10px}
                .team-army-seven-fields>div{min-width:0}
                .team-army-seven-fields>div:nth-child(-n+2) label{text-align:center}
                .team-army-seven-fields label{font-size:10px!important;line-height:1.15;white-space:normal}
                .team-army-seven-fields input,.team-army-seven-fields select{box-sizing:border-box;width:100%;min-width:0;padding:6px!important;font-size:11px!important}
                html[data-theme=light] .team-army-seven-fields{background:#f8fafc;border-color:#d6dfeb}
                #portal-native-army #asker-input-alani,#portal-native-army #edit-asker-alani{display:grid!important;grid-template-columns:repeat(10,55px)!important;justify-content:start!important;gap:4px!important}
                .team-army-entry{min-width:0;padding:0 2px;border:0;border-radius:0;background:transparent;text-align:center}
                .team-army-entry-icon{box-sizing:border-box;display:flex;align-items:center;justify-content:center;width:38px;height:32px;margin:0 auto 3px;border-radius:6px;background:#0b1220}
                .team-army-entry-icon img{width:25px;height:25px;object-fit:contain}
                .team-army-entry input{box-sizing:border-box;width:50px;max-width:100%;justify-self:center;min-width:0;padding:6px 0;border:1px solid #263449;border-radius:7px;background:#080e19;color:#f8fafc;text-align:center;font:600 11px ui-monospace,monospace;letter-spacing:-.3px;outline:none;appearance:textfield;-moz-appearance:textfield}
                .team-army-entry input::-webkit-inner-spin-button,.team-army-entry input::-webkit-outer-spin-button{-webkit-appearance:none;margin:0}
                .team-army-entry input:focus{border-color:#10b981;box-shadow:0 0 0 2px #10b98122}
                html[data-theme=light] .team-army-entry-icon{background:#f8fafc}
                html[data-theme=light] .team-army-entry input{border-color:#cbd5e1;background:#fff;color:#172033}
                @media(max-width:800px){.team-army-seven-fields{gap:3px;padding:5px}.team-army-seven-fields label{font-size:9px!important}.team-army-seven-fields{grid-template-columns:46px 46px 68px 70px 96px 96px 72px}}
                @media(max-width:650px){.team-army-seven-fields{grid-template-columns:repeat(4,minmax(0,1fr))}.team-army-coordinates-grid{grid-template-columns:repeat(2,minmax(0,1fr))!important}#portal-native-army #asker-input-alani,#portal-native-army #edit-asker-alani{grid-template-columns:repeat(5,55px)!important;justify-content:start!important;gap:4px!important}.team-army-entry{padding-left:1px;padding-right:1px}}
            `;document.head.appendChild(style);
            }
            compactArmyMetadataRows();
        }
        function compactArmyMetadataRows(){
            const forms=[
                {modal:'modal-ordu',ids:['m-ordu-x','m-ordu-y','m-ordu-ty','m-ordu-kp','m-ordu-koy','m-ordu-nick','m-ordu-birlik']},
                {modal:'modal-ordu-duzenle',ids:['edit-ordu-x','edit-ordu-y','edit-ordu-ty','edit-ordu-kp','edit-ordu-koy','edit-ordu-nick','edit-ordu-birlik']}
            ];
            for(const form of forms){
                const modal=document.getElementById(form.modal);
                if(!modal||modal.querySelector('.team-army-seven-fields'))continue;
                const cells=form.ids.map(id=>modal.querySelector('#'+id)?.parentElement);
                if(cells.some(cell=>!cell))continue;
                const groups=[...new Set(cells.map(cell=>cell.parentElement))];
                if(groups.length!==2||groups[0].parentElement!==groups[1].parentElement)continue;
                const host=groups[0].parentElement,row=document.createElement('div');
                row.className='team-army-seven-fields';
                host.insertBefore(row,groups[0]);
                cells.forEach(cell=>row.appendChild(cell));
                groups.forEach(group=>group.remove());
            }
        }
        function teamTroopValue(data,name){
            const aliases={'Koçbaşı':['Koç'],'Ram':['Koç'],'Mancınık':['Manco','Trebüşe','Trebüșe','Ateş Mancınığı','Taş Mancınığı'],'Ballista':['Manco'],'Toytatın Şimşeği':['Toytat'],'Toytat':['Toytatın Şimşeği'],'Kabile Reisi':['Reis'],'Senatör':['Reis'],'Eyalet Başkanı':['Reis'],'Logades':['Reis'],'Göçmen':['Yerleşimci'],'Kahraman':['Hero'],'Tokmak Sallayan':['Tokmak'],'Balta Sallayan':['Balta'],'Equites Imperatoris':['İmparator'],'Equites Caesaris':['Sezar'],'Kopeş Savaşçısı':['Khopesh'],'Savaş Arabalı Reşef':['Resheph'],'Bozkır Atlısı':['Bozkır']};
            if(data?.[name]!==undefined)return Number(data[name])||0;
            for(const alias of aliases[name]||[])if(data?.[alias]!==undefined)return Number(data[alias])||0;
            return 0;
        }
        function managerArmyPrefill(x,y){
            if(!teamMode||!options.canOverrideRole)return;
            const key=String(Number(x))+'|'+String(Number(y));
            if(managerArmyCoordKey===key)return;
            managerArmyCoordKey=key;
            const existing=state.tumArsivKayitlari.find(o=>Number(o.x_koordinat)===Number(x)&&Number(o.y_koordinat)===Number(y));
            const ty=document.getElementById('m-ordu-ty'),kp=document.getElementById('m-ordu-kp'),tribe=document.getElementById('m-ordu-irk');
            const loadTroops=(army,irk)=>{
                askerAlanlariniGuncelle('asker-input-alani',irk);
                for(const unit of teamTroops(irk)){
                    const input=document.getElementById('asker-'+unit.id);
                    if(input)input.value=String(teamTroopValue(army?.asker_verileri||{},unit.ad));
                }
            };
            if(existing){
                const irk=existing.irk||state.HARITA_BELLEGI[key]?.[2]||'Galya';
                if(tribe)tribe.value=irk;
                if(ty)ty.value=String(Number(existing.turnuva_yeri)||0);
                if(kp)kp.value=String(existing.asker_verileri?._kp||'YOK').toUpperCase()==='VAR'?'VAR':'YOK';
                const alliance=document.getElementById('m-ordu-birlik');
                if(alliance)alliance.value=existing.asker_verileri?._birlik||state.HARITA_BELLEGI[key]?.[3]||'';
                loadTroops(existing,irk);
            }else{
                if(ty)ty.value='0';
                if(kp)kp.value='YOK';
                loadTroops(null,tribe?.value||state.HARITA_BELLEGI[key]?.[2]||'Galya');
            }
        }
        function teamCropConsumption(data,units){return units.reduce((sum,u)=>sum+teamTroopValue(data,u.ad)*(Number(u.tahil)||0),0);}
        function teamArmyPower(army){
            const tribeId=Object.values(TEAM_TRIBES).find(t=>t.name===army.irk)?.id;
            const gameUnits=window.AHIR_TROOPS?.tribes?.find(t=>t.id===tribeId)?.units;
            const units=(gameUnits?.length?gameUnits.map(u=>({ad:u.name,carpan:Number(u.a)||0,savunmaYaya:Number(u.di)||0,savunmaAtli:Number(u.dc)||0,type:u.type})):teamTroops(army.irk)).filter(u=>u.type!=='scout'&&u.type!=='settler'&&u.type!=='hero');
            const total=units.reduce((power,u)=>{const count=teamTroopValue(army.asker_verileri||{},u.ad);return {attack:power.attack+count*(Number(u.carpan)||0),defense:power.defense+count*((Number(u.savunmaYaya||0)+Number(u.savunmaAtli||0))/2)};},{attack:0,defense:0});
            return {attack:Math.round(total.attack),defense:Math.round(total.defense)};
        }
        function automaticArmyRole(army){
            const power=teamArmyPower(army);
            return {attack:power.attack>0&&power.attack>=power.defense,defense:power.defense>0&&power.defense>=power.attack};
        }
        function individualArmyRole(army){
            switch(army.bireysel_ordu_turu){
                case 'attack':return {attack:true,defense:false};
                case 'defense':return {attack:false,defense:true};
                case 'hybrid':return {attack:true,defense:true};
                default:return automaticArmyRole(army);
            }
        }
        function individualArmyRoleControl(army){
            const role=individualArmyRole(army),selected=teamRoleCode(role.attack,role.defense);
            return '<div class="team-role-summary">'+(role.attack?'<span title="Saldırı ordusu">⚔️</span>':'')+(role.defense?'<span title="Savunma ordusu">🛡️</span>':'')+'</div><select data-personal-army-role data-army-id="'+army.id+'" onclick="event.stopPropagation()" aria-label="Ordu türü">'+teamRoleOptions(selected)+'</select>';
        }
        async function updateIndividualArmyRole(id,value,event){
            if(event)event.stopPropagation();
            if(!alive||!combinedArmyView||!['attack','defense','hybrid'].includes(value))return;
            const army=state.tumArsivKayitlari.find(row=>Number(row.id)===Number(id));
            if(!army||army.owner_id==null)return;
            const next=value;
            if((army.bireysel_ordu_turu??null)===next)return;
            const control=root.querySelector('[data-army-id="'+String(Number(id))+'"][data-personal-army-role]');
            if(control)control.disabled=true;
            try{
                const {data,error}=await db.from('ordular').update({bireysel_ordu_turu:next}).eq('world_id',AKTIF_DUNYA.id).is('group_id',null).eq('owner_id',army.owner_id).eq('id',Number(id)).select('id');
                if(!alive)return;
                if(error)throw Error(error.message);
                if(data?.length!==1)throw Error('Ordu türü kaydedilemedi veya kayıt artık size ait değil.');
                army.bireysel_ordu_turu=next;orduTablosunuCiz();
            }catch(err){if(alive){if(control){control.disabled=false;const role=individualArmyRole(army);control.value=teamRoleCode(role.attack,role.defense);}alert('Ordu türü kaydedilemedi: '+err.message);}}
        }
        function compactTeamPower(value){const n=Math.max(0,Math.round(Number(value)||0));if(n>=1000000)return (n/1000000).toLocaleString('tr-TR',{maximumFractionDigits:1})+'M';if(n>=1000)return (n/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})+'K';return n.toLocaleString('tr-TR');}

        function askerAlanlariniGuncelle(hedefAlaniId = 'asker-input-alani', irkDegeri = null) {
            ensureArmyEntryStyles();
            let irk = irkDegeri || document.getElementById('m-ordu-irk').value;
            if (!IRK_ASKERLERI[irk]) irk = "Galya";

            const baslik = document.getElementById('asker-baslik-etiket');
            if (baslik && hedefAlaniId === 'asker-input-alani') {
                baslik.innerText = `${irk} Saldırı & Kuşatma Kadrosu`;
            }

            const govde = document.getElementById(hedefAlaniId);
            if (!govde) return;
            const liste = teamTroops(irk).filter(a=>a.type!=='hero');

            govde.classList.add('team-army-entry-grid');
            govde.innerHTML = liste.map(a => {
                const icon=/^[a-z]+-[0-9]+$/.test(a.id)?'<img src="/portal/assets/troop-icons-v2/'+a.id+'.webp'+(a.id.startsWith('teutons-')?'?v=correct-teutons-v4':'')+'" alt="" loading="lazy">':'';
                const inputId=(hedefAlaniId === 'asker-input-alani' ? 'asker-' : 'edit-asker-')+a.id;
                return `<div class="team-army-entry"><div class="team-army-entry-icon" aria-hidden="true">${icon}</div><input type="number" min="0" step="1" id="${inputId}" aria-label="${guvenliMetin(a.ad)} asker sayısı" value="0" class="focus:border-emerald-500"></div>`;
            }).join('');
        }

        // 4. ANLIK KOORDİNAT SORGUSU
        function koordSorgula(tur) {
            const xGirdi = document.getElementById(`m-${tur}-x`).value.trim();
            const yGirdi = document.getElementById(`m-${tur}-y`).value.trim();

            if (xGirdi === "" || yGirdi === "") {if(tur==='ordu'&&!teamMode){personalArmyCoordKey=null;personalArmyRecord=null;}return;}

            const anahtar = `${xGirdi}|${yGirdi}`;
            if(tur==='ordu'&&!teamMode){
                const x=Number(xGirdi),y=Number(yGirdi),key=x+'|'+y;
                if(!Number.isInteger(x)||!Number.isInteger(y)||Math.abs(x)>200||Math.abs(y)>200){personalArmyCoordKey=null;personalArmyRecord=null;return;}
                if(personalArmyCoordKey===key)return;
                personalArmyCoordKey=key;
                personalArmyRecord=state.tumArsivKayitlari.filter(o=>Number(o.x_koordinat)===x&&Number(o.y_koordinat)===y).sort((a,b)=>(Date.parse(b.son_guncelleme)||0)-(Date.parse(a.son_guncelleme)||0)||Number(b.id)-Number(a.id))[0]||null;
                const old=personalArmyRecord,d=old?.asker_verileri||{},map=state.HARITA_BELLEGI[key];
                document.getElementById('m-ordu-koy').value=old?.koy_adi||map?.[0]||'';
                document.getElementById('m-ordu-nick').value=old?.kullanici_adi||map?.[1]||'';
                document.getElementById('m-ordu-birlik').value=d._birlik||map?.[3]||'';
                document.getElementById('m-ordu-irk').value=old?.irk||map?.[2]||'Galya';
                document.getElementById('m-ordu-ty').value=old?.turnuva_yeri??0;
                document.getElementById('m-ordu-kp').value=d._kp||'YOK';
                document.getElementById('m-ordu-boots').value=String(d._hero_boots||0);
                document.getElementById('m-ordu-standard').value=String(d._hero_standard||0);
                askerAlanlariniGuncelle();
                for(const unit of teamTroops(document.getElementById('m-ordu-irk').value)){const input=document.getElementById('asker-'+unit.id);if(input)input.value=String(teamTroopValue(d,unit.ad));}
                return;
            }
            const k = state.HARITA_BELLEGI[anahtar];

            if (k) {
                if (tur === 'ordu') {
                    document.getElementById('m-ordu-koy').value = k[0] || '';
                    document.getElementById('m-ordu-nick').value = k[1] || '';
                    document.getElementById('m-ordu-birlik').value = k[3] || '';
                    if (k[2] && document.getElementById('m-ordu-irk').value !== k[2]) {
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
            if(tur==='ordu')managerArmyPrefill(xGirdi,yGirdi);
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
            if (teamMode && options.villageOverview) { openTeamImport(); return; }
            managerArmyCoordKey=null;personalArmyCoordKey=null;personalArmyRecord=null;
            for(const id of ['m-ordu-x','m-ordu-y','m-ordu-koy','m-ordu-nick','m-ordu-birlik']){const input=document.getElementById(id);if(input)input.value='';}
            const tyInput = document.getElementById('m-ordu-ty');
            if (tyInput) tyInput.value = 0;
            const kpInput=document.getElementById('m-ordu-kp');if(kpInput)kpInput.value='YOK';
            if(!teamMode){document.getElementById('m-ordu-boots').value='0';document.getElementById('m-ordu-standard').value='0';}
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

            const liste = teamTroops(irk).filter(a=>a.type!=='hero');
            let toplamGuc = 0;
            let askerDökümü = {};
            let koc = 0, manco = 0, reis = 0;

            liste.forEach(a => {
                const adet = Math.max(0, parseInt(document.getElementById(`asker-${a.id}`)?.value, 10) || 0);
                askerDökümü[a.ad] = adet;
                toplamGuc += (adet * a.carpan);

                if (a.id === 'kocbasi' || a.type==='ram') koc = adet;
                if (a.id === 'mancinik' || a.type==='catapult') manco = adet;
                if (a.id === 'reis' || a.type==='chief') reis = adet;
            });

            const payloadData = {
                ...askerDökümü,
                _birlik: birlik,
                _kp: kp,
                _koc: koc,
                _manco: manco,
                _reis: reis
            };

            if(!teamMode){payloadData._hero_boots=Number(document.getElementById('m-ordu-boots').value);payloadData._hero_standard=Number(document.getElementById('m-ordu-standard').value);}
            if(!teamMode&&personalArmyRecord&&personalArmyCoordKey===x+'|'+y){
                const data={...personalArmyRecord.asker_verileri,...payloadData};
                const result=await db.from('ordular').update({kullanici_adi:nick,koy_adi:koy,turnuva_yeri:ty,irk,guc_puani:toplamGuc,asker_verileri:data,son_guncelleme:new Date().toISOString()}).eq('world_id',AKTIF_DUNYA.id).is('group_id',null).eq('owner_id',personalArmyRecord.owner_id).eq('id',personalArmyRecord.id).select('id');
                if(!alive)return;if(result.error||result.data?.length!==1){alert('Güncelleme yapılamadı: '+(result.error?.message||'Kayıt bulunamadı.'));return;}
                modalKapat('modal-ordu');const ok=await verileriYukle();if(alive)alert(ok?'Ordu başarıyla güncellendi!':'Ordu güncellendi, liste yenilenemedi.');return;
            }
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
                state.aktifSortYon = (['guc_puani', 'team_defense_power', 'turnuva_yeri', 'koc', 'manco', 'reis', 'son_guncelleme'].includes(kolon)) ? 'desc' : 'asc';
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
            if(teamMode&&tab==='ordular'&&options.updateTeamArmyStatus){try{await options.updateTeamArmyStatus(id,yeniDurum);if(alive)await verileriYukle();}catch(err){alert('Durum güncellenemedi: '+err.message);}return;}
            const { error } = await db.from('ordular').update({ durum: yeniDurum }).eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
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

            const { error } = await db.from('ordular').delete().eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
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
            document.getElementById('edit-ordu-x').readOnly=teamMode;document.getElementById('edit-ordu-y').readOnly=teamMode;
            document.getElementById('edit-ordu-ty').value = o.turnuva_yeri || 0;
            document.getElementById('edit-ordu-kp').value = d._kp || 'YOK';
            document.getElementById('edit-ordu-koy').value = o.koy_adi || '';
            document.getElementById('edit-ordu-nick').value = o.kullanici_adi || '';
            document.getElementById('edit-ordu-birlik').value = d._birlik || '-';
            document.getElementById('edit-ordu-irk').value = o.irk || 'Galya';
            if(!teamMode){document.getElementById('edit-ordu-boots').value=String(d._hero_boots||0);document.getElementById('edit-ordu-standard').value=String(d._hero_standard||0);}

            askerAlanlariniGuncelle('edit-asker-alani', o.irk);

            const liste = teamTroops(o.irk);
            liste.forEach(a => {
                const inputEl = document.getElementById(`edit-asker-${a.id}`);
                if (inputEl) {
                    inputEl.value = teamTroopValue(d,a.ad);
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

            const liste = teamTroops(irk).filter(a=>a.type!=='hero');
            let toplamGuc = 0;
            let askerDökümü = {};
            let koc = 0, manco = 0, reis = 0;

            liste.forEach(a => {
                const adet = Math.max(0, parseInt(document.getElementById(`edit-asker-${a.id}`)?.value, 10) || 0);
                askerDökümü[a.ad] = adet;
                toplamGuc += (adet * a.carpan);

                if (a.id === 'kocbasi' || a.type==='ram') koc = adet;
                if (a.id === 'mancinik' || a.type==='catapult') manco = adet;
                if (a.id === 'reis' || a.type==='chief') reis = adet;
            });

            const payloadData = {
                ...askerDökümü,
                _birlik: birlik,
                _kp: kp,
                _koc: koc,
                _manco: manco,
                _reis: reis
            };

            if(!teamMode){payloadData._hero_boots=Number(document.getElementById('edit-ordu-boots').value);payloadData._hero_standard=Number(document.getElementById('edit-ordu-standard').value);}
            const existingArmy=state.tumArsivKayitlari.find(o=>Number(o.id)===Number(id));
            const existingHero=existingArmy?.asker_verileri?.Kahraman??existingArmy?.asker_verileri?.Hero;
            if(existingHero!==undefined)payloadData.Kahraman=Math.max(0,Number(existingHero)||0);

            const { error } = await db.from('ordular').update({
                kullanici_adi: nick,
                koy_adi: koy,
                x_koordinat: x,
                y_koordinat: y,
                turnuva_yeri: ty,
                guc_puani: toplamGuc,
                asker_verileri: payloadData,
                son_guncelleme: new Date().toISOString()
            }).eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);

            if (!alive) return;
            if (error) {
                alert("Güncelleme Hatası: " + error.message);
            } else {
                modalKapat('modal-ordu-duzenle');
                verileriYukle();
                alert("Ordu kaydı başarıyla güncellendi!");
            }
        }

        function teamVillageTribe(village){return TEAM_TRIBES[Number(village.tribe)]?.name||'';}
        function teamRoleCode(attack,defense){return attack&&defense?'hybrid':attack?'attack':defense?'defense':'attack';}
        function teamRoleOptions(selected){
            const choices=[['attack','Saldırı'],['defense','Savunma'],['hybrid','Hibrit']];
            return choices.map(([value,label])=>'<option value="'+value+'"'+(selected===value?' selected':'')+'>'+label+'</option>').join('');
        }
        function effectiveTeamRole(army){
            return {attack:Boolean(army.ekip_yonetici_saldiri??army.ekip_uye_saldiri??army.ekip_auto_saldiri),defense:Boolean(army.ekip_yonetici_savunma??army.ekip_uye_savunma??army.ekip_auto_savunma)};
        }
        function armyAtVillage(village){return state.tumArsivKayitlari.filter(o=>Number(o.x_koordinat)===Number(village.x)&&Number(o.y_koordinat)===Number(village.y));}
        function renderTeamVillageOverview(){
            if(!teamMode||!options.villageOverview)return;
            const portal=document.getElementById('portal-native-army'),armyTab=document.getElementById('tab-ordular');if(!portal||!armyTab)return;
            armyTab.classList.add('hidden');let section=portal.querySelector('#team-village-overview');
            if(!section){section=document.createElement('section');section.id='team-village-overview';section.className='space-y-5';armyTab.before(section);}
            const villages=Array.isArray(options.villages)?options.villages.slice():[];
            if(!villages.length){section.innerHTML='<div class="feature-panel"><h2>Ordu Ekle</h2><p>Önce Panelim bölümünden Travian hesabını gruba bağla. Harita köylerin burada listelenecek.</p></div>';return;}
            const tribe=teamVillageTribe(villages[0]),units=teamTroops(tribe).filter(u=>u.type!=='hero');
            if(!tribe){section.innerHTML='<div class="feature-panel"><p>Bu köyün kabilesi henüz desteklenmiyor.</p></div>';return;}
            if(teamVillageSort!=='map')villages.sort((a,b)=>{const armyA=armyAtVillage(a),armyB=armyAtVillage(b),cropA=armyA.length===1?teamCropConsumption(armyA[0].asker_verileri||{},units):0,cropB=armyB.length===1?teamCropConsumption(armyB[0].asker_verileri||{},units):0;return teamVillageSort==='crop-asc'?cropA-cropB:cropB-cropA;});
            const snapshot=villages[0].snapshot_date||'—';
            section.innerHTML='<div class="feature-panel"><div class="flex flex-wrap items-center justify-between gap-3"><div><h2>Travian köylerim</h2><p>'+villages.length+' köy · '+guvenliMetin(tribe)+' · Günlük harita: '+guvenliMetin(snapshot)+'</p></div><button type="button" class="button primary" data-team-paste-open><i data-lucide="plus" class="w-4 h-4"></i> Tüm orduları yapıştır</button></div></div><div class="overflow-x-auto rounded-xl border border-slate-700"><table class="team-village-table"><thead><tr><th>Köy / koordinat</th>'+units.map(u=>{const icon=/^[a-z]+-[0-9]+$/.test(u.id)?u.id:null;return '<th>'+(icon?'<img src="/portal/assets/troop-icons-v2/'+icon+'.webp" width="27" height="27" alt="" loading="lazy">':'')+'<span>'+guvenliMetin(u.ad)+'</span></th>';}).join('')+'<th>Kahraman</th><th>TY</th><th>Düzenle</th><th>Yöneticiyle paylaş</th><th>Plan rolü</th></tr></thead><tbody>'+villages.map(v=>{
                const matches=armyAtVillage(v),army=matches.length===1?matches[0]:null,data=army?.asker_verileri||{};
                const memberOverride=army?.ekip_uye_saldiri!==null&&army?.ekip_uye_saldiri!==undefined;
                const managerOverride=army?.ekip_yonetici_saldiri!==null&&army?.ekip_yonetici_saldiri!==undefined;
                const systemRole=teamRoleCode(army?.ekip_auto_saldiri,army?.ekip_auto_savunma);
                const memberRole=army?(memberOverride?teamRoleCode(army.ekip_uye_saldiri,army.ekip_uye_savunma):systemRole):'attack';
                const roleCell=!army
                    ? '<span class="team-role-muted">Ordu girince seçilebilir</span>'
                    : '<select data-team-member-role="'+army.id+'" '+(managerOverride?'disabled title="Planlama rolüne grup yöneticisi karar vermiş"':'')+'>'+teamRoleOptions(memberRole)+'</select><small>'+(managerOverride?'Yönetici kararı geçerli':memberOverride?'Üye tercihi':'Sistem önerisi: '+(systemRole==='attack'?'Saldırı':'Savunma'))+'</small>'+(memberOverride&&!managerOverride?'<button class="button subtle" type="button" data-team-member-role-reset="'+army.id+'">Sistem önerisine dön</button>':'');
                return '<tr><td><strong>'+guvenliMetin(v.village_name)+'</strong><small>('+guvenliMetin(v.x)+'|'+guvenliMetin(v.y)+') · '+(army?'Kayıtlı':'Henüz girilmedi')+'</small></td>'+units.map(u=>'<td>'+teamTroopValue(data,u.ad).toLocaleString('tr-TR')+'</td>').join('')+'<td>'+teamTroopValue(data,'Kahraman').toLocaleString('tr-TR')+'</td><td>'+Number(army?.turnuva_yeri||0)+'</td><td><button class="button subtle" type="button" data-team-village="'+Number(v.village_id)+'">'+(army?'Düzenle':'Asker gir')+'</button></td><td><label class="inline-flex items-center gap-2"><input type="checkbox" data-team-share="'+(army?.id||'')+'" '+(army?.ekip_paylasimi?'checked':'')+(!army?'disabled':'')+' aria-label="'+guvenliMetin(v.village_name)+' ordusunu yöneticilerle paylaş"><span>'+(army?.ekip_paylasimi?'Paylaşılıyor':'Kapalı')+'</span></label></td><td>'+roleCell+'</td></tr>';
            }).join('')+'</tbody></table></div>';
            const toolbar=section.querySelector('.feature-panel > div'),sortControl=document.createElement('label');
            sortControl.className='team-village-sort';
            sortControl.innerHTML='<span>Köyleri sırala</span><select aria-label="Köyleri sıralama"><option value="map">Harita sırası</option><option value="crop-desc">Tahıl tüketimi · çoktan aza</option><option value="crop-asc">Tahıl tüketimi · azdan çoğa</option></select>';
            const sortSelect=sortControl.querySelector('select');sortSelect.value=teamVillageSort;sortSelect.onchange=()=>{teamVillageSort=sortSelect.value;renderTeamVillageOverview();};
            toolbar.insertBefore(sortControl,toolbar.querySelector('[data-team-paste-open]'));
            const heads=section.querySelectorAll('thead th');if(heads.length>=2){heads[heads.length-2].innerHTML='Yöneticiyle<br>paylaş';heads[heads.length-1].innerHTML='Plan<br>rolü';}
            section.querySelectorAll('[data-team-share]').forEach(input=>input.parentElement.classList.add('team-share-control'));
            section.querySelector('[data-team-paste-open]').onclick=openTeamImport;
            section.querySelectorAll('[data-team-village]').forEach(button=>button.onclick=()=>openTeamVillage(villages.find(v=>Number(v.village_id)===Number(button.dataset.teamVillage))));
            section.querySelectorAll('[data-team-share]').forEach(input=>input.onchange=async()=>{const army=state.tumArsivKayitlari.find(o=>String(o.id)===input.dataset.teamShare);if(!army||!options.updateTeamShare)return;input.disabled=true;try{await options.updateTeamShare(army.id,input.checked);await verileriYukle();}catch(err){input.checked=!input.checked;input.disabled=false;alert('Paylaşım değiştirilemedi: '+err.message);}});
            section.querySelectorAll('[data-team-member-role]').forEach(select=>select.onchange=async()=>{const army=state.tumArsivKayitlari.find(o=>String(o.id)===select.dataset.teamMemberRole);if(!army||!options.updateTeamMemberRole)return;const code=select.value;const pair=code==='hybrid'?[true,true]:code==='attack'?[true,false]:[false,true];select.disabled=true;try{await options.updateTeamMemberRole(army.id,...pair);await verileriYukle();}catch(err){select.disabled=false;alert('Plan rolü değiştirilemedi: '+err.message);await verileriYukle();}});
            section.querySelectorAll('[data-team-member-role-reset]').forEach(button=>button.onclick=async()=>{const army=state.tumArsivKayitlari.find(o=>String(o.id)===button.dataset.teamMemberRoleReset);if(!army||!options.updateTeamMemberRole)return;button.disabled=true;try{await options.updateTeamMemberRole(army.id,null,null);await verileriYukle();}catch(err){button.disabled=false;alert('Sistem önerisine dönülemedi: '+err.message);await verileriYukle();}});
            window.lucide?.createIcons();
        }
        function openTeamVillage(village){
            if(!village)return;
            const matches=armyAtVillage(village);
            if(matches.length>1){alert('Bu koordinatta birden çok grup ordu kaydı var. Güvenli düzenleme için grup yetkilisinden kayıtları incelemesini iste.');return;}
            if(matches.length===1){orduDuzenleModalAc(matches[0].id);return;}
            const tribe=teamVillageTribe(village);if(!tribe){alert('Bu köyün kabilesi desteklenmiyor.');return;}
            askerAlanlariniGuncelle('asker-input-alani',tribe);
            document.getElementById('m-ordu-x').value=village.x;document.getElementById('m-ordu-y').value=village.y;
            document.getElementById('m-ordu-x').readOnly=true;document.getElementById('m-ordu-y').readOnly=true;
            document.getElementById('m-ordu-koy').value=village.village_name;document.getElementById('m-ordu-nick').value=village.player_name;
            document.getElementById('m-ordu-birlik').value=village.alliance_tag||'-';document.getElementById('m-ordu-irk').value=tribe;
            document.getElementById('m-ordu-ty').value=0;document.getElementById('m-ordu-kp').value='YOK';modalAc('modal-ordu');
        }
        let teamImportEntries=[],teamImportTimer=null;
        function ensureTeamImportModal(){
            const portal=document.getElementById('portal-native-army');if(!portal||portal.querySelector('#team-import-modal'))return;
            portal.insertAdjacentHTML('beforeend','<div id="team-import-modal" class="hidden fixed inset-0 z-[100] bg-black/75 p-4 overflow-y-auto"><section class="team-import-dialog"><div class="flex items-center justify-between gap-3"><div><h2>Travian asker tablosunu yapıştır</h2><p>Oyundaki asker tablosunu kopyalayıp buraya yapıştır. Köyler otomatik kontrol edilir; hazır olduğunda Kaydet’e bas.</p></div><button type="button" class="button subtle" data-team-paste-close>Kapat</button></div><textarea data-team-paste-text rows="10" placeholder="Travian sayfasında Ctrl+A, Ctrl+C; sonra buraya Ctrl+V"></textarea><p data-team-paste-message role="status" aria-live="polite"></p><button type="button" class="button primary" data-team-import-save disabled>Kaydet</button></section></div>');
            const modal=portal.querySelector('#team-import-modal');modal.querySelector('[data-team-paste-close]').onclick=()=>modal.classList.add('hidden');
            const input=modal.querySelector('[data-team-paste-text]'),save=modal.querySelector('[data-team-import-save]');
            const schedule=()=>{clearTimeout(teamImportTimer);teamImportTimer=setTimeout(prepareTeamImport,180);};
            input.addEventListener('input',schedule);input.addEventListener('paste',()=>setTimeout(prepareTeamImport,0));
            save.onclick=async()=>{
                if(!teamImportEntries.length)return;
                save.disabled=true;input.disabled=true;
                try{const count=teamImportEntries.length;await options.saveTeamBatch(teamImportEntries);await verileriYukle();modal.querySelector('[data-team-paste-message]').textContent=count+' köyün askerleri kaydedildi. ✓';save.textContent='Kaydedildi';setTimeout(()=>modal.classList.add('hidden'),900);}
                catch(err){const detail=[err.message,err.details,err.hint].filter(Boolean).join(' — '),code=err.code?' ('+err.code+')':'';modal.querySelector('[data-team-paste-message]').textContent='Kaydedilemedi'+code+': '+detail;save.disabled=false;input.disabled=false;}
            };
        }
        function openTeamImport(){
            if(!window.AhirArmyPaste){alert('Yapıştırma aracı yüklenemedi. Sayfayı yenileyip tekrar dene.');return;}
            ensureTeamImportModal();teamImportEntries=[];clearTimeout(teamImportTimer);const modal=document.getElementById('team-import-modal');modal.querySelector('[data-team-paste-text]').value='';modal.querySelector('[data-team-paste-text]').disabled=false;modal.querySelector('[data-team-paste-message]').textContent='Tabloyu buraya yapıştırınca köyler otomatik kontrol edilir.';const save=modal.querySelector('[data-team-import-save]');save.disabled=true;save.textContent='Kaydet';modal.classList.remove('hidden');modal.querySelector('[data-team-paste-text]').focus();
        }
        function prepareTeamImport(){
            const modal=document.getElementById('team-import-modal');if(!modal||modal.classList.contains('hidden'))return;
            const message=modal.querySelector('[data-team-paste-message]'),save=modal.querySelector('[data-team-import-save]');teamImportEntries=[];save.disabled=true;save.textContent='Kaydet';
            const pasted=modal.querySelector('[data-team-paste-text]').value;if(!pasted.trim()){message.textContent='Tabloyu buraya yapıştırınca köyler otomatik kontrol edilir.';return;}
            try{
                const villages=Array.isArray(options.villages)?options.villages:[];if(!villages.length)throw Error('Harita köyü bulunamadı. Önce Panelim’den Travian hesabını bağla.');
                const tribe=teamVillageTribe(villages[0]);if(!tribe)throw Error('Bu kabilenin asker listesi desteklenmiyor.');
                const units=teamTroops(tribe).filter(u=>u.type!=='hero').map(u=>u.ad);
                const parsed=window.AhirArmyPaste.parse(pasted,units),mapped=[];
                for(const row of parsed.rows){
                    const candidates=villages.filter(v=>window.AhirArmyPaste.normalizeName(v.village_name)===window.AhirArmyPaste.normalizeName(row.villageName));
                    if(candidates.length!==1){mapped.push({name:row.villageName,error:candidates.length?'Harita köy adı birden fazla kez geçiyor':'Günlük haritada eşleşen köy yok',entry:null});continue;}
                    const village=candidates[0],existing=armyAtVillage(village);
                    if(existing.length>1){mapped.push({name:row.villageName,error:'Bu koordinatta yinelenen ordu kaydı var',entry:null});continue;}
                    const old=existing[0]||null,data={};for(const name of [...units,'Kahraman'])data[name]=Number(row.asker_verileri[name]||0);
                    const official=teamTroops(tribe),base=official.reduce((sum,u)=>sum+(Number(data[u.ad])||0)*(Number(u.carpan)||0),0);
                    const ram=official.find(u=>u.type==='ram'),cat=official.find(u=>u.type==='catapult'),chief=official.find(u=>u.type==='chief');
                    data._birlik=village.alliance_tag||'-';data._kp=old?.asker_verileri?._kp||'YOK';data._koc=ram?data[ram.ad]:0;data._manco=cat?data[cat.ad]:0;data._reis=chief?data[chief.ad]:0;
                    mapped.push({name:row.villageName,village,entry:{ordu_id:old?.id??null,ordu:{kullanici_adi:village.player_name,koy_adi:village.village_name,x_koordinat:Number(village.x),y_koordinat:Number(village.y),irk:tribe,turnuva_yeri:Number(old?.turnuva_yeri)||0,guc_puani:base,asker_verileri:data,durum:old?.durum||'Aktif'}},error:null});
                }
                const ready=mapped.filter(x=>x.entry);if(!ready.length)throw Error('Günlük haritayla eşleşen köy yok; hiçbir kayıt yapılmadı.');
                const skipped=mapped.filter(x=>x.error);teamImportEntries=ready.map(x=>x.entry);
                message.innerHTML=(skipped.length?'<span class="team-import-warning">⚠ '+ready.length+' köy hazır; '+skipped.length+' köy eşleşmedi ve atlanacak: '+skipped.map(x=>guvenliMetin(x.name)+' ('+guvenliMetin(x.error)+')').join(' · ')+'</span>':'<span>✓ '+ready.length+' köy eşleşti ve kayda hazır.</span>')+(parsed.missingUnits.length?'<small class="team-import-warning" style="display:block;margin-top:.5rem">Eksik asker sütunları 0 kaydedilecek: '+parsed.missingUnits.map(guvenliMetin).join(', ')+'</small>':'');
                save.textContent='Kaydet ('+ready.length+' köy)';save.disabled=false;
            }catch(err){message.innerHTML='<span class="team-import-warning">✕ '+guvenliMetin(err.message)+'</span>';}
        }


function orduTablosunuCiz() {
            const orduGovde = document.getElementById('ordu-tablo-govde');
            if (!orduGovde) return;

            ['koord', 'kullanici_adi', 'koy_adi', 'birlik', 'irk', 'turnuva_yeri', 'guc_puani', 'team_defense_power', 'koc', 'manco', 'reis', 'kp', 'son_guncelleme'].forEach(k => {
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
            if((teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview&&state.teamRoleFilter!=='Tümü'){
                const roleKey=state.teamRoleFilter==='attack'?'attack':'defense';
                enGuncelOrdular=enGuncelOrdular.filter(o=>(combinedArmyView?individualArmyRole(o):effectiveTeamRole(o))[roleKey]);
            }

            enGuncelOrdular.sort((a, b) => {
                const dA = a.asker_verileri || {};
                const dB = b.asker_verileri || {};
                let valA = a[state.aktifSortKolon];
                let valB = b[state.aktifSortKolon];

                if((teamMode||combinedArmyView)&&state.aktifSortKolon==='guc_puani'){valA=teamArmyPower(a).attack;valB=teamArmyPower(b).attack;}
                else if((teamMode||combinedArmyView)&&state.aktifSortKolon==='team_defense_power'){valA=teamArmyPower(a).defense;valB=teamArmyPower(b).defense;}
                else if (state.aktifSortKolon === 'koord') {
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
                    const updatedAt=new Date(o.son_guncelleme),tarih=updatedAt.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}),saat=updatedAt.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
                    const teamRoleMarkup=teamMode?(()=>{const role=effectiveTeamRole(o),managerSet=o.ekip_yonetici_saldiri!==null&&o.ekip_yonetici_saldiri!==undefined,managerValue=managerSet?teamRoleCode(o.ekip_yonetici_saldiri,o.ekip_yonetici_savunma):teamRoleCode(o.ekip_uye_saldiri??o.ekip_auto_saldiri,o.ekip_uye_savunma??o.ekip_auto_savunma);return '<div class="team-role-summary">'+(role.attack?'<span title="Saldırı ordusu">⚔️</span>':'')+(role.defense?'<span title="Savunma ordusu">🛡️</span>':'')+'</div>'+(options.canOverrideRole?'<select data-team-manager-role="'+o.id+'" onclick="event.stopPropagation()" aria-label="Yönetici plan rolü">'+teamRoleOptions(managerValue)+'</select>':'')})():combinedArmyView?individualArmyRoleControl(o):'';
                    const authorizedArmyTable=(teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview;

                    return `
                        <tr onclick="detaySatiriGoster(${o.id})" class="hover:bg-slate-800/60 cursor-pointer transition select-none">
                            ${authorizedArmyTable?`<td class="p-3"><div class="team-army-summary"><div class="team-army-player-line"><span class="team-army-player">${guvenliMetin(o.kullanici_adi)}</span><span class="team-army-ty">(TY: ${guvenliMetin(String(Number.isFinite(Number(o.turnuva_yeri))?Number(o.turnuva_yeri):0))})</span></div><div class="team-army-coordinate">(${o.x_koordinat}|${o.y_koordinat})</div><div class="team-army-village"><span aria-hidden="true">🏠</span><span class="team-army-village-name">${guvenliMetin(o.koy_adi)}</span></div></div></td>`:`<td class="p-3 font-mono font-bold text-emerald-400">(${o.x_koordinat}|${o.y_koordinat})</td><td class="p-3 font-medium text-white">${guvenliMetin(o.kullanici_adi)}</td><td class="p-3 text-slate-300">${guvenliMetin(o.koy_adi)}</td>`}
                            <td class="p-3 text-slate-400">${guvenliMetin(birlik)}</td>
                            <td class="p-3"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700">${guvenliMetin(o.irk)}</span></td>
                            ${authorizedArmyTable?'':`<td class="p-3 font-bold text-amber-400">TY ${o.turnuva_yeri}</td>`}
                            <td class="p-3 font-mono font-bold text-slate-100 ${(teamMode||combinedArmyView)?'team-power-attack':''}" ${(teamMode||combinedArmyView)?'title="'+teamArmyPower(o).attack.toLocaleString('tr-TR')+'"':''}>${(teamMode||combinedArmyView)?compactTeamPower(teamArmyPower(o).attack):(o.guc_puani||0).toLocaleString('tr-TR')}</td>
                            ${(teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview?`<td class="p-3 font-mono font-bold team-power-defense" title="${teamArmyPower(o).defense.toLocaleString('tr-TR')}">${compactTeamPower(teamArmyPower(o).defense)}</td>`:''}
                            <td class="p-3 text-center font-mono">${koc.toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center font-mono">${manco.toLocaleString('tr-TR')}</td>
                            <td class="p-3 text-center font-mono">${reis.toLocaleString('tr-TR')}</td>
                            ${combinedArmyView?`<td class="p-3 text-center">%${[0,25,50,75].includes(Number(d._hero_boots))?Number(d._hero_boots):0}</td><td class="p-3 text-center">%${[0,15,20,25].includes(Number(d._hero_standard))?Number(d._hero_standard):0}</td>`:''}
                            <td class="p-3 text-center">
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${kp === 'VAR' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}">${guvenliMetin(kp)}</span>
                            </td>
                            <td class="p-3 text-slate-400 text-xs">${(teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview?'<span class="team-updated-date">'+tarih+'</span><small class="team-updated-time">'+saat+'</small>':tarih+(saat?' '+saat:'')}</td>
                            ${authorizedArmyTable?`<td class="p-3 text-center team-army-role-cell">${teamRoleMarkup}</td>`:''}
                            <td class="p-3 text-center">
                                ${authorizedArmyTable?'':teamRoleMarkup}
                                ${groupCanEdit(o)?`<button onclick="durumDegistir(${o.id}, '${durum === 'Aktif' ? 'Pasif' : 'Aktif'}', event)" class="px-2.5 py-1 rounded-lg text-xs font-bold transition ${durum === 'Aktif' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30 hover:bg-rose-500/30'}">${guvenliMetin(durum)}</button>`:guvenliMetin(durum)}
                            </td>
                        </tr>
                        <tr id="detay-satir-${o.id}" class="hidden bg-slate-950/80 border-y border-slate-800">
                            <td colspan="${(teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview?(combinedArmyView?'14':'12'):'13'}" class="p-3 text-xs">
                                <div class="pt-expanded-army" aria-label="Taarruz Kadrosu">
                                    ${renderArmyCard(o)}
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('');
            } else {
                orduGovde.innerHTML = `<tr><td colspan="${(teamMode||combinedArmyView)&&tab==='ordular'&&!options.villageOverview?(combinedArmyView?'14':'12'):'13'}" class="p-8 text-center text-slate-500">${(teamMode||combinedArmyView)&&state.teamRoleFilter!=='Tümü'?(combinedArmyView?'Bu türde':'Bu rolde')+' görüntülenecek ordu yok.':'Kayıtlı ordu bulunamadı.'}</td></tr>`;
            }
            if(teamMode&&options.canOverrideRole){orduGovde.querySelectorAll('[data-team-manager-role]').forEach(select=>select.onchange=async()=>{const code=select.value;const pair=code==='hybrid'?[true,true]:code==='attack'?[true,false]:[false,true];select.disabled=true;try{await options.updateTeamManagerRole(Number(select.dataset.teamManagerRole),...pair);await verileriYukle();}catch(err){select.disabled=false;alert('Yönetici rolü güncellenemedi: '+err.message);await verileriYukle();}});}
            if(combinedArmyView)orduGovde.querySelectorAll('select[data-personal-army-role]').forEach(select=>select.onchange=event=>updateIndividualArmyRole(Number(select.dataset.armyId),select.value,event));
            lucide.createIcons();
        }

        // ==========================================
        // ORDU ARŞİVİ: FİLTRELEME, SIRALAMA & SAYFALAMA
        // ==========================================
        function arsivFiltrele(tur, val) {
            if(!teamMode)selectedHistory.clear();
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

            let liste = [...archivePlayerRows()];

            if (state.arsivFilterKoord) {
                liste = liste.filter(o => {
                    const kStr = `${o.x_koordinat}|${o.y_koordinat}`;
                    return kStr === state.arsivFilterKoord;
                });
            }
            if (state.arsivFilterOyuncu !== 'Tümü') {
                liste = liste.filter(o => o.kullanici_adi === state.arsivFilterOyuncu);
            }
            if (state.arsivFilterKoy) {
                liste = liste.filter(o => (o.koy_adi || '') === state.arsivFilterKoy);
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
                    if(!teamMode){const missingA=a.turnuva_yeri==null,missingB=b.turnuva_yeri==null;if(missingA!==missingB)return missingA?1:-1;}
                    valA = a.turnuva_yeri ?? 0;
                    valB = b.turnuva_yeri ?? 0;
                } else if (state.arsivSortKolon === 'guc_puani' || state.arsivSortKolon === 'defense_power') {
                    const kind=state.arsivSortKolon==='guc_puani'?'attack':'defense';
                    valA = teamMode?(a.guc_puani||0):(archivePower(a)?.[kind]??-1);
                    valB = teamMode?(b.guc_puani||0):(archivePower(b)?.[kind]??-1);
                } else if (state.arsivSortKolon === 'koc') {
                    valA = teamMode?(dA._koc ?? dA['Koç'] ?? 0):archiveUnitCount(a,'koc');
                    valB = teamMode?(dB._koc ?? dB['Koç'] ?? 0):archiveUnitCount(b,'koc');
                } else if (state.arsivSortKolon === 'manco') {
                    valA = teamMode?(dA._manco ?? dA['Manco'] ?? 0):archiveUnitCount(a,'manco');
                    valB = teamMode?(dB._manco ?? dB['Manco'] ?? 0):archiveUnitCount(b,'manco');
                } else if (state.arsivSortKolon === 'reis') {
                    valA = teamMode?(dA._reis ?? dA['Reis'] ?? 0):archiveUnitCount(a,'reis');
                    valB = teamMode?(dB._reis ?? dB['Reis'] ?? 0):archiveUnitCount(b,'reis');
                } else if (state.arsivSortKolon === 'son_guncelleme') {
                    if(!teamMode){const missingA=!a.son_guncelleme,missingB=!b.son_guncelleme;if(missingA!==missingB)return missingA?1:-1;}
                    valA = new Date(a.son_guncelleme).getTime() || 0;
                    valB = new Date(b.son_guncelleme).getTime() || 0;
                }

                return state.arsivSortYon === 'asc' ? valA - valB : valB - valA;
            });

            ['turnuva_yeri', 'guc_puani', 'defense_power', 'koc', 'manco', 'reis', 'son_guncelleme'].forEach(k => {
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

            if (sayfaBilgi) sayfaBilgi.innerText = `Sayfa ${state.arsivSayfa} / ${toplamSayfa} (${liste.length} / ${(teamMode?state.tumArsivKayitlari:state.gecmisKayitlari).length} Kayıt)`;
            if (btnPrev) btnPrev.disabled = (state.arsivSayfa <= 1);
            if (btnNext) btnNext.disabled = (state.arsivSayfa >= toplamSayfa);

            const baslangic = (state.arsivSayfa - 1) * state.sayfaBasiKayit;
            const sayfaKayitlari = liste.slice(baslangic, baslangic + state.sayfaBasiKayit);
            if(!teamMode)filteredHistory=liste.map(o=>o.id);

            if (sayfaKayitlari.length > 0) {
                arsivGovde.innerHTML = sayfaKayitlari.map(o => {
                    const d = o.asker_verileri || {};
                    const birlik = d._birlik || '-';
                    const kp = d._kp || 'YOK';
                    const koc = teamMode?(d._koc ?? d['Koç'] ?? d['Koçbaşı'] ?? 0):archiveUnitCount(o,'koc');
                    const manco = teamMode?(d._manco ?? d['Manco'] ?? d['Mancınık'] ?? d['Trebüşe'] ?? d['Ateş Mancınığı'] ?? 0):archiveUnitCount(o,'manco');
                    const reis = teamMode?(d._reis ?? d['Reis'] ?? d['Senatör'] ?? d['Kabile Reisi'] ?? 0):archiveUnitCount(o,'reis');
                    const durum = o.durum || 'Aktif';
                    const tarihDegeri = new Date(o.son_guncelleme);
                    const tarih = o.son_guncelleme && Number.isFinite(tarihDegeri.getTime()) ? tarihDegeri.toLocaleDateString('tr-TR', {day:'2-digit',month:'2-digit',year:'numeric'}) : '-';
                    const saat = tarih === '-' ? '' : tarihDegeri.toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit',second:'2-digit'});

                    const detayAskerler = Object.entries(d)
                        .filter(([k]) => !k.startsWith('_') && !['Koç', 'Koçbaşı', 'Manco', 'Mancınık', 'Trebüşe', 'Ateş Mancınığı', 'Reis', 'Senatör', 'Kabile Reisi'].includes(k))
                        .map(([k, v]) => `<span class="bg-slate-950 px-2.5 py-1 rounded-md border border-slate-800 text-slate-300"><b class="text-white">${guvenliMetin(k)}:</b> ${Number(v).toLocaleString('tr-TR')}</span>`)
                        .join(' ');

                    return `
                        <tr onclick="arsivDetayGoster(${o.id})" class="hover:bg-slate-800/60 cursor-pointer transition select-none">
                            ${!teamMode?`<td class="p-2.5 text-center history-select-cell" onclick="event.stopPropagation()"><input type="checkbox" data-history-id="${o.id}" aria-label="${guvenliMetin(o.kullanici_adi)} ${guvenliMetin(o.koy_adi)} geçmiş kaydını seç" ${selectedHistory.has(o.id)?'checked':''}></td>`:''}
                            <td class="p-2.5 font-mono font-bold text-emerald-400">(${o.x_koordinat}|${o.y_koordinat})</td>
                            <td class="p-2.5 font-medium text-white">${guvenliMetin(o.kullanici_adi)}</td>
                            <td class="p-2.5 text-slate-300">${guvenliMetin(o.koy_adi)}</td>
                            <td class="p-2.5 text-slate-400">${guvenliMetin(birlik)}</td>
                            <td class="p-2.5"><span class="px-2 py-0.5 rounded text-[10px] bg-slate-800 border border-slate-700">${guvenliMetin(o.irk)}</span></td>
                            <td class="p-2.5 font-bold text-amber-400">${o.turnuva_yeri == null?'—':'TY '+guvenliMetin(o.turnuva_yeri)}</td>
                            <td class="p-2.5 font-mono font-bold text-slate-100" ${!teamMode?`title="${archivePowerExact(o,'attack')}"`:''}>${teamMode?(o.guc_puani || 0).toLocaleString('tr-TR'):archivePowerLabel(o,'attack')}</td>
                            ${!teamMode?`<td class="p-2.5 font-mono font-bold" title="${archivePowerExact(o,'defense')}">${archivePowerLabel(o,'defense')}</td>`:''}
                            <td class="p-2.5 text-center font-mono">${koc.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center font-mono">${manco.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center font-mono">${reis.toLocaleString('tr-TR')}</td>
                            <td class="p-2.5 text-center">
                                <span class="px-2 py-0.5 rounded text-[10px] font-bold ${kp === 'VAR' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-slate-800 text-slate-400'}">${guvenliMetin(kp)}</span>
                            </td>
                            <td class="p-2.5 text-slate-400 text-xs" ${!teamMode&&o.event_type==='baseline'?`title="İlk aktarım öncesindeki son ordu güncellemesi${o.aktarim_tarihi?' · Arşive aktarım: '+guvenliMetin(dateLabel(o.aktarim_tarihi)):''}"`:''}><span class="archive-date">${tarih}</span><span class="archive-time">${saat}</span></td>
                            <td class="p-2.5 text-center">
                                <div class="flex items-center justify-center gap-1.5" onclick="event.stopPropagation()">
                                    ${!teamMode?`<button type="button" onclick="gecmisDuzenleAc(${o.id})" title="Geçmiş kaydını düzenle" aria-label="Geçmiş kaydını düzenle" class="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg border border-slate-700 transition"><i data-lucide="edit-3" class="w-3.5 h-3.5"></i></button><button type="button" onclick="gecmisSil(${o.id})" title="Geçmiş kaydını sil" aria-label="Geçmiş kaydını sil" class="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-700 transition"><i data-lucide="trash-2" class="w-3.5 h-3.5"></i></button>`:groupCanEdit(o)?`<button onclick="orduDuzenleModalAc(${o.id}, event)" title="Düzenle" class="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                                    </button>
                                    ${(options.canDelete?options.canDelete(o):groupCanEdit(o))?`<button onclick="orduSil(${o.id}, event)" title="Sil" class="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                    </button>`:''}`:'<span class="text-slate-500">Sahibi düzenler</span>'}
                                </div>
                            </td>
                        </tr>
                        <tr id="arsiv-detay-satir-${o.id}" class="hidden bg-slate-950/80 border-y border-slate-800">
                            <td colspan="${teamMode?13:15}" class="p-3 text-xs">
                                ${!teamMode?`<div class="pt-archive-expanded">${renderArmyCard(o)}</div>`:`<div class="flex items-center gap-2 flex-wrap">
                                    <span class="text-emerald-400 font-bold flex items-center gap-1"><i data-lucide="info" class="w-3.5 h-3.5"></i> Taarruz Kadrosu:</span>
                                    ${detayAskerler || '<span class="text-slate-500">Piyade/Süvari detayı yok</span>'}
                                </div>`}
                            </td>
                        </tr>
                    `;
                }).join('');
            } else {
                arsivGovde.innerHTML = `<tr><td colspan="${teamMode?13:15}" class="p-8 text-center text-slate-500">Filtreye uygun arşiv kaydı bulunamadı.</td></tr>`;
            }
            if(!teamMode)updateHistorySelection();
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


 


 let trackedPlayer=null, trackingRevision=0, noteBusy=false, notesCursor=null, noteLoading=false, editingNote=null;
 const visibleNotes=new Map();
 const pt=id=>document.getElementById(id);
 const fmt=n=>Number(n||0).toLocaleString('tr-TR');
 const safeNumber=n=>Number.isFinite(Number(n))?Number(n):0;
 const coord=o=>String(o.x_koordinat)+'|'+String(o.y_koordinat);
 const dateLabel=v=>{const d=new Date(v);return v&&Number.isFinite(d.getTime())?d.toLocaleString('tr-TR'):'-';};
 function latestArmies(rows){
   const byCoord=new Map();
   const stamp=o=>Date.parse(o.son_guncelleme)||0;
   for(const row of rows){
     const key=coord(row),prev=byCoord.get(key);
     if(!prev||stamp(row)>stamp(prev)||(stamp(row)===stamp(prev)&&row.id>prev.id))byCoord.set(key,row);
   }
   return [...byCoord.values()];
 }
 const fullUnitRosters={"Cermen":[{"name":"Tokmak Sallayan","idx":0,"art":"teutons","keys":["Tokmak","Tokmak Sallayan"]},{"name":"Mızrakçı","idx":1,"art":"teutons","keys":["Mızrakçı"]},{"name":"Balta Sallayan","idx":2,"art":"teutons","keys":["Balta","Balta Sallayan"]},{"name":"Casus","idx":3,"art":"teutons","keys":["Casus"]},{"name":"Paladin","idx":4,"art":"teutons","keys":["Paladin"]},{"name":"Toyton","idx":5,"art":"teutons","keys":["Toyton"]},{"name":"Koçbaşı","idx":6,"art":"teutons","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"teutons","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Reis","idx":8,"art":"teutons","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"teutons","keys":["Göçmen"]}],"Galya":[{"name":"Phalanx","idx":0,"art":"gauls","keys":["Phalanx"]},{"name":"Kılıçlı","idx":1,"art":"gauls","keys":["Kılıçlı"]},{"name":"Casus","idx":2,"art":"gauls","keys":["Casus"]},{"name":"Toytatın Şimşeği","idx":3,"art":"gauls","keys":["Toytat","Toytatın Şimşeği"]},{"name":"Druyid","idx":4,"art":"gauls","keys":["Druyid"]},{"name":"Heduan","idx":5,"art":"gauls","keys":["Heduan"]},{"name":"Koçbaşı","idx":6,"art":"gauls","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"gauls","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Kabile Reisi","idx":8,"art":"gauls","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"gauls","keys":["Göçmen"]}],"Roma":[{"name":"Lejyoner","idx":0,"art":"romans","keys":["Lejyoner"]},{"name":"Pretoryan","idx":1,"art":"romans","keys":["Pretoryan"]},{"name":"Emperyan","idx":2,"art":"romans","keys":["Emperyan"]},{"name":"Equites Legati","idx":3,"art":"romans","keys":["Equites Legati"]},{"name":"Equites Imperatoris","idx":4,"art":"romans","keys":["İmparator","Equites Imperatoris"]},{"name":"Equites Caesaris","idx":5,"art":"romans","keys":["Sezar","Equites Caesaris"]},{"name":"Koçbaşı","idx":6,"art":"romans","keys":["_koc","Koç","Koçbaşı"]},{"name":"Ateş Mancınığı","idx":7,"art":"romans","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Senatör","idx":8,"art":"romans","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"romans","keys":["Göçmen"]}],"Hun":[{"name":"Paralı Asker","idx":0,"art":"huns","keys":["Paralı Asker"]},{"name":"Okçu","idx":1,"art":"huns","keys":["Okçu"]},{"name":"Gözcü","idx":2,"art":"huns","keys":["Gözcü"]},{"name":"Bozkır Atlısı","idx":3,"art":"huns","keys":["Bozkır","Bozkır Atlısı"]},{"name":"Nişancı","idx":4,"art":"huns","keys":["Nişancı"]},{"name":"Akasir Atlısı","idx":5,"art":"huns","keys":["Akasir Atlısı"]},{"name":"Koçbaşı","idx":6,"art":"huns","keys":["_koc","Koç","Koçbaşı"]},{"name":"Mancınık","idx":7,"art":"huns","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Logades","idx":8,"art":"huns","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"huns","keys":["Göçmen"]}],"Mısır":[{"name":"Köle Milis","idx":0,"art":"egyptians","keys":["Köle Milis"]},{"name":"Kül Bekçisi","idx":1,"art":"egyptians","keys":["Kül Bekçisi"]},{"name":"Kopeş Savaşçısı","idx":2,"art":"egyptians","keys":["Khopesh","Kopeş","Kopeş Savaşçısı"]},{"name":"Sopdu Kâşifi","idx":3,"art":"egyptians","keys":["Sopdu Kâşifi"]},{"name":"Anhur Bekçisi","idx":4,"art":"egyptians","keys":["Anhur Bekçisi"]},{"name":"Savaş Arabalı Reşef","idx":5,"art":"egyptians","keys":["Resheph","Reşef","Savaş Arabalı Reşef"]},{"name":"Koçbaşı","idx":6,"art":"egyptians","keys":["_koc","Koç","Koçbaşı"]},{"name":"Taş Mancınığı","idx":7,"art":"egyptians","keys":["_manco","Manco","Mancınık","Trebüşe","Ateş Mancınığı","Taş Mancınığı"]},{"name":"Eyalet Başkanı","idx":8,"art":"egyptians","keys":["_reis","Reis","Senatör","Kabile Reisi","Eyalet Başkanı","Logades"]},{"name":"Göçmen","idx":9,"art":"egyptians","keys":["Göçmen"]}]};
 function unitCount(o,a){
   const d=o?.asker_verileri||{};
   for(const k of a.keys)if(Object.prototype.hasOwnProperty.call(d,k)&&d[k]!==undefined&&d[k]!==null)return safeNumber(d[k]);
   return 0;
 }
 function archivePower(o){
   const units=fullUnitRosters[o?.irk];
   if(!units)return null;
   const normalized={...o.asker_verileri};
   for(const unit of units)normalized[unit.name]=unitCount(o,unit);
   return teamArmyPower({...o,asker_verileri:normalized});
 }
 function compactArchivePower(value){const n=Math.max(0,Math.round(Number(value)||0));if(n>=999950)return (n/1000000).toLocaleString('tr-TR',{maximumFractionDigits:1})+'m';if(n>=1000)return (n/1000).toLocaleString('tr-TR',{maximumFractionDigits:1})+'k';return n.toLocaleString('tr-TR');}
 function archivePowerLabel(o,kind){const power=archivePower(o);return power?compactArchivePower(power[kind]):'—';}
 function archivePowerExact(o,kind){const power=archivePower(o);return power?power[kind].toLocaleString('tr-TR'):'—';}
 function archiveUnitCount(o,kind){const keys={koc:['_koc','Koç','Koçbaşı'],manco:['_manco','Manco','Mancınık','Trebüşe','Ateş Mancınığı','Taş Mancınığı'],reis:['_reis','Reis','Senatör','Kabile Reisi','Eyalet Başkanı','Logades']};return unitCount(o,{keys:keys[kind]||[]});}
 const siege=(o,kind)=>archiveUnitCount(o,kind);
 function unitIcon(a){
   return '<img src="/portal/assets/troop-icons-v2/'+a.art+'-'+a.idx+'.webp'+(a.art==='teutons'?'?v=correct-teutons-v4':'')+'" width="30" height="30" alt="" loading="lazy">';
 }
 function playerNames(){return [...new Set([...state.tumArsivKayitlari,...state.gecmisKayitlari].map(o=>o.kullanici_adi).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));}
 function replaceOptions(el,items,value,placeholder='Tümü'){
   if(!el)return;
   el.replaceChildren(new Option(placeholder,''));
   for(const item of items){const [key,label]=Array.isArray(item)?item:[item,item];el.add(new Option(label,key));}
   el.value=items.some(item=>(Array.isArray(item)?item[0]:item)===value)?value:'';
 }
 function refreshPlayerList(query=''){
   if(tab!=='arsiv'||!alive)return;
   const q=query.trim().toLocaleLowerCase('tr');
   const names=playerNames().filter(n=>!q||n.toLocaleLowerCase('tr').includes(q));
   replaceOptions(pt('pt-player-select'),playerNames(),trackedPlayer,'Oyuncu seçin…');
   const suggestions=pt('pt-player-suggestions');suggestions.replaceChildren();
   if(q.length>=2)for(const name of names.slice(0,50)){const button=document.createElement('button');button.type='button';button.setAttribute('role','option');button.textContent=name;button.onclick=()=>choosePlayer(name);suggestions.append(button);}
   suggestions.hidden=q.length<2||!names.length;
 }
 function archivePlayerRows(){
   const all=teamMode?state.tumArsivKayitlari:state.gecmisKayitlari;
   if(!trackedPlayer)return all;
   return all.filter(o=>o.kullanici_adi===trackedPlayer);
 }
 function refreshArchiveOptions(reset=false){
   if(tab!=='arsiv'||!alive)return;
   const rows=archivePlayerRows();
   if(reset){state.arsivFilterKoord='';state.arsivFilterKoy='';state.arsivFilterOyuncu='Tümü';state.arsivFilterBirlik='Tümü';state.arsivFilterIrk='Tümü';state.arsivFilterKP='Tümü';state.arsivSayfa=1;for(const id of ['arsiv-filter-irk','arsiv-filter-kp'])pt(id).value='Tümü';}
   const coords=[...new Set(rows.map(coord))].sort().map(k=>[k,'('+k+')']);
   const villages=[...new Set(rows.map(o=>o.koy_adi).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
   replaceOptions(pt('arsiv-filter-koord'),coords,state.arsivFilterKoord);state.arsivFilterKoord=pt('arsiv-filter-koord').value;
   replaceOptions(pt('arsiv-filter-koy'),villages,state.arsivFilterKoy);state.arsivFilterKoy=pt('arsiv-filter-koy').value;
   for(const [id,key,values] of [['arsiv-filter-oyuncu','arsivFilterOyuncu',rows.map(o=>o.kullanici_adi)],['arsiv-filter-birlik','arsivFilterBirlik',rows.map(o=>o.asker_verileri?._birlik||'-')]]){
     const select=pt(id),opts=[...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));
     select.replaceChildren(new Option('Tümü','Tümü'));for(const v of opts)select.add(new Option(v,v));if(!opts.includes(state[key]))state[key]='Tümü';select.value=state[key];
   }
   if(trackedPlayer){state.arsivFilterOyuncu=trackedPlayer;const sel=pt('arsiv-filter-oyuncu');if(!Array.from(sel.options).some(o=>o.value===trackedPlayer))sel.add(new Option(trackedPlayer,trackedPlayer));sel.value=trackedPlayer;sel.disabled=true;}
   else pt('arsiv-filter-oyuncu').disabled=false;
   pt('pt-archive-scope').textContent=trackedPlayer?trackedPlayer+' · Tüm geçmiş ordu kayıtları':(teamMode?(options.archiveScope||'Grup üyelerinin geçmiş kayıtları'):'Tüm oyuncuların geçmiş kayıtları');
 }
 function renderArmyCard(o){
   const units=Object.prototype.hasOwnProperty.call(fullUnitRosters,o.irk)?fullUnitRosters[o.irk]:[];
      return '<article class="pt-army-card"><div class="pt-army-head"><strong>'+guvenliMetin(o.koy_adi)+' ('+guvenliMetin(coord(o))+')</strong><span class="pt-army-meta">'+guvenliMetin(o.irk)+' · '+guvenliMetin(o.durum)+(teamMode?' · Güç: '+fmt(o.guc_puani):' · Saldırı: '+archivePowerLabel(o,'attack')+' · Savunma: '+archivePowerLabel(o,'defense'))+'</span></div><div class="pt-army-meta">Son güncelleme: '+guvenliMetin(dateLabel(o.son_guncelleme))+'</div>'+(units.length?'<div class="pt-scroll"><table class="pt-unit-table" style="--unit-count:'+units.length+'"><thead><tr>'+units.map(a=>'<th scope="col" aria-label="'+guvenliMetin(a.name)+'" title="'+guvenliMetin(a.name)+'">'+unitIcon(a)+(tab==='arsiv'?'':guvenliMetin(a.name))+'</th>').join('')+'</tr></thead><tbody><tr>'+units.map(a=>'<td>'+fmt(unitCount(o,a))+'</td>').join('')+'</tr></tbody></table></div>':'<p>Bu ırk için asker ikonları tanımlı değil.</p>')+'</article>';
 }
 function playerSummary(){
   if(!alive||!trackedPlayer)return;
   // A world coordinate represents one current army. Old owner names and rows remain in archive.
   const rows=latestArmies(state.tumArsivKayitlari).filter(o=>o.kullanici_adi===trackedPlayer);
   const active=rows.filter(o=>o.durum==='Aktif');
   if(teamMode){pt('pt-name').textContent=trackedPlayer;
   const summaryRows=teamMode?rows:active;
   const totals=teamMode?[['Toplam güç',summaryRows.reduce((n,o)=>n+safeNumber(o.guc_puani),0)]]:[['Toplam saldırı gücü',summaryRows.reduce((n,o)=>n+(archivePower(o)?.attack||0),0)],['Toplam savunma gücü',summaryRows.reduce((n,o)=>n+(archivePower(o)?.defense||0),0)]];
   pt('pt-stats').innerHTML=[['Aktif ordu',active.length],...totals,['Toplam koçbaşı',summaryRows.reduce((n,o)=>n+siege(o,'koc'),0)],['Toplam mancınık',summaryRows.reduce((n,o)=>n+siege(o,'manco'),0)]].map(([label,n])=>'<div class="pt-stat"><span>'+label+'</span><strong title="'+fmt(n)+'">'+(!teamMode&&label.includes('gücü')?compactArchivePower(n):fmt(n))+'</strong></div>').join('');
   }
   pt('pt-armies').innerHTML=rows.length?rows.map(renderArmyCard).join(''):'<p class="pt-muted">Bu oyuncunun güncel ordu kaydı bulunamadı. Geçmiş kayıtları arşivde görebilirsin.</p>';
 }
 async function loadPlayerTracking(append=false){
   if(!alive||!trackedPlayer||tab!=='arsiv'||(append&&(noteLoading||notesCursor===null)))return;
   const player=trackedPlayer,rev=++trackingRevision;
   noteLoading=true;if(!append){notesCursor=null;visibleNotes.clear();pt('pt-notes').textContent='Notlar yükleniyor...';}
   pt('pt-older-notes').hidden=true;pt('pt-note-form').querySelector('button').disabled=true;
   try{
     let query=db.from('oyuncu_notlari').select('id,note_text,created_at,updated_at').eq('world_id',AKTIF_DUNYA.id).is('group_id', null).eq('player_name',player).order('id',{ascending:false}).limit(51);
     if(append)query=query.lt('id',notesCursor);
     const {data,error}=await query;
     if(!alive||rev!==trackingRevision)return;
     if(error)throw Error(error.message);
     const rows=(data||[]).slice(0,50);
     for(const n of rows)if(Number.isSafeInteger(n.id))visibleNotes.set(n.id,n);
     const html=rows.filter(n=>Number.isSafeInteger(n.id)).map(n=>'<div class="pt-note"><div class="pt-note-header"><div><time>'+guvenliMetin(dateLabel(n.created_at))+'</time>'+(n.updated_at?'<span class="pt-muted"> · Düzenlendi: '+guvenliMetin(dateLabel(n.updated_at))+'</span>':'')+'</div><div class="pt-note-actions"><button type="button" class="button subtle" data-note-edit="'+n.id+'">Düzenle</button><button type="button" class="button subtle pt-delete-note" data-note-delete="'+n.id+'">Sil</button></div></div><p>'+guvenliMetin(n.note_text)+'</p></div>').join('');
     if(append)pt('pt-notes').insertAdjacentHTML('beforeend',html);
     else pt('pt-notes').innerHTML=html||'<p class="pt-muted">Henüz oyuncu notu yok.</p>';
     notesCursor=(data||[]).length>50&&rows.length?rows[rows.length-1].id:null;
     pt('pt-older-notes').hidden=notesCursor===null;
     pt('pt-note-form').querySelector('button').disabled=noteBusy;
   }catch(err){if(alive&&rev===trackingRevision){if(!append)pt('pt-notes').textContent='Notlar okunamadı. Bağlantıyı kontrol et.';else pt('pt-message').textContent='Eski notlar okunamadı.';pt('pt-older-notes').hidden=notesCursor===null;console.warn('Oyuncu notları:',err.message);}}
   finally{if(rev===trackingRevision)noteLoading=false;}
 }
 function resetNoteEditor(){
   editingNote=null;pt('pt-note').value='';pt('pt-note-label').textContent='Yeni yönetim notu';pt('pt-note-save').textContent='Notu kaydet';pt('pt-note-cancel').hidden=true;
 }
 function editNote(id){
   if(!alive||noteBusy||noteLoading||!trackedPlayer||!visibleNotes.has(id))return;
   if(pt('pt-note').value.trim()&&editingNote!==id&&!confirm('Kaydedilmemiş not değişiklikleri iptal edilsin mi?'))return;
   editingNote=id;pt('pt-note').value=visibleNotes.get(id).note_text;pt('pt-note-label').textContent='Yönetim notunu düzenle';pt('pt-note-save').textContent='Değişiklikleri kaydet';pt('pt-note-cancel').hidden=false;pt('pt-note').focus();
 }
 async function deleteNote(id){
   if(!alive||noteBusy||noteLoading||!trackedPlayer||!visibleNotes.has(id)||!confirm('Bu oyuncu notu kalıcı olarak silinsin mi?'))return;
   const player=trackedPlayer;noteBusy=true;pt('pt-note-save').disabled=true;
   try{
     const {data,error}=await db.from('oyuncu_notlari').delete().eq('world_id',AKTIF_DUNYA.id).is('group_id', null).eq('player_name',player).eq('id',id).select('id');
     if(!alive)return;if(error)throw Error(error.message);if(data?.length!==1)throw Error('Not silinemedi veya artık mevcut değil.');
     if(editingNote===id)resetNoteEditor();pt('pt-message').textContent='Not silindi.';noteBusy=false;await loadPlayerTracking();
   }catch(err){if(alive){pt('pt-message').textContent='Not silinemedi. '+err.message;pt('pt-note-save').disabled=false;}}
   finally{noteBusy=false;}
 }
 function choosePlayer(name){
   if(noteBusy)return false;
   name=name?.trim()||null;
   if(name!==trackedPlayer&&(pt('pt-note').value.trim()||editingNote!==null)&&!confirm('Kaydedilmemiş not değişiklikleri iptal edilsin mi?'))return false;
   if(name!==trackedPlayer)resetNoteEditor();
   if(!teamMode&&name!==trackedPlayer)selectedHistory.clear();
   trackedPlayer=name;trackingRevision++;notesCursor=null;noteLoading=false;visibleNotes.clear();
   pt('pt-detail').hidden=!name;pt('pt-message').textContent='';pt('pt-player').value=name||'';
   refreshPlayerList();refreshArchiveOptions(true);arsivTablosunuCiz();
   if(name){playerSummary();loadPlayerTracking();}
   return true;
 }
 function initPlayerTracking(){
   if(tab!=='arsiv')return;
   pt('pt-player').addEventListener('input',()=>{pt('pt-message').textContent='';refreshPlayerList(pt('pt-player').value);});
   pt('pt-player-select').addEventListener('change',()=>{const value=pt('pt-player-select').value;if(value&&playerNames().includes(value))choosePlayer(value);});
   pt('pt-search').addEventListener('submit',e=>{
     e.preventDefault();const typed=pt('pt-player').value.trim();if(typed.length<2){pt('pt-message').textContent='Oyuncu önerileri için en az iki karakter yaz.';return;}
     const matches=playerNames().filter(n=>n.toLocaleLowerCase('tr').includes(typed.toLocaleLowerCase('tr')));
     const exact=matches.find(n=>n.toLocaleLowerCase('tr')===typed.toLocaleLowerCase('tr'));
     if(exact){choosePlayer(exact);return;}
     pt('pt-message').textContent=matches.length?'Oyuncuyu önerilerden seç.':'Bu adla eşleşen arşiv kaydı bulunamadı.';
   });
   pt('pt-clear').addEventListener('click',()=>choosePlayer(null));
   pt('pt-older-notes').addEventListener('click',()=>loadPlayerTracking(true));
   pt('pt-note-cancel').addEventListener('click',()=>{if(!noteBusy)resetNoteEditor();});
   pt('pt-notes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.noteEdit)editNote(Number(b.dataset.noteEdit));if(b.dataset.noteDelete)deleteNote(Number(b.dataset.noteDelete));});
   pt('pt-note-form').addEventListener('submit',async e=>{
     e.preventDefault();if(!alive||!trackedPlayer||noteBusy||noteLoading)return;
     const note=pt('pt-note').value.trim(),player=trackedPlayer;if(!note||note.length>2000)return;
     noteBusy=true;const button=pt('pt-note-form').querySelector('button');button.disabled=true;
     try{
       const id=editingNote;
       const result=id===null?await db.from('oyuncu_notlari').insert({world_id:AKTIF_DUNYA.id,player_name:player,note_text:note}):await db.from('oyuncu_notlari').update({note_text:note}).eq('world_id',AKTIF_DUNYA.id).is('group_id', null).eq('player_name',player).eq('id',id).select('id');
       if(!alive)return;if(result.error)throw Error(result.error.message);if(id!==null&&result.data?.length!==1)throw Error('Not güncellenemedi veya artık mevcut değil.');
       resetNoteEditor();pt('pt-message').textContent=id===null?'Not kaydedildi.':'Not güncellendi.';noteBusy=false;await loadPlayerTracking();
     }
     catch(err){if(alive){pt('pt-message').textContent='Not kaydedilemedi. '+err.message;button.disabled=false;}}
     finally{noteBusy=false;}
   });
 }

async function verileriYukle(){
 if(!alive)return false;
 const seq=++readSeq;
 try{
  const {data,error}=await db.from('ordular').select('*').eq('world_id',AKTIF_DUNYA.id).is('group_id', null).order('id',{ascending:false});
  if(!alive||seq!==readSeq)return false;
  if(error)throw Error(error.message);
  state.tumArsivKayitlari=(data||[]).filter(o=>Number.isSafeInteger(o.id)).map(o=>({...o, durum:o.durum==='Pasif'?'Pasif':'Aktif',asker_verileri:o.asker_verileri&&typeof o.asker_verileri==='object'?o.asker_verileri:{}}));
  if(tab==='arsiv'&&!teamMode){
    const history=[];let cursor=null;
    do{
      let query=db.from('ordu_gecmisi').select('id,army_id,player_name,event_type,recorded_at,snapshot').eq('world_id',AKTIF_DUNYA.id).is('group_id',null).order('id',{ascending:false}).limit(1000);
      if(cursor!==null)query=query.lt('id',cursor);
      const page=await query;
      if(!alive||seq!==readSeq)return false;
      if(page.error)throw page.error;
      const rows=page.data||[];
      for(const row of rows){
        if(!Number.isSafeInteger(row.id))continue;
        const snap=row.snapshot&&typeof row.snapshot==='object'?row.snapshot:{};
        const historicalDate=row.event_type==='baseline'?(snap.son_guncelleme&&Number.isFinite(Date.parse(snap.son_guncelleme))?snap.son_guncelleme:null):row.recorded_at;
        history.push({id:row.id,army_id:row.army_id,event_type:row.event_type,kullanici_adi:row.player_name,koy_adi:snap.koy_adi||'',x_koordinat:snap.x_koordinat,y_koordinat:snap.y_koordinat,irk:snap.irk||'',guc_puani:Number(snap.guc_puani)||0,turnuva_yeri:snap.turnuva_yeri??null,durum:snap.durum||'—',asker_verileri:snap.asker_verileri&&typeof snap.asker_verileri==='object'?snap.asker_verileri:{},son_guncelleme:historicalDate,aktarim_tarihi:row.event_type==='baseline'?row.recorded_at:null});
      }
      cursor=rows.length===1000?rows[rows.length-1].id:null;
    }while(cursor!==null);
    state.gecmisKayitlari=history;const ids=new Set(history.map(o=>o.id));for(const id of selectedHistory)if(!ids.has(id))selectedHistory.delete(id);
  }
  for(const [id,key,values] of [['arsiv-filter-oyuncu','arsivFilterOyuncu',state.tumArsivKayitlari.map(o=>o.kullanici_adi)],['arsiv-filter-birlik','arsivFilterBirlik',state.tumArsivKayitlari.map(o=>o.asker_verileri._birlik||'-')]]){
    const select=document.getElementById(id);
    if(select){select.replaceChildren(new Option('Tümü','Tümü'));for(const v of [...new Set(values.filter(Boolean))])select.add(new Option(v,v));select.value=state[key];}
  }
  refreshPlayerList();refreshArchiveOptions();orduTablosunuCiz();arsivTablosunuCiz();if(trackedPlayer)playerSummary();renderTeamVillageOverview();return true;
 }catch(err){if(alive&&seq===readSeq){for(const id of ['ordu-tablo-govde','arsiv-tablo-govde']){const el=document.getElementById(id);if(el){el.innerHTML='<tr><td colspan="13" class="p-6 text-center">Kayıtlar alınamadı. Sayfayı yenile.</td></tr>';}}console.error('Ordular:',err.message);}return false;}
}

 let historyBusy=false;
 function updateHistorySelection(){
   const count=root.querySelector('#history-selection-count'),select=root.querySelector('#history-select-filtered'),clear=root.querySelector('#history-clear-selection'),remove=root.querySelector('#history-delete-selected');
   if(!count)return;
   count.textContent=selectedHistory.size+' kayıt seçildi';
   select.disabled=historyBusy||!filteredHistory.length;clear.disabled=historyBusy||!selectedHistory.size;remove.disabled=historyBusy||!selectedHistory.size;
   root.querySelectorAll('#arsiv-tablo-govde input[data-history-id]').forEach(input=>{input.disabled=historyBusy;});
 }
 if(tab==='arsiv'&&!teamMode){
   root.querySelector('#arsiv-tablo-govde').addEventListener('change',e=>{const input=e.target.closest('[data-history-id]');if(!input||historyBusy)return;const id=Number(input.dataset.historyId);if(input.checked)selectedHistory.add(id);else selectedHistory.delete(id);root.querySelector('#history-selection-message').textContent='';updateHistorySelection();});
   root.querySelector('#history-select-filtered').addEventListener('click',()=>{if(historyBusy)return;if(filteredHistory.length>10000){root.querySelector('#history-selection-message').textContent='Tek seferde en fazla 10.000 kayıt seçilebilir; filtreleri daraltın.';return;}selectedHistory.clear();filteredHistory.forEach(id=>selectedHistory.add(id));root.querySelector('#history-selection-message').textContent='';arsivTablosunuCiz();});
   root.querySelector('#history-clear-selection').addEventListener('click',()=>{if(historyBusy)return;selectedHistory.clear();root.querySelector('#history-selection-message').textContent='';arsivTablosunuCiz();});
   root.querySelector('#history-delete-selected').addEventListener('click',async()=>{
     if(historyBusy||!selectedHistory.size)return;
     const ids=[...selectedHistory];
     if(!confirm(`Seçilen ${ids.length} geçmiş kaydı kalıcı olarak silinsin mi?\n\nBu işlem geri alınamaz; güncel ordular etkilenmez.`))return;
     historyBusy=true;updateHistorySelection();const message=root.querySelector('#history-selection-message');message.textContent='';
     try{
       const result=await db.rpc('bireysel_ordu_gecmisi_toplu_sil',{p_world:AKTIF_DUNYA.id,p_ids:ids});
       if(result.error)throw result.error;if(result.data!==ids.length)throw Error('Silinen kayıt sayısı doğrulanamadı.');
       selectedHistory.clear();const loaded=await verileriYukle();if(alive&&loaded)message.textContent=ids.length+' geçmiş kaydı silindi.';
     }catch(err){if(alive)message.textContent='Toplu silme tamamlanamadı: '+err.message;}
     finally{historyBusy=false;if(alive)updateHistorySelection();}
   });
 }
 function gecmisDuzenleAc(id){
   if(teamMode||historyBusy)return;
   const row=state.gecmisKayitlari.find(item=>item.id===id),units=fullUnitRosters[row?.irk];
   if(!row||!units){alert('Bu kaydın asker türleri bulunamadı.');return;}
   document.getElementById('history-edit-dialog')?.remove();
   const dialog=document.createElement('dialog');
   dialog.id='history-edit-dialog';
   dialog.className='bg-slate-900 text-slate-100 border border-slate-700 rounded-2xl p-6 w-full max-w-2xl shadow-2xl';
   dialog.innerHTML=`<form id="history-edit-form" class="space-y-5"><div class="flex justify-between items-center gap-3"><h3 class="text-xl font-bold">Geçmiş kaydını düzenle</h3><button type="button" id="history-close" aria-label="Kapat" class="text-slate-300 text-2xl">×</button></div><p class="text-sm text-slate-400">${guvenliMetin(row.kullanici_adi)} · ${guvenliMetin(row.koy_adi)} (${guvenliMetin(coord(row))}) · ${guvenliMetin(dateLabel(row.son_guncelleme))}</p><p class="text-sm text-slate-400">Değişiklikler yalnızca bu geçmiş kaydına uygulanır.</p><label class="block text-sm">Turnuva Yeri <input name="ty" type="number" min="0" max="20" step="1" placeholder="Bilinmiyor" value="${row.turnuva_yeri==null?'':guvenliMetin(row.turnuva_yeri)}" class="block mt-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 w-32 text-white"></label><div class="grid grid-cols-2 sm:grid-cols-5 gap-3">${units.map((u,i)=>`<label class="text-xs text-center text-slate-300 flex flex-col items-center gap-1">${unitIcon(u)}<span>${guvenliMetin(u.name)}</span><input aria-label="${guvenliMetin(u.name)} sayısı" type="number" name="unit${i}" min="0" max="1000000000" step="1" required value="${unitCount(row,u)}" class="bg-slate-950 border border-slate-700 rounded-lg px-2 py-2 w-full text-white"></label>`).join('')}</div><p id="history-error" role="alert" class="text-rose-400 text-sm"></p><div class="flex justify-end gap-2"><button type="button" id="history-cancel" class="px-4 py-2 rounded-lg border border-slate-600">Vazgeç</button><button type="submit" class="px-4 py-2 rounded-lg bg-emerald-500 text-slate-950 font-bold">Geçmişi kaydet</button></div></form>`;
   const style=document.createElement('style');
   style.textContent=`#history-edit-dialog{box-sizing:border-box;width:min(720px,calc(100vw - 32px));max-height:90vh;overflow:auto;padding:24px;background:var(--panel,#101c30);color:var(--text,#e6edf9);border:1px solid var(--line,#273b57);border-radius:18px;box-shadow:0 24px 80px #0009}#history-edit-dialog::backdrop{background:#000b;backdrop-filter:blur(3px)}#history-edit-form>div:first-child{display:flex;align-items:center;justify-content:space-between;gap:12px}#history-edit-form h3{margin:0;font-size:20px}#history-edit-form p{margin:12px 0;color:var(--muted,#a2b4ca)}#history-edit-form>label{display:block;margin:18px 0;font-size:13px}#history-edit-form input{box-sizing:border-box;display:block;margin-top:5px;width:100%;min-width:0;background:var(--bg,#08101f);color:var(--text,#e6edf9);border:1px solid var(--line,#273b57);border-radius:8px;padding:8px;font:inherit}#history-edit-form input[name=ty]{width:125px}#history-edit-form>div:nth-of-type(2){display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:10px}#history-edit-form>div:nth-of-type(2) label{display:flex;flex-direction:column;align-items:center;gap:3px;font-size:11px;text-align:center}#history-edit-form>div:nth-of-type(2) label span{min-height:28px}#history-edit-form>div:last-child{display:flex;justify-content:flex-end;gap:8px;margin-top:16px}#history-edit-form button{cursor:pointer;border:1px solid var(--line,#273b57);border-radius:8px;padding:9px 14px;background:var(--panel,#101c30);color:var(--text,#e6edf9);font:inherit}#history-edit-form button[type=submit]{background:#10b981;color:#071e17;font-weight:700}#history-edit-form #history-close{padding:0 8px;font-size:24px;border:0;background:transparent}#history-edit-form #history-error{color:#fb7185}@media(max-width:550px){#history-edit-form>div:nth-of-type(2){grid-template-columns:repeat(2,minmax(0,1fr))}}`;
   dialog.prepend(style);root.appendChild(dialog);
   const close=()=>{if(!historyBusy){dialog.close();dialog.remove();}};
   dialog.querySelector('#history-close').onclick=close;dialog.querySelector('#history-cancel').onclick=close;
   dialog.addEventListener('cancel',e=>{if(historyBusy)e.preventDefault();else dialog.remove();});
   dialog.querySelector('form').onsubmit=async e=>{
     e.preventDefault();if(historyBusy)return;
     const data={...row.asker_verileri}, form=e.currentTarget, tyValue=form.elements.ty.value;
     for(const u of units)for(const key of u.keys)delete data[key];
     units.forEach((u,i)=>{const count=Number(form.elements['unit'+i].value);data[u.name]=count;if(i===6)data._koc=count;if(i===7)data._manco=count;if(i===8)data._reis=count;});
     const power=teamArmyPower({...row,asker_verileri:data}).attack;
     historyBusy=true;form.querySelector('[type=submit]').disabled=true;
     try{
       const result=await db.rpc('bireysel_ordu_gecmisi_duzenle',{p_id:id,p_world:AKTIF_DUNYA.id,p_asker:data,p_ty:tyValue===''?null:Number(tyValue),p_guc:power});
       if(result.error)throw result.error;
       historyBusy=false;close();await verileriYukle();
     }catch(err){if(alive){dialog.querySelector('#history-error').textContent='Kayıt güncellenemedi: '+err.message;form.querySelector('[type=submit]').disabled=false;}}
     finally{historyBusy=false;}
   };
   dialog.showModal();
 }
 async function gecmisSil(id){
   if(teamMode||historyBusy)return;
   const row=state.gecmisKayitlari.find(item=>item.id===id);if(!row)return;
   if(!confirm(`${row.kullanici_adi} · ${row.koy_adi} (${coord(row)}) geçmiş kaydı silinsin mi?\n\nBu işlem geri alınamaz; güncel orduyu etkilemez.`))return;
   historyBusy=true;updateHistorySelection();
   try{const result=await db.rpc('bireysel_ordu_gecmisi_sil',{p_id:id,p_world:AKTIF_DUNYA.id});if(result.error)throw result.error;await verileriYukle();}
   catch(err){if(alive)alert('Geçmiş kaydı silinemedi: '+err.message);}
   finally{historyBusy=false;if(alive)updateHistorySelection();}
 }
 const handlers={modalAc,modalKapat,modalOrduAc,askerAlanlariniGuncelle,koordSorgula,orduKaydet,kolonSirala,durumFiltrele,detaySatiriGoster,arsivDetayGoster,durumDegistir,orduSil,orduDuzenleModalAc,orduGuncelle,arsivFiltrele,arsivKolonSirala,arsivSayfaDegistir,gecmisDuzenleAc,gecmisSil};
 for(const [name,fn] of Object.entries(handlers))window[name]=(...args)=>{if(alive)return fn(...args);};
 document.getElementById('tab-ordular').classList.toggle('hidden',tab==='arsiv');
 document.getElementById('tab-arsiv').classList.toggle('hidden',tab!=='arsiv');
 if(!teamMode)initPlayerTracking();lucide.createIcons();verileriYukle();haritayiIndirVeBellegeAl();
 return ()=>{alive=false;readSeq++;haritaYuklemeNo++;state.tumArsivKayitlari=[];state.HARITA_BELLEGI=Object.create(null);for(const name of Object.keys(handlers))delete window[name];root.replaceChildren();};
}};
})();
