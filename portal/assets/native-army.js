/* Native portal army and archive: shared authenticated client, no frame or second Auth. */
(function(){
"use strict";
const markup="<!-- 1. ORDULAR SEKMESİ -->\n            <section id=\"tab-ordular\" class=\"space-y-6\">\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Sütun başlıklarına tıklayarak sıralayabilir, Durum başlığından filtreleyebilirsiniz.</p>\n                    </div>\n                    <div class=\"flex items-center gap-3\">\n                        <button onclick=\"modalOrduAc()\" class=\"bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-4 py-2.5 rounded-xl transition flex items-center gap-2 shadow-lg shadow-emerald-500/20 text-xs sm:text-sm\">\n                            <i data-lucide=\"plus-circle\" class=\"w-4 h-4\"></i> Ordu Ekle\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/80 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th onclick=\"kolonSirala('koord')\" class=\"p-3 cursor-pointer hover:text-white transition\">Koord <span id=\"sort-icon-koord\"></span></th>\n                                    <th onclick=\"kolonSirala('kullanici_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Oyuncu <span id=\"sort-icon-kullanici_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('koy_adi')\" class=\"p-3 cursor-pointer hover:text-white transition\">Köy <span id=\"sort-icon-koy_adi\"></span></th>\n                                    <th onclick=\"kolonSirala('birlik')\" class=\"p-3 cursor-pointer hover:text-white transition\">Birlik <span id=\"sort-icon-birlik\"></span></th>\n                                    <th onclick=\"kolonSirala('irk')\" class=\"p-3 cursor-pointer hover:text-white transition\">Irk <span id=\"sort-icon-irk\"></span></th>\n                                    <th onclick=\"kolonSirala('turnuva_yeri')\" class=\"p-3 text-amber-400 cursor-pointer hover:text-amber-300 transition\">TY <span id=\"sort-icon-turnuva_yeri\"></span></th>\n                                    <th onclick=\"kolonSirala('guc_puani')\" class=\"p-3 font-bold text-slate-100 cursor-pointer hover:text-emerald-400 transition\">Güç <span id=\"sort-icon-guc_puani\"></span></th>\n                                    <th onclick=\"kolonSirala('koc')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Koç <span id=\"sort-icon-koc\"></span></th>\n                                    <th onclick=\"kolonSirala('manco')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Manco <span id=\"sort-icon-manco\"></span></th>\n                                    <th onclick=\"kolonSirala('reis')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">Reis <span id=\"sort-icon-reis\"></span></th>\n                                    <th onclick=\"kolonSirala('kp')\" class=\"p-3 text-center cursor-pointer hover:text-white transition\">KP <span id=\"sort-icon-kp\"></span></th>\n                                    <th onclick=\"kolonSirala('son_guncelleme')\" class=\"p-3 cursor-pointer hover:text-white transition\">Son Güncelleme <span id=\"sort-icon-son_guncelleme\"></span></th>\n                                    <th class=\"p-3 text-center\">\n                                        <div class=\"inline-flex items-center gap-1 bg-slate-900 border border-slate-700 px-2 py-1 rounded-lg\">\n                                            <select onchange=\"durumFiltrele(this.value)\" id=\"select-durum-filtre\" class=\"bg-transparent text-xs font-bold text-slate-200 outline-none cursor-pointer\">\n                                                <option value=\"Tümü\">Durum (Tümü)</option>\n                                                <option value=\"Aktif\">Yalnızca Aktif</option>\n                                                <option value=\"Pasif\">Yalnızca Pasif</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"ordu-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Ordular yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- 2. ORDU ARŞİVİ SEKMESİ -->\n            <section id=\"tab-arsiv\" class=\"hidden space-y-6\">\n<section id=\"player-tracking\" class=\"player-tracking\">\n <div class=\"pt-head\"><h2>Oyuncu Takibi</h2><p>Oyuncunun güncel orduları ve yönetim notları.</p></div>\n <form id=\"pt-search\" class=\"pt-search\">\n  <div class=\"pt-picker\"><label for=\"pt-player-select\">Oyuncu seç</label><select id=\"pt-player-select\"><option value=\"\">Oyuncu seçin…</option></select></div>\n  <div class=\"pt-picker\"><label for=\"pt-player\">Yazarak ara</label><input id=\"pt-player\" placeholder=\"Oyuncu adını yaz…\" maxlength=\"200\" autocomplete=\"off\"></div>\n  <button type=\"submit\" class=\"button primary\">Oyuncuyu göster</button><button type=\"button\" id=\"pt-clear\" class=\"button subtle\">Seçimi temizle</button>\n </form>\n <div id=\"pt-detail\" hidden>\n  <h3 id=\"pt-name\" class=\"pt-player-name\"></h3>\n  <div id=\"pt-stats\" class=\"pt-stats\"></div>\n  <h3>Güncel orduları</h3><div id=\"pt-armies\"></div>\n  <div class=\"pt-notes-section\"><h3>Oyuncu notları</h3><form id=\"pt-note-form\"><label for=\"pt-note\" id=\"pt-note-label\">Yeni yönetim notu</label><textarea id=\"pt-note\" maxlength=\"2000\" rows=\"3\" required placeholder=\"Örn. Mancınık üretimini artırmasını istedim.\"></textarea><div class=\"pt-note-actions\"><button type=\"submit\" class=\"button primary\" id=\"pt-note-save\">Notu kaydet</button><button type=\"button\" id=\"pt-note-cancel\" class=\"button subtle\" hidden>Vazgeç</button></div></form><div id=\"pt-notes\" role=\"status\"></div><button type=\"button\" class=\"button subtle\" id=\"pt-older-notes\" hidden>Daha eski notları göster</button></div>\n </div>\n <p id=\"pt-message\" role=\"status\" class=\"pt-muted\"></p>\n</section>\n<div class=\"pt-archive-heading\"><h2 class=\"pt-list-heading\">Ordu arşivi kayıtları</h2><p id=\"pt-archive-scope\">Tüm oyuncuların geçmiş kayıtları</p></div>\n\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Koordinat, köy ve diğer sütunlardan seçim yaparak geçmiş kayıtları karşılaştırabilirsin.</p>\n                    </div>\n                    <div class=\"flex items-center gap-2\">\n                        <button onclick=\"arsivSayfaDegistir(-1)\" id=\"btn-arsiv-prev\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            &larr; Önceki\n                        </button>\n                        <span id=\"arsiv-sayfa-bilgi\" class=\"text-xs font-mono text-emerald-400 px-2\">Sayfa 1 / 1</span>\n                        <button onclick=\"arsivSayfaDegistir(1)\" id=\"btn-arsiv-next\" class=\"px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg text-xs font-semibold disabled:opacity-40 disabled:cursor-not-allowed\">\n                            Sonraki &rarr;\n                        </button>\n                    </div>\n                </div>\n\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl\">\n                    <div class=\"overflow-x-auto\">\n                        <table id=\"arsiv-kayit-tablosu\" class=\"w-full text-left text-slate-300\"><colgroup><col style=\"width:8.3673%\"><col style=\"width:11.4286%\"><col style=\"width:11.4286%\"><col style=\"width:7.5510%\"><col style=\"width:7.4490%\"><col style=\"width:4.2857%\"><col style=\"width:8.7755%\"><col style=\"width:5.6122%\"><col style=\"width:6.5306%\"><col style=\"width:5.0000%\"><col style=\"width:5.9184%\"><col style=\"width:9.7959%\"><col style=\"width:7.8571%\"></colgroup>\n                            <thead class=\"bg-slate-950/90 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">KOORD</span>\n                                            <select onchange=\"arsivFiltrele('koord', this.value)\" id=\"arsiv-filter-koord\" aria-label=\"Koordinat filtresi\" class=\"w-full\"><option value=\"\">Tümü</option></select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">OYUNCU</span>\n                                            <select onchange=\"arsivFiltrele('oyuncu', this.value)\" id=\"arsiv-filter-oyuncu\" aria-label=\"Oyuncu filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">KÖY</span>\n                                            <select onchange=\"arsivFiltrele('koy', this.value)\" id=\"arsiv-filter-koy\" aria-label=\"Köy filtresi\" class=\"w-full\"><option value=\"\">Tümü</option></select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">BİRLİK</span>\n                                            <select onchange=\"arsivFiltrele('birlik', this.value)\" id=\"arsiv-filter-birlik\" aria-label=\"Birlik filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-2.5 align-top\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200\">IRK</span>\n                                            <select onchange=\"arsivFiltrele('irk', this.value)\" id=\"arsiv-filter-irk\" aria-label=\"Irk filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"Galya\">Galya</option>\n                                                <option value=\"Roma\">Roma</option>\n                                                <option value=\"Cermen\">Cermen</option>\n                                                <option value=\"Hun\">Hun</option>\n                                                <option value=\"Mısır\">Mısır</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('turnuva_yeri')\" class=\"p-2.5 align-top cursor-pointer hover:text-amber-300 transition text-amber-400 font-bold\">\n                                        <span class=\"block pt-1\">TY <span id=\"arsiv-sort-turnuva_yeri\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('guc_puani')\" class=\"p-2.5 align-top cursor-pointer hover:text-emerald-300 transition text-slate-100 font-bold\">\n                                        <span class=\"block pt-1\">GÜÇ <span id=\"arsiv-sort-guc_puani\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('koc')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KOÇ <span id=\"arsiv-sort-koc\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('manco')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">MANCO <span id=\"arsiv-sort-manco\"></span></span>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('reis')\" class=\"p-2.5 align-top text-center cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">REİS <span id=\"arsiv-sort-reis\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top text-center\">\n                                        <div class=\"archive-filter-head\">\n                                            <span class=\"font-bold text-slate-200 block\">KP</span>\n                                            <select onchange=\"arsivFiltrele('kp', this.value)\" id=\"arsiv-filter-kp\" aria-label=\"KP filtresi\" class=\"w-full bg-slate-900 border border-slate-700 text-slate-200 text-[10px] font-bold rounded px-1 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü</option>\n                                                <option value=\"VAR\">VAR</option>\n                                                <option value=\"YOK\">YOK</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"arsivKolonSirala('son_guncelleme')\" class=\"p-2.5 align-top cursor-pointer hover:text-white transition\">\n                                        <span class=\"block pt-1\">KAYIT<br>TARİHİ <span id=\"arsiv-sort-son_guncelleme\"></span></span>\n                                    </th>\n                                    <th class=\"p-2.5 align-top text-center\">\n                                        <span class=\"block pt-1\">İŞLEM</span>\n                                    </th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"arsiv-tablo-govde\" class=\"divide-y divide-slate-800/60 font-medium\">\n                                <tr><td colspan=\"13\" class=\"p-8 text-center text-slate-500\">Arşiv yükleniyor...</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n\n            <!-- MODAL 1: YENİ ORDU EKLE -->\n    <div id=\"modal-ordu\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"shield-plus\" class=\"w-5 h-5 text-emerald-400\"></i> Yeni Köy & Ordu Ekle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <div class=\"grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">X Koordinatı (-200..200)</label>\n                    <input type=\"number\" id=\"m-ordu-x\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"50\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-emerald-400 mb-1\">Y Koordinatı (-200..200)</label>\n                    <input type=\"number\" id=\"m-ordu-y\" min=\"-200\" max=\"200\" oninput=\"koordSorgula('ordu')\" onkeyup=\"koordSorgula('ordu')\" required placeholder=\"-20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-white font-mono outline-none focus:border-emerald-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">Turnuva Yeri (0..20)</label>\n                    <input type=\"number\" id=\"m-ordu-ty\" min=\"0\" max=\"20\" value=\"0\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-2 text-sm text-amber-400 font-bold outline-none focus:border-amber-500\">\n                </div>\n                <div>\n                    <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                    <select id=\"m-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg px-2 py-2 text-xs text-white\">\n                        <option value=\"YOK\" selected>YOK</option>\n                        <option value=\"VAR\">VAR</option>\n                    </select>\n                </div>\n            </div>\n\n            <div class=\"grid grid-cols-3 gap-3\">\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                    <input type=\"text\" id=\"m-ordu-koy\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu Adı</label>\n                    <input type=\"text\" id=\"m-ordu-nick\" required placeholder=\"Otomatik dolar\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                    <input type=\"text\" id=\"m-ordu-birlik\" placeholder=\"Birlik Adı\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-sm text-white outline-none\">\n                </div>\n            </div>\n\n            <input type=\"hidden\" id=\"m-ordu-irk\" value=\"Galya\">\n\n            <div class=\"border-t border-slate-800 pt-3\">\n                <span id=\"asker-baslik-etiket\" class=\"block text-xs font-bold text-emerald-400 uppercase tracking-wider mb-2\">Galya Saldırı Kadrosu</span>\n                <div id=\"asker-input-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n            </div>\n\n            <button type=\"button\" onclick=\"orduKaydet()\" class=\"w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-500/20\">\n                Orduyu Veritabanına Kaydet\n            </button>\n        </div>\n    </div>\n\n    <!-- MODAL 2: ORDU DÜZENLEME MODALI -->\n    <div id=\"modal-ordu-duzenle\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"edit-3\" class=\"w-5 h-5 text-amber-400\"></i> Ordu Kaydını Düzenle\n                </h3>\n                <button onclick=\"modalKapat('modal-ordu-duzenle')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"orduGuncelle(event)\" class=\"space-y-4\">\n                <input type=\"hidden\" id=\"edit-ordu-id\">\n                <input type=\"hidden\" id=\"edit-ordu-irk\">\n\n                <div class=\"grid grid-cols-4 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">X (-200..200)</label>\n                        <input type=\"number\" id=\"edit-ordu-x\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-slate-400 mb-1\">Y (-200..200)</label>\n                        <input type=\"number\" id=\"edit-ordu-y\" min=\"-200\" max=\"200\" required class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-amber-400 mb-1\">TY (0..20)</label>\n                        <input type=\"number\" id=\"edit-ordu-ty\" min=\"0\" max=\"20\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-amber-400 font-bold\">\n                    </div>\n                    <div>\n                        <label class=\"block text-[11px] font-semibold text-indigo-400 mb-1\">KP Boşluğu</label>\n                        <select id=\"edit-ordu-kp\" class=\"w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-white\">\n                            <option value=\"YOK\">YOK</option>\n                            <option value=\"VAR\">VAR</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Köy Adı</label>\n                        <input type=\"text\" id=\"edit-ordu-koy\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Oyuncu</label>\n                        <input type=\"text\" id=\"edit-ordu-nick\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Birlik</label>\n                        <input type=\"text\" id=\"edit-ordu-birlik\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                    </div>\n                </div>\n\n                <div class=\"border-t border-slate-800 pt-3\">\n                    <span id=\"edit-asker-baslik\" class=\"block text-xs font-bold text-amber-400 uppercase tracking-wider mb-2\">Asker Kadrosunu Güncelle</span>\n                    <div id=\"edit-asker-alani\" class=\"grid grid-cols-3 gap-2.5\"></div>\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-500/20\">\n                    Değişiklikleri Kaydet\n                </button>\n            </form>\n        </div>\n    </div>\n\n    ";
const css="#portal-native-army{--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;color:var(--text);min-width:0}html[data-theme=light] #portal-native-army{--army-amber:#9a5800;--army-rose:#be123c;--army-indigo:#4338ca}#portal-native-army table{width:100%;border-collapse:collapse;white-space:nowrap}#portal-native-army table td,#portal-native-army table th{border-bottom:1px solid var(--line)}#portal-native-army input,#portal-native-army select,#portal-native-army textarea{font:inherit;color:var(--text);background:var(--panel);box-sizing:border-box;min-width:0}#portal-native-army select option{background:var(--panel);color:var(--text)}#portal-native-army input:focus,#portal-native-army select:focus{outline:1px solid var(--accent)}#portal-native-army button{font-family:inherit}#portal-native-army .bg-emerald-500,#portal-native-army .bg-amber-500{color:#081b17}#portal-native-army [id^=modal-]>div{max-height:90vh;overflow-y:auto}#portal-native-army .army-map-label{color:var(--muted);font-size:12px;margin:0 0 14px}#portal-native-army .army-map-dot{display:none}#portal-native-army .army-table-wrap{min-width:0}#portal-native-army p{margin-top:0}#portal-native-army svg{vertical-align:middle}#portal-native-army .space-y-6 > * + *{margin-top:24px}#portal-native-army .flex{display:flex}#portal-native-army .flex-col{flex-direction:column}@media(min-width:640px){#portal-native-army .sm\\:flex-row{flex-direction:row}}@media(min-width:640px){#portal-native-army .sm\\:items-center{align-items:center}}#portal-native-army .justify-between{justify-content:space-between}#portal-native-army .gap-4{gap:16px}#portal-native-army .text-xs{font-size:12px}@media(min-width:640px){#portal-native-army .sm\\:text-sm{font-size:13px}}#portal-native-army .text-slate-400{color:var(--muted)}#portal-native-army .mt-0\\.5{margin-top:2px}#portal-native-army .items-center{align-items:center}#portal-native-army .gap-3{gap:12px}#portal-native-army .bg-emerald-500{background-color:#10b981}#portal-native-army .hover\\:bg-emerald-600:hover{background-color:#059669}#portal-native-army .text-slate-950{color:#071e17}#portal-native-army .font-bold{font-weight:700}#portal-native-army .px-4{padding-inline:16px}#portal-native-army .py-2\\.5{padding-block:10px}#portal-native-army .rounded-xl{border-radius:12px}#portal-native-army .transition{transition:background .15s,color .15s,border-color .15s}#portal-native-army .gap-2{gap:8px}#portal-native-army .shadow-lg{box-shadow:var(--shadow)}#portal-native-army .w-4{width:16px}#portal-native-army .h-4{height:16px}#portal-native-army .bg-slate-900{background-color:var(--panel)}#portal-native-army .border{border:1px solid var(--line)}#portal-native-army .border-slate-800{border-color:var(--line)}#portal-native-army .rounded-2xl{border-radius:16px}#portal-native-army .overflow-hidden{overflow:hidden}#portal-native-army .shadow-xl{box-shadow:var(--shadow)}#portal-native-army .overflow-x-auto{overflow-x:auto}#portal-native-army .w-full{width:100%}#portal-native-army .text-left{text-align:left}#portal-native-army .text-slate-300{color:var(--text)}#portal-native-army .bg-slate-950\\/80{background-color:color-mix(in srgb,var(--bg) 80%,transparent)}#portal-native-army .uppercase{text-transform:uppercase}#portal-native-army .tracking-wider{letter-spacing:.04em}#portal-native-army .border-b{border-bottom:1px solid var(--line)}#portal-native-army .text-\\[10px\\]{font-size:10px}@media(min-width:640px){#portal-native-army .sm\\:text-\\[11px\\]{font-size:11px}}#portal-native-army .select-none{user-select:none}#portal-native-army .p-3{padding:12px}#portal-native-army .cursor-pointer{cursor:pointer}#portal-native-army .hover\\:text-white:hover{color:var(--text)}#portal-native-army .text-amber-400{color:var(--army-amber)}#portal-native-army .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-army .text-slate-100{color:var(--text)}#portal-native-army .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-army .text-center{text-align:center}#portal-native-army .inline-flex{display:inline-flex}#portal-native-army .gap-1{gap:4px}#portal-native-army .border-slate-700{border-color:var(--line)}#portal-native-army .px-2{padding-inline:8px}#portal-native-army .py-1{padding-block:4px}#portal-native-army .rounded-lg{border-radius:9px}#portal-native-army .bg-transparent{background-color:transparent}#portal-native-army .text-slate-200{color:var(--text)}#portal-native-army .outline-none{outline:none}#portal-native-army .font-medium{font-weight:500}#portal-native-army .p-8{padding:32px}#portal-native-army .text-slate-500{color:var(--muted2)}#portal-native-army .hidden{display:none!important}#portal-native-army .px-3{padding-inline:12px}#portal-native-army .py-1\\.5{padding-block:6px}#portal-native-army .bg-slate-800{background-color:var(--panel2)}#portal-native-army .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-army .text-white{color:var(--text)}#portal-native-army .font-semibold{font-weight:600}#portal-native-army .disabled\\:opacity-40:disabled{opacity:.4}#portal-native-army .disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}#portal-native-army .font-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}#portal-native-army .text-emerald-400{color:var(--accent)}#portal-native-army .bg-slate-950\\/90{background-color:color-mix(in srgb,var(--bg) 90%,transparent)}#portal-native-army .p-2\\.5{padding:10px}#portal-native-army .align-top{vertical-align:top}#portal-native-army .min-w-\\[110px\\]{min-width:110px}#portal-native-army .space-y-1 > * + *{margin-top:4px}#portal-native-army .rounded{border-radius:4px}#portal-native-army .px-1\\.5{padding-inline:6px}#portal-native-army .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-army .min-w-\\[130px\\]{min-width:130px}#portal-native-army .px-1{padding-inline:4px}#portal-native-army .min-w-\\[100px\\]{min-width:100px}#portal-native-army .min-w-\\[90px\\]{min-width:90px}#portal-native-army .block{display:block}#portal-native-army .pt-1{padding-top:4px}#portal-native-army .hover\\:text-emerald-300:hover{color:var(--accent)}#portal-native-army .fixed{position:fixed}#portal-native-army .inset-0{inset:0}#portal-native-army .bg-black\\/80{background-color:color-mix(in srgb,#000 80%,transparent)}#portal-native-army .backdrop-blur-sm{backdrop-filter:blur(4px)}#portal-native-army .z-50{z-index:90}#portal-native-army .justify-center{justify-content:center}#portal-native-army .p-4{padding:16px}#portal-native-army .overflow-y-auto{overflow-y:auto}#portal-native-army .max-w-xl{max-width:36rem}#portal-native-army .p-6{padding:24px}#portal-native-army .space-y-5 > * + *{margin-top:20px}#portal-native-army .my-8{margin-block:32px}#portal-native-army .shadow-2xl{box-shadow:var(--shadow)}#portal-native-army .pb-3{padding-bottom:12px}#portal-native-army .text-lg{font-size:18px}#portal-native-army .w-5{width:20px}#portal-native-army .h-5{height:20px}#portal-native-army .grid{display:grid}#portal-native-army .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:640px){#portal-native-army .sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}#portal-native-army .bg-slate-950{background-color:var(--bg)}#portal-native-army .border-slate-800\\/80{border-color:var(--line)}#portal-native-army .text-\\[11px\\]{font-size:11px}#portal-native-army .mb-1{margin-bottom:4px}#portal-native-army .py-2{padding-block:8px}#portal-native-army .text-sm{font-size:13px}#portal-native-army .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-army .text-indigo-400{color:var(--army-indigo)}#portal-native-army .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}#portal-native-army .border-t{border-top:1px solid var(--line)}#portal-native-army .pt-3{padding-top:12px}#portal-native-army .mb-2{margin-bottom:8px}#portal-native-army .gap-2\\.5{gap:10px}#portal-native-army .py-3\\.5{padding-block:14px}#portal-native-army .space-y-4 > * + *{margin-top:16px}#portal-native-army .grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}#portal-native-army .p-2{padding:8px}#portal-native-army .bg-amber-500{background-color:#f59e0b}#portal-native-army .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-army .mb-0\\.5{margin-bottom:2px}#portal-native-army .truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#portal-native-army .px-2\\.5{padding-inline:10px}#portal-native-army .rounded-md{border-radius:6px}#portal-native-army .hover\\:bg-slate-800\\/60:hover{background-color:var(--panel2)}#portal-native-army .py-0\\.5{padding-block:2px}#portal-native-army .border-y{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#portal-native-army .flex-wrap{flex-wrap:wrap}#portal-native-army .w-3\\.5{width:14px}#portal-native-army .h-3\\.5{height:14px}#portal-native-army .gap-1\\.5{gap:6px}#portal-native-army .p-1\\.5{padding:6px}#portal-native-army .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-army .text-rose-400{color:var(--army-rose)}#portal-native-army .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-army .bg-emerald-500\\/20{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-army .border-emerald-500\\/30{border-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-army .bg-rose-500\\/20{background-color:color-mix(in srgb,#e11d48 20%,transparent)}#portal-native-army .border-rose-500\\/30{border-color:color-mix(in srgb,#e11d48 30%,transparent)}#portal-native-army .hover\\:bg-rose-500\\/30:hover{background-color:color-mix(in srgb,#e11d48 30%,transparent)}\n#portal-native-army .divide-y > * + *{border-top:1px solid var(--line)}\n#portal-native-army .player-tracking{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px;display:grid;gap:16px;min-width:0}#portal-native-army .player-tracking [hidden]{display:none!important}#portal-native-army .player-tracking h2,#portal-native-army .pt-list-heading{font-size:20px;margin:0 0 8px;font-weight:750}#portal-native-army .player-tracking h3{font-size:15px;margin:16px 0 8px}#portal-native-army .pt-head p,#portal-native-army .pt-muted{font-size:13px;color:var(--muted);line-height:1.5}#portal-native-army .pt-search label{font-size:13px;font-weight:600;display:block;margin-bottom:6px}#portal-native-army .pt-inputrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap}#portal-native-army .player-tracking input,#portal-native-army .player-tracking textarea{border:1px solid var(--line);border-radius:9px;padding:10px;background:var(--bg);width:100%;font:inherit}#portal-native-army .pt-inputrow input{max-width:380px}#portal-native-army .pt-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}#portal-native-army .pt-stat{border:1px solid var(--line);border-radius:10px;padding:12px;background:var(--panel2);display:grid;gap:5px}#portal-native-army .pt-stat strong{font-size:19px;color:var(--accent)}#portal-native-army .pt-stat span{font-size:12px;color:var(--muted)}#portal-native-army .pt-grid{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:20px}#portal-native-army .pt-scroll{overflow-x:auto}#portal-native-army .pt-scroll th,#portal-native-army .pt-scroll td{padding:9px;text-align:left;font-size:12px}#portal-native-army .pt-history-card,#portal-native-army .pt-note{background:var(--panel2);border:1px solid var(--line);border-radius:9px;padding:11px;margin:8px 0;font-size:13px;overflow-wrap:anywhere}#portal-native-army .pt-history-card p,#portal-native-army .pt-note p{white-space:pre-wrap;margin:6px 0}#portal-native-army .pt-note time,#portal-native-army .pt-history-card time{color:var(--muted);font-size:11px}#portal-native-army .pt-up{color:var(--accent)}#portal-native-army .pt-down{color:var(--army-rose)}#portal-native-army .pt-flat{color:var(--army-amber)}#portal-native-army #pt-note-form{display:grid;gap:8px}#portal-native-army #pt-note-form button{justify-self:start}#portal-native-army .pt-history-card table{white-space:normal}#portal-native-army .pt-history-card td,#portal-native-army .pt-history-card th{padding:6px;font-size:11px;text-align:left}@media(max-width:850px){#portal-native-army .pt-grid{grid-template-columns:1fr}#portal-native-army .pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}}\n/* Readable archive and player tracking, in both portal themes. */\n#portal-native-army #tab-arsiv{font-size:14px;line-height:1.5;--pt-secondary:#c2d0e2}\nhtml[data-theme=light] #portal-native-army #tab-arsiv{--pt-secondary:#43536a}\n#portal-native-army #tab-arsiv .player-tracking{padding:18px;gap:14px}\n#portal-native-army #tab-arsiv h2{font-size:20px;color:var(--text);font-weight:750}\n#portal-native-army #tab-arsiv h3{font-size:17px;color:var(--text);margin:16px 0 9px}\n#portal-native-army #tab-arsiv .pt-player-name{font-size:19px}\n#portal-native-army #tab-arsiv p,#portal-native-army #tab-arsiv .pt-muted,#portal-native-army #tab-arsiv .text-slate-400,#portal-native-army #tab-arsiv .text-slate-500{color:var(--pt-secondary);font-size:14px;line-height:1.55}\n#portal-native-army #tab-arsiv .pt-search{display:flex;align-items:end;flex-wrap:wrap;gap:12px}\n#portal-native-army #tab-arsiv .pt-picker{flex:1 1 225px;max-width:350px;min-width:0}\n#portal-native-army #tab-arsiv .pt-picker label,#portal-native-army #tab-arsiv #pt-note-form label{font-size:14px;color:var(--text);font-weight:650}\n#portal-native-army #tab-arsiv select,#portal-native-army #tab-arsiv input:not([type=checkbox]),#portal-native-army #tab-arsiv textarea{font-size:14px;color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px 12px;min-height:36px;width:100%}\n#portal-native-army #tab-arsiv select option{font-size:14px;color:var(--text);background:var(--panel)}\n#portal-native-army #tab-arsiv button{font-size:13px;min-height:36px;font-weight:650}\n#portal-native-army #tab-arsiv .pt-stats{grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}\n#portal-native-army #tab-arsiv .pt-stat{padding:12px}\n#portal-native-army #tab-arsiv .pt-stat span{font-size:14px;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv .pt-stat strong{font-size:22px;font-variant-numeric:tabular-nums}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-card{width:900px;max-width:100%;box-sizing:border-box;padding:10px;margin:9px 0;border:1px solid var(--line);border-radius:12px;background:var(--panel2);min-width:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-head{display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;margin-bottom:8px}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-head strong{font-size:14px;color:var(--text)}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-meta{color:var(--pt-secondary);font-size:13px}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table{border-collapse:separate;border-spacing:0;table-layout:fixed;width:100%;min-width:820px;box-sizing:border-box;white-space:normal;border:1px solid var(--line);border-radius:9px;overflow:hidden}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th,#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{box-sizing:border-box;min-width:0;width:10%;padding:6px 3px;text-align:center;border-right:1px solid var(--line)}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th:last-child,#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td:last-child{border-right:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th{background:var(--bg);font-size:13px;color:var(--text);font-weight:650}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{font-size:17px;font-weight:700;font-variant-numeric:tabular-nums;border-bottom:0}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table img{display:block;width:30px;height:30px;object-fit:contain;margin:0 auto 6px;image-rendering:auto}\n#portal-native-army #tab-arsiv .pt-notes-section{margin-top:16px;border-top:1px solid var(--line);padding-top:8px}\n#portal-native-army #tab-arsiv .pt-note{padding:12px;font-size:14px}\n#portal-native-army #tab-arsiv .pt-note time{font-size:13px;font-weight:650;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv .pt-note p{color:var(--text);font-size:14px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) th{font-size:14px;color:var(--text);padding:8px 7px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) td{font-size:14px;padding:8px 7px}\n#portal-native-army #tab-arsiv table:not(.pt-unit-table) select{font-size:14px;min-width:90px;padding:7px 6px;min-height:36px}\n#portal-native-army #tab-arsiv .pt-list-heading{margin-top:24px}\n#portal-native-army #tab-arsiv .pt-archive-heading p{margin:0 0 8px}\n#portal-native-army #tab-arsiv .pt-note [hidden],#portal-native-army #tab-arsiv #pt-older-notes[hidden]{display:none!important}\n@media(max-width:850px){#portal-native-army #tab-arsiv .pt-stats{grid-template-columns:repeat(2,minmax(0,1fr))}#portal-native-army #tab-arsiv .player-tracking{padding:16px}}\n\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table th{font-size:12px;font-weight:600;line-height:1.35;overflow-wrap:anywhere}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-unit-table td{font-size:16px;overflow-wrap:anywhere}\n#portal-native-army #tab-arsiv .pt-note-actions{display:flex;gap:8px;align-items:center;flex-wrap:wrap}\n#portal-native-army #tab-arsiv .pt-note-actions [hidden]{display:none!important}\n#portal-native-army #tab-arsiv .pt-note-header{display:flex;justify-content:space-between;gap:8px;align-items:center;flex-wrap:wrap}\n#portal-native-army #tab-arsiv .pt-note-header button{font-size:13px;min-height:32px;padding:5px 10px}\n#portal-native-army #tab-arsiv .pt-delete-note{color:var(--army-rose)}\n\n/* Archive records: content-sized columns, vertically stacked filter controls. */\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu{width:100%;min-width:990px;table-layout:fixed;white-space:normal;border-collapse:collapse}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu th,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td{box-sizing:border-box;min-width:0;padding:8px 5px;vertical-align:middle;font-size:14px;line-height:1.35}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu th{vertical-align:top;font-size:12px;letter-spacing:0;white-space:normal;text-align:center}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-filter-head{display:flex;flex-direction:column;align-items:stretch;gap:5px;width:100%;min-width:0}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-filter-head>span{display:block;min-height:16px;line-height:16px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu select{display:block;width:100%;max-width:100%;min-width:0;min-height:29px;height:29px;margin:0;padding:3px 4px;font-size:12px;font-weight:500;box-sizing:border-box;text-overflow:ellipsis;border-radius:6px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu select:disabled{opacity:1;color:var(--pt-secondary)}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(1),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(n+5){text-align:center}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(2),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(3),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(4){overflow-wrap:anywhere;word-break:normal}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(1),#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(n+6):nth-child(-n+11){white-space:nowrap;font-variant-numeric:tabular-nums;font-size:13px}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(5)>span,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(11)>span{display:inline-block;max-width:100%;padding:2px 5px;font-size:11px;overflow-wrap:anywhere;box-sizing:border-box}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(12){font-size:12px;line-height:1.4;white-space:nowrap}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-date,#portal-native-army #tab-arsiv #arsiv-kayit-tablosu .archive-time{display:block}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(13)>div{gap:4px;flex-wrap:nowrap}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td:nth-child(13) button{padding:4px;min-height:29px;min-width:28px;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box}\n#portal-native-army #tab-arsiv #arsiv-kayit-tablosu td[colspan]{white-space:normal;text-align:left;padding:12px}\n\n/* Identical army card sizes; keep the familiar ten-slot row on narrow screens. */\n#portal-native-army #tab-arsiv #pt-armies{min-width:0;max-width:100%}\n#portal-native-army :is(#tab-arsiv,#tab-ordular) .pt-army-card .pt-scroll{width:100%;max-width:100%;min-width:0;overflow-x:auto}\n\n/* The expanded army row uses exactly the same card as player tracking. */\n#portal-native-army #tab-ordular{--pt-secondary:#c2d0e2}\nhtml[data-theme=light] #portal-native-army #tab-ordular{--pt-secondary:#43536a}\n#portal-native-army #tab-ordular .pt-expanded-army{min-width:0;max-width:100%;white-space:normal}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-card{width:648px;max-width:100%;margin:0;padding:7px;border-radius:10px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th,#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{vertical-align:middle}\n\n/* Compact expanded rows only: 648px, 20% larger than the previous 540px card. */\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-head{gap:6px;margin-bottom:5px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-head strong{font-size:14.4px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-army-meta{font-size:13.2px;line-height:1.35}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table{width:100%;min-width:624px;border-radius:7px}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th,#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{padding:5px 2.4px;line-height:1.25}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table th{font-size:12px;font-weight:600;overflow-wrap:anywhere}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table td{font-size:14.4px;overflow-wrap:anywhere}\n#portal-native-army #tab-ordular .pt-expanded-army .pt-unit-table img{width:21.6px;height:21.6px;margin:0 auto 4px}\n";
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
                                <div class="pt-expanded-army" aria-label="Taarruz Kadrosu">
                                    ${renderArmyCard(o)}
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
                    const tarihDegeri = new Date(o.son_guncelleme);
                    const tarih = o.son_guncelleme && Number.isFinite(tarihDegeri.getTime()) ? tarihDegeri.toLocaleDateString('tr-TR', {day:'2-digit',month:'2-digit',year:'numeric'}) : '-';
                    const saat = tarih === '-' ? '' : tarihDegeri.toLocaleTimeString('tr-TR', {hour:'2-digit',minute:'2-digit'});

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
                            <td class="p-2.5 text-slate-400 text-xs"><span class="archive-date">${tarih}</span><span class="archive-time">${saat}</span></td>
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
 const siege=(o,kind)=>unitCount(o,{keys:kind==='manco'?['_manco','Manco','Mancınık','Trebüşe','Ateş Mancınığı','Taş Mancınığı']:['_koc','Koç','Koçbaşı']});
 function unitIcon(a){
   return '<img src="/portal/assets/troop-icons-v2/'+a.art+'-'+a.idx+'.webp'+(a.art==='teutons'?'?v=correct-teutons-v4':'')+'" width="30" height="30" alt="" loading="lazy">';
 }
 function playerNames(){return [...new Set(state.tumArsivKayitlari.map(o=>o.kullanici_adi).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'tr'));}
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
   replaceOptions(pt('pt-player-select'),names,trackedPlayer,'Oyuncu seçin…');
 }
 function archivePlayerRows(){
   const all=state.tumArsivKayitlari;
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
   pt('pt-archive-scope').textContent=trackedPlayer?trackedPlayer+' · Tüm geçmiş ordu kayıtları':'Tüm oyuncuların geçmiş kayıtları';
 }
 function renderArmyCard(o){
   const units=Object.prototype.hasOwnProperty.call(fullUnitRosters,o.irk)?fullUnitRosters[o.irk]:[];
     return '<article class="pt-army-card"><div class="pt-army-head"><strong>'+guvenliMetin(o.koy_adi)+' ('+guvenliMetin(coord(o))+')</strong><span class="pt-army-meta">'+guvenliMetin(o.irk)+' · '+guvenliMetin(o.durum)+' · Güç: '+fmt(o.guc_puani)+'</span></div><div class="pt-army-meta">Son güncelleme: '+guvenliMetin(dateLabel(o.son_guncelleme))+'</div>'+(units.length?'<div class="pt-scroll"><table class="pt-unit-table"><thead><tr>'+units.map(a=>'<th scope="col">'+unitIcon(a)+guvenliMetin(a.name)+'</th>').join('')+'</tr></thead><tbody><tr>'+units.map(a=>'<td>'+fmt(unitCount(o,a))+'</td>').join('')+'</tr></tbody></table></div>':'<p>Bu ırk için asker ikonları tanımlı değil.</p>')+'</article>';
 }
 function playerSummary(){
   if(!alive||!trackedPlayer)return;
   // A world coordinate represents one current army. Old owner names and rows remain in archive.
   const rows=latestArmies(state.tumArsivKayitlari).filter(o=>o.kullanici_adi===trackedPlayer);
   const active=rows.filter(o=>o.durum==='Aktif');
   pt('pt-name').textContent=trackedPlayer;
   pt('pt-stats').innerHTML=[['Aktif ordu',active.length],['Toplam güç',rows.reduce((n,o)=>n+safeNumber(o.guc_puani),0)],['Toplam koçbaşı',rows.reduce((n,o)=>n+siege(o,'koc'),0)],['Toplam mancınık',rows.reduce((n,o)=>n+siege(o,'manco'),0)]].map(([label,n])=>'<div class="pt-stat"><span>'+label+'</span><strong>'+fmt(n)+'</strong></div>').join('');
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
   trackedPlayer=name;trackingRevision++;notesCursor=null;noteLoading=false;visibleNotes.clear();
   pt('pt-detail').hidden=!name;pt('pt-message').textContent='';pt('pt-player').value=name||'';
   refreshPlayerList();refreshArchiveOptions(true);arsivTablosunuCiz();
   if(name){playerSummary();loadPlayerTracking();}
   return true;
 }
 function initPlayerTracking(){
   if(tab!=='arsiv')return;
   pt('pt-player').addEventListener('input',()=>refreshPlayerList(pt('pt-player').value));
   pt('pt-player-select').addEventListener('change',()=>{const value=pt('pt-player-select').value;if(value&&!choosePlayer(value))refreshPlayerList();});
   pt('pt-search').addEventListener('submit',e=>{
     e.preventDefault();const typed=pt('pt-player').value.trim();if(!typed)return;
     const names=playerNames(),exact=names.find(n=>n.toLocaleLowerCase('tr')===typed.toLocaleLowerCase('tr'));
     const matches=names.filter(n=>n.toLocaleLowerCase('tr').includes(typed.toLocaleLowerCase('tr')));
     if(exact)choosePlayer(exact);else if(matches.length===1)choosePlayer(matches[0]);else if(matches.length>1){pt('pt-message').textContent='Birden fazla oyuncu bulundu. Açılır menüden seç.';pt('pt-player-select').focus();}else choosePlayer(typed);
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
  for(const [id,key,values] of [['arsiv-filter-oyuncu','arsivFilterOyuncu',state.tumArsivKayitlari.map(o=>o.kullanici_adi)],['arsiv-filter-birlik','arsivFilterBirlik',state.tumArsivKayitlari.map(o=>o.asker_verileri._birlik||'-')]]){
    const select=document.getElementById(id);
    if(select){select.replaceChildren(new Option('Tümü','Tümü'));for(const v of [...new Set(values.filter(Boolean))])select.add(new Option(v,v));select.value=state[key];}
  }
  refreshPlayerList();refreshArchiveOptions();orduTablosunuCiz();arsivTablosunuCiz();if(trackedPlayer)playerSummary();return true;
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