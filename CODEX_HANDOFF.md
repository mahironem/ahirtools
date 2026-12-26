# AhirTools — Güncel sohbet devri

Bu bölüm en güncel devirdir. Aşağıdaki eski devir tarihsel arşivdir. Eski bekleyen görevleri otomatik başlatma. Ayrıntılı geliştirme ve doğrulama kayıtları PROJECT_STATUS.md sonunda bulunur.

## Yeni sohbette başlangıç

- Türkçe iletişim kur. Çalışma dizini C:/Users/Mahirce/Desktop/CAhirTools-Git/ahirtools, GitHub deposu mahironem/ahirtools, yalnız test dalı.
- Önce AGENTS.md, bu dosya ve PROJECT_STATUS.md sonunu oku, git durumunu kontrol et. Yerel değişiklikleri koru.
- Kullanıcının son geliştirme isteği tamamlandı. Şu an yeni özellik talebi bekleniyor. Kullanıcı bu sohbetin kayıtlarını ve devrini istedi.
- Son uygulama commit'i 04a778b. Radar testi ve tüm önceki değişiklikler yerel test dalında kaydedildi. Bu devir ayrıca commit edilip origin/test dalına gönderilecek. Uzak kayıt durumunu git üzerinden doğrula.
- Yerel portal http://127.0.0.1:8765/portal/. Tarayıcı gerekiyorsa uygulama içi tarayıcı kullan. Giriş durumunu canlı kontrol et, eski sekme kimliklerini kullanma.
- Üretim dağıtımı yapılmadı. vercel.json test dalında otomatik dağıtımı kapatıyor. Yeni deploy için ayrı kullanıcı onayı gerekir. Test veritabanı uugkawqalmdjovzgyrkn. Migration uygulama durumunu doğrulamadan yeniden çalıştırma.

## Bu sohbetin tamamlanan işleri

- Yağma listesi tek kayıt güncelleme akışına geçti, hızlı açılış ve pasif oyuncu filtresi kontrol edildi.
- Kaç Asker Gerekli sayfası yapıştırılan veriden çıkış köyü, liste ve karma birlikleri okuyor. Ortak yağma aralığı, köy bazlı Turnuva Yeri/tılsım ve birlik türüne göre ihtiyaç özetleri bulunuyor. Kullanılamayan kayıtlı liste bölümü kaldırıldı.
- Gereksiz yağma raporları/verimlilik sayfaları ve istenmeyen kısayollar kaldırıldı. Yağma zamanlayıcısı ve Saatlik Yağma eklendi. Haftalık sıfırlama günü/saati kullanıcı tarafından kaydediliyor, grafikler döneme göre sunuluyor.
- Ekip Ruhu Kahramanım ekipmanları Savunma Organize varsayılanlarına bağlandı. İki hesapla kontrol edildi, geçici ordu paylaşımı kapatıldı.
- Bireysel ve Ekip Ruhu Tılsım Yönetimi ortak tasarımla Natar metni ayrıştırma, mevcut saldırı ordularıyla eşleştirme ve planlama sağlıyor. Üyelere görev yayınlama ve bireysel/tüm plan metin-PNG kopyalama eklendi. Ayrıntılı test kapsamı durum günlüğünde.
- Harita ve İstihbarat bölümü sekiz günlük harita kayıtlarıyla Dünya Haritası, Oyuncular, Birlikler, Bölgesel Analiz, Harita Günlüğü ve Takip Listem olarak geliştirildi.
- Dünya Haritası sürükleniyor, imleç merkezli yakınlaşıyor, dikdörtgen alanı dolduruyor ve tam ekran çalışıyor. Ana haritaya tıklamak kamerayı taşımıyor. Mini harita, belirgin koordinat şeritleri, köy bilgileri ve kişisel not/işaretler var.
- Birlik ve oyuncular isimli, renkli gruplarda saklanabiliyor. Birlik/grup yoğunluğu etki alanları, yakınlaşınca köy simgeleri ve isimler gösteriliyor. Gruplar ve işaretler tarayıcıda hesap/dünya kapsamında saklanıyor.
- Aktif oyuncu sayacı üç günlük, aktif birlik sayacı bir günlük nüfus artışına göre büyük puntolarla gösteriliyor. Bölgesel Analiz üstündeki dünya geneli sayaçlar kullanıcı isteğiyle kaldırıldı.
- Bölgesel Analiz adresi /portal/harita/bolgesel-analiz/. Eski /portal/harita/koy-tarla-bulucu/ adresi parametreleri koruyarak yönlendiriyor. Radar, birliklerin köy payı, tarama merkezi ve köy listesi filtreleri var. Köy payında gruplar yok, dost/rakip ayarları ve tablo ilişki filtreleri kaldırıldı.
- Pasif hesapları gizle iki günlük tüm dünya köy geçmişine göre hesap bazında çalışır. Oyuncunun herhangi bir köyü büyümüşse oyuncu aktif kabul edilir. Eksik geçmiş nedeniyle belirsiz hesaplar gizlenmez. Dünya Haritası köy, etki alanı, mini harita ve işaret katmanları aynı filtreyi kullanır.
- Son değişiklikte radar köyüne tıklamak tarama merkezini değiştirmiyor, oyuncu profilini açıyor. Üzerine gelince köy, koordinat, oyuncu, birlik ve nüfus gösteriliyor. Merkez üstteki alanlardan değiştirilir.

## Son doğrulama ve sınırlar

- Europe 11 yerel tarayıcıda 85|28 merkez, 20 kare, pasif hesapları gizle açıkken 127 köy. Quitte ve WARLORD profilleri açılıp kapatıldı, merkez/yarıçap/filtre/sonuç sayısı korundu.
- Son geliştirme sırasında 80 otomatik test geçti, JavaScript sözdizimi ve diff kontrolü başarılı. Bu devir işlemi yalnız belge/Git kaydıdır, testlerin yeniden çalıştırıldığı anlamına gelmez.
- Tam sohbet metni ve tüm ekler depoya kopyalanmadı. Kullanıcı örnekleri yerel ek yollarında olabilir. Gizli bilgiler devre eklenmedi.
- Önceki tarihsel notlarda kalan 26.3, portal erişimi ve bağlantı gibi eski durumları güncel sanma. Günlük ve gerçek kod/şema üzerinden doğrula.

---

# Önceki devir arşivi

## 18 Aralık 2026 — Yeni sohbet için güncel devir

- Bu dosyanın aşağısındaki eski öncelik listesi tarihsel bağlamdır. En güncel kullanıcı isteği ve `PROJECT_STATUS.md` sonundaki kayıtlar önce gelir. Türkçe iletişim kur. Tarayıcı gerektiğinde yalnız uygulama içi tarayıcıyı kullan, Google Chrome kullanma.
- Çalışma klasörü `C:\Users\Mahirce\Desktop\CAhirTools-Git\ahirtools`, dal `test`. Bireysel Yönetim ve Ekip Ruhu ayrı veri ve yetki alanlarıdır. Üretime dağıtım için ayrı onay gerekir.
- Bireysel ordu arşivinde geçmiş kayıtları ayrı ayrı saklanır, düzenleme ve onaylı seçili toplu silme vardır. Turnuva Yeri yeni geçmiş kayıtlarında saklanır. Eski kayıtlarda eksik bilgi bilinmiyor kalabilir.
- Bireysel Savunma Organize'de hedefe asker türü ve miktarıyla dağıtım, kahraman/pabuç/flama, süre ve hedef özeti, planlanan görevlerin seçili toplu silinmesi bulunur. Kahraman varıştan sonra serbest sayılır. Asker rezervi görev silinene kadar kalır. Hedefe eklemede yetişemeyen gönderi reddedilir, İleri aşamasında süre tekrar denetlenir.
- Son işlem Ekip Ruhu ordu arşivine geçmiş kaydı düzenleme ve filtre kapsamındaki seçili kayıtları onayla silme eklenmesidir. Üye kendi görünür kayıtlarını, grup planlama yetkilisi görünür grup kayıtlarını yönetir. Mevcut arşiv yalnız halen paylaşılan orduların geçmişini gösterir. İşlemler güncel orduyu değiştirmez.
- `027_29`–`027_33` SQL dosyaları yerelde bulunur. 31, 32 ve 33'ün `ahirtools-test` projesine uygulandığı ve geri alınan testlerle temel davranışlarının sınandığı durum notlarında kayıtlıdır. 29 ve 30 için canlı şema ve uygulama durumunu tekrar doğrula. Migration'ları kontrol etmeden tekrar çalıştırma. 33 testinde üyeye ait kayıt için yetkisiz işlem reddi ve güncel ordunun korunması doğrulandı; diğer üye hesabıyla arayüzden uçtan uca işlem ayrı doğrulanmadı.
- Son incelemede Savunma Organize'de ekranda beklerken bazı süre renklerinin eskimesi ve daha önce seçilen orduya sonradan serbest kalan kahramanın otomatik seçilmemesi raporlandı. Kullanıcı henüz bu iki bulgunun düzeltilmesini istemedi. Sonraki işi kullanıcı belirler.
- Önce `git status` ile kayıt edilmemiş dosyaları ve uzak dal farkını kontrol et. Mevcut yerel değişiklikleri koru. `PROJECT_STATUS.md` sonundaki doğrulama ve kapsam notlarını oku. Önceki çalışma sırasında gerçek kullanıcı kayıtları silinmedi; test amaçlı veritabanı işlemleri geri alındı.

Son doğrulanmış kaynak commit (devir öncesi): e4445196a85f9898a98fdd37fb7bdfced2de386a
Son kullanıcı bildirimi: 26.2 migration Supabase SQL Editor'de "Success. No rows returned"; 26.3 testi henüz çalıştırılmadı. 26.3'ten devam et, önceki migration'ları yeniden uygulama.

## Ortamlar

- GitHub: https://github.com/mahironem/ahirtools/tree/test — sadece test. Kullanıcının Windows bilgisayarında GitHub Desktop ile mevcut klon var; klasör yolu kullanıcı makinesinden doğrulanmalı.
- Yerel: AhirTools-Baslat.bat / AhirTools-Yerel.py; http://127.0.0.1:8765/portal/ daha önce çalıştı. Yerel sunucu hâlâ bulut Supabase kullanıyor, harita okuma için yayımlanmış Vercel API proxy'si. Yeni server API'leri yerelde birebir test edilemiyor.
- Vercel: ahirtools-test, https://ahirtools-test.vercel.app/portal/ ; test dalı Production'a bağlı. Otomatik test deploy kapatma vercel.json ile eklendi (55642a6), gerçek auto stop/manual deploy tekrar doğrulanmalı. Ücretsiz günlük deploy sınırına daha önce ulaşıldı. Son yayımlı site ve son GitHub kodu aynı olmayabilir; canlı SHA doğrulanmadı. Yeni deploy yapma.
- Supabase: ahirtools-test, https://uugkawqalmdjovzgyrkn.supabase.co . Free. Ev ağı Dashboard 403, mobil internet ve VPN ile açılıyor; kesin neden bilinmiyor. DB terminal bağlantısı henüz kurulmadı. Güvenli yerel PostgreSQL bağlantı/psql kurulumu (gerekirse session pooler) ve manuel yedekleme için kullanıcının bir defalık bağlantı bilgisi yapılandırması gerekebilir. Gizli bilgileri sohbete yazdırma.
- Vercel gizli değişkenleri SUPABASE_URL, SUPABASE_SECRET_KEY, CRON_SECRET. Değerleri yok ve depoya yazılmamalı. Supabase Auth e-posta/parola, public signup ve anonymous giriş kapalı; iki test hesabı: mevcut Yönetici admin/team_pro (test süreli), Test Üye oyuncu/ücretsiz. Son migration öncesi 26.2 test fixture'ları rollback. Admin paket süresi gerçek DB'den kontrol edilmeli.
- GitHub'da tüm eski DB'nin eksiksiz bootstrap'ı henüz yok. 16 önceki SQL/test dosyası doğrulandı; daha sonra şema denetimi ve kapsam migration eklendi. Önceki yedek alındığı kayıtta var ama dosya/içerik doğrulanmadı; yeni schema/data/roles yedeği yok. CLI ile manuel yedek ve restore provası, baseline+migration ledger ve yerel Supabase kurulum planı oluştur. Mevcut bulut DB'yi resetleme.

## Uygulama ve test durumu

- Travian araçları/asker ikonları (Cermen dahil), tılsım/zırh/metalürji görselleri önceki çalışmalar; görsel onaylı düzeni koru.
- Native portal: portal/assets/app.js, styles.css, nav.js, native-army.js, native-rivals.js, native-operation.js. Ordular/Ordu Arşivi (8/8), Rakipler (9/9), Operasyon Kurgu (WhatsApp görseli dahil yerelde doğrulandı). Ortak Auth/dünya; 9 hızlı iç navigasyon kontrolü başarılı. Hesap modalının başarılı girişte kapanma düzeltmesi 2cb1b37, son görsel teyit bekliyor. Kök /portal/ yönlendirmesi kodda, Vercel canlı teyidi bekliyor. İframe kesinlikle kullanılmasın.
- Arşiv oyuncu filtreleri, not CRUD, ordu geçmişi trigger, 10 ikonlu kompakt 900 px arşiv/648 px detay kartları onaylı. 
- game_worlds/map_snapshots/map_villages RLS servis tarafı. Europe 11 (6e00bf4f-3c9a-47da-bda8-dd17646a942f) ve Europe 8 (2c2f0d28-fa81-4305-8d4b-774ddde746ec), radius 200, active/sync. 4 Aralık son doğrulanmış aktarım 11077/7078, toplam 18155. İki dünya 26/26 canlı test tamam. Günlük cron 04:00 UTC; 5 Aralık ilk otomatik aktarım ve 8 snapshot döngüsü henüz doğrulanmadı. Harita API api/map-import.js, api/map-read.js, api/map-inspect.js, lib/map-sql.js; sırlar tarayıcıya çıkmaz. 3 dünya üst sınırı geliştirme tercihi.
- Portal yalnız admin profili kabul ediyor. 26.2 sonrası 5 tabloda owner_id NOT NULL auth.uid default, group_id nullable, group+world FK RESTRICT, owner/group/world/id immutable trigger. Eski deneme verileri admin kişisel, group NULL. Mevcut admin izinleri + restrictive kişisel RLS koruması. Normal kullanıcıya ve grup verilerine izin henüz yok. ordu_gecmisi trigger kapsamı taşır, silinen ordunun geçmişini korur. legacy ordular.kullanici_id ayrı FK; owner_id ile karıştırma. Not author_id ve kolon grantlarını ayrıca incele.
- Grup altyapısı, paketler, davet üret/liste/iptal/katılım, planlama izinleri, Pro aktivasyonunda otomatik kontenjan boşalma, ayrılma/çıkarma, devir, kapatma, yeniden açma SQL'leri test DB'de uygulanmış. 25. adım 13/13 başarılı, önceki 6+4 planlama ve devir/üyelik testleri başarılı. Bunlar SQL JWT/role simülasyonu, tarayıcı veya paralel gerçek istek testleri değil. 26.2 başarıyla uygulanmış, 26.3 bekliyor.

## Kullanıcı ile kesinleşen ürün kuralları

- Bağımsız AhirTools grupları oyun içi birliklere bağlı değil; aynı dünya ve aynı isimde bağımsız gruplar mümkün. Bir hesap birden çok gruba katılabilir, farklı birlikten/birliksiz oyuncu davet edilebilir. Kişisel veriler otomatik paylaşılmaz.
- Bireysel Yönetim ve Ekip Ruhu ayrı. Free kendi askerini girebilir ve kendine ait görevleri görebilir, gruba katılabilir. Pro kişisel gelişmiş araçlar; grup planlama rolü ayrı. Üç plan: Free, Pro planlanan USD 2.99/ay, Ekip Ruhu Pro USD 4.99/ay. İlk tanıtım dönemi ücretsiz, planlanan fiyat olarak göster, sahte eski satış fiyatı değil. Gerçek ödeme, bitiş tarihi ve ücret onayı henüz yok.
- Ekip Ruhu Pro bir aktif grup açabilir (başlangıç teknik sınırı), 60 üye kurucu dahil, ileride +60 kapasite ek satın alma (fiyat belirsiz). Üç delege planlama hakkı, ücretsiz üyeye yalnız o grup için. Kendi Pro'su + kurucu izni olan üye kota tüketmez. Delege üye Pro olunca yer anında otomatik açılır; Pro bitince delege rezervasyonu otomatik geri gelmez, kurucu yeniden verir. Mevcut can_plan saklı kalır; yeniden Pro alırsa etkin hak tekrar açılabilir. İleri tarihli paket ataması henüz desteklenmiyor.
- Davet kurucu tarafından 1–30 gün, varsayılan 7; kullanım limiti varsayılan 1, erken iptal var. Hash saklanır, raw token bir kez döner. İptal mevcut üyeleri çıkarmaz; tekrar katılım sayaç tüketmez. Çıkarma üyelik ve kontenjanı kaldırır; geçerli eski davetle yeniden katılım şu an mümkün, kullanıcı bazlı engel henüz tasarlanmadı. 
- Kurucu ayrılamaz: mevcut üye 48 saatlik devir teklifini kabul eder, yeni kurucu aktif Ekip Ruhu Pro ve boş kapasiteye sahip olmalı. Eski kurucunun paketi bitmişken de devir olabilir. Eski kurucu normal üye ve planlama kapalı, yeni kurucu manager; eski davetler iptal. Teklif iptal/reddedilebilir. 
- Kapatma grup adı doğrulaması, arşiv, aktif kota boşalır, davet/devir kapanır. 30 gün (720 saat) içinde kurucu geçerli paket ve kota ile yeniden açabilir. Eski davetler açılmaz. 30 gün sonrası geri açılmaz; fiziksel silme hedefi kabul edildi fakat otomatik silme henüz YOK. Aboneliğin sona ermesi tek başına grup silme nedeni değildir; veri korunmalı, salt okuma/erişim matrisi kesinleşmeli. Kişisel veriler, diğer gruplar ve hesaplar kalıcı silmeden etkilenmemeli.

## Öncelikli devam sırası

1. Windows yerel repo ve güvenli test DB bağlantısı doğrula; kullanıcı rutin SQL kopyalamak istemiyor. Salt okunur şema kontrolü ve manuel yedek (roles/schema/data), gizli yerel dosyalar git dışında. Gerçek yedek oluştuğunu doğrula. Bağlantı sağlanamazsa yalnız yerel/SQL hazırlığı ve açık blocker bildir.
2. 26.3 testi: sql/tests/026_3_kayit_sahipligi.sql. Önkoşullar: tek admin, mevcut Test Üye, iki dünya, eski tüm kayıtlar admin kişisel. ROLLBACK içinde test, on-error-stop; 8/8 hedefi. Gerçek sonuçları status'a kaydet. DB sequence artışı rollback ile dönmeyebilir.
3. 26.4 kişisel erişim matrisi: ücretsiz/Pro özellikleri ile normal kullanıcı kendi verisi, diğer kullanıcıya erişememe. Admin'in başkalarının kişisel kayıtlarını görmemesi. Geçici admin politikalarını güvenli şekilde değiştir, arayüz açmadan önce negatif testler.
4. Grup erişim matrisi: üyelik, aktif grup/dünya, planlama hakkı, kendi asker girişi, görev erişimi, arşiv/süresi dolmuş abonelik salt okuma politikası. Ortak kapsam ve geçmiş, author_id/legacy FK, grup dışı/diğer dünya/diğer grup, üye çıkarma, expiry ve Pro geçişi testleri. Karar gerektiren detayları kullanıcıya sor.
5. Gerçek 3 delege/4. ret, paralel katılım/planlama/Pro aktivasyonu/devir/kapatma; deadlock/retry; anon ve private RPC grant kontrolü. 25. adımın kapsamadığı negatif testleri ekle. Normal kullanıcı portal girişini yalnız güvenlik doğrulandığında etkinleştir.
6. 30 günlük güvenli fiziksel temizleme (geçmiş/ordular FK ve trigger sırası, backup retention, kilitler, yalnız hedef grup), otomasyon ve testler; gerçek silme otomasyonunu etkinleştirmeden kullanıcı onayı.
7. Native Bireysel Yönetim/Ekip Ruhu UI, grup/davet/üyelik/devir/arşiv ekranları ve entegrasyon. Oyun Dünyalarım, Profilim, kişisel araçlar, oyuncu/birlik analizleri (gelecekte alınan/kaybedilen köyler). Plan UI, ödeme sonra. Yerel regression, onay sonrası tek kontrollü Vercel deploy.
8. Sıfırdan kurulabilir DB baseline, migration/backup/restore scriptleri ve otomatik testler tamamlanmalı; sağlayıcı bağımlılığını azalt, Free ile ilerle.

## Kaynaklar ve sınırlar

PROJECT_STATUS.md ayrıntılı kronolojik kayıt (eski planlar güncel durum değil); SQL dosyaları gerçek uygulama kaynağı. AGENTS.md çalışma sınırları. Bu devir, erişilebilir sohbet bağlamı ve repo günlüğü üzerinden hazırlanmıştır; tüm eski sohbetlerin kelimesi kelimesine arşivi, eklerin tamamı, canlı site/DB'nin yeni doğrulaması veya gizli bilgiler taşınmamıştır. Önceki tasarım kararlarını tekrar sormadan ilerle; belirsiz kararları kesinleşmiş sayma.
