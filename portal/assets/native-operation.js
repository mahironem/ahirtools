/* Native operation planner — one portal client, no frame. */
(function(){"use strict";
const markup="<!-- 4. OPERASYON KURGU SEKMESİ (ÇİFT MODLU) -->\n            <section id=\"tab-operasyon\" class=\"space-y-8\">\n                <div class=\"flex flex-col sm:flex-row sm:items-center justify-between gap-4\">\n                    <div>\n                        \n                        <p class=\"text-xs sm:text-sm text-slate-400 mt-0.5\">Hedef odaklı veya Ordu odaklı milisaniyelik planlama yapın.</p>\n                    </div>\n\n                    <!-- MOD SEÇİM BUTONLARI -->\n                    <div class=\"flex items-center gap-1.5 bg-slate-950 p-1.5 rounded-2xl border border-slate-800\">\n                        <button type=\"button\" onclick=\"wizModDegistir('hedef_odakli')\" id=\"btn-mod-hedef\" class=\"px-3.5 py-2 rounded-xl text-xs font-bold transition bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 flex items-center gap-2\">\n                            <i data-lucide=\"crosshair\" class=\"w-4 h-4\"></i>\n                            <span>Hedef Odaklı (1 Hedef &larr; Çok Ordu)</span>\n                        </button>\n                        <button type=\"button\" onclick=\"wizModDegistir('ordu_odakli')\" id=\"btn-mod-ordu\" class=\"px-3.5 py-2 rounded-xl text-xs font-bold transition text-slate-400 hover:text-white flex items-center gap-2\">\n                            <i data-lucide=\"shield\" class=\"w-4 h-4\"></i>\n                            <span>Ordu Odaklı (1 Ordu &rarr; Çok Hedef)</span>\n                        </button>\n                    </div>\n                </div>\n\n                <!-- 3 ADIMLI SİHİRBAZ KARTI -->\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl p-5 sm:p-6 shadow-2xl space-y-6\">\n                    \n                    <!-- Adım Göstergeleri -->\n                    <div class=\"grid grid-cols-3 gap-2 border-b border-slate-800 pb-4\">\n                        <div id=\"step-ind-1\" class=\"flex items-center gap-2 text-emerald-400 font-bold text-xs sm:text-sm\">\n                            <span class=\"w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs\">1</span>\n                            <span id=\"step-txt-1\">Hedef & İstihbarat</span>\n                        </div>\n                        <div id=\"step-ind-2\" class=\"flex items-center gap-2 text-slate-500 font-bold text-xs sm:text-sm\">\n                            <span class=\"w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs\">2</span>\n                            <span id=\"step-txt-2\">Ordu Seçimi</span>\n                        </div>\n                        <div id=\"step-ind-3\" class=\"flex items-center gap-2 text-slate-500 font-bold text-xs sm:text-sm\">\n                            <span class=\"w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs\">3</span>\n                            <span>İnce Ayar & Kurgu</span>\n                        </div>\n                    </div>\n\n                    <!-- ADIM 1: SEÇİM (HEDEF VEYA ORDU) -->\n                    <div id=\"sihirbaz-adim-1\" class=\"grid grid-cols-1 lg:grid-cols-12 gap-6\">\n                        <div class=\"lg:col-span-5 space-y-4\">\n                            <div>\n                                <label id=\"wiz-adim1-label\" class=\"block text-xs font-semibold text-slate-300 mb-1.5\">Rakip Köyü Seçiniz</label>\n                                <select id=\"wiz-adim1-select\" onchange=\"wizAdim1SecimDegisti()\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-white outline-none focus:border-emerald-500\">\n                                    <option value=\"\">-- Seçim Yapınız --</option>\n                                </select>\n                            </div>\n\n                            <div>\n                                <label class=\"block text-xs font-semibold text-slate-300 mb-1.5\">Saldırı Türü</label>\n                                <select id=\"wiz-saldiri-turu\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs sm:text-sm text-white outline-none focus:border-emerald-500\">\n                                    <option value=\"Saldırı\">Saldırı (Gerçek)</option>\n                                    <option value=\"Sahte\">Sahte (Fake)</option>\n                                    <option value=\"Reisleme\">Reisleme</option>\n                                    <option value=\"Yağma\">Yağma</option>\n                                    <option value=\"Casuslama\">Casuslama</option>\n                                </select>\n                            </div>\n\n                            <div>\n                                <label id=\"wiz-not-label\" class=\"block text-xs font-semibold text-slate-300 mb-1.5\">Rakip Notları</label>\n                                <textarea id=\"wiz-adim1-not\" rows=\"4\" readonly placeholder=\"Seçim yapıldığında detaylar buraya gelir...\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-300 outline-none\"></textarea>\n                            </div>\n\n                            <button onclick=\"wizAdimGec(2)\" class=\"w-full bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold py-3.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20\">\n                                <span id=\"wiz-btn-adim1-text\">İleri (Ordu Seçimine Geç)</span>\n                                <i data-lucide=\"arrow-right\" class=\"w-4 h-4\"></i>\n                            </button>\n                        </div>\n\n                        <!-- Sağ Taraf: Profil Kartı (Hedef veya Ordu) -->\n                        <div id=\"wiz-profil-kart-alani\" class=\"lg:col-span-7 bg-slate-950 border border-slate-800/80 rounded-2xl p-5 space-y-4\">\n                            <div class=\"text-center py-12 text-slate-500 text-xs\">\n                                <i data-lucide=\"info\" class=\"w-8 h-8 mx-auto mb-2 opacity-40\"></i>\n                                Lütfen sol taraftan seçim yapınız.\n                            </div>\n                        </div>\n                    </div>\n\n                    <!-- ADIM 2: ÇOKLU LİSTE SEÇİMİ -->\n                    <div id=\"sihirbaz-adim-2\" class=\"hidden space-y-4\">\n                        <div class=\"flex flex-col sm:flex-row justify-between sm:items-center gap-2 bg-slate-950 p-3.5 rounded-xl border border-slate-800\">\n                            <div>\n                                <span class=\"text-xs text-slate-400\" id=\"wiz-step2-etiket-baslik\">Seçilen Hedef:</span>\n                                <span id=\"wiz-step2-secilen-etiket\" class=\"text-sm font-bold text-emerald-400 font-mono ml-1\">-</span>\n                            </div>\n                            <span class=\"text-xs text-slate-400\">Sütun başlıklarına tıklayarak sıralayabilirsiniz. Seçimler korunur.</span>\n                        </div>\n\n                        <div class=\"max-h-80 overflow-y-auto border border-slate-800 rounded-xl bg-slate-950\">\n                            <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                                <thead id=\"wiz-step2-thead\" class=\"bg-slate-900 sticky top-0 uppercase tracking-wider text-slate-400 text-[10px] sm:text-[11px] border-b border-slate-800 select-none\">\n                                </thead>\n                                <tbody id=\"wiz-step2-govde\" class=\"divide-y divide-slate-800/60 font-medium\"></tbody>\n                            </table>\n                        </div>\n\n                        <div class=\"flex justify-between items-center pt-2\">\n                            <button onclick=\"wizAdimGec(1)\" class=\"bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3 rounded-xl transition text-xs sm:text-sm flex items-center gap-2\">\n                                <i data-lucide=\"arrow-left\" class=\"w-4 h-4\"></i>\n                                <span>Geri</span>\n                            </button>\n                            <button onclick=\"wizAdimGec(3)\" class=\"bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-3 rounded-xl transition text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20\">\n                                <span>İleri (İnce Ayar & Zamanlama)</span>\n                                <i data-lucide=\"arrow-right\" class=\"w-4 h-4\"></i>\n                            </button>\n                        </div>\n                    </div>\n\n                    <!-- ADIM 3: İNCE AYAR, ZAMANLAMA VE ÇIKIŞ SAATLERİ -->\n                    <div id=\"sihirbaz-adim-3\" class=\"hidden space-y-4\">\n                        <div class=\"bg-slate-950 p-4 rounded-xl border border-slate-800 flex flex-col md:flex-row justify-between md:items-center gap-4\">\n                            <div>\n                                <span class=\"block text-xs font-semibold text-slate-400 mb-1\">Tüm Saldırılar İçin Varsayılan Varış Zamanı:</span>\n                                <input type=\"datetime-local\" id=\"wiz-global-varis\" step=\"1\" onchange=\"wizGlobalVarisGuncelle()\" class=\"bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs sm:text-sm text-emerald-400 font-bold font-mono outline-none\">\n                            </div>\n                            <span class=\"text-xs text-slate-400 md:text-right\">Saniye dahil varış saatini belirleyebilirsiniz. Çıkış saatleri anında hesaplanır.</span>\n                        </div>\n\n                        <div class=\"overflow-x-auto border border-slate-800 rounded-xl bg-slate-950\">\n                            <table class=\"w-full text-left text-xs text-slate-300\">\n                                <thead class=\"bg-slate-900 uppercase tracking-wider text-slate-400 text-[10px] border-b border-slate-800\">\n                                    <tr>\n                                        <th class=\"p-3\">Saldıran (Güç)</th>\n                                        <th class=\"p-3\">Hedef</th>\n                                        <th class=\"p-3\">Saldırı Türü</th>\n                                        <th class=\"p-3\">Asker Hızı</th>\n                                        <th class=\"p-3\">Pabuç / Tılsım</th>\n                                        <th class=\"p-3\">Süre / <span class=\"text-amber-400\">Çıkış Saati</span></th>\n                                        <th class=\"p-3 text-emerald-400\">Varış Saati (Saniyeli)</th>\n                                        <th class=\"p-3 text-center\">Adet</th>\n                                        <th class=\"p-3\">Not</th>\n                                    </tr>\n                                </thead>\n                                <tbody id=\"wiz-eslesmeler-govde\" class=\"divide-y divide-slate-800/60 font-medium\"></tbody>\n                            </table>\n                        </div>\n\n                        <div class=\"flex justify-between items-center pt-2\">\n                            <button onclick=\"wizAdimGec(2)\" class=\"bg-slate-800 hover:bg-slate-700 text-white font-bold px-5 py-3 rounded-xl transition text-xs sm:text-sm flex items-center gap-2\">\n                                <i data-lucide=\"arrow-left\" class=\"w-4 h-4\"></i>\n                                <span>Geri</span>\n                            </button>\n                            <button onclick=\"wizOperasyonlariKaydet()\" id=\"btn-wiz-kaydet\" class=\"bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold px-6 py-3.5 rounded-xl transition text-xs sm:text-sm flex items-center gap-2 shadow-lg shadow-emerald-500/20\">\n                                <i data-lucide=\"check-circle\" class=\"w-4 h-4\"></i>\n                                <span>Kurguyu Operasyon Listesine Aktar</span>\n                            </button>\n                        </div>\n                    </div>\n                </div>\n\n                <!-- CANLI OPERASYON TABLOSU (WHATSAPP DESTEKLİ) -->\n                <div class=\"bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl space-y-0\">\n                    <div class=\"p-4 bg-slate-950/80 border-b border-slate-800 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4\">\n                        <div class=\"flex items-center gap-2\">\n                            <i data-lucide=\"flame\" class=\"w-5 h-5 text-amber-400\"></i>\n                            <span class=\"font-bold text-white text-sm sm:text-base\">Planlanan Operasyon Listesi</span>\n                            <span id=\"kurgu-sayisi\" class=\"text-[11px] bg-slate-800 text-slate-300 px-2.5 py-0.5 rounded-full border border-slate-700 ml-2\">0 Görev</span>\n                        </div>\n                        \n                        <div class=\"flex items-center gap-3\">\n                            <button onclick=\"whatsappDagitimModalAc()\" class=\"bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 font-bold px-3.5 py-2 rounded-xl transition text-xs flex items-center gap-2 shadow-md shadow-emerald-950\">\n                                <i data-lucide=\"send\" class=\"w-4 h-4\"></i>\n                                <span>📱 WhatsApp Görev Dağıtımı</span>\n                            </button>\n                            <button onclick=\"tumOperasyonlariTemizle()\" class=\"text-xs text-rose-400 hover:underline ml-1\">Listeyi Temizle</button>\n                        </div>\n                    </div>\n\n                    <div class=\"overflow-x-auto\">\n                        <table class=\"w-full text-left text-xs sm:text-sm text-slate-300\">\n                            <thead class=\"bg-slate-950/90 uppercase tracking-wider text-slate-400 border-b border-slate-800 text-[10px] sm:text-[11px] select-none\">\n                                <tr>\n                                    <th class=\"p-3 align-top min-w-[200px]\">\n                                        <div class=\"op-attacker-header\">\n                                            <span class=\"font-bold text-slate-200\">SALDIRAN</span>\n                                            <div id=\"op-team-plan-controls\" class=\"op-team-plan-controls\"></div>\n                                            <select onchange=\"opFiltrele('saldiran', this.value)\" id=\"op-filter-saldiran\" class=\"w-full bg-slate-900 border border-slate-700 text-emerald-400 text-[11px] font-bold rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-emerald-500\">\n                                                <option value=\"Tümü\">Tümü (Saldıran)</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-3 align-top min-w-[160px]\">\n                                        <div class=\"space-y-1.5\">\n                                            <span class=\"font-bold text-slate-200\">HEDEF</span>\n                                            <select onchange=\"opFiltrele('hedef', this.value)\" id=\"op-filter-hedef\" class=\"w-full bg-slate-900 border border-slate-700 text-rose-400 text-[11px] font-bold rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-rose-500\">\n                                                <option value=\"Tümü\">Tümü (Hedef)</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-3 align-top min-w-[135px]\">\n                                        <div class=\"space-y-1.5\">\n                                            <span class=\"font-bold text-slate-200 block\">ASKER HIZI / TÜR</span>\n                                            <select onchange=\"opFiltrele('tur', this.value)\" id=\"op-filter-tur\" class=\"w-full bg-slate-900 border border-slate-700 text-amber-400 text-[11px] font-bold rounded-lg px-2 py-1 outline-none cursor-pointer focus:border-amber-500\">\n                                                <option value=\"Tümü\">Tümü (Tür)</option>\n                                                <option value=\"Saldırı\">Saldırı</option>\n                                                <option value=\"Sahte\">Sahte</option>\n                                                <option value=\"Reisleme\">Reisleme</option>\n                                                <option value=\"Yağma\">Yağma</option>\n                                                <option value=\"Casuslama\">Casuslama</option>\n                                            </select>\n                                        </div>\n                                    </th>\n                                    <th class=\"p-3 align-top\"><span class=\"font-bold text-slate-200 block pt-1\">BONUSLAR / ETKİLER</span></th>\n                                    <th class=\"p-3 align-top font-mono\">\n                                        <div class=\"flex flex-col gap-1\">\n                                            <span onclick=\"opKolonSirala('sure')\" class=\"font-bold text-slate-200 cursor-pointer hover:text-white whitespace-nowrap\">SÜRE <span id=\"op-sort-icon-sure\"></span></span>\n                                            <span onclick=\"opKolonSirala('cikis_saati')\" class=\"font-bold text-amber-400 cursor-pointer hover:text-amber-300 whitespace-nowrap\">ÇIKIŞ SAATİ <span id=\"op-sort-icon-cikis_saati\"></span></span>\n                                        </div>\n                                    </th>\n                                    <th onclick=\"opKolonSirala('varis_saati')\" class=\"p-3 align-top cursor-pointer hover:text-emerald-300 transition font-mono\"><span class=\"font-bold text-emerald-400 block pt-1\">VARIŞ SAATİ <span id=\"op-sort-icon-varis_saati\"></span></span></th>\n                                    <th class=\"p-3 align-top text-center\"><span class=\"font-bold text-slate-200 block pt-1\">SALDIRI</span></th>\n                                    <th class=\"p-3 align-top\"><span class=\"font-bold text-slate-200 block pt-1\">NOT</span></th>\n                                    <th class=\"p-3 align-top text-center\"><span class=\"font-bold text-slate-200 block pt-1\">İŞLEM</span></th>\n                                </tr>\n                            </thead>\n                            <tbody id=\"operasyon-tablo-govde\" class=\"divide-y divide-slate-800/60\">\n                                <tr><td colspan=\"9\" class=\"p-8 text-center text-slate-500\">Henüz planlanmış operasyon bulunmuyor.</td></tr>\n                            </tbody>\n                        </table>\n                    </div>\n                </div>\n            </section>\n        <!-- MODAL 3: OPERASYON GÖREVİNİ DÜZENLEME MODALI -->\n    <div id=\"modal-operasyon-duzenle\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <h3 class=\"text-lg font-bold text-white flex items-center gap-2\">\n                    <i data-lucide=\"edit-3\" class=\"w-5 h-5 text-amber-400\"></i> Operasyon Görevini Düzenle\n                </h3>\n                <button onclick=\"modalKapat('modal-operasyon-duzenle')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <form onsubmit=\"operasyonGuncelle(event)\" class=\"space-y-4\">\n                <input type=\"hidden\" id=\"edit-op-id\">\n                <input type=\"hidden\" id=\"edit-op-sX\">\n                <input type=\"hidden\" id=\"edit-op-sY\">\n                <input type=\"hidden\" id=\"edit-op-hX\">\n                <input type=\"hidden\" id=\"edit-op-hY\">\n\n                <div class=\"grid grid-cols-2 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-800/80\">\n                    <div>\n                        <span class=\"block text-[10px] text-slate-400\">Saldıran</span>\n                        <span id=\"edit-op-saldiran-gosterge\" class=\"text-xs font-bold text-white\">-</span>\n                    </div>\n                    <div>\n                        <span class=\"block text-[10px] text-slate-400\">Hedef</span>\n                        <span id=\"edit-op-hedef-gosterge\" class=\"text-xs font-bold text-rose-400\">-</span>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-2 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Saldırı Türü</label>\n                        <select id=\"edit-op-tur\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                            <option value=\"Saldırı\">Saldırı (Gerçek)</option>\n                            <option value=\"Sahte\">Sahte (Fake)</option>\n                            <option value=\"Reisleme\">Reisleme</option>\n                            <option value=\"Yağma\">Yağma</option>\n                            <option value=\"Casuslama\">Casuslama</option>\n                        </select>\n                    </div>\n                    <div>\n                        <label class=\"flex items-center justify-between gap-2 text-xs font-semibold text-slate-400 mb-1\">\n                            <span>En Yavaş Asker Hızı</span>\n                            <span id=\"edit-op-irk-bilgi\" class=\"text-[10px] text-emerald-400 font-semibold whitespace-nowrap\"></span>\n                        </label>\n                        <select id=\"edit-op-hiz\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white\">\n                            <!-- Seçenekler operasyonun saldıran kabilesine göre doldurulur. -->\n                        </select>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Turnuva Yeri (TY)</label>\n                        <input type=\"number\" id=\"edit-op-ty\" min=\"0\" max=\"20\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-amber-400 font-bold\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Kahraman Pabucu</label>\n                        <select id=\"edit-op-pabuc\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-indigo-400 font-bold\">\n                            <option value=\"0\">%0 Çizme</option>\n                            <option value=\"0.25\">%25 Çizme</option>\n                            <option value=\"0.50\">%50 Çizme</option>\n                            <option value=\"0.75\">%75 Lider Çizmesi</option>\n                        </select>\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Tılsım</label>\n                        <select id=\"edit-op-tilsim\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-amber-400 font-bold\">\n                            <option value=\"1\">1x Normal</option>\n                            <option value=\"1.5\">1.5x Hızlı</option>\n                            <option value=\"2\">2x Hızlı</option>\n                        </select>\n                    </div>\n                </div>\n\n                <div class=\"grid grid-cols-3 gap-3\">\n                    <div class=\"col-span-2\">\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Hedefe Varış Zamanı (Saniyeli)</label>\n                        <input type=\"datetime-local\" id=\"edit-op-varis\" step=\"1\" required class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-emerald-400 font-mono\">\n                    </div>\n                    <div>\n                        <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Saldırı Sayısı</label>\n                        <input type=\"number\" id=\"edit-op-adet\" min=\"1\" max=\"50\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-center text-white font-bold\">\n                    </div>\n                </div>\n\n                <div>\n                    <label class=\"block text-xs font-semibold text-slate-400 mb-1\">Not</label>\n                    <input type=\"text\" id=\"edit-op-not\" placeholder=\"Operasyon notu...\" class=\"w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-300\">\n                </div>\n\n                <button type=\"submit\" class=\"w-full bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold py-3.5 rounded-xl transition shadow-lg shadow-amber-500/20\">\n                    Görevi Yeniden Hesapla ve Kaydet\n                </button>\n            </form>\n        </div>\n    </div>\n\n    <!-- MODAL 6: WHATSAPP GÖREV DAĞITIM MERKEZİ -->\n    <div id=\"modal-whatsapp-dagitim\" class=\"fixed inset-0 bg-black/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 overflow-y-auto\">\n        <div class=\"bg-slate-900 border border-slate-800 rounded-2xl max-w-2xl w-full p-6 space-y-5 my-8 shadow-2xl\">\n            <div class=\"flex justify-between items-center border-b border-slate-800 pb-3\">\n                <div class=\"flex items-center gap-2\">\n                    <div class=\"p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30\">\n                        <i data-lucide=\"send\" class=\"w-5 h-5\"></i>\n                    </div>\n                    <div>\n                        <h3 class=\"text-lg font-bold text-white\">WhatsApp Görev Dağıtım Merkezi</h3>\n                        <p class=\"text-xs text-slate-400\">Her oyuncunun görev kartını tek tıkla kopyalayıp WhatsApp sohbetine yapıştırın.</p>\n                    </div>\n                </div>\n                <button onclick=\"modalKapat('modal-whatsapp-dagitim')\" class=\"text-slate-400 hover:text-white\"><i data-lucide=\"x\" class=\"w-5 h-5\"></i></button>\n            </div>\n\n            <div class=\"max-h-96 overflow-y-auto space-y-3 pr-1\" id=\"whatsapp-oyuncu-listesi\">\n                <!-- Javascript ile doldurulacak -->\n            </div>\n        </div>\n    </div>\n\n    <!-- GİZLİ BRİFİNG KART ALANI (HTML2CANVAS İLE GÖRSEL ÜRETİLİR) -->\n    <div id=\"brifing-kart-alani\" style=\"position: fixed; left: -9999px; top: 0; width: 950px; background-color: #090d16; z-index: -50;\"></div>\n\n    ";
const css="#portal-native-operation{--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;color:var(--text);min-width:0}html[data-theme=light] #portal-native-operation{--army-amber:#9a5800;--army-rose:#be123c;--army-indigo:#4338ca}#portal-native-operation table{width:100%;border-collapse:collapse;white-space:nowrap}#portal-native-operation table td,#portal-native-operation table th{border-bottom:1px solid var(--line)}#portal-native-operation input,#portal-native-operation select,#portal-native-operation textarea{font:inherit;color:var(--text);background:var(--panel);box-sizing:border-box;min-width:0}#portal-native-operation select option{background:var(--panel);color:var(--text)}#portal-native-operation input:focus,#portal-native-operation select:focus{outline:1px solid var(--accent)}#portal-native-operation button{font-family:inherit}#portal-native-operation .bg-emerald-500,#portal-native-operation .bg-amber-500{color:#081b17}#portal-native-operation [id^=modal-]>div{max-height:90vh;overflow-y:auto}#portal-native-operation .army-map-label{color:var(--muted);font-size:12px;margin:0 0 14px}#portal-native-operation .army-map-dot{display:none}#portal-native-operation .army-table-wrap{min-width:0}#portal-native-operation p{margin-top:0}#portal-native-operation svg{vertical-align:middle}#portal-native-operation .space-y-6 > * + *{margin-top:24px}#portal-native-operation .flex{display:flex}#portal-native-operation .flex-col{flex-direction:column}@media(min-width:640px){#portal-native-operation .sm\\:flex-row{flex-direction:row}}@media(min-width:640px){#portal-native-operation .sm\\:items-center{align-items:center}}#portal-native-operation .justify-between{justify-content:space-between}#portal-native-operation .gap-4{gap:16px}#portal-native-operation .text-xs{font-size:12px}@media(min-width:640px){#portal-native-operation .sm\\:text-sm{font-size:13px}}#portal-native-operation .text-slate-400{color:var(--muted)}#portal-native-operation .mt-0\\.5{margin-top:2px}#portal-native-operation .items-center{align-items:center}#portal-native-operation .gap-3{gap:12px}#portal-native-operation .bg-emerald-500{background-color:#10b981}#portal-native-operation .hover\\:bg-emerald-600:hover{background-color:#059669}#portal-native-operation .text-slate-950{color:#071e17}#portal-native-operation .font-bold{font-weight:700}#portal-native-operation .px-4{padding-inline:16px}#portal-native-operation .py-2\\.5{padding-block:10px}#portal-native-operation .rounded-xl{border-radius:12px}#portal-native-operation .transition{transition:background .15s,color .15s,border-color .15s}#portal-native-operation .gap-2{gap:8px}#portal-native-operation .shadow-lg{box-shadow:var(--shadow)}#portal-native-operation .w-4{width:16px}#portal-native-operation .h-4{height:16px}#portal-native-operation .bg-slate-900{background-color:var(--panel)}#portal-native-operation .border{border:1px solid var(--line)}#portal-native-operation .border-slate-800{border-color:var(--line)}#portal-native-operation .rounded-2xl{border-radius:16px}#portal-native-operation .overflow-hidden{overflow:hidden}#portal-native-operation .shadow-xl{box-shadow:var(--shadow)}#portal-native-operation .overflow-x-auto{overflow-x:auto}#portal-native-operation .w-full{width:100%}#portal-native-operation .text-left{text-align:left}#portal-native-operation .text-slate-300{color:var(--text)}#portal-native-operation .bg-slate-950\\/80{background-color:color-mix(in srgb,var(--bg) 80%,transparent)}#portal-native-operation .uppercase{text-transform:uppercase}#portal-native-operation .tracking-wider{letter-spacing:.04em}#portal-native-operation .border-b{border-bottom:1px solid var(--line)}#portal-native-operation .text-\\[10px\\]{font-size:10px}@media(min-width:640px){#portal-native-operation .sm\\:text-\\[11px\\]{font-size:11px}}#portal-native-operation .select-none{user-select:none}#portal-native-operation .p-3{padding:12px}#portal-native-operation .cursor-pointer{cursor:pointer}#portal-native-operation .hover\\:text-white:hover{color:var(--text)}#portal-native-operation .text-amber-400{color:var(--army-amber)}#portal-native-operation .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-operation .text-slate-100{color:var(--text)}#portal-native-operation .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-operation .text-center{text-align:center}#portal-native-operation .inline-flex{display:inline-flex}#portal-native-operation .gap-1{gap:4px}#portal-native-operation .border-slate-700{border-color:var(--line)}#portal-native-operation .px-2{padding-inline:8px}#portal-native-operation .py-1{padding-block:4px}#portal-native-operation .rounded-lg{border-radius:9px}#portal-native-operation .bg-transparent{background-color:transparent}#portal-native-operation .text-slate-200{color:var(--text)}#portal-native-operation .outline-none{outline:none}#portal-native-operation .font-medium{font-weight:500}#portal-native-operation .p-8{padding:32px}#portal-native-operation .text-slate-500{color:var(--muted2)}#portal-native-operation .hidden{display:none!important}#portal-native-operation .px-3{padding-inline:12px}#portal-native-operation .py-1\\.5{padding-block:6px}#portal-native-operation .bg-slate-800{background-color:var(--panel2)}#portal-native-operation .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-operation .text-white{color:var(--text)}#portal-native-operation .font-semibold{font-weight:600}#portal-native-operation .disabled\\:opacity-40:disabled{opacity:.4}#portal-native-operation .disabled\\:cursor-not-allowed:disabled{cursor:not-allowed}#portal-native-operation .font-mono{font-family:ui-monospace,SFMono-Regular,Consolas,monospace}#portal-native-operation .text-emerald-400{color:var(--accent)}#portal-native-operation .bg-slate-950\\/90{background-color:color-mix(in srgb,var(--bg) 90%,transparent)}#portal-native-operation .p-2\\.5{padding:10px}#portal-native-operation .align-top{vertical-align:top}#portal-native-operation .min-w-\\[110px\\]{min-width:110px}#portal-native-operation .space-y-1 > * + *{margin-top:4px}#portal-native-operation .rounded{border-radius:4px}#portal-native-operation .px-1\\.5{padding-inline:6px}#portal-native-operation .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-operation .min-w-\\[130px\\]{min-width:130px}#portal-native-operation .px-1{padding-inline:4px}#portal-native-operation .min-w-\\[100px\\]{min-width:100px}#portal-native-operation .min-w-\\[90px\\]{min-width:90px}#portal-native-operation .block{display:block}#portal-native-operation .pt-1{padding-top:4px}#portal-native-operation .hover\\:text-emerald-300:hover{color:var(--accent)}#portal-native-operation .fixed{position:fixed}#portal-native-operation .inset-0{inset:0}#portal-native-operation .bg-black\\/80{background-color:color-mix(in srgb,#000 80%,transparent)}#portal-native-operation .backdrop-blur-sm{backdrop-filter:blur(4px)}#portal-native-operation .z-50{z-index:90}#portal-native-operation .justify-center{justify-content:center}#portal-native-operation .p-4{padding:16px}#portal-native-operation .overflow-y-auto{overflow-y:auto}#portal-native-operation .max-w-xl{max-width:36rem}#portal-native-operation .p-6{padding:24px}#portal-native-operation .space-y-5 > * + *{margin-top:20px}#portal-native-operation .my-8{margin-block:32px}#portal-native-operation .shadow-2xl{box-shadow:var(--shadow)}#portal-native-operation .pb-3{padding-bottom:12px}#portal-native-operation .text-lg{font-size:18px}#portal-native-operation .w-5{width:20px}#portal-native-operation .h-5{height:20px}#portal-native-operation .grid{display:grid}#portal-native-operation .grid-cols-2{grid-template-columns:repeat(2,minmax(0,1fr))}@media(min-width:640px){#portal-native-operation .sm\\:grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}}#portal-native-operation .bg-slate-950{background-color:var(--bg)}#portal-native-operation .border-slate-800\\/80{border-color:var(--line)}#portal-native-operation .text-\\[11px\\]{font-size:11px}#portal-native-operation .mb-1{margin-bottom:4px}#portal-native-operation .py-2{padding-block:8px}#portal-native-operation .text-sm{font-size:13px}#portal-native-operation .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-operation .text-indigo-400{color:var(--army-indigo)}#portal-native-operation .grid-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}#portal-native-operation .border-t{border-top:1px solid var(--line)}#portal-native-operation .pt-3{padding-top:12px}#portal-native-operation .mb-2{margin-bottom:8px}#portal-native-operation .gap-2\\.5{gap:10px}#portal-native-operation .py-3\\.5{padding-block:14px}#portal-native-operation .space-y-4 > * + *{margin-top:16px}#portal-native-operation .grid-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}#portal-native-operation .p-2{padding:8px}#portal-native-operation .bg-amber-500{background-color:#f59e0b}#portal-native-operation .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-operation .mb-0\\.5{margin-bottom:2px}#portal-native-operation .truncate{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#portal-native-operation .px-2\\.5{padding-inline:10px}#portal-native-operation .rounded-md{border-radius:6px}#portal-native-operation .hover\\:bg-slate-800\\/60:hover{background-color:var(--panel2)}#portal-native-operation .py-0\\.5{padding-block:2px}#portal-native-operation .border-y{border-top:1px solid var(--line);border-bottom:1px solid var(--line)}#portal-native-operation .flex-wrap{flex-wrap:wrap}#portal-native-operation .w-3\\.5{width:14px}#portal-native-operation .h-3\\.5{height:14px}#portal-native-operation .gap-1\\.5{gap:6px}#portal-native-operation .p-1\\.5{padding:6px}#portal-native-operation .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-operation .text-rose-400{color:var(--army-rose)}#portal-native-operation .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-operation .bg-emerald-500\\/20{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-operation .border-emerald-500\\/30{border-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-operation .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-operation .bg-rose-500\\/20{background-color:color-mix(in srgb,#e11d48 20%,transparent)}#portal-native-operation .border-rose-500\\/30{border-color:color-mix(in srgb,#e11d48 30%,transparent)}#portal-native-operation .hover\\:bg-rose-500\\/30:hover{background-color:color-mix(in srgb,#e11d48 30%,transparent)}\n#portal-native-operation .divide-y > * + *{border-top:1px solid var(--line)}\n#portal-native-operation .max-w-lg{max-width:32rem}#portal-native-operation .w-10{width:40px}#portal-native-operation .bg-blue-600{background:var(--accent);color:#08251e}#portal-native-operation .hover\\:bg-blue-700:hover{background:var(--accent2);color:#fff}#portal-native-operation .text-blue-400{color:var(--accent)}#portal-native-operation .focus\\:border-blue-500:focus{border-color:var(--accent)}#portal-native-operation .bg-rose-600\\/20{background:color-mix(in srgb,var(--army-rose) 12%,transparent)}#portal-native-operation .hover\\:bg-rose-600\\/30:hover{background:color-mix(in srgb,var(--army-rose) 20%,transparent)}#portal-native-operation .hover\\:bg-blue-500\\/10:hover{background:var(--accentbg)}#portal-native-operation .hover\\:bg-slate-800\\/40:hover{background:var(--panel2)}#portal-native-operation .bg-slate-950\\/60{background:var(--bg)}#portal-native-operation .sm\\:p-4{padding:12px}#portal-native-operation input[type=checkbox]{accent-color:var(--accent)}#portal-native-operation .bg-blue-600.text-white{color:#08251e}#portal-native-operation .space-y-8 > * + *{margin-top:32px}#portal-native-operation .px-3\\.5{padding-inline:14px}#portal-native-operation .hover\\:text-white:hover{color:var(--text)}#portal-native-operation .p-5{padding:20px}@media(min-width:640px){#portal-native-operation .sm\\:p-6{padding:24px}}#portal-native-operation .space-y-6 > * + *{margin-top:24px}#portal-native-operation .pb-4{padding-bottom:16px}#portal-native-operation .w-6{width:24px}#portal-native-operation .h-6{height:24px}#portal-native-operation .rounded-full{border-radius:999px}#portal-native-operation .grid-cols-1{grid-template-columns:repeat(1,minmax(0,1fr))}@media(min-width:1024px){#portal-native-operation .lg\\:grid-cols-12{grid-template-columns:repeat(12,minmax(0,1fr))}}#portal-native-operation .gap-6{gap:24px}@media(min-width:1024px){#portal-native-operation .lg\\:col-span-5{grid-column:span 5 / span 5}}#portal-native-operation .space-y-4 > * + *{margin-top:16px}#portal-native-operation .mb-1\\.5{margin-bottom:6px}#portal-native-operation .focus\\:border-emerald-500:focus{border-color:#10b981}#portal-native-operation .hover\\:bg-emerald-600:hover{background-color:#059669}@media(min-width:1024px){#portal-native-operation .lg\\:col-span-7{grid-column:span 7 / span 7}}#portal-native-operation .py-12{padding-block:48px}#portal-native-operation .w-8{width:32px}#portal-native-operation .h-8{height:32px}#portal-native-operation .mx-auto{margin-inline:auto}#portal-native-operation .p-3\\.5{padding:14px}#portal-native-operation .ml-1{margin-left:4px}#portal-native-operation .max-h-80{max-height:320px}#portal-native-operation .sticky{position:sticky}#portal-native-operation .top-0{top:0}#portal-native-operation .pt-2{padding-top:8px}#portal-native-operation .hover\\:bg-slate-700:hover{background-color:var(--line)}#portal-native-operation .px-5{padding-inline:20px}#portal-native-operation .py-3{padding-block:12px}#portal-native-operation .px-6{padding-inline:24px}@media(min-width:768px){#portal-native-operation .md\\:text-right{text-align:right}}#portal-native-operation .space-y-0 > * + *{margin-top:0px}#portal-native-operation .items-start{align-items:flex-start}@media(min-width:640px){#portal-native-operation .sm\\:text-base{font-size:16px}}#portal-native-operation .ml-2{margin-left:8px}#portal-native-operation .hover\\:bg-emerald-500\\/30:hover{background-color:color-mix(in srgb,#10b981 30%,transparent)}#portal-native-operation .border-emerald-500\\/40{border-color:color-mix(in srgb,#10b981 40%,transparent)}#portal-native-operation .shadow-md{box-shadow:0 3px 6px #0001}#portal-native-operation .min-w-\\[160px\\]{min-width:160px}#portal-native-operation .space-y-1\\.5 > * + *{margin-top:6px}#portal-native-operation .focus\\:border-rose-500:focus{border-color:#e11d48}#portal-native-operation .min-w-\\[135px\\]{min-width:135px}#portal-native-operation .focus\\:border-amber-500:focus{border-color:#f59e0b}#portal-native-operation .whitespace-nowrap{white-space:nowrap}#portal-native-operation .hover\\:text-amber-300:hover{color:var(--army-amber)}#portal-native-operation .space-y-5 > * + *{margin-top:20px}#portal-native-operation .col-span-2{grid-column:span 2 / span 2}#portal-native-operation .hover\\:bg-amber-600:hover{background-color:#d97706}#portal-native-operation .max-w-2xl{max-width:42rem}#portal-native-operation .max-h-96{max-height:384px}#portal-native-operation .space-y-3 > * + *{margin-top:12px}#portal-native-operation .pr-1{padding-right:4px}#portal-native-operation .border-rose-500\\/40{border-color:color-mix(in srgb,#e11d48 40%,transparent)}#portal-native-operation .shadow-sm{box-shadow:0 1px 2px #0001}#portal-native-operation .bg-amber-500\\/20{background-color:color-mix(in srgb,#f59e0b 20%,transparent)}#portal-native-operation .border-amber-500\\/40{border-color:color-mix(in srgb,#f59e0b 40%,transparent)}#portal-native-operation .bg-purple-500\\/20{background-color:color-mix(in srgb,#a855f7 20%,transparent)}#portal-native-operation .text-purple-400{color:var(--op-purple)}#portal-native-operation .border-purple-500\\/40{border-color:color-mix(in srgb,#a855f7 40%,transparent)}#portal-native-operation .bg-blue-500\\/20{background-color:color-mix(in srgb,#3b82f6 20%,transparent)}#portal-native-operation .border-blue-500\\/40{border-color:color-mix(in srgb,#3b82f6 40%,transparent)}#portal-native-operation .text-base{font-size:16px}#portal-native-operation .bg-blue-500\\/10{background-color:color-mix(in srgb,#3b82f6 10%,transparent)}#portal-native-operation .border-blue-500\\/20{border-color:color-mix(in srgb,#3b82f6 20%,transparent)}#portal-native-operation .max-h-48{max-height:192px}#portal-native-operation .text-right{text-align:right}#portal-native-operation .hover\\:bg-slate-950:hover{background-color:var(--bg)}#portal-native-operation .font-sans{font-family:inherit}#portal-native-operation .bg-emerald-500\\/10{background-color:color-mix(in srgb,#10b981 10%,transparent)}#portal-native-operation .border-emerald-500\\/20{border-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-operation .col-span-3{grid-column:span 3 / span 3}#portal-native-operation .hover\\:text-emerald-400:hover{color:var(--accent)}#portal-native-operation .min-w-\\[170px\\]{min-width:170px}#portal-native-operation .hover\\:bg-slate-900:hover{background-color:var(--panel)}#portal-native-operation .bg-amber-500\\/10{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-operation .max-w-\\[280px\\]{max-width:280px}#portal-native-operation .whitespace-pre-wrap{white-space:pre-wrap}#portal-native-operation .break-words{overflow-wrap:anywhere}#portal-native-operation .align-middle{vertical-align:middle}#portal-native-operation .gap-0\\.5{gap:2px}#portal-native-operation .leading-tight{line-height:1.25}#portal-native-operation .text-sky-300{color:var(--op-blue)}#portal-native-operation .w-40{width:160px}#portal-native-operation .max-w-full{max-width:100%}#portal-native-operation .p-1{padding:4px}#portal-native-operation .w-12{width:48px}#portal-native-operation .w-24{width:96px}#portal-native-operation .hover\\:bg-slate-800\\/40:hover{background-color:var(--panel2)}#portal-native-operation .shrink-0{flex-shrink:0}#portal-native-operation .hover\\:bg-emerald-500\\/20:hover{background-color:color-mix(in srgb,#10b981 20%,transparent)}#portal-native-operation .mt-1{margin-top:4px}#portal-native-operation .bg-indigo-500\\/10{background-color:color-mix(in srgb,#6366f1 10%,transparent)}#portal-native-operation .border-indigo-500\\/25{border-color:color-mix(in srgb,#6366f1 25%,transparent)}#portal-native-operation .inline-block{display:inline-block}#portal-native-operation .w-max{width:max-content}#portal-native-operation .border-amber-500\\/25{border-color:color-mix(in srgb,#f59e0b 25%,transparent)}#portal-native-operation .hover\\:bg-amber-500\\/10:hover{background-color:color-mix(in srgb,#f59e0b 10%,transparent)}#portal-native-operation .hover\\:bg-rose-500\\/10:hover{background-color:color-mix(in srgb,#e11d48 10%,transparent)}#portal-native-operation .hover\\:border-slate-700:hover{border-color:var(--line)}#portal-native-operation .border-emerald-500{border-color:#10b981}#portal-native-operation .border-rose-500{border-color:#e11d48}#portal-native-operation .border-amber-500{border-color:#f59e0b}#portal-native-operation .border-slate-700\\/60{border-color:var(--line)}#portal-native-operation .bg-slate-900\\/80{background-color:var(--panel)}\n#portal-native-operation{--op-blue:#93c5fd;--op-purple:#d8b4fe}html[data-theme=light] #portal-native-operation{--op-blue:#1d4ed8;--op-purple:#7e22ce}#portal-native-operation button{max-width:100%;}#portal-native-operation .grid>*{min-width:0}#portal-native-operation #brifing-kart-alani{--text:#edf4ff;--muted:#93a3b9;--panel:#101a2b;--panel2:#141f33;--bg:#080d19;--line:#22304a;--army-amber:#fbbf24;--army-rose:#fb7185;--army-indigo:#a5b4fc;--op-blue:#93c5fd;--op-purple:#d8b4fe}#portal-native-operation #brifing-kart-alani table td,#portal-native-operation #brifing-kart-alani table th{border-bottom-color:#1e293b}#portal-native-operation input[type=checkbox]{accent-color:var(--accent)}#portal-native-operation button:disabled{opacity:.55;cursor:not-allowed}#portal-native-operation .flex>*{min-width:0}#portal-native-operation .overflow-x-auto{max-width:100%;min-width:0;overscroll-behavior-x:contain}#portal-native-operation #tab-operasyon>div:first-child{flex-wrap:wrap;min-width:0}#portal-native-operation #tab-operasyon>div:first-child>div:last-child{max-width:100%;min-width:0;flex-wrap:wrap}#portal-native-operation #tab-operasyon>div:nth-of-type(3){min-width:0;max-width:100%}#portal-native-operation #tab-operasyon>div:nth-of-type(3)>.flex{min-width:0;max-width:100%;flex-wrap:wrap}#portal-native-operation #tab-operasyon>div:nth-of-type(3)>.overflow-x-auto{width:100%;min-width:0}#portal-native-operation table{max-width:100%}#portal-native-operation #tab-operasyon>div:nth-of-type(3)>.overflow-x-auto>table{width:max-content;min-width:100%;table-layout:auto}#portal-native-operation .op-attacker-header{display:grid;gap:6px;min-width:0}#portal-native-operation .op-team-plan-controls{display:grid;gap:4px;width:100%;max-width:176px;min-width:0}#portal-native-operation .op-team-plan-controls select,#portal-native-operation .op-team-plan-controls button{display:block;width:100%;max-width:100%;min-width:0;white-space:normal;overflow-wrap:anywhere;line-height:1.25}#portal-native-operation #op-filter-saldiran{display:block;width:100%;max-width:100%;min-width:0}";
window.AhirNativeOperation={mount(root,db,AKTIF_DUNYA,options={}){
let alive=true,opReadSeq=0,haritaYuklemeNo=0,imageLoad=null;
const HARITA_CACHE_KEY='ahir_harita_supabase_'+AKTIF_DUNYA.id+'_v1';
const state={tumArsivKayitlari:[],tumRakipler:[],tumOperasyonlar:[],HARITA_BELLEGI:Object.create(null),HARITA_KAYDI:null,wizSortKolon:'mesafe',wizSortYon:'asc',opFilterSaldiran:'Tümü',opFilterHedef:'Tümü',opFilterTur:'Tümü',opSortKolon:'cikis_saati',opSortYon:'asc'};
root.innerHTML='<div id="portal-native-operation"><p id="map-status-text" class="army-map-label" aria-live="polite">Harita yükleniyor...</p><span id="map-status-dot" class="army-map-dot"></span>'+markup+'</div>';
const style=document.createElement('style');style.textContent=css;root.prepend(style);
const lucide={createIcons(){window.lucide?.createIcons();}};
function modalAc(id){document.getElementById(id)?.classList.remove('hidden');}
function modalKapat(id){document.getElementById(id)?.classList.add('hidden');}
function loadImageRenderer(){if(window.html2canvas)return Promise.resolve(window.html2canvas);if(!imageLoad)imageLoad=new Promise((resolve,reject)=>{const script=document.createElement('script');script.src='https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js';script.onload=()=>window.html2canvas?resolve(window.html2canvas):reject(Error('Görsel motoru yüklenemedi.'));script.onerror=()=>reject(Error('Görsel motoru yüklenemedi.'));document.head.appendChild(script);}).catch(err=>{imageLoad=null;throw err;});return imageLoad;}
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



function hesaplaSeyahatSuresiSaniye(sX, sY, hX, hY, hiz, ty, pabucBonus, tilsimCarpan) {
            const mesafe = Math.sqrt(Math.pow(hX - sX, 2) + Math.pow(hY - sY, 2));
            const speed = parseFloat(hiz) || 3;
            const tyLevel = parseInt(ty, 10) || 0;
            const boots = parseFloat(pabucBonus) || 0;
            const art = parseFloat(tilsimCarpan) || 1.0;

            const tyBonus = (tyLevel * 0.20) + boots;

            let sureSaat = 0;
            if (mesafe <= 20 || tyBonus === 0) {
                sureSaat = mesafe / speed;
            } else {
                const kalanMesafe = mesafe - 20;
                sureSaat = (20 / speed) + (kalanMesafe / (speed * (1 + tyBonus)));
            }

            sureSaat = sureSaat / art;
            return Math.round(sureSaat * 3600);
        }

        function formatSureSaniye(toplamSaniye) {
            const saat = Math.floor(toplamSaniye / 3600);
            const dakika = Math.floor((toplamSaniye % 3600) / 60);
            const saniye = toplamSaniye % 60;
            return `${String(saat).padStart(2, '0')}:${String(dakika).padStart(2, '0')}:${String(saniye).padStart(2, '0')}`;
        }

        function getSaldiriTuruRozet(tur) {
            switch(tur) {
                case 'Saldırı':
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-rose-500/20 text-rose-400 border border-rose-500/40 shadow-sm shadow-rose-950">Saldırı</span>`;
                case 'Sahte':
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-950">Sahte</span>`;
                case 'Yağma':
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm shadow-amber-950">Yağma</span>`;
                case 'Reisleme':
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-purple-500/20 text-purple-400 border border-purple-500/40 shadow-sm shadow-purple-950">Reisleme</span>`;
                case 'Casuslama':
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-blue-500/20 text-blue-400 border border-blue-500/40 shadow-sm shadow-blue-950">Casuslama</span>`;
                default:
                    return `<span class="px-2.5 py-1 rounded-md text-[11px] font-bold bg-slate-800 text-slate-300 border border-slate-700">${guvenliMetin(tur)}</span>`;
            }
        }

state.wizMod = 'hedef_odakli'; // 'hedef_odakli' veya 'ordu_odakli'
        state.sihirbazSecilenHedef = null;
        state.sihirbazSecilenOrdu = null;
        state.wizSeciliOrduIdleri = new Set();
        state.wizSeciliRakipIdleri = new Set();
        state.wizAktifOrdularListesi = [];
        state.wizAktifRakiplerListesi = [];
        state.sihirbazEslesmeler = [];

        function wizModDegistir(mod) {
            state.wizMod = mod;
            state.wizSeciliOrduIdleri.clear();
            state.wizSeciliRakipIdleri.clear();
            state.sihirbazSecilenHedef = null;
            state.sihirbazSecilenOrdu = null;

            const btnHedef = document.getElementById('btn-mod-hedef');
            const btnOrdu = document.getElementById('btn-mod-ordu');

            if (mod === 'hedef_odakli') {
                btnHedef.className = "px-3.5 py-2 rounded-xl text-xs font-bold transition bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 flex items-center gap-2";
                btnOrdu.className = "px-3.5 py-2 rounded-xl text-xs font-bold transition text-slate-400 hover:text-white flex items-center gap-2";
                document.getElementById('step-txt-1').innerText = "Hedef & İstihbarat";
                document.getElementById('step-txt-2').innerText = "Ordu Seçimi";
                document.getElementById('wiz-adim1-label').innerText = "Rakip Köyü Seçiniz";
                document.getElementById('wiz-not-label').innerText = "Rakip Notları";
                document.getElementById('wiz-btn-adim1-text').innerText = "İleri (Ordu Seçimine Geç)";
            } else {
                btnOrdu.className = "px-3.5 py-2 rounded-xl text-xs font-bold transition bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20 flex items-center gap-2";
                btnHedef.className = "px-3.5 py-2 rounded-xl text-xs font-bold transition text-slate-400 hover:text-white flex items-center gap-2";
                document.getElementById('step-txt-1').innerText = "Saldıran Ordu Seçimi";
                document.getElementById('step-txt-2').innerText = "Hedef Rakipler";
                document.getElementById('wiz-adim1-label').innerText = "Saldıracak Orduyu Seçiniz";
                document.getElementById('wiz-not-label').innerText = "Ordu Bilgileri";
                document.getElementById('wiz-btn-adim1-text').innerText = "İleri (Hedef Seçimine Geç)";
            }

            wizBaslat();
        }

        function getYarinSaatYirmiZamani() {
            const simdi = new Date();
            const yarin = new Date(simdi);
            yarin.setDate(yarin.getDate() + 1);
            yarin.setHours(20, 0, 0, 0);

            const yil = yarin.getFullYear();
            const ay = String(yarin.getMonth() + 1).padStart(2, '0');
            const gun = String(yarin.getDate()).padStart(2, '0');
            const saat = String(yarin.getHours()).padStart(2, '0');
            const dakika = String(yarin.getMinutes()).padStart(2, '0');
            const saniye = String(yarin.getSeconds()).padStart(2, '0');
            return `${yil}-${ay}-${gun}T${saat}:${dakika}:${saniye}`;
        }

        function wizBaslat() {
            const selectEl = document.getElementById('wiz-adim1-select');
            if (!selectEl) return;

            selectEl.innerHTML = '<option value="">-- Seçim Yapınız --</option>';

            if (state.wizMod === 'hedef_odakli') {
                if (!state.tumRakipler || state.tumRakipler.length === 0) {
                    selectEl.innerHTML = `<option value="">Kayıtlı hedef yok ("Rakipler"den ekleyin)</option>`;
                } else {
                    state.tumRakipler.forEach(r => {
                        const opt = document.createElement('option');
                        opt.value = r.id;
                        opt.textContent = `${r.oyuncu_adi} - ${r.koy_adi} (${r.x_koordinat}|${r.y_koordinat})${r.koy_turu ? ' ['+r.koy_turu+']' : ''}`;
                        selectEl.appendChild(opt);
                    });
                }
            } else {
                const aktifOrdular = state.tumArsivKayitlari.filter(o => (o.durum || 'Aktif') === 'Aktif');
                if (aktifOrdular.length === 0) {
                    selectEl.innerHTML = `<option value="">Aktif ordu bulunamadı</option>`;
                } else {
                    aktifOrdular.forEach(o => {
                        const opt = document.createElement('option');
                        opt.value = o.id;
                        opt.textContent = `${o.kullanici_adi} - ${o.koy_adi} (${o.x_koordinat}|${o.y_koordinat}) [Güç: ${(o.guc_puani||0).toLocaleString('tr-TR')}]`;
                        selectEl.appendChild(opt);
                    });
                }
            }

            const varisEl = document.getElementById('wiz-global-varis');
            if (varisEl && !varisEl.value) varisEl.value = getYarinSaatYirmiZamani();

            wizAdimGec(1);
        }

        function wizAdim1SecimDegisti() {
            const val = document.getElementById('wiz-adim1-select').value;
            const notEl = document.getElementById('wiz-adim1-not');
            const kartAlani = document.getElementById('wiz-profil-kart-alani');

            if (!val) {
                notEl.value = '';
                kartAlani.innerHTML = `
                    <div class="text-center py-12 text-slate-500 text-xs">
                        <i data-lucide="info" class="w-8 h-8 mx-auto mb-2 opacity-40"></i>
                        Lütfen sol taraftan seçim yapınız.
                    </div>
                `;
                lucide.createIcons();
                return;
            }

            if (state.wizMod === 'hedef_odakli') {
                const r = state.tumRakipler.find(item => String(item.id) === String(val));
                state.sihirbazSecilenHedef = r;
                state.wizSeciliOrduIdleri.clear();

                if (!r) return;
                notEl.value = r.notlar || 'İstihbarat notu girilmemiş.';

                let oyuncuKoyleri = [];
                let toplamNufus = 0;

                if (state.HARITA_BELLEGI) {
                    Object.entries(state.HARITA_BELLEGI).forEach(([koord, k]) => {
                        if (k[1] && k[1].toLowerCase() === r.oyuncu_adi.toLowerCase()) {
                            oyuncuKoyleri.push({ koy: k[0], koord: koord, nufus: k[4] || 0 });
                            toplamNufus += (k[4] || 0);
                        }
                    });
                }

                kartAlani.innerHTML = `
                    <div class="flex justify-between items-center border-b border-slate-800 pb-3">
                        <h3 class="text-base font-bold text-white flex items-center gap-2">
                            <i data-lucide="user" class="w-4 h-4 text-emerald-400"></i> ${guvenliMetin(r.oyuncu_adi)}
                        </h3>
                        <span class="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-lg border border-blue-500/20">Birlik: ${guvenliMetin(r.birlik || 'Yok')}</span>
                    </div>

                    <div class="grid grid-cols-3 gap-3 text-xs">
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Halk / Irk</span>
                            <span class="font-bold text-slate-200">${guvenliMetin(r.irk || 'Bilinmiyor')}</span>
                        </div>
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Köy Sayısı</span>
                            <span class="font-bold text-amber-400">${oyuncuKoyleri.length > 0 ? oyuncuKoyleri.length + ' Köy' : '1 Köy'}</span>
                        </div>
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Toplam Nüfus</span>
                            <span class="font-bold text-emerald-400">${toplamNufus > 0 ? toplamNufus.toLocaleString('tr-TR') : '-'}</span>
                        </div>
                    </div>

                    <div>
                        <span class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Oyuncunun Haritadaki Tüm Köyleri</span>
                        <div class="max-h-48 overflow-y-auto border border-slate-800 rounded-xl bg-slate-900">
                            <table class="w-full text-left text-xs text-slate-300">
                                <thead class="bg-slate-950 sticky top-0 uppercase tracking-wider text-slate-400 text-[10px] border-b border-slate-800">
                                    <tr>
                                        <th class="p-2.5">Köy Adı</th>
                                        <th class="p-2.5 text-center">Nüfus</th>
                                        <th class="p-2.5 text-right">Koordinat</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-slate-800/60 font-mono text-[11px]">
                                    ${oyuncuKoyleri.length > 0 ? oyuncuKoyleri.map(k => `
                                        <tr class="hover:bg-slate-950 transition">
                                            <td class="p-2.5 font-sans text-white">${guvenliMetin(k.koy)}</td>
                                            <td class="p-2.5 text-center text-slate-300">${k.nufus}</td>
                                            <td class="p-2.5 text-right font-bold text-emerald-400">(${k.koord.replace('|', '|')})</td>
                                        </tr>
                                    `).join('') : `
                                        <tr>
                                            <td class="p-2.5 font-sans text-white">${guvenliMetin(r.koy_adi)}</td>
                                            <td class="p-2.5 text-center text-slate-300">-</td>
                                            <td class="p-2.5 text-right font-bold text-emerald-400">(${r.x_koordinat}|${r.y_koordinat})</td>
                                        </tr>
                                    `}
                                </tbody>
                            </table>
                        </div>
                    </div>
                `;
            } else {
                const o = state.tumArsivKayitlari.find(item => String(item.id) === String(val));
                state.sihirbazSecilenOrdu = o;
                state.wizSeciliRakipIdleri.clear();

                if (!o) return;
                const d = o.asker_verileri || {};
                notEl.value = `Oyuncu: ${o.kullanici_adi}\nKöy: ${o.koy_adi} (${o.x_koordinat}|${o.y_koordinat})\nBirlik: ${d._birlik || '-'}\nTurnuva Yeri: Seviye ${o.turnuva_yeri || 0}\nKP Boşluğu: ${d._kp || 'YOK'}`;

                const askerler = Object.entries(d).filter(([k]) => !k.startsWith('_') && d[k] > 0);

                kartAlani.innerHTML = `
                    <div class="flex justify-between items-center border-b border-slate-800 pb-3">
                        <h3 class="text-base font-bold text-white flex items-center gap-2">
                            <i data-lucide="shield" class="w-4 h-4 text-emerald-400"></i> ${guvenliMetin(o.kullanici_adi)} - ${guvenliMetin(o.koy_adi)}
                        </h3>
                        <span class="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/20">(${o.x_koordinat}|${o.y_koordinat})</span>
                    </div>

                    <div class="grid grid-cols-4 gap-2 text-xs">
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Güç Puanı</span>
                            <span class="font-bold text-emerald-400 font-mono">${(o.guc_puani||0).toLocaleString('tr-TR')}</span>
                        </div>
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Mancınık</span>
                            <span class="font-bold text-amber-400 font-mono">${d._manco || 0}</span>
                        </div>
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Koçbaşı</span>
                            <span class="font-bold text-slate-200 font-mono">${d._koc || 0}</span>
                        </div>
                        <div class="bg-slate-900 p-2.5 rounded-xl border border-slate-800">
                            <span class="text-slate-400 block text-[10px]">Turnuva Yeri</span>
                            <span class="font-bold text-indigo-400 font-mono">TY ${o.turnuva_yeri || 0}</span>
                        </div>
                    </div>

                    <div>
                        <span class="block text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Ordu Taarruz Kadrosu</span>
                        <div class="p-3 bg-slate-900 border border-slate-800 rounded-xl grid grid-cols-3 gap-2 text-xs">
                            ${askerler.map(([a, count]) => `
                                <div class="bg-slate-950 p-2 rounded-lg border border-slate-800">
                                    <span class="text-slate-400 text-[10px] block">${guvenliMetin(a)}</span>
                                    <span class="font-bold text-white font-mono">${Number(count).toLocaleString('tr-TR')}</span>
                                </div>
                            `).join('') || '<span class="text-slate-500 text-center col-span-3">Asker detayı yok</span>'}
                        </div>
                    </div>
                `;
            }

            lucide.createIcons();
        }

        function wizAdimGec(hedefAdim) {
            if (hedefAdim === 2) {
                if (state.wizMod === 'hedef_odakli' && !state.sihirbazSecilenHedef) {
                    alert("Lütfen önce bir hedef rakip seçiniz!");
                    return;
                }
                if (state.wizMod === 'ordu_odakli' && !state.sihirbazSecilenOrdu) {
                    alert("Lütfen önce saldıracak orduyu seçiniz!");
                    return;
                }
                wizAdim2Hazirla();
            } else if (hedefAdim === 3) {
                if (state.wizMod === 'hedef_odakli' && state.wizSeciliOrduIdleri.size === 0) {
                    alert("Lütfen en az 1 ordu seçiniz!");
                    return;
                }
                if (state.wizMod === 'ordu_odakli' && state.wizSeciliRakipIdleri.size === 0) {
                    alert("Lütfen en az 1 hedef rakip seçiniz!");
                    return;
                }
                wizAdim3Hazirla();
            }

            [1, 2, 3].forEach(adim => {
                const el = document.getElementById(`sihirbaz-adim-${adim}`);
                const ind = document.getElementById(`step-ind-${adim}`);
                if (!el || !ind) return;

                if (adim === hedefAdim) {
                    el.classList.remove('hidden');
                    ind.className = "flex items-center gap-2 text-emerald-400 font-bold text-xs sm:text-sm";
                    ind.querySelector('span:first-child').className = "w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-xs text-emerald-400";
                } else {
                    el.classList.add('hidden');
                    ind.className = "flex items-center gap-2 text-slate-500 font-bold text-xs sm:text-sm";
                    ind.querySelector('span:first-child').className = "w-6 h-6 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center text-xs text-slate-400";
                }
            });

            lucide.createIcons();
        }

        // Seçilen köyün kayıtlı birliklerini toplam yerine tür ve adet olarak göster.
        // _birlik, _kp, _koc vb. yardımcı veriler birlik listesine dahil edilmez.
        function orduAskerDetaylariniGoster(hedef, askerVerileri) {
            const birlikler = Object.entries(askerVerileri || {}).filter(([tur, adet]) => {
                const sayi = Number(adet);
                return !tur.startsWith('_') && Number.isFinite(sayi) && sayi > 0;
            });
            const detay = document.createElement('span');
            detay.className = 'inline-flex flex-wrap items-center gap-x-2 gap-y-1 ml-3 align-middle';
            if (!birlikler.length) {
                detay.className += ' text-xs text-slate-500';
                detay.textContent = 'Kayıtlı asker bulunmuyor';
            } else {
                birlikler.forEach(([tur, adet]) => {
                    const etiket = document.createElement('span');
                    etiket.className = 'inline-flex items-center gap-1 rounded-md border border-slate-700/60 bg-slate-900/80 px-2 py-0.5 text-[11px] whitespace-nowrap';
                    const sayi = document.createElement('strong');
                    sayi.className = 'font-mono font-bold text-amber-400';
                    sayi.textContent = Number(adet).toLocaleString('tr-TR');
                    const ad = document.createElement('span');
                    ad.className = 'font-medium text-slate-200';
                    ad.textContent = tur;
                    etiket.append(sayi, ad);
                    detay.appendChild(etiket);
                });
            }
            hedef.appendChild(detay);
        }

        // Rakip notları kullanıcı girdisidir; HTML olarak yorumlanmadan gösterilir.
        function guvenliMetin(metin) {
            return String(metin || '').replace(/[&<>"']/g, ch => ({
                '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
            })[ch]);
        }

        function wizAdim2Hazirla() {
            const etiketBaslik = document.getElementById('wiz-step2-etiket-baslik');
            const etiket = document.getElementById('wiz-step2-secilen-etiket');
            const thead = document.getElementById('wiz-step2-thead');

            if (state.wizMod === 'hedef_odakli') {
                const h = state.sihirbazSecilenHedef;
                etiketBaslik.innerText = "Seçilen Hedef:";
                etiket.innerText = `${h.oyuncu_adi} - ${h.koy_adi} (${h.x_koordinat}|${h.y_koordinat})`;

                thead.innerHTML = `
                    <tr>
                        <th class="p-3 text-center w-10">
                            <input type="checkbox" id="wiz-step2-th-cb" onchange="wizStep2TumunuSec(this.checked)" class="rounded bg-slate-950 border-slate-800 cursor-pointer">
                        </th>
                        <th onclick="wizAdim2KolonSirala('kullanici_adi')" class="p-3 cursor-pointer hover:text-white transition">OYUNCU</th>
                        <th onclick="wizAdim2KolonSirala('koy_adi')" class="p-3 cursor-pointer hover:text-white transition">KÖY</th>
                        <th onclick="wizAdim2KolonSirala('guc_puani')" class="p-3 font-bold text-slate-100 cursor-pointer hover:text-emerald-400 transition">GÜÇ</th>
                        <th onclick="wizAdim2KolonSirala('koc')" class="p-3 text-center cursor-pointer hover:text-white transition">KOÇ</th>
                        <th onclick="wizAdim2KolonSirala('manco')" class="p-3 text-center cursor-pointer hover:text-white transition">MANCO</th>
                        <th onclick="wizAdim2KolonSirala('reis')" class="p-3 text-center cursor-pointer hover:text-white transition">REİS</th>
                        <th onclick="wizAdim2KolonSirala('kp')" class="p-3 text-center cursor-pointer hover:text-white transition">KP</th>
                        <th onclick="wizAdim2KolonSirala('mesafe')" class="p-3 text-amber-400 font-mono cursor-pointer hover:text-amber-300 transition">MESAFE</th>
                        <th onclick="wizAdim2KolonSirala('sure')" class="p-3 text-emerald-400 font-mono cursor-pointer hover:text-emerald-300 transition">MANCINIK SÜRESİ</th>
                    </tr>
                `;

                const gorulenKoyler = new Set();
                const aktifOrdular = [];

                state.tumArsivKayitlari.forEach(o => {
                    const koordKey = `${o.x_koordinat}|${o.y_koordinat}`;
                    if (!gorulenKoyler.has(koordKey)) {
                        gorulenKoyler.add(koordKey);
                        if ((o.durum || 'Aktif') === 'Aktif') {
                            const d = o.asker_verileri || {};
                            const kp = d._kp || 'YOK';
                            const koc = d._koc !== undefined ? d._koc : (d['Koç'] || 0);
                            const manco = d._manco !== undefined ? d._manco : (d['Manco'] || 0);
                            const reis = d._reis !== undefined ? d._reis : (d['Reis'] || 0);
                            const ty = o.turnuva_yeri || 0;
                            const pabucBonus = kp === 'VAR' ? 0.50 : 0;

                            const mesafe = Math.sqrt(Math.pow(h.x_koordinat - o.x_koordinat, 2) + Math.pow(h.y_koordinat - o.y_koordinat, 2));
                            const toplamSaniye = hesaplaSeyahatSuresiSaniye(o.x_koordinat, o.y_koordinat, h.x_koordinat, h.y_koordinat, 3, ty, pabucBonus, 1.0);
                            const sureMetni = formatSureSaniye(toplamSaniye);

                            aktifOrdular.push({
                                ...o,
                                _kpVal: kp,
                                _kocVal: koc,
                                _mancoVal: manco,
                                _reisVal: reis,
                                _mesafe: mesafe,
                                _toplamSaniye: toplamSaniye,
                                _sureMetni: sureMetni
                            });
                        }
                    }
                });

                state.wizAktifOrdularListesi = aktifOrdular;
            } else {
                const o = state.sihirbazSecilenOrdu;
                const d = o.asker_verileri || {};
                const kp = d._kp || 'YOK';
                const ty = o.turnuva_yeri || 0;
                const pabucBonus = kp === 'VAR' ? 0.50 : 0;

                etiketBaslik.innerText = "Seçilen Ordu:";
                etiket.innerText = `${o.kullanici_adi} - ${o.koy_adi} (${o.x_koordinat}|${o.y_koordinat})`;
                orduAskerDetaylariniGoster(etiket, d);

                thead.innerHTML = `
                    <tr>
                        <th class="p-3 text-center w-10">
                            <input type="checkbox" id="wiz-step2-th-cb" onchange="wizStep2TumunuSec(this.checked)" class="rounded bg-slate-950 border-slate-800 cursor-pointer">
                        </th>
                        <th onclick="wizAdim2KolonSirala('oyuncu_adi')" class="p-3 cursor-pointer hover:text-white transition">HEDEF RAKİP</th>
                        <th onclick="wizAdim2KolonSirala('koy_adi')" class="p-3 cursor-pointer hover:text-white transition">KÖY</th>
                        <th onclick="wizAdim2KolonSirala('birlik')" class="p-3 cursor-pointer hover:text-white transition">BİRLİK</th>
                        <th onclick="wizAdim2KolonSirala('irk')" class="p-3 cursor-pointer hover:text-white transition">IRK</th>
                        <th onclick="wizAdim2KolonSirala('koy_turu')" class="p-3 cursor-pointer hover:text-white transition">TÜR</th>
                        <th onclick="wizAdim2KolonSirala('notlar')" class="p-3 cursor-pointer hover:text-white transition min-w-[170px]">İSTİHBARAT NOTU</th>
                        <th onclick="wizAdim2KolonSirala('mesafe')" class="p-3 text-amber-400 font-mono cursor-pointer hover:text-amber-300 transition">MESAFE</th>
                        <th onclick="wizAdim2KolonSirala('sure')" class="p-3 text-emerald-400 font-mono cursor-pointer hover:text-emerald-300 transition">MANCINIK SÜRESİ</th>
                    </tr>
                `;

                state.wizAktifRakiplerListesi = state.tumRakipler.map(r => {
                    const mesafe = Math.sqrt(Math.pow(r.x_koordinat - o.x_koordinat, 2) + Math.pow(r.y_koordinat - o.y_koordinat, 2));
                    const toplamSaniye = hesaplaSeyahatSuresiSaniye(o.x_koordinat, o.y_koordinat, r.x_koordinat, r.y_koordinat, 3, ty, pabucBonus, 1.0);
                    const sureMetni = formatSureSaniye(toplamSaniye);

                    return {
                        ...r,
                        _mesafe: mesafe,
                        _toplamSaniye: toplamSaniye,
                        _sureMetni: sureMetni
                    };
                });
            }

            wizAdim2TablosunuCiz();
        }

        function wizAdim2KolonSirala(kolon) {
            if (state.wizSortKolon === kolon) {
                state.wizSortYon = state.wizSortYon === 'asc' ? 'desc' : 'asc';
            } else {
                state.wizSortKolon = kolon;
                state.wizSortYon = ['guc_puani', 'koc', 'manco', 'reis'].includes(kolon) ? 'desc' : 'asc';
            }
            wizAdim2TablosunuCiz();
        }

        function wizAdim2TablosunuCiz() {
            const govde = document.getElementById('wiz-step2-govde');
            if (!govde) return;

            if (state.wizMod === 'hedef_odakli') {
                let liste = [...state.wizAktifOrdularListesi];

                liste.sort((a, b) => {
                    let valA = a[state.wizSortKolon];
                    let valB = b[state.wizSortKolon];
                    if (state.wizSortKolon === 'koc') { valA = a._kocVal; valB = b._kocVal; }
                    if (state.wizSortKolon === 'manco') { valA = a._mancoVal; valB = b._mancoVal; }
                    if (state.wizSortKolon === 'reis') { valA = a._reisVal; valB = b._reisVal; }
                    if (state.wizSortKolon === 'kp') { valA = a._kpVal; valB = b._kpVal; }
                    if (state.wizSortKolon === 'mesafe') { valA = a._mesafe; valB = b._mesafe; }
                    if (state.wizSortKolon === 'sure') { valA = a._toplamSaniye; valB = b._toplamSaniye; }

                    if (typeof valA === 'string') return state.wizSortYon === 'asc' ? String(valA).localeCompare(String(valB)) : String(valB).localeCompare(String(valA));
                    return state.wizSortYon === 'asc' ? (Number(valA)||0) - (Number(valB)||0) : (Number(valB)||0) - (Number(valA)||0);
                });

                const allChecked = liste.length > 0 && liste.every(o => state.wizSeciliOrduIdleri.has(o.id));
                const thCb = document.getElementById('wiz-step2-th-cb');
                if (thCb) thCb.checked = allChecked;

                govde.innerHTML = liste.map(o => `
                    <tr class="hover:bg-slate-900 transition">
                        <td class="p-3 text-center">
                            <input type="checkbox" value="${o.id}" onchange="wizStep2SecimDegisti(${o.id}, this.checked)" ${state.wizSeciliOrduIdleri.has(o.id) ? 'checked' : ''} class="rounded bg-slate-950 border-slate-800 cursor-pointer">
                        </td>
                        <td class="p-3 font-medium text-white">${guvenliMetin(o.kullanici_adi)}</td>
                        <td class="p-3 text-slate-300">${guvenliMetin(o.koy_adi)} <span class="text-xs text-slate-500 font-mono">(${o.x_koordinat}|${o.y_koordinat})</span></td>
                        <td class="p-3 font-mono font-bold text-slate-100">${(o.guc_puani || 0).toLocaleString('tr-TR')}</td>
                        <td class="p-3 text-center font-mono">${o._kocVal.toLocaleString('tr-TR')}</td>
                        <td class="p-3 text-center font-mono">${o._mancoVal.toLocaleString('tr-TR')}</td>
                        <td class="p-3 text-center font-mono">${o._reisVal.toLocaleString('tr-TR')}</td>
                        <td class="p-3 text-center">
                            <span class="px-2 py-0.5 rounded text-[10px] font-bold ${o._kpVal === 'VAR' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'}">${o._kpVal}</span>
                        </td>
                        <td class="p-3 font-mono text-amber-400">${o._mesafe.toFixed(2)} Kr</td>
                        <td class="p-3 font-mono text-emerald-400 font-bold">${o._sureMetni}</td>
                    </tr>
                `).join('');
            } else {
                let liste = [...state.wizAktifRakiplerListesi];

                liste.sort((a, b) => {
                    let valA = a[state.wizSortKolon];
                    let valB = b[state.wizSortKolon];
                    if (state.wizSortKolon === 'mesafe') { valA = a._mesafe; valB = b._mesafe; }
                    if (state.wizSortKolon === 'sure') { valA = a._toplamSaniye; valB = b._toplamSaniye; }

                    if (typeof valA === 'string') return state.wizSortYon === 'asc' ? String(valA||'').localeCompare(String(valB||'')) : String(valB||'').localeCompare(String(valA||''));
                    return state.wizSortYon === 'asc' ? (Number(valA)||0) - (Number(valB)||0) : (Number(valB)||0) - (Number(valA)||0);
                });

                const allChecked = liste.length > 0 && liste.every(r => state.wizSeciliRakipIdleri.has(r.id));
                const thCb = document.getElementById('wiz-step2-th-cb');
                if (thCb) thCb.checked = allChecked;

                govde.innerHTML = liste.map(r => `
                    <tr class="hover:bg-slate-900 transition">
                        <td class="p-3 text-center">
                            <input type="checkbox" value="${r.id}" onchange="wizStep2SecimDegisti(${r.id}, this.checked)" ${state.wizSeciliRakipIdleri.has(r.id) ? 'checked' : ''} class="rounded bg-slate-950 border-slate-800 cursor-pointer">
                        </td>
                        <td class="p-3 font-medium text-white">${guvenliMetin(r.oyuncu_adi)}</td>
                        <td class="p-3 text-slate-300">${guvenliMetin(r.koy_adi)} <span class="text-xs text-rose-400 font-mono">(${r.x_koordinat}|${r.y_koordinat})</span></td>
                        <td class="p-3 text-slate-400">${guvenliMetin(r.birlik || '-')}</td>
                        <td class="p-3"><span class="px-2 py-0.5 rounded text-[11px] bg-slate-800 border border-slate-700">${guvenliMetin(r.irk || '-')}</span></td>
                        <td class="p-3"><span class="px-2 py-0.5 rounded text-[11px] font-bold text-amber-400 bg-amber-500/10">${guvenliMetin(r.koy_turu || 'Standart')}</span></td>
                        <td class="p-3 text-xs text-slate-300 max-w-[280px] whitespace-pre-wrap break-words" title="${guvenliMetin(r.notlar || 'İstihbarat notu yok')}">${r.notlar ? guvenliMetin(r.notlar) : '<span class="text-slate-500">—</span>'}</td>
                        <td class="p-3 font-mono text-amber-400">${r._mesafe.toFixed(2)} Kr</td>
                        <td class="p-3 font-mono text-emerald-400 font-bold">${r._sureMetni}</td>
                    </tr>
                `).join('');
            }
        }

        function wizStep2SecimDegisti(id, checked) {
            if (state.wizMod === 'hedef_odakli') {
                if (checked) state.wizSeciliOrduIdleri.add(id);
                else state.wizSeciliOrduIdleri.delete(id);
            } else {
                if (checked) state.wizSeciliRakipIdleri.add(id);
                else state.wizSeciliRakipIdleri.delete(id);
            }
        }

        function wizStep2TumunuSec(durum) {
            if (state.wizMod === 'hedef_odakli') {
                state.wizAktifOrdularListesi.forEach(o => {
                    if (durum) state.wizSeciliOrduIdleri.add(o.id);
                    else state.wizSeciliOrduIdleri.delete(o.id);
                });
            } else {
                state.wizAktifRakiplerListesi.forEach(r => {
                    if (durum) state.wizSeciliRakipIdleri.add(r.id);
                    else state.wizSeciliRakipIdleri.delete(r.id);
                });
            }
            wizAdim2TablosunuCiz();
        }

        // Kabileye özel asker hızları (alan/saat).
        const KABILE_HIZLARI = {
            Cermen: [[3,'Mancınık'],[4,'Koçbaşı / Reis'],[6,'Balta Sallayan'],[7,'Tokmak / Mızrakçı'],[9,'Casus / Toyton'],[10,'Paladin']],
            Roma: [[3,'Ateş Mancınığı'],[4,'Koçbaşı / Senatör'],[5,'Pretoryan'],[6,'Lejyoner'],[7,'Emperyan'],[10,'Equites Caesaris'],[14,'Equites İmperatoris'],[16,'Equites Legati']],
            Galya: [[3,'Mancınık'],[4,'Koçbaşı'],[5,'Kabile Reisi'],[6,'Kılıçlı'],[7,'Phalanx'],[13,'Heduan'],[16,'Druyid'],[17,'Casus'],[19,'Toytatın Şimşeği']]
        };
        const GENEL_HIZLAR = [[3,'Mancınık'],[4,'Koçbaşı / Reis'],[5,'Pretoryan / Kabile Reisi'],[6,'Lejyoner / Balta / Kılıçlı'],[7,'Emperyan / Tokmak'],[9,'Toyton / Casus'],[19,'Toytatın Şimşeği']];
        function kabileyiNormalizeEt(irk) {
            const ad = String(irk || '').trim().toLocaleLowerCase('tr-TR');
            if (ad === 'cermen' || ad === 'teuton') return 'Cermen';
            if (ad === 'roma' || ad === 'roman') return 'Roma';
            if (ad === 'galya' || ad === 'gaul') return 'Galya';
            return '';
        }
        function saldiranKabilesiniBul(kayit) {
            const direkt = kabileyiNormalizeEt(kayit.saldiranIrk || kayit.irk);
            if (direkt) return direkt;
            const x = Number(kayit.saldiranX), y = Number(kayit.saldiranY);
            const nick = String(kayit.saldiranNick || kayit.saldiran_oyuncu || '').trim().toLocaleLowerCase('tr-TR');
            const ordular = state.tumArsivKayitlari || [];
            const ordu = ordular.find(o => Number(o.x_koordinat) === x && Number(o.y_koordinat) === y &&
                String(o.kullanici_adi || '').trim().toLocaleLowerCase('tr-TR') === nick);
            if (ordu && kabileyiNormalizeEt(ordu.irk)) return kabileyiNormalizeEt(ordu.irk);
            const koy = (state.HARITA_BELLEGI || {})[x + '|' + y];
            if (koy && String(koy[1] || '').trim().toLocaleLowerCase('tr-TR') === nick) return kabileyiNormalizeEt(koy[2]);
            const oyuncu = ordular.find(o => String(o.kullanici_adi || '').trim().toLocaleLowerCase('tr-TR') === nick && kabileyiNormalizeEt(o.irk));
            return oyuncu ? kabileyiNormalizeEt(oyuncu.irk) : '';
        }
        function kabileyeGoreHizSecenekleri(irk, seciliHiz) {
            const liste = KABILE_HIZLARI[irk] || GENEL_HIZLAR;
            const hiz = Number(seciliHiz);
            let html = liste.map(([h,ad]) => '<option value="' + h + '"' + (h === hiz ? ' selected' : '') + '>' + h + ' - ' + ad + '</option>').join('');
            if (Number.isFinite(hiz) && !liste.some(([h]) => h === hiz)) html += '<option selected value="' + hiz + '">' + hiz + ' - Kayıtlı hız (kabile dışında)</option>';
            return html;
        }
        // Yeni operasyonlarda asker adı saklanır; eski sayısal kayıtlar kabileye göre yorumlanır.
        function hizEtiketiBul(irk, hiz) {
            const num = Number(hiz);
            const liste = KABILE_HIZLARI[irk] || GENEL_HIZLAR;
            const asker = liste.find(([h]) => h === num);
            return asker ? num + ' - ' + asker[1] : num + ' Alan/Saat';
        }

        function operasyonHizEtiketi(op) {
            const kayitli = String(op.asker_hizi || '').trim();
            if (/^\d+(?:\.\d+)?\s+-\s+/.test(kayitli)) return kayitli;
            const hiz = Number.parseFloat(kayitli);
            if (!Number.isFinite(hiz)) return kayitli || '-';
            const koord = String(op.saldiran_koordinat || '').match(/\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)/);
            const irk = saldiranKabilesiniBul({
                saldiranNick: op.saldiran_oyuncu,
                saldiranX: koord ? Number(koord[1]) : NaN,
                saldiranY: koord ? Number(koord[2]) : NaN
            });
            return hizEtiketiBul(irk, hiz);
        }

        function onerilenAskerHizi(irk, tur) {
            // Her saldırı türü en yavaş birim olan mancınık hızından başlar.
            // Kullanıcı gerekirse asker hızını kabile listesinden değiştirir.
            return 3;
        }

        function wizAdim3Hazirla() {
            const saldiriTuru = document.getElementById('wiz-saldiri-turu').value;
            let globalVarisStr = document.getElementById('wiz-global-varis').value || getYarinSaatYirmiZamani();
            if (globalVarisStr.length === 16) globalVarisStr += ":00";

            if (state.wizMod === 'hedef_odakli') {
                const h = state.sihirbazSecilenHedef;
                state.sihirbazEslesmeler = Array.from(state.wizSeciliOrduIdleri).map(id => {
                    const o = state.tumArsivKayitlari.find(item => item.id === id);
                    const d = o.asker_verileri || {};
                    const kp = d._kp || 'YOK';

                    return {
                        saldiranNick: o.kullanici_adi,
                        saldiranKoy: o.koy_adi,
                        saldiranIrk: saldiranKabilesiniBul({ ...o, saldiranNick: o.kullanici_adi, saldiranX: o.x_koordinat, saldiranY: o.y_koordinat }),
                        saldiranX: o.x_koordinat,
                        saldiranY: o.y_koordinat,
                        turnuvaYeri: o.turnuva_yeri || 0,
                        gucPuani: o.guc_puani || 0,
                        hedefOyuncu: h.oyuncu_adi,
                        hedefKoy: h.koy_adi,
                        hedefX: h.x_koordinat,
                        hedefY: h.y_koordinat,
                        saldiriTuru: saldiriTuru,
                        hiz: onerilenAskerHizi(saldiranKabilesiniBul({ ...o, saldiranNick: o.kullanici_adi, saldiranX: o.x_koordinat, saldiranY: o.y_koordinat }), saldiriTuru),
                        pabuc: kp === 'VAR' ? 0.50 : 0,
                        tilsim: 1,
                        varisZamani: globalVarisStr,
                        saldiriSayisi: 1,
                        not: ''
                    };
                });
            } else {
                const o = state.sihirbazSecilenOrdu;
                const d = o.asker_verileri || {};
                const kp = d._kp || 'YOK';

                state.sihirbazEslesmeler = Array.from(state.wizSeciliRakipIdleri).map(id => {
                    const r = state.tumRakipler.find(item => item.id === id);

                    return {
                        saldiranNick: o.kullanici_adi,
                        saldiranKoy: o.koy_adi,
                        saldiranIrk: saldiranKabilesiniBul({ ...o, saldiranNick: o.kullanici_adi, saldiranX: o.x_koordinat, saldiranY: o.y_koordinat }),
                        saldiranX: o.x_koordinat,
                        saldiranY: o.y_koordinat,
                        turnuvaYeri: o.turnuva_yeri || 0,
                        gucPuani: o.guc_puani || 0,
                        hedefOyuncu: r.oyuncu_adi,
                        hedefKoy: r.koy_adi,
                        hedefX: r.x_koordinat,
                        hedefY: r.y_koordinat,
                        saldiriTuru: saldiriTuru,
                        hiz: onerilenAskerHizi(saldiranKabilesiniBul({ ...o, saldiranNick: o.kullanici_adi, saldiranX: o.x_koordinat, saldiranY: o.y_koordinat }), saldiriTuru),
                        pabuc: kp === 'VAR' ? 0.50 : 0,
                        tilsim: 1,
                        varisZamani: globalVarisStr,
                        saldiriSayisi: 1,
                        not: ''
                    };
                });
            }

            wizAdim3TabloyuCiz();
        }

        function wizGlobalVarisGuncelle() {
            let yeniVaris = document.getElementById('wiz-global-varis').value;
            if (!yeniVaris) return;
            if (yeniVaris.length === 16) yeniVaris += ":00";
            state.sihirbazEslesmeler.forEach(item => {
                item.varisZamani = yeniVaris;
            });
            wizAdim3TabloyuCiz();
        }

        function wizEslesmeGuncelle(index, alan, deger) {
            if (!state.sihirbazEslesmeler[index]) return;
            const item = state.sihirbazEslesmeler[index];
            if(alan==='varisZamani'&&!Number.isFinite(new Date(deger).getTime()))return alert('Geçerli bir varış zamanı seç.');
            item[alan] = deger;
            if (alan === 'saldiriTuru') item.hiz = onerilenAskerHizi(item.saldiranIrk, deger);
            wizAdim3TabloyuCiz();
        }

        function wizAdim3TabloyuCiz() {
            const govde = document.getElementById('wiz-eslesmeler-govde');
            if (!govde) return;

            govde.innerHTML = state.sihirbazEslesmeler.map((item, index) => {
                const toplamSaniye = hesaplaSeyahatSuresiSaniye(item.saldiranX, item.saldiranY, item.hedefX, item.hedefY, item.hiz, item.turnuvaYeri, item.pabuc, item.tilsim);
                const sureMetni = formatSureSaniye(toplamSaniye);

                const varisDate = new Date(item.varisZamani);
                if(!Number.isFinite(varisDate.getTime())){item.hesaplananCikis=null;return '<tr><td colspan="9">Geçerli bir varış zamanı seç.</td></tr>';}
                const cikisDate = new Date(varisDate.getTime() - (toplamSaniye * 1000));
                const cikisMetni = cikisDate.toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });

                item.hesaplananSure = sureMetni;
                item.hesaplananCikis = cikisDate.toISOString();

                return `
                    <tr class="hover:bg-slate-900 transition">
                        <td class="p-2.5 align-middle">
                            <div class="flex flex-col gap-0.5 leading-tight">
                                <span class="font-bold text-white text-xs">${guvenliMetin(item.saldiranNick)}</span>
                                <span class="text-[10px] text-amber-400 font-mono font-semibold">(TY: ${item.turnuvaYeri})</span>
                                <span class="text-[11px] text-sky-300">🏠 ${guvenliMetin(item.saldiranKoy)}</span>
                                <span class="text-[10px] text-emerald-400 font-mono">(${item.saldiranX}|${item.saldiranY})</span>
                                <span class="text-[10px] text-emerald-400 font-bold">${item.gucPuani.toLocaleString('tr-TR')} Güç</span>
                            </div>
                        </td>
                        <td class="p-2.5 align-middle">
                            <div class="flex flex-col gap-0.5 leading-tight">
                                <span class="font-bold text-white text-xs">${guvenliMetin(item.hedefOyuncu)}</span>
                                <span class="text-[11px] text-sky-300">🏠 ${guvenliMetin(item.hedefKoy)}</span>
                                <span class="text-[10px] text-rose-400 font-mono">(${item.hedefX}|${item.hedefY})</span>
                            </div>
                        </td>
                        <td class="p-2.5">
                            <select onchange="wizEslesmeGuncelle(${index}, 'saldiriTuru', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white">
                                <option value="Saldırı" ${item.saldiriTuru === 'Saldırı' ? 'selected' : ''}>Saldırı</option>
                                <option value="Sahte" ${item.saldiriTuru === 'Sahte' ? 'selected' : ''}>Sahte</option>
                                <option value="Reisleme" ${item.saldiriTuru === 'Reisleme' ? 'selected' : ''}>Reisleme</option>
                                <option value="Yağma" ${item.saldiriTuru === 'Yağma' ? 'selected' : ''}>Yağma</option>
                                <option value="Casuslama" ${item.saldiriTuru === 'Casuslama' ? 'selected' : ''}>Casuslama</option>
                            </select>
                        </td>
                        <td class="p-2.5">
                            <div class="flex flex-col gap-1 items-start">
                                <select onchange="wizEslesmeGuncelle(${index}, 'hiz', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-white w-40 max-w-full">
                                    ${kabileyeGoreHizSecenekleri(item.saldiranIrk, item.hiz)}
                                </select>
                                <span class="text-[10px] leading-tight font-semibold ${item.saldiranIrk ? 'text-emerald-400' : 'text-amber-400'}" title="${item.saldiranIrk ? item.saldiranIrk + ' asker hızları' : 'Kabile belirlenemedi, genel hızlar'}">${item.saldiranIrk || 'Genel'}</span>
                            </div>
                        </td>
                        <td class="p-2.5">
                            <div class="flex flex-col gap-1">
                                <select onchange="wizEslesmeGuncelle(${index}, 'pabuc', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg p-1 text-[11px] text-indigo-400 font-bold">
                                    <option value="0" ${item.pabuc == 0 ? 'selected' : ''}>%0 Çizme</option>
                                    <option value="0.25" ${item.pabuc == 0.25 ? 'selected' : ''}>%25 Çizme</option>
                                    <option value="0.50" ${item.pabuc == 0.50 ? 'selected' : ''}>%50 Çizme</option>
                                    <option value="0.75" ${item.pabuc == 0.75 ? 'selected' : ''}>%75 Lider Çizmesi</option>
                                </select>
                                <select onchange="wizEslesmeGuncelle(${index}, 'tilsim', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg p-1 text-[11px] text-amber-400 font-bold">
                                    <option value="1" ${item.tilsim == 1 ? 'selected' : ''}>1x Normal</option>
                                    <option value="1.5" ${item.tilsim == 1.5 ? 'selected' : ''}>1.5x Hızlı</option>
                                    <option value="2" ${item.tilsim == 2 ? 'selected' : ''}>2x Hızlı</option>
                                </select>
                            </div>
                        </td>
                        <td class="p-2.5">
                            <div class="flex flex-col gap-1 font-mono text-xs font-bold whitespace-nowrap">
                                <span class="text-slate-200">${sureMetni}</span>
                                <span class="text-amber-400">${cikisMetni}</span>
                            </div>
                        </td>
                        <td class="p-2.5">
                            <input type="datetime-local" step="1" value="${item.varisZamani}" onchange="wizEslesmeGuncelle(${index}, 'varisZamani', this.value)" class="bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-emerald-400 font-mono outline-none">
                        </td>
                        <td class="p-2.5 text-center">
                            <input type="number" min="1" max="20" value="${item.saldiriSayisi}" onchange="wizEslesmeGuncelle(${index}, 'saldiriSayisi', parseInt(this.value, 10))" class="w-12 bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-center text-white font-bold">
                        </td>
                        <td class="p-2.5">
                            <input type="text" value="${guvenliMetin(item.not)}" placeholder="Not..." onchange="wizEslesmeGuncelle(${index}, 'not', this.value)" class="w-24 bg-slate-900 border border-slate-700 rounded-lg p-1.5 text-xs text-slate-300">
                        </td>
                    </tr>
                `;
            }).join('');
        }

        async function wizOperasyonlariKaydet() {
            if (!state.sihirbazEslesmeler || state.sihirbazEslesmeler.length === 0) {
                alert("Kaydedilecek eşleşme bulunamadı!");
                return;
            }

            const btn = document.getElementById('btn-wiz-kaydet');
            if(btn.disabled)return;
            if(state.sihirbazEslesmeler.some(x=>!Number.isFinite(new Date(x.varisZamani).getTime())||!x.hesaplananCikis||!Number.isFinite(Number(x.hiz))||Number(x.hiz)<=0))return alert('Varış zamanı ve hız bilgilerini kontrol et.');
            btn.disabled=true;btn.innerText = "Kayıtlar Aktarılıyor...";

            const kayitlar = state.sihirbazEslesmeler.map(item => ({
                world_id: AKTIF_DUNYA.id,
                ...(options.teamMode?{plan_adi:planName.value.trim()||'Saldırı · '+new Date().toLocaleString('tr-TR')}:{}),
                saldiran_oyuncu: item.saldiranNick,
                saldiran_koordinat: `(${item.saldiranX}|${item.saldiranY})`,
                turnuva_yeri: item.turnuvaYeri,
                hedef_oyuncu: `${item.hedefOyuncu} - ${item.hedefKoy}`,
                hedef_koordinat: `(${item.hedefX}|${item.hedefY})`,
                saldiri_turu: item.saldiriTuru,
                asker_hizi: hizEtiketiBul(item.saldiranIrk, item.hiz),
                papuc: item.pabuc > 0 ? `%${item.pabuc * 100} Çizme` : 'Yok (%0)',
                tilsim: `${item.tilsim}x Hızlı`,
                sure: item.hesaplananSure,
                cikis_saati: item.hesaplananCikis,
                varis_saati: new Date(item.varisZamani).toISOString(),
                saldiri_sayisi: item.saldiriSayisi || 1,
                oyuncu_notu: item.not || ''
            }));

            const { error } = await db.from('operasyonlar').insert(kayitlar);
            if(!alive)return;btn.disabled=false;

            if (error) {
                alert("Operasyon Kayıt Hatası: " + error.message);
                btn.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> <span>Kurguyu Operasyon Listesine Aktar</span>`;
            } else {
                alert(`${kayitlar.length} adet saldırı görevi başarıyla kurgulandı ve operasyon listesine eklendi!`);
                btn.innerHTML = `<i data-lucide="check-circle" class="w-4 h-4"></i> <span>Kurguyu Operasyon Listesine Aktar</span>`;
                wizBaslat();
                operasyonlariListele();
            }
            lucide.createIcons();
        }
        // ==========================================
        // PLANLANAN OPERASYON LİSTESİ FİLTRE & SIRALAMA
        // ==========================================
        function opFiltrele(tur, deger) {
            if (tur === 'saldiran') state.opFilterSaldiran = deger;
            if (tur === 'hedef') state.opFilterHedef = deger;
            if (tur === 'tur') state.opFilterTur = deger;
            operasyonTablosunuCiz();
        }

        function opKolonSirala(kolon) {
            if (state.opSortKolon === kolon) {
                state.opSortYon = state.opSortYon === 'asc' ? 'desc' : 'asc';
            } else {
                state.opSortKolon = kolon;
                state.opSortYon = 'asc';
            }
            operasyonTablosunuCiz();
        }

        // Operasyon çıkış köyünü, kayıtlı ordular arasından oyuncu ve koordinatla eşleştir.
        function operasyonSaldiranKoyAdiBul(op) {
            const koord = String(op.saldiran_koordinat || '').match(/\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)/);
            if (!koord) return '';
            const oyuncu = String(op.saldiran_oyuncu || '').trim().toLocaleLowerCase('tr-TR');
            const ordu = (state.tumArsivKayitlari || []).find(o =>
                String(o.kullanici_adi || '').trim().toLocaleLowerCase('tr-TR') === oyuncu &&
                Number(o.x_koordinat) === Number(koord[1]) &&
                Number(o.y_koordinat) === Number(koord[2])
            );
            return ordu && ordu.koy_adi ? String(ordu.koy_adi) : '';
        }

        function operasyonTablosunuCiz() {
            const opGovde = document.getElementById('operasyon-tablo-govde');
            const opSayisi = document.getElementById('kurgu-sayisi');
            if (!opGovde) return;

            ['sure', 'cikis_saati', 'varis_saati'].forEach(k => {
                const el = document.getElementById(`op-sort-icon-${k}`);
                if (el) el.innerHTML = '';
            });
            const aktifIkon = document.getElementById(`op-sort-icon-${state.opSortKolon}`);
            if (aktifIkon) {
                aktifIkon.innerHTML = state.opSortYon === 'asc' ? ' &uarr;' : ' &darr;';
            }

            let liste = state.tumOperasyonlar.filter(op=>!planFilter?.value||op.plan_id===planFilter.value);

            if (state.opFilterSaldiran !== 'Tümü') {
                liste = liste.filter(op => op.saldiran_oyuncu === state.opFilterSaldiran);
            }
            if (state.opFilterHedef !== 'Tümü') {
                liste = liste.filter(op => (op.hedef_oyuncu || '').includes(state.opFilterHedef));
            }
            if (state.opFilterTur !== 'Tümü') {
                liste = liste.filter(op => op.saldiri_turu === state.opFilterTur);
            }

            liste.sort((a, b) => {
                let valA = a[state.opSortKolon];
                let valB = b[state.opSortKolon];

                if (state.opSortKolon === 'sure') {
                    const toSec = (s) => {
                        if (!s) return 0;
                        const p = s.split(':').map(Number);
                        return (p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0);
                    };
                    valA = toSec(valA);
                    valB = toSec(valB);
                } else if (state.opSortKolon === 'cikis_saati' || state.opSortKolon === 'varis_saati') {
                    valA = new Date(valA).getTime() || 0;
                    valB = new Date(valB).getTime() || 0;
                }

                if (typeof valA === 'string') {
                    return state.opSortYon === 'asc' ? valA.localeCompare(valB) : valB.localeCompare(valA);
                } else {
                    return state.opSortYon === 'asc' ? valA - valB : valB - valA;
                }
            });

            if (opSayisi) opSayisi.innerText = `${liste.length} / ${state.tumOperasyonlar.length} Görev`;

            if (liste.length > 0) {
                opGovde.innerHTML = liste.map(op => {
                    const cikis = new Date(op.cikis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    const varis = new Date(op.varis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    const tySeviye = op.turnuva_yeri !== undefined ? op.turnuva_yeri : 0;
                    const koyAdi = operasyonSaldiranKoyAdiBul(op);
                    const guvenliKoyAdi = koyAdi.replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
                    // Hedef bilgisi mevcut kayıtlarda "Oyuncu - Köy" olarak saklanıyor.
                    // Köy adında tire varsa, yalnızca ilk ayırıcıda böl.
                    const hedefTamAdi = String(op.hedef_oyuncu || '');
                    const hedefAyirici = hedefTamAdi.indexOf(' - ');
                    let hedefOyuncuAdi = hedefAyirici >= 0 ? hedefTamAdi.slice(0, hedefAyirici) : hedefTamAdi;
                    let hedefKoyAdi = hedefAyirici >= 0 ? hedefTamAdi.slice(hedefAyirici + 3) : '';
                    if (!hedefKoyAdi) {
                        const hedefKoord = String(op.hedef_koordinat || '').match(/\(\s*(-?\d+)\s*\|\s*(-?\d+)\s*\)/);
                        if (hedefKoord) {
                            const rakip = (state.tumRakipler || []).find(r =>
                                Number(r.x_koordinat) === Number(hedefKoord[1]) &&
                                Number(r.y_koordinat) === Number(hedefKoord[2])
                            );
                            if (rakip) {
                                hedefKoyAdi = rakip.koy_adi || '';
                                if (!hedefOyuncuAdi) hedefOyuncuAdi = rakip.oyuncu_adi || '';
                            }
                        }
                    }
                    const guvenliHedefMetni = deger => String(deger || '').replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch]);
                    const guvenliHedefOyuncu = guvenliHedefMetni(hedefOyuncuAdi);
                    const guvenliHedefKoy = guvenliHedefMetni(hedefKoyAdi);
                    const guvenliHedefKoord = guvenliHedefMetni(op.hedef_koordinat);
                    const guvenliHizEtiketi = guvenliHedefMetni(operasyonHizEtiketi(op));

                    return `
                        <tr class="hover:bg-slate-800/40 transition">
                            <td class="p-3 font-medium text-white">
                                <div class="flex items-center gap-1.5">
                                    <button onclick="oyuncuGorevResmiKopyala(${guvenliMetin(JSON.stringify(String(op.saldiran_oyuncu || '')))})" title="${guvenliMetin(op.saldiran_oyuncu)} Görev Kartını Kopyala" class="p-1 shrink-0 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 rounded-md border border-emerald-500/30 transition">
                                        <i data-lucide="camera" class="w-3.5 h-3.5"></i>
                                    </button>
                                    <span class="font-bold text-white whitespace-nowrap">${guvenliMetin(op.saldiran_oyuncu)} <span class="text-[10px] font-bold font-mono text-amber-400">(TY: ${tySeviye})</span></span>
                                </div>
                                <div class="flex items-center gap-1.5 flex-wrap mt-1 text-[11px]">
                                    <span class="text-emerald-400 font-mono">${guvenliMetin(op.saldiran_koordinat)}</span>
                                    ${guvenliKoyAdi ? `<span class="text-sky-300">🏠 ${guvenliKoyAdi}</span>` : ''}
                                    ${options.teamMode&&op.atanan_uye_id==null ? '<span class="rounded border border-amber-500/30 bg-amber-500/10 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">Yönetici planı · atama yok</span>' : ''}
                                </div>
                            </td>
                            <td class="p-3 text-slate-300">
                                <span class="block font-bold text-white">${guvenliHedefOyuncu}</span>
                                <div class="flex items-center gap-1.5 flex-wrap mt-1 text-[11px]">
                                    <span class="text-rose-400 font-mono">${guvenliHedefKoord}</span>
                                    ${guvenliHedefKoy ? `<span class="text-sky-300">🏠 ${guvenliHedefKoy}</span>` : ''}
                                </div>
                            </td>
                            <td class="p-3">
                                <div class="flex flex-col items-start gap-1.5">
                                    <span class="font-semibold text-white text-xs whitespace-nowrap">${guvenliHizEtiketi}</span>
                                    ${getSaldiriTuruRozet(op.saldiri_turu)}
                                </div>
                            </td>
                            <td class="p-3 text-xs">
                                <div class="flex flex-col gap-1">
                                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/25 inline-block w-max">👟 ${guvenliMetin(op.papuc || 'Yok (%0)')}</span>
                                    <span class="px-1.5 py-0.5 rounded text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/25 inline-block w-max">⚡ ${guvenliMetin(op.tilsim || '1x Hızlı')}</span>
                                </div>
                            </td>
                            <td class="p-3">
                                <div class="flex flex-col gap-1.5 font-mono text-xs font-bold whitespace-nowrap">
                                    <span class="text-slate-200">${guvenliMetin(op.sure)}</span>
                                    <span class="text-amber-400">${cikis}</span>
                                </div>
                            </td>
                            <td class="p-3 font-mono font-bold text-emerald-400 text-xs whitespace-nowrap">${varis}</td>
                            <td class="p-3 font-mono font-bold text-center text-slate-200">${op.saldiri_sayisi || 1}</td>
                            <td class="p-3 text-slate-400 text-xs">${guvenliMetin(op.oyuncu_notu || '-')}</td>
                            <td class="p-3 text-center">
                                <div class="flex items-center justify-center gap-1.5">
                                    <button onclick="operasyonDuzenleModalAc(${op.id})" title="Görevi Düzenle" class="p-1.5 text-amber-400 hover:bg-amber-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="edit-3" class="w-3.5 h-3.5"></i>
                                    </button>
                                    <button onclick="operasyonSil(${op.id})" title="Görevi Sil" class="p-1.5 text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-700 transition">
                                        <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                                    </button>
                                </div>
                            </td>
                        </tr>
                    `;
                }).join('');
            } else {
                opGovde.innerHTML = `<tr><td colspan="9" class="p-8 text-center text-slate-500">Filtreye uygun operasyon görevi bulunamadı.</td></tr>`;
            }
            lucide.createIcons();
        }

        async function operasyonlariListele() {
            if (!alive) return false;
            const surum = ++opReadSeq;
            const { data: operasyonlar, error } = await db.from('operasyonlar').select('*').eq('world_id', AKTIF_DUNYA.id).is('group_id', null).order('cikis_saati', { ascending: true });
            if (!alive || surum !== opReadSeq) return false;
            if (error) { alert('Operasyonlar okunamadı: ' + error.message); return false; }
            state.tumOperasyonlar = (operasyonlar || []).filter(o=>Number.isSafeInteger(o.id) && o.saldiri_turu !== 'Savunma');

            if(planFilter){
              const previous=planFilter.value;
              const plans=new Map(state.tumOperasyonlar.filter(op=>op.plan_id).map(op=>[op.plan_id,op.plan_adi]));
              planFilter.replaceChildren(new Option('Tüm planlar',''),...[...plans].map(([id,name])=>new Option(name,id)));
              if(plans.has(previous))planFilter.value=previous;
              cancelPlan.disabled=!planFilter.value;
            }
            const saldiranSelect = document.getElementById('op-filter-saldiran');
            const hedefSelect = document.getElementById('op-filter-hedef');

            if (saldiranSelect) {
                const uniqueSaldiranlar = Array.from(new Set(state.tumOperasyonlar.map(o => o.saldiran_oyuncu))).filter(Boolean);
                saldiranSelect.innerHTML = `<option value="Tümü">Tümü (Saldıran)</option>` + uniqueSaldiranlar.map(s => `
                    <option value="${guvenliMetin(s)}" ${state.opFilterSaldiran === s ? 'selected' : ''}>${guvenliMetin(s)}</option>
                `).join('');
            }

            if (hedefSelect) {
                const uniqueHedefler = Array.from(new Set(state.tumOperasyonlar.map(o => o.hedef_oyuncu))).filter(Boolean);
                hedefSelect.innerHTML = `<option value="Tümü">Tümü (Hedef)</option>` + uniqueHedefler.map(h => `
                    <option value="${guvenliMetin(h)}" ${state.opFilterHedef === h ? 'selected' : ''}>${guvenliMetin(h)}</option>
                `).join('');
            }

            operasyonTablosunuCiz();
            return true;
        }

        function operasyonDuzenleModalAc(id) {
            const op = state.tumOperasyonlar.find(item => item.id === id);
            if (!op) return;

            document.getElementById('edit-op-id').value = op.id;

            const sMatch = op.saldiran_koordinat.match(/\((-?\d+)\|(-?\d+)\)/);
            const hMatch = op.hedef_koordinat.match(/\((-?\d+)\|(-?\d+)\)/);

            const sX = sMatch ? parseInt(sMatch[1], 10) : 0;
            const sY = sMatch ? parseInt(sMatch[2], 10) : 0;
            const hX = hMatch ? parseInt(hMatch[1], 10) : 0;
            const hY = hMatch ? parseInt(hMatch[2], 10) : 0;

            document.getElementById('edit-op-sX').value = sX;
            document.getElementById('edit-op-sY').value = sY;
            document.getElementById('edit-op-hX').value = hX;
            document.getElementById('edit-op-hY').value = hY;

            document.getElementById('edit-op-saldiran-gosterge').innerText = `${op.saldiran_oyuncu} (${sX}|${sY})`;
            document.getElementById('edit-op-hedef-gosterge').innerText = `${op.hedef_oyuncu} (${hX}|${hY})`;

            document.getElementById('edit-op-tur').value = op.saldiri_turu || 'Saldırı';

            const hizMatch = (op.asker_hizi || '').match(/(\d+(?:\.\d+)?)/);
            const editIrk = saldiranKabilesiniBul({
                saldiranNick: op.saldiran_oyuncu, saldiranX: sX, saldiranY: sY
            });
            const kabileBilgiEl = document.getElementById('edit-op-irk-bilgi');
            kabileBilgiEl.textContent = editIrk || 'Genel';
            kabileBilgiEl.title = editIrk ? editIrk + ' asker hızları' : 'Kabile belirlenemedi, genel hızlar';
            document.getElementById('edit-op-hiz').innerHTML = kabileyeGoreHizSecenekleri(editIrk, hizMatch ? hizMatch[1] : 3);

            document.getElementById('edit-op-ty').value = op.turnuva_yeri !== undefined ? op.turnuva_yeri : 0;

            let pabucVal = '0';
            if ((op.papuc || '').includes('25')) pabucVal = '0.25';
            else if ((op.papuc || '').includes('50')) pabucVal = '0.50';
            else if ((op.papuc || '').includes('75')) pabucVal = '0.75';
            document.getElementById('edit-op-pabuc').value = pabucVal;

            let tilsimVal = '1';
            if ((op.tilsim || '').includes('1.5')) tilsimVal = '1.5';
            else if ((op.tilsim || '').includes('2')) tilsimVal = '2';
            document.getElementById('edit-op-tilsim').value = tilsimVal;

            const varisD = new Date(op.varis_saati);
            const varisISO = new Date(varisD.getTime() - (varisD.getTimezoneOffset() * 60000)).toISOString().slice(0, 19);
            document.getElementById('edit-op-varis').value = varisISO;

            document.getElementById('edit-op-adet').value = op.saldiri_sayisi || 1;
            document.getElementById('edit-op-not').value = op.oyuncu_notu || '';

            modalAc('modal-operasyon-duzenle');
        }

        async function operasyonGuncelle(e) {
            e.preventDefault();
            const id = parseInt(document.getElementById('edit-op-id').value, 10);
            const sX = parseInt(document.getElementById('edit-op-sX').value, 10);
            const sY = parseInt(document.getElementById('edit-op-sY').value, 10);
            const hX = parseInt(document.getElementById('edit-op-hX').value, 10);
            const hY = parseInt(document.getElementById('edit-op-hY').value, 10);

            const tur = document.getElementById('edit-op-tur').value;
            const hiz = parseFloat(document.getElementById('edit-op-hiz').value);
            const ty = parseInt(document.getElementById('edit-op-ty').value, 10) || 0;
            const pabuc = parseFloat(document.getElementById('edit-op-pabuc').value);
            const tilsim = parseFloat(document.getElementById('edit-op-tilsim').value);
            const varisStr = document.getElementById('edit-op-varis').value;
            const adet = parseInt(document.getElementById('edit-op-adet').value, 10) || 1;
            const not = document.getElementById('edit-op-not').value.trim();

            const toplamSaniye = hesaplaSeyahatSuresiSaniye(sX, sY, hX, hY, hiz, ty, pabuc, tilsim);
            const sureMetni = formatSureSaniye(toplamSaniye);

            const varisDate = new Date(varisStr);
            if(!Number.isFinite(varisDate.getTime())||!Number.isFinite(hiz)||hiz<=0)return alert('Varış zamanı ve hız bilgilerini kontrol et.');
            const cikisDate = new Date(varisDate.getTime() - (toplamSaniye * 1000));

            const { error } = await db.from('operasyonlar').update({
                saldiri_turu: tur,
                asker_hizi: hizEtiketiBul(saldiranKabilesiniBul({ saldiranNick: state.tumOperasyonlar.find(o => o.id === id)?.saldiran_oyuncu, saldiranX: sX, saldiranY: sY }), hiz),
                turnuva_yeri: ty,
                papuc: pabuc > 0 ? `%${pabuc * 100} Çizme` : 'Yok (%0)',
                tilsim: `${tilsim}x Hızlı`,
                sure: sureMetni,
                cikis_saati: cikisDate.toISOString(),
                varis_saati: varisDate.toISOString(),
                saldiri_sayisi: adet,
                oyuncu_notu: not
            }).eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
            if(!alive)return;

            if (error) {
                alert("Operasyon güncellenemedi: " + error.message);
            } else {
                modalKapat('modal-operasyon-duzenle');
                operasyonlariListele();
                alert("Operasyon görevi başarıyla güncellendi!");
            }
        }

        async function operasyonSil(id) {
            if (!confirm("Bu operasyon görevini silmek istediğinize emin misiniz?")) return;
            const { error } = await db.from('operasyonlar').delete().eq('world_id', AKTIF_DUNYA.id).is('group_id', null).eq('id', id);
            if(!alive)return;
            if (error) alert("Silinemedi: " + error.message);
            else operasyonlariListele();
        }

        async function tumOperasyonlariTemizle() {
            if (!confirm(AKTIF_DUNYA.name + " sunucusundaki TÜM operasyon görevlerini silmek istediğinize emin misiniz?")) return;
            const { error } = await db.from('operasyonlar').delete().eq('world_id', AKTIF_DUNYA.id).is('group_id', null).neq('id', 0);
            if(!alive)return;
            if (error) alert("Temizlenemedi: " + error.message);
            else operasyonlariListele();
        }

        // ==========================================
        // WHATSAPP GÖREV DAĞITIM VE GÖRSEL ÜRETİM MOTORU
        // ==========================================
        function whatsappDagitimModalAc() {
            const listeEl = document.getElementById('whatsapp-oyuncu-listesi');
            if (!listeEl) return;

            if (!state.tumOperasyonlar || state.tumOperasyonlar.length === 0) {
                listeEl.innerHTML = `<div class="p-8 text-center text-slate-500 font-medium">Henüz planlanmış operasyon bulunmuyor.</div>`;
                modalAc('modal-whatsapp-dagitim');
                return;
            }

            const oyuncuGorevSayilari = Object.create(null);
            state.tumOperasyonlar.forEach(op => {
                const o = op.saldiran_oyuncu || 'Bilinmeyen';
                oyuncuGorevSayilari[o] = (oyuncuGorevSayilari[o] || 0) + 1;
            });

            const uniqueOyuncular = Object.keys(oyuncuGorevSayilari).sort();

            listeEl.innerHTML = uniqueOyuncular.map(nick => `
                <div class="flex items-center justify-between p-3.5 bg-slate-950 border border-slate-800 rounded-xl hover:border-slate-700 transition">
                    <div class="flex items-center gap-3">
                        <div class="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                            ${guvenliMetin(nick.charAt(0).toUpperCase())}
                        </div>
                        <div>
                            <span class="font-bold text-white text-sm block">${guvenliMetin(nick)}</span>
                            <span class="text-[11px] text-slate-400">${oyuncuGorevSayilari[nick]} Adet Saldırı Görevi</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2">
                        <button onclick="oyuncuGorevMetniKopyala(${guvenliMetin(JSON.stringify(nick))})" class="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-lg border border-slate-700 transition flex items-center gap-1.5" title="WhatsApp Metni Kopyala">
                            <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                            <span>Metin</span>
                        </button>
                        <button onclick="oyuncuGorevResmiKopyala(${guvenliMetin(JSON.stringify(nick))})" id="btn-img-copy-${nick.replace(/[^a-zA-Z0-9]/g, '')}" class="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-slate-950 text-xs font-bold rounded-lg transition flex items-center gap-1.5 shadow-md shadow-emerald-950" title="Resim Olarak Kopyala">
                            <i data-lucide="camera" class="w-3.5 h-3.5"></i>
                            <span>Resmi Kopyala</span>
                        </button>
                    </div>
                </div>
            `).join('');

            lucide.createIcons();
            modalAc('modal-whatsapp-dagitim');
        }

        // Export badges deliberately use only hex/rgba colors: html2canvas 1.4.1
        // cannot parse CSS Color 4 color() values produced by portal color-mix().
        function gorevGorselRozeti(tur) {
            const palette = new Map([
                ['Saldırı', ['#4c182b','#fb7185','#9f1239']],
                ['Sahte', ['#10352b','#34d399','#047857']],
                ['Yağma', ['#422c12','#fbbf24','#92400e']],
                ['Reisleme', ['#38204d','#d8b4fe','#7e22ce']],
                ['Casuslama', ['#172f50','#93c5fd','#1d4ed8']]
            ]);
            const [bg, fg, border] = palette.get(tur) || ['#1e293b','#cbd5e1','#475569'];
            return '<span style="display:inline-block;padding:4px 10px;border-radius:6px;font-size:11px;font-weight:700;white-space:nowrap;background-color:'+bg+';color:'+fg+';border:1px solid '+border+'">'+guvenliMetin(tur || '-')+'</span>';
        }

        async function oyuncuGorevResmiKopyala(oyuncuAdi) {
            const gorevler = state.tumOperasyonlar.filter(o => o.saldiran_oyuncu === oyuncuAdi);
            if (!gorevler || gorevler.length === 0) return;

            const btnId = `btn-img-copy-${oyuncuAdi.replace(/[^a-zA-Z0-9]/g, '')}`;
            const btn = document.getElementById(btnId);
            const eskiHtml = btn ? btn.innerHTML : '';
            if (btn) btn.innerText = "Hazırlanıyor...";

            const kartAlani = document.getElementById('brifing-kart-alani');

            kartAlani.innerHTML = `
                <div style="padding: 24px; background-color: #090d16; color: #f8fafc; font-family: sans-serif; border: 2px solid #1e293b; border-radius: 16px; width: 950px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #1e293b; padding-bottom: 14px; margin-bottom: 16px;">
                        <div>
                            <h2 style="font-size: 20px; font-weight: 900; color: #10b981; margin: 0; letter-spacing: 1px;">AHIRTOOLS - OPERASYON GÖREV EMRİ</h2>
                            <p style="font-size: 12px; color: #94a3b8; margin: 4px 0 0 0;">Bu kart sadece komuta kademesi tarafından size özel oluşturulmuştur.</p>
                        </div>
                        <div style="text-align: right;">
                            <span style="font-size: 15px; font-weight: bold; color: #ffffff; display: block;">Komutan: ${guvenliMetin(oyuncuAdi)}</span>
                            <span style="font-size: 11px; color: #f59e0b; font-family: monospace;">Toplam: ${gorevler.length} Görev</span>
                        </div>
                    </div>

                    <table style="width: 100%; border-collapse: collapse; font-size: 11px; text-align: left;">
                        <thead>
                            <tr style="background-color: #0f172a; color: #94a3b8; border-bottom: 1px solid #1e293b; text-transform: uppercase;">
                                <th style="padding: 10px;">Saldıran Köy</th>
                                <th style="padding: 10px;">Hedef</th>
                                <th style="padding: 10px; text-align: center;">Tür</th>
                                <th style="padding: 10px;">Asker Hızı</th>
                                <th style="padding: 10px;">Bonuslar</th>
                                <th style="padding: 10px;">Süre</th>
                                <th style="padding: 10px; color: #fbbf24;">ÇIKIŞ SAATİ</th>
                                <th style="padding: 10px; color: #34d399;">VARIŞ SAATİ</th>
                                <th style="padding: 10px; text-align: center;">Dalga</th>
                                <th style="padding: 10px;">Not</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${gorevler.map(g => {
                                const cikis = new Date(g.cikis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                                const varis = new Date(g.varis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                                const ty = g.turnuva_yeri !== undefined ? g.turnuva_yeri : 0;
                                return `
                                    <tr style="border-bottom: 1px solid #1e293b; background-color: #090d16;">
                                        <td style="padding: 10px; font-weight: bold; color: #f8fafc;">
                                            ${guvenliMetin(g.saldiran_koordinat)}
                                            <span style="font-size: 10px; color: #fbbf24; display: block; font-family: monospace;">TY Seviye: ${ty}</span>
                                        </td>
                                        <td style="padding: 10px; color: #e2e8f0;">
                                            ${guvenliMetin(g.hedef_oyuncu)}
                                            <span style="font-size: 10px; color: #f43f5e; display: block; font-family: monospace;">${guvenliMetin(g.hedef_koordinat)}</span>
                                        </td>
                                        <td style="padding: 10px; text-align: center;">
                                            ${gorevGorselRozeti(g.saldiri_turu)}
                                        </td>
                                        <td style="padding: 10px; font-family: monospace; color: #94a3b8;">${guvenliMetin(g.asker_hizi)}</td>
                                        <td style="padding: 10px; font-size: 10px;">
                                            <span style="display: block; color: #818cf8;">👟 ${guvenliMetin(g.papuc || 'Yok')}</span>
                                            <span style="display: block; color: #fbbf24;">⚡ ${guvenliMetin(g.tilsim || '1x')}</span>
                                        </td>
                                        <td style="padding: 10px; font-family: monospace; color: #cbd5e1;">${guvenliMetin(g.sure)}</td>
                                        <td style="padding: 10px; font-family: monospace; font-weight: 900; color: #fbbf24; font-size: 12px; white-space: nowrap;">${cikis}</td>
                                        <td style="padding: 10px; font-family: monospace; font-weight: 900; color: #34d399; font-size: 12px; white-space: nowrap;">${varis}</td>
                                        <td style="padding: 10px; text-align: center; font-weight: bold; font-family: monospace; color: #ffffff;">${g.saldiri_sayisi || 1}</td>
                                        <td style="padding: 10px; color: #94a3b8; font-size: 10px;">${guvenliMetin(g.oyuncu_notu || '-')}</td>
                                    </tr>
                                `;
                            }).join('')}
                        </tbody>
                    </table>

                    <div style="margin-top: 16px; padding-top: 10px; border-top: 1px solid #1e293b; display: flex; justify-content: space-between; align-items: center;">
                        <span style="font-size: 11px; color: #ef4444; font-weight: bold;">⚠️ Belirtilen saniyelik Çıkış Saatlerine ve Kahraman Pabuçlarına kesinlikle uyunuz!</span>
                        <span style="font-size: 10px; color: #64748b; font-family: monospace;">AhirTools Operasyon Karargahı</span>
                    </div>
                </div>
            `;

            try {
                const render = await loadImageRenderer();
                if(!alive)return;
                const canvas = await render(kartAlani.firstElementChild, {
                    backgroundColor: '#090d16',
                    scale: 2,
                    // Keep the exported card independent of portal-wide theme rules.
                    onclone: (clonedDocument) => {
                        const card = clonedDocument.getElementById('brifing-kart-alani');
                        if (!card) return;
                        card.style.color = '#f8fafc';
                        card.style.backgroundColor = '#090d16';
                        for (const cell of card.querySelectorAll('td,th')) cell.style.borderBottomColor = '#1e293b';
                    }
                });

                if(!alive)return;
                canvas.toBlob(async (blob) => {
                    if(!alive)return;
                    try {
                        const item = new ClipboardItem({ "image/png": blob });
                        await navigator.clipboard.write([item]);
                        if(!alive)return;
                        if (btn) btn.innerHTML = `<i data-lucide="check" class="w-3.5 h-3.5"></i> Kopyalandı!`;
                        alert(`✅ ${oyuncuAdi} için görev brifing kartı görsel olarak panoya kopyalandı!\n\nŞimdi WhatsApp'a gidip ${oyuncuAdi}'ın sohbetine Ctrl + V (Yapıştır) yapıp Enter'a basabilirsiniz.`);
                    } catch (clipErr) {
                        if(!alive)return;
                        console.warn("Panoya resim kopyalama kısıtlandı, alternatif indirme yapılıyor:", clipErr);
                        const link = document.createElement('a');
                        link.download = `${oyuncuAdi}_Operasyon_Gorevi.png`;
                        link.href = canvas.toDataURL('image/png');
                        link.click();
                        alert(`✅ ${oyuncuAdi} için görev kartı resim olarak bilgisayarınıza indirildi. WhatsApp'tan gönderebilirsiniz.`);
                    }
                    if (btn) setTimeout(() => { if(alive){btn.innerHTML = eskiHtml; lucide.createIcons();} }, 3000);
                });
            } catch (err) {
                if(!alive)return;
                console.error("Görsel oluşturma hatası:", err);
                alert("Görsel oluşturulurken bir hata oluştu: " + err.message);
                if (btn) btn.innerHTML = eskiHtml;
            }
            lucide.createIcons();
        }

        function oyuncuGorevMetniKopyala(oyuncuAdi) {
            const gorevler = state.tumOperasyonlar.filter(o => o.saldiran_oyuncu === oyuncuAdi);
            if (!gorevler || gorevler.length === 0) return;

            let msg = `⚔️ *AHIRTOOLS - OPERASYON GÖREV EMRİ* ⚔️\n`;
            msg += `👤 *Komutan:* ${oyuncuAdi}\n`;
            msg += `━━━━━━━━━━━━━━━━━━━━━━━\n\n`;

            gorevler.forEach((g, idx) => {
                const cikis = new Date(g.cikis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                const varis = new Date(g.varis_saati).toLocaleString('tr-TR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit', second: '2-digit' });
                const ty = g.turnuva_yeri !== undefined ? g.turnuva_yeri : 0;

                msg += `🎯 *GÖREV #${idx + 1} - [${g.saldiri_turu.toUpperCase()}]*\n`;
                msg += `📍 *Saldıran:* ${g.saldiran_koordinat} [TY: ${ty}]\n`;
                msg += `🚩 *Hedef:* ${g.hedef_oyuncu} ${g.hedef_koordinat}\n`;
                msg += `🐎 *Hız / Bonus:* ${guvenliMetin(g.asker_hizi)} | Pabuç: ${guvenliMetin(g.papuc || 'Yok')} | Tılsım: ${guvenliMetin(g.tilsim || '1x')}\n`;
                msg += `⏳ *Süre:* ${guvenliMetin(g.sure)}\n`;
                msg += `🚀 *ÇIKIŞ SAATİ:* ${cikis}\n`;
                msg += `🎯 *VARIŞ SAATİ:* ${varis}\n`;
                msg += `🌊 *Saldırı Sayısı:* ${g.saldiri_sayisi || 1}\n`;
                if (g.oyuncu_notu && g.oyuncu_notu !== '-') msg += `📝 *Not:* ${g.oyuncu_notu}\n`;
                msg += `───────────────────────\n`;
            });

            msg += `⚠️ *Lütfen çıkış saniyelerine ve pabuçlara dikkat ediniz!*`;

            navigator.clipboard.writeText(msg).then(() => {
                if(!alive)return;
                alert(`📋 ${oyuncuAdi} için görev metni panoya kopyalandı! WhatsApp'a yapıştırabilirsiniz.`);
            }).catch(()=>{if(alive)alert('Panoya kopyalama başarısız. Tarayıcı izinlerini kontrol et.');});
        }


async function initialLoad(){try{const [armies,rivals]=await Promise.all([db.from('ordular').select('*').eq('world_id',AKTIF_DUNYA.id).is('group_id', null).order('id',{ascending:false}),db.from('rakipler').select('*').eq('world_id',AKTIF_DUNYA.id).is('group_id', null).order('id',{ascending:false})]);if(!alive)return;if(armies.error||rivals.error)throw Error('Ordu veya rakip kayıtları okunamadı.');state.tumArsivKayitlari=(armies.data||[]).filter(o=>Number.isSafeInteger(o.id));state.tumRakipler=(rivals.data||[]).filter(o=>Number.isSafeInteger(o.id));wizBaslat();await operasyonlariListele();}catch(err){if(alive){document.getElementById('operasyon-tablo-govde').innerHTML='<tr><td colspan="9" class="p-6 text-center">Kayıtlar alınamadı. Sayfayı yenile.</td></tr>';console.error(err.message);}}}
let planFilter, planName, cancelPlan;
if(options.teamMode){
  planName=document.createElement('input');
  planName.maxLength=80;planName.placeholder='Plan adı';planName.setAttribute('aria-label','Plan adı');
  root.querySelector('#btn-wiz-kaydet').before(planName);
  planFilter=document.createElement('select');planFilter.setAttribute('aria-label','Plan seç');planFilter.className='w-full bg-slate-900 border border-slate-700 text-slate-300 text-[11px] font-bold rounded-lg px-2 py-1 outline-none cursor-pointer';
  cancelPlan=document.createElement('button');cancelPlan.type='button';cancelPlan.textContent='Seçili planı iptal et';cancelPlan.className='w-full max-w-full text-[11px] text-slate-300 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1';
  root.querySelector('#op-team-plan-controls').append(planFilter,cancelPlan);
  planFilter.onchange=()=>{cancelPlan.disabled=!planFilter.value;operasyonTablosunuCiz();};
  cancelPlan.onclick=async()=>{
    if(!planFilter.value||!confirm('Seçili planın bütün görevleri kaldırılsın mı?'))return;
    cancelPlan.disabled=true;
    try {await db.cancelPlan(planFilter.value);await operasyonlariListele();}
    catch(err){alert(err.message);}
    finally {cancelPlan.disabled=!planFilter.value;}
  };
}
const handlers={wizModDegistir,wizAdim1SecimDegisti,wizAdimGec,wizGlobalVarisGuncelle,wizOperasyonlariKaydet,whatsappDagitimModalAc,tumOperasyonlariTemizle,opFiltrele,opKolonSirala,modalKapat,operasyonGuncelle,wizStep2TumunuSec,wizAdim2KolonSirala,wizStep2SecimDegisti,wizEslesmeGuncelle,oyuncuGorevResmiKopyala,operasyonDuzenleModalAc,operasyonSil,oyuncuGorevMetniKopyala};for(const [name,fn] of Object.entries(handlers))window[name]=(...args)=>{if(alive)return fn(...args);};
lucide.createIcons();initialLoad();haritayiIndirVeBellegeAl();
return ()=>{alive=false;opReadSeq++;haritaYuklemeNo++;state.tumArsivKayitlari=[];state.tumRakipler=[];state.tumOperasyonlar=[];state.sihirbazEslesmeler=[];state.HARITA_BELLEGI=Object.create(null);for(const name of Object.keys(handlers))delete window[name];root.replaceChildren();};
}};})();
