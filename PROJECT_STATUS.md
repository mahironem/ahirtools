# AhirTools — Geliştirme günlüğü ve devir notu

Son güncelleme: 2026-12-06 (Türkiye saati)

## 2026-12-16 — Bireysel savunma planı inceleme düzeltmeleri

- Kayıtlı bireysel savunma görevlerinde “Kahraman: Var” bilgisi bulunan oyuncunun kahramanı, görev planda kaldığı sürece tekrar seçilmez; ordu seçimine geçerken ve kaydetmeden önce kayıtlı planlar yenilenir. Eski görevlerde kahraman bilgisi yoksa geriye dönük olarak çıkarılamaz.
- Bireysel görev listesinin asker ayrıştırması ve kullanıcı/köy eşleşmesi düzeltildi; bireysel göreve ekip atama ibaresi uygulanmaz. Seçili askerlerin birlikte hareket süresi seçim ekranında ayrıca gösterilir.
- Uygulama içi tarayıcıda kahramanlı/kahramansız karma gönderi süresi, hedefe atama ve özet plan kaydedilmeden denendi. Kayıtlı görev ayrıştırması, köy ve kahraman kontrolü örnek verilerle test edildi; gerçek kayıtlar değiştirilmedi, DB migration yapılmadı. Kahraman kontrolü istemci tarafında, eş zamanlı bağımsız oturumlarda atomik rezervasyon değildir.

## 2026-12-16 — Bireysel savunmada orduyla kahraman seçimi

- Ordu satırındaki seçim, kahraman henüz başka gönderiye ayrılmamışsa onu da seçer; seçim kaldırıldığında kahraman da kaldırılır. Aynı oyuncunun kahramanı birden fazla seçime atanmaz. Ekip Ruhu davranışı korunur.
- Uygulama içi tarayıcıda seçme/kaldırma, kahramanlı süre ve hedefe ayırma planı kaydetmeden doğrulandı. Aynı oyuncunun farklı ordularına ilişkin kahraman tekilliği simüle edildi. DB değişmedi.

## 2026-12-16 — Bireysel arşiv silme sırasında seçim güvenliği

- Tekil silme tamamlandığında toplu seçim düğmeleri yeniden hesaplanır; silme işlemleri ve ardından liste yenileme boyunca seçim kutuları devre dışı tutulur.
- Gerçek kayıt silmeden simüle edilmiş gecikme, tekil silme başarısı, toplu silme hatası ve başarısı kontrol edildi. Filtreli toplu seçim ve tekli seçim kaldırma uygulama içi tarayıcıda doğrulandı; DB şemasında değişiklik yapılmadı.

## 2026-12-16 — Bireysel arşiv toplu silme

- Bireysel Oyuncu Takibi'nde özet kutuları kaldırıldı; oyuncu seçimi, güncel ordular ve notlar korunuyor. Geçmişte tek tek veya filtrelenen tüm kayıtları seçip sayıyı gösteren onayla silme eklendi. Filtre veya oyuncu değiştiğinde seçim temizlenir.
- `sql/027_30_bireysel_arsiv_toplu_sil.sql` `ahirtools-test` projesine uygulandı. RPC yalnızca yetkili kullanıcının seçili dünyadaki bireysel arşiv kayıtlarını atomik siler; seçimin tamamı erişilebilir değilse hiçbirini silmez. Güncel ordulara dokunmaz.
- Test DB'de rollback ile toplu silme, bulunmayan kayıtla kısmi silmenin engellenmesi, farklı dünya ve yetkisiz kullanıcı reddi ve güncel ordunun korunması doğrulandı. Uygulama içi tarayıcıda filtreli seçim, onayı iptal etme ve seçim sıfırlama kontrol edildi; kalıcı test kaydı silinmedi. Canlı dağıtım yapılmadı.

## 2026-12-16 — Bireysel arşiv inceleme düzeltmeleri

- Koç, mancınık ve reis sayılarının görünümü ve sıralaması ortak eski/yeni asker adı eşleşmelerini kullanır. Bilinmeyen TY seviyesi sıfırla karıştırılmaz, iki sıralama yönünde de en sonda kalır.
- İlk aktarım (`baseline`) kayıtlarında, arşive aktarım zamanı yerine kayıtlı son ordu güncelleme zamanı gösterilir; aktarım zamanı tarih üzerinde açıklamada korunur. Orijinal tarih bilinmiyorsa uydurulmaz. Sonraki arşiv olayları kendi kayıt tarihini kullanır.
- Bireysel oyuncu takibi özetindeki toplamlar aktif ordularla sınırlandırıldı. Ekip Ruhu kapsamı değiştirilmedi. Sentetik asker adı/sıralama ve aktif-pasif özet testleri ile yerel tarayıcıda tarih ve oyuncu özeti kontrol edildi; DB değiştirilmedi.

## 2026-12-16 — Bireysel arşiv güç doğrulaması ve kısa gösterim

- Eski ve yeni örnek asker kayıtları ile beş kabilenin tüm asker adları ve eski ad alternatifleri için saldırı/savunma hesapları kontrol edildi. Savunma mevcut Ordular hesabındaki gibi yaya ve atlı savunmanın ortalamasıdır.
- Arşivde güçler en fazla bir ondalık basamakla `k`/`m` biçiminde gösterilir; sütunda tam değer fareyle görülebilir, sıralama yuvarlanmamış değeri kullanır. Görünüm uygulama içi tarayıcıda doğrulandı.

## 2026-12-16 — Bireysel arşiv saldırı ve savunma güçleri

- Bireysel ordu arşivinde geçmiş asker sayılarından hesaplanan, ayrı ayrı sıralanabilir saldırı ve savunma gücü sütunları eklendi. Oyuncu takip özetinde ve ordu kartlarında da güçler ayrıldı; savunma, Ordular sayfasındaki gibi yaya ve atlı savunma değerlerinin ortalamasını kullanır.
- Yerel uygulama içi tarayıcıda örnek geçmiş değerleri, sütun düzeni ve savunma sıralaması doğrulandı. Veritabanı değişikliği veya canlı dağıtım yapılmadı.

## 2026-12-16 — Bireysel ordu geçmişini düzenleme ve silme

- Bireysel arşivde asker sayıları ve Turnuva Yeri geçmiş satırı üzerinde düzenlenebilir; tekil silme geri alınamaz işlem onayı gerektirir. Güncel ordu kayıtları değiştirilmez.
- `sql/027_29_bireysel_ordu_gecmisi_islemleri.sql` yalnızca sahibinin, seçili dünyadaki bireysel geçmiş kaydına erişen ve Pro yetkisini denetleyen RPC'leri tanımlar; `ahirtools-test` ortamına uygulandı.
- Test veritabanında geri alınan işlemle düzenleme, silme, yetkisiz erişimin engellenmesi ve güncel ordunun değişmemesi doğrulandı. Arayüz ve silme onayı uygulama içi tarayıcıda kontrol edildi. Canlı ortama dağıtılmadı.

## 2026-12-12 — Ekip Ruhu ordu paylaşım filtresi test DB'de uygulandı

- `ahirtools-test` projesinde (`uugkawqalmdjovzgyrkn`) `grup_ordulari(uuid)` RPC'si `sql/027_24_ekip_ordu_gorunurlugu.sql` ile güncellendi. Her üye kendi ordularını; planlama yetkilisi ayrıca yalnızca paylaşılmış ve asker içeren grup ordularını görebilir.
- Mevcut eski RPC tanımı görünürlük koşullarını karşılamıyordu. Migration sonrasında fonksiyon tanımı salt okunur sorguyla doğrulandı. `authenticated` için EXECUTE açık; `anon` ve `PUBLIC` için kapalı.
- Ordu kayıtları değiştirilmedi veya silinmedi. Bu oturumda rol bazında canlı uygulama/RPC tarayıcı testi yapılmadı; SQL görünürlük test dosyası ayrıca çalıştırılmadı. Test ortamına uygulandı, canlı ortama deploy edilmedi.

## 2026-12-13 — Ekip Ruhu arşiv silme özelliği hazırlandı

- Ordu Arşivi'nde tekil geçmiş satırına silme düğmesi ve erişilebilir arşiv kayıtları için toplu silme eklendi. Her işlemde kayıt/scope sayısını, işlemin geri alınamayacağını ve güncel orduların korunacağını belirten onay çıkar.
- `sql/027_25_ordu_arsivi_silme.sql` arşiv görünürlüğüyle aynı grup, paylaşım, üyelik ve yetki kapsamını denetleyen silme RPC'sini tanımlar. Üye kendi geçmişini; planlama yetkilisi grupta görünen paylaşılan geçmişi silebilir. Güncel ordu kayıtları silinmez.
- JS sözdizimi ve `git diff --check` başarılı. Kullanıcı onayından sonra migration `ahirtools-test` (`uugkawqalmdjovzgyrkn`) ortamına uygulandı. Salt okunur doğrulamada fonksiyon mevcut, `authenticated` izni açık, `anon` ve `PUBLIC` izinleri kapalı. Uygularken hiçbir arşiv kaydı silinmedi; canlı deploy yapılmadı.

## 2026-12-13 — Ekip Ruhu ordu listeleri yalnız paylaşılanları gösteriyor

- Ürün kuralı netleştirildi: `Ordularım` tüm rollerde yalnız kullanıcının kendi paylaşılan ordularını; `Ordular` üye için kendi paylaşılan, planlama yetkilisi için gruptaki paylaşılan orduları gösterir. `Ordu Ekle` sahibi paylaşımı yönetebilsin diye kendi paylaşılmamış kayıtlarını göstermeyi sürdürür.
- `027_26_ekip_ordu_listeleri_paylasim_filtresi.sql` test DB'ye uygulandı. `grup_ordulari` artık paylaşılmamış satırları döndürmüyor; `grup_ordularim_paylasilan` yalnız hesabın kendi paylaşılan satırlarını döndürüyor. Her iki RPC'nin `authenticated` izni açık ve `anon` izni kapalı olarak doğrulandı.
- Native portal bu RPC'leri sayfa kapsamına göre kullanıyor; Ekip Ruhu sayfalarının JS cache anahtarları yenilendi. Paylaşım/rol SQL testindeki beklentiler yeni kurala göre güncellendi; test çalıştırılmadı. `node --check` ve `git diff --check` başarılı. Yerel tarayıcı oturumu girişsiz olduğundan hesaplı uçtan uca ekran testi yapılmadı. Kayıtlara dokunulmadı; canlı deploy yok.

## 2026-12-11 — Savunma Organize ordu tablosu

- Ordu seçimi tablosundaki dünya hızı seçimi kaldırıldı; hesaplama kayıtlı sunucu hızını kullanmaya devam ediyor.
- Mesafe sütununun başlığı tıklanabilir sıralama kontrolü oldu; tıklamalar yakından uzağa ve uzaktan yakına yönü değiştiriyor.
- Ayrı Yaya Süre ve Atlı Süre sütunları kaldırıldı. Asker kartlarının altındaki türe özgü süreler, birliklerin yanında kalıyor.
- Bu düzenleme yalnızca yerel kodda yapıldı; tarayıcı/DB entegrasyon testi ve deploy yapılmadı.

## 2026-12-11 — Savunma birliklerini ayrı hedeflere dağıtma

- Kullanıcının yaya ve atlı birlikleri ayrı hedeflere atama sırasında aldığı `Cannot read properties of null (reading 'trip')` hatası giderildi.
- Kalan kullanılabilir birlik türü olmayan ordu satırları tahsis tablosundan çıkarılıyor; yolculuk sonucu boş olduğunda sıralama ve süre hücreleri hata vermek yerine güvenli boş değer gösteriyor.
- Savunma modülü önbellek sürümü yükseltildi. JavaScript sözdizimi kontrolü yapıldı; oturum gerektiren gerçek atama akışı henüz tarayıcıda doğrulanmadı. Deploy yapılmadı.

## 2026-12-11 — Savunma görevini kaydetme doğrulaması

- Kullanıcının ekranındaki hata, veritabanında savunma görevi kaydının hâlâ saldırı ordusu koşuluyla doğrulandığını gösteriyor. Depoda bulunan `sql/027_22_savunma_gorevleri.sql` bu tetikleyiciyi `saldiri_turu='Savunma'` için savunma rolüyle doğrulayacak şekilde güncelliyor; ancak bu oturumda migration DB'ye uygulanamadı (psql/bağlantı profili yok).
- Savunma görevlerinde üye ataması açıkça `owner_id` üzerinden yapılıyor; sahipsiz yönetici orduları `atanan_uye_id: null` kalıyor. Yetkili ordu listesi sahibi olmayan yönetici ordularını içeriyor, üye görev kutusuna atama yapılmıyor.
- Arayüz JS cache sürümleri yükseltildi ve sözdizimi kontrol edildi. DB migration uygulanıp test edilmeden görevin kaydedildiği doğrulanmış sayılmıyor.

Bu dosya sohbetler arasında teknik süreklilik için tutulur. Yeni sohbette önce bu dosyayı, ardından ilgili kod ve veritabanı durumunu kontrol et. Buradaki durum kayıtları canlı kontrollerin yerine geçmez. Gizli anahtar, parola, kullanıcı verisi veya ham harita dosyası ekleme.

## Çalışma kuralları

- GitHub: `mahironem/ahirtools`; yalnızca `test` dalında geliştirme. `main` dalını değiştirme.
- Vercel: `ahirtools-test` (Production ortamı GitHub `test` dalını izliyor); Supabase: `ahirtools-test`.
- Vercel Hobby ve Supabase Free paketleriyle ilerle; başlangıçta 1–3 Travian sunucusu. Yeni test sitesi veya ücretli paket gerekmiyor.
- Mevcut çalışan arayüz ve eski tablolar korunacak. Kod düzenlemelerini mümkün olduğunda GitHub üzerinden asistan yapar; panel/SQL ve gizli anahtar işlemlerini kullanıcı yapar.
- Gizli anahtarlar yalnızca Vercel Production ortamında: `SUPABASE_URL`, `SUPABASE_SECRET_KEY`, `CRON_SECRET`. Değerleri isteme, yazdırma veya GitHub'a kaydetme.

## Tamamlanan işler ve kanıtlar

- Kullanıcı veritabanı yedeğini tamamladı.
- `game_worlds`, `map_snapshots`, `map_villages` tabloları mevcut. RLS aktif; kontrol sırasında bu tablolarda normal kullanıcı politikası yoktu.
- `database/manual/003_import_map_snapshot.sql`: atomik kayıt, günlük benzersizlik, köy sayısında %50'den fazla düşüşte durdurma ve dünya başına son 8 başarılı kayıt. Eski 8 kayıt dışındakiler başarılı işlemde silinir; köyler FK CASCADE ile temizlenir. `database/tests/003_import_map_snapshot_smoke.sql` geri alma amaçlı test dosyasıdır; canlı 8 kayıt döngüsü henüz doğrulanmadı.
- Supabase'de hem `import_map_snapshot` hem `ahirtools_save_map_snapshot` mevcut. Yeni API ilkini kullanır; ikincisi bu akışta kullanılmıyor ve 8 kayıt sınırı içermiyor. Şimdilik silme.
- Europe 11: `ts11.x1.europe.travian.com`, x1, active, sync_enabled=true, map_radius=200, server_timezone=Europe/London (yapılandırılmış değer; bağımsız doğrulama gerekirse tekrar kontrol et).
- `lib/map-sql.js`: 11/16 alanlı SQL verisini çalıştırmadan ayrıştırır. `api/map-inspect.js`: yetkili, salt-okunur canlı teşhis. `api/map-import.js`: yetkili aktarım, test DB koruması, en çok 3 etkin sunucu, tarih/koordinat ve SHA256 kontrolü. Eski `api/sync.js` ve arayüz henüz değişmedi.
- 2026-12-04 canlı inceleme: 11.077 köy, 1.331.123 bayt, gözlenen azami koordinat 200. Last-Modified ve ETag yok. HTTP Date mevcut.
- Tarih, Last-Modified yoksa en az iki saatlik bekleme ve güncel HTTP Date ile günlük yayın düzeninden çıkarılıyor; kesin kaynak güncelleme tarihi değildir. Önceki kaydın SHA256'sı aynıysa yeni tarih doğrulanamadığından aktarım reddedilir. İlgili commit: 5e26361.
- 2026-12-04 ilk gerçek aktarım başarılı: status=imported, village_count=11077, deleted_snapshots=0, date_basis=scheduled_daily_inference. Tekrar çağrı: already_ready, count=11077.
- Ölçüm: map_villages toplam 2800 kB (1312 kB veri + 1488 kB indeks), DB toplam 14 MB. Benzer büyüklükte 3 sunucu/8 kayıt yaklaşık 66 MB harita alanı; PostgreSQL boş alan/indeks büyümesi ve diğer tablolar dahil gerçek kota izlenmeli. Free kotası çalışma varsayımı 500 MB; güncel sağlayıcı sınırını doğrula.
- `vercel.json` commit 1aac7ed: `/api/map-import`, cron `0 4 * * *` (04:00 UTC, Türkiye 07:00–07:59 Hobby çalıştırma penceresi). Vercel ekranında Active; ilk planlı çalıştırma henüz gerçekleşmedi. Cron Jobs ekranında Legacy/deprecation uyarısı var; güncel geçiş gereksinimlerini takip et.

## Bekleyen kontrol — 2026-12-05, Türkiye saati 08:00 sonrası

Supabase SQL Editor'de (salt okuma):

```sql
SELECT g.name, s.snapshot_date, s.status, s.village_count, s.fetched_at
FROM public.map_snapshots s
JOIN public.game_worlds g ON g.id = s.world_id
ORDER BY s.snapshot_date DESC;
```

Beklenti: 4 ve 5 Aralık için ayrı `ready` kayıtları. 5 Aralık yoksa Vercel ahirtools-test Logs/Invocations üzerinden /api/map-import çağrısı ve hatalar kontrol edilir; CRON_SECRET değerini paylaşma. Başarı görülene kadar otomatik aktarımın doğrulandığını söyleme. Bu kontrol arayüz geliştirmesini engellemez.

## 2026-12-04 — Yeni harita okuma API'si

- Kullanıcı, her önemli geliştirme ve test sonrasında bu dosyanın ayrıca hatırlatma gerektirmeden güncellenmesini istedi. Güncellemeler çalışma sırasında yapılır; sohbet dışında otomatik dosya değişikliği yapılmaz.
- `index.html` incelendi: `haritayiIndirVeBellegeAl()` eski `/api/sync` adresini kullanıyor; `ahir_harita_v5` yerel önbelleği ve `HARITA_BELLEGI` sözlüğü koordinat, ordu ve rakip işlemlerinde kullanılıyor.
- Commit `33124db`: `api/map-read.js` eklendi. Yalnız Europe 11'in en yeni ready kaydını, 1000 satırlık ID sayfalarıyla okur; satır sayısı, koordinat, kabile ve son kayıt bütünlüğünü kontrol eder. Eski sözlük biçimini döndürür. Yalnız zaten herkese açık Travian harita alanları sunulur; kullanıcı verisi, geçmiş arşiv ve anahtarlar sunulmaz. Başarılı yanıt 5 dakika CDN önbelleğine alınabilir. `?summary=1` tam okumanın özetini verir.
- Yapay 1001 kayıtlı sayfalama, kabile eşleştirme, eksik/olmayan/silinmiş kayıt testleri geçti. Canlı test yapılmadı. Mevcut arayüz ve `/api/sync` değiştirilmedi.
- Sıradaki kullanıcı adımı: Vercel test dağıtımı Ready olduktan sonra https://ahirtools-test.vercel.app/api/map-read?summary=1 adresini açıp sonucu gönder. Beklenti: success=true, source=supabase, snapshot_date=2026-12-04, count=11077 ve verified_coordinates=11077 (daha yeni otomatik kayıt oluşmuşsa tarih/sayı değişebilir). Gizli anahtar gerekmez.
- Arayüz entegrasyonundan önce dış kaynaklı köy/oyuncu/birlik metinlerinin HTML'e güvenli yazılması, eski önbellek ayrımı ve tarih gösterimi kontrol edilmeli. Gerçek kullanıcı kimlik doğrulaması ve tüm kullanıcı tablolarının sunucu izolasyonu daha sonraki ayrı işlerdir.

## 2026-12-04 — Canlı okuma doğrulandı, arayüz bağlantısı eklendi

- Kullanıcının Vercel ekranı: `bb5dab0` ve `33124db` dağıtımları Ready, test Production.
- Kullanıcı canlı `/api/map-read?summary=1` sonucu: success=true, source=supabase, Europe 11, snapshot_date=2026-12-04, count=11077, verified_coordinates=11077. Supabase canlı okuma doğrulandı.
- Commit `7feb0e0`: `index.html` artık Europe 11 için `/api/map-read` kullanır. Eski `/api/sync` dosyası değişmedi; arayüz eski kaynağa sessizce dönmez. Ayrı sunucu/kaynak önbelleği, tarih ve köy sayısı etiketi, eski kayıt/önbellek uyarısı, hata göstergesi, veri bütünlüğü doğrulaması eklendi. Harita metinlerinin kullanıldığı önemli HTML alanlarında kaçış işlemleri uygulandı; kapsamlı güvenlik denetimi değildir. Mevcut giriş yalnız istemci tarafında, güvenli kimlik doğrulama ve kullanıcı tablosu izolasyonu ayrı bekleyen görevlerdir.
- Testler: yeni harita doğrulama fonksiyonu örnek geçerli/geçersiz verilerle geçti; tüm HTML içi JS blokları sözdizimi kontrolünden geçti. Gerçek tarayıcı ve ekran davranışları henüz doğrulanmadı.
- Sıradaki kullanıcı adımı: son test dağıtımı Ready ise https://ahirtools-test.vercel.app/ adresini aç, giriş yap ve Ctrl+F5 ile yenile; üstte Europe 11 · 04.12.2026 · 11.077 Köy etiketini kontrol et ve ekran görüntüsü gönder. Ardından Ordu Ekle/Rakip Ekle penceresinde bilinen köy koordinatı ile alanların otomatik dolmasını kayıt yapmadan dene. Mevcut ordu, rakip ve operasyon sayfalarının normal açıldığını kontrol et. Hatalıysa ekran ve varsa konsol hata mesajını iste.
- 5 Aralık 08:00 sonrası otomatik aktarım kontrolü hâlâ bekliyor. Çoklu sunucu seçimi henüz yok; kullanıcı/ordu/operasyon kayıtları sunucu bazında izole edilmeden seçim özelliği eklenmemeli.

## 2026-12-04 — Arayüz canlı testleri ve ordu kaydı sorunu

- Kullanıcının ekran görüntüsü: son dağıtımlar Ready; arayüzde yeşil Europe 11 · 04.12.2026 · 11.077 Köy etiketi görüldü.
- Kullanıcı doğruladı: Ordular, Rakipler ve Operasyon sekmeleri açılıyor; Ordu Ekle ve Rakip Ekle koordinatları girildiğinde otomatik alanlar doluyor.
- Açık hata: Kullanıcı ordu eklediğinde kayıt Ordular ve Ordu Arşivi sekmelerinde görünmüyor. Arşiv sekmesinin diğer davranışları henüz bağımsız doğrulanmadı. Rakip ve operasyon kayıt yazımı da doğrulanmadı.
- Kod incelemesi: orduKaydet() doğrudan Supabase ordular tablosuna insert yapar; verileriYukle() aynı tablodan select yapar, okuma hatasını konsola yazıp boş listeye düşer. İstemci taraflı giriş gerçek Supabase Auth oturumu oluşturmaz. Hatanın insert, select/RLS, filtre veya render kaynaklı olduğu henüz bilinmiyor. RLS kapatma veya anonim yetkileri genişletme yoluna gidilmemeli.
- Sıradaki işlem: SQL Editor'den salt okunur ordular kayıt sayısı/son kayıtlar, RLS/politikalar ve anon tablo yetkilerini kontrol et. Kullanıcıdan kayıt sırasında başarı/hata bildirimi olup olmadığını öğren. Sonuca göre düzeltme ve yeniden test. Bu hata çözülmeden çoklu sunucu entegrasyonuna geçme.
- Yarınki ilk otomatik aktarım kontrolü aynen bekliyor. Bu incelemede uygulama kodu veya veritabanı değiştirilmedi.

## 2026-12-04 — Ordu kayıt hatası doğrulandı

- Kullanıcı SQL sorgusunda ordular tablosunda 4 eski kayıt (ID 1–4) bulunduğunu doğruladı. Yeni kayıt oluşmamış. ordular için pg_policies sonucu boş.
- Tarayıcıda kayıt sırasında "permission denied for table ordular" hatası doğrulandı. Harita okuma sistemi çalışıyor; sorun eski kullanıcı tablolarının erişim katmanında. Mevcut istemci girişinin Supabase Auth oturumu oluşturmaması önemli bir eksiklik.
- Öncelik değişikliği: gerçek kullanıcı kimlik doğrulaması ve kullanıcı tablolarının yetkilendirme tasarımı, çoklu sunucu seçiminden önce ele alınacak. Anonim kullanıcılara erişim açma veya RLS kapatma yok.
- Sıradaki adım: public ordular/rakipler/operasyonlar/profiller/harita için RLS, anon ve authenticated tablo yetkileri, mevcut politikalar, auth.users sayısı ve sütun şeması kontrolü; sonra mevcut verileri koruyan güvenli giriş ve erişim planı. Kullanıcıya sorgu verildi; sonuçlar bekleniyor. Uygulama kodu veya veritabanı bu aşamada değiştirilmedi.
- 5 Aralık 08:00 sonrası ilk otomatik aktarım kontrolü bekliyor.

## 2026-12-04 — Güvenlik incelemesi tamamlandı, Auth hesabı bekleniyor

- Kullanıcı SQL sonuçları: harita, operasyonlar, ordular, profiller ve rakipler tablolarında RLS aktif; anon ve authenticated SELECT/INSERT yetkileri yok; pg_policies boş. auth.users sayısı 0. Bu durum ordu kayıt hatasını açıklıyor.
- Mevcut kolonlar: ordular.kullanici_id nullable uuid; profiller.id uuid ve rol text; rakipler/operasyonlar henüz sahiplik kolonu içermiyor. Üç iş tablosunda bigint id için column_default null; identity bilgisi, sequence yetkileri, yabancı anahtar ve mevcut sahiplikler kontrol edilmeli. Oyun oyuncu adı ile uygulama hesabı birbirinden ayrılmalı.
- Seçilen geçici test modeli: tek yönetici hesabı, e-posta/parola ile gerçek Supabase Auth, yalnız açıkça yetkilendirilen kullanıcıya erişim. Genel authenticated CRUD veya anonim erişim açılmayacak. Kalıcı ekip/üyelik ve sunucu izolasyonu ayrıca tasarlanacak. Mevcut kayıtlar korunacak; sahiplik ataması yapılmadan önce doğrulanacak.
- Sıradaki kullanıcı adımı: ahirtools-test > Authentication > Users > Add user > Create new user (kendi e-posta adresi, yeni benzersiz parola, kendi hesabı için varsa Auto Confirm User). Parola/e-posta burada paylaşılmamalı. Sign In / Providers genel ayarlarında herkese açık signup ve anonymous sign-ins kapatılmalı; e-posta sağlayıcısı etkin kalmalı. Hesap oluşturulunca yalnız başarı durumunu bildir.
- Sonra identity/sequence ve FK/rol/var olan profil bilgileri kontrol edilerek en az yetkili RLS ve gerçek Auth arayüzü hazırlanacak. Eski istemci tarafı parola kaldırılacak; eski parola başka yerde kullanılmışsa değiştirilmeli. Bu aşamada uygulama kodu ve DB yetkileri değiştirilmedi.
- İlk otomatik aktarım kontrolü 5 Aralık 08:00 sonrası hâlâ bekliyor.

## 2026-12-04 — İlk Auth hesabı oluşturuldu

- Kullanıcı, ahirtools-test Authentication > Users ekranında e-posta sağlayıcılı yeni hesabı oluşturduğunu ekran görüntüsüyle doğruladı. Hesap e-postası, UUID ve parola burada tutulmuyor. E-posta onay durumu henüz SQL ile doğrulanmadı.
- Sonraki kullanıcı işlemi: Sign In / Providers bölümünde açık kayıt ve anonim giriş kapalı, Email sağlayıcısı açık, Confirm email açık olacak şekilde kontrol et. SQL Editor'de identity/sequence, eski iş tablolarının kısıtları, mevcut profil ve sahiplik sayıları ile onaylı Auth kullanıcı sayısını salt okunur sorgula.
- Ardından yalnız belirlenmiş test yöneticisine izin veren RLS politikaları ve gerçek giriş arayüzü kurulacak. Henüz tablo yetkileri veya uygulama kodu değiştirilmedi. İlk otomatik harita aktarımı kontrolü 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Auth sağlayıcı ayarları kontrol edildi

- Kullanıcı ekran görüntülerinde açık üyelik, manuel hesap bağlama ve anonim giriş kapalı; Confirm email açık; Email sağlayıcısı ENABLED. Save changes sonrası ayarların yeniden açılarak kalıcı olduğu henüz bağımsız doğrulanmadı.
- Sonraki adım: SQL Editor'de onaylı Auth kullanıcı sayısı, profil sayısı, ordular sahiplik sayıları, iş tablolarının id identity/sequence bilgisi ve mevcut kısıtları salt okunur kontrol et. Sonuçlara göre tek yöneticiye özel RLS ve gerekli tablo/sequence izinleri hazırlanacak.
- Henüz uygulama kodu ve tablo izinleri değiştirilmedi. İlk otomatik harita aktarımı kontrolü 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Auth hesabı ve iş tablosu kısıtları doğrulandı

- Kullanıcı SQL sonuçları: 1 Auth hesabı, 1 e-posta onaylı hesap, 0 profil, 4 sahipsiz ve 0 sahipli ordu. ordular, rakipler, operasyonlar id kolonları GENERATED BY DEFAULT AS IDENTITY; sırasıyla public.ordular_id_seq, public.rakipler_id_seq, public.operasyonlar_id_seq mevcut. Üç iş tablosu PK id. profiller.id auth.users(id) ON DELETE CASCADE, ordular.kullanici_id profiller(id) ON DELETE CASCADE; profiller.kullanici_adi UNIQUE.
- Karar: geçici tek yönetici modeli. Mevcut tek onaylı Auth hesabı için admin profili oluştur; profiller yalnız kendi satırını okuyabilir, istemciden profil yazımı yok. authenticated rolüne üç iş tablosunda CRUD ve ilgili sequence USAGE ver, fakat RLS politikaları yalnız kendi admin profili bulunan kullanıcıya erişim sağlar. anon/PUBLIC iş tablosu erişimi kapalı; RLS açık kalır. Mevcut 4 orduya sahiplik atama (cascade riski ve gelecekteki ekip/sunucu modeli nedeniyle). Harita tabloları değişmez.
- Sıradaki kullanıcı adımı: bu sohbette verilen transaction SQL'i ahirtools-test SQL Editor'de çalıştır ve sonucu bildir. SQL, yalnız tek onaylı hesap ve boş profil tablosu varsa admin profili oluşturur, erişim politikalarını ekler; mevcut ordu/rakip/operasyon satırlarını değiştirmez. Kullanıcı çalıştırana kadar yetkiler verilmiş sayılmaz. Sonra index.html içindeki istemci parolalı girişi gerçek Supabase Auth e-posta/parola ve admin profil doğrulaması ile değiştir; eski localStorage sahte girişini kaldır; canlı kayıt testleri. Geniş ekip/sunucu yetki modeli henüz tasarlanmadı.
- Yarın (5 Aralık 08:00 sonrası) otomatik harita aktarımı kontrolü bekliyor.

## 2026-12-04 — Yönetici politikaları uygulandı ve gerçek giriş kodlandı

- Kullanıcı, yönetici profilini ve RLS politikalarını oluşturan transaction SQL'ini çalıştırdı; sonuç Success. No rows returned. authenticated rolüne profiller SELECT, üç iş tablosunda CRUD ve ilgili sequence USAGE verildi; RLS yalnız admin profiline izin veriyor. Mevcut eski 4 ordu kaydına sahiplik atanmıyor. Yetkilerin gerçek oturumla çalışması henüz doğrulanmadı.
- Commit `4e0692b`: index.html e-posta/parola ile db.auth.signInWithPassword kullanır. db.auth.getUser ve profiller tablosunda kendi admin satırını kontrol etmeden ana panel açılmaz. Önceki kod içi parola ve yerel sahte oturum kaldırıldı. Çıkışta Supabase local signOut, panel/veri temizliği ve yenileme; başka hesap/oturum kapanma olayları kontrol edilir. Mevcut public/publishable key kullanılır, sunucu secret key tarayıcıya eklenmedi. Ordu, rakip, operasyon okuma hataları ekrana bildiriliyor; ordu kaydından sonra liste yenilemesi bekleniyor.
- Statik kontrol: HTML içindeki 3 JS bloğu derlendi; eski parola haritası ve localStorage ile sahte giriş kaldırıldı. Gerçek Auth, RLS ve kayıt işlevleri henüz canlı test edilmedi. Bu, kapsamlı güvenlik denetimi veya ekip bazlı yetkilendirme değildir. Eski kodda bulunan parola Git geçmişinde kalabilir; başka yerde kullanılıyorsa değiştirilmeli.
- Sıradaki kullanıcı adımı: Vercel test dağıtımı Ready olduktan sonra test sitesinde Ctrl+F5, yeni e-posta/parolayla giriş. Üstte Yönetici ve Europe 11 harita etiketi, Ordular/Arşivde önceki kayıtlar kontrol edilecek. Ardından bir deneme ordusu kaydet, iki listede görünüyor mu kontrol et; hata mesajı varsa gönder. E-posta/parola paylaşma. Başarıdan sonra rakip/operasyon CRUD ve çıkış/yenileme, yetkisiz erişim testleri, filtre ve kimlik numarası sorunları varsa incele. Çoklu sunucuya geçmeden erişim testlerini tamamla.
- 5 Aralık 08:00 sonrası ilk otomatik harita aktarımı kontrolü bekliyor.

## 2026-12-04 — Gerçek giriş ve ordu kayıt sorunu çözüldü

- Kullanıcı canlı testte yeni giriş ekranının geldiğini, e-posta/parola ile girişin başarılı olduğunu, eski ordu kayıtlarının göründüğünü ve yeni ordunun kaydedilip hem Ordular hem Ordu Arşivi sekmesinde göründüğünü doğruladı. Önceki permission denied for table ordular sorunu bu senaryoda giderildi.
- Sıradaki canlı testler: rakip ekleme/düzenleme/silme ve operasyon oluşturma/düzenleme/silme (yalnız yeni deneme kayıtları üzerinde); sayfa yenilemede oturumun korunması ve çıkış sonrası tekrar giriş gerektirmesi. Ardından SQL ile anon erişimin kapalı olduğunu ve admin olmayan authenticated rolünün RLS ile reddedildiğini doğrula (geri alınan test işlemleri). Mevcut kayıtları silme.
- Çoklu sunucu kapsamı henüz yok. Kullanıcı ve sunucu bazlı veri izolasyonu, mevcut kayıtların hangi dünyaya ait olduğunun doğrulanması ve ekip yetki modeli sonraki tasarım aşamasıdır.
- 5 Aralık 08:00 sonrası ilk otomatik harita aktarımı kontrolü bekliyor. Bu aşamada uygulama kodunda yeni değişiklik yapılmadı.

## 2026-12-04 — Rakip, operasyon ve oturum işlevleri doğrulandı

- Kullanıcı dokuz canlı testin tamamının başarılı olduğunu bildirdi: rakip ekleme/düzenleme/silme, operasyon oluşturma/düzenleme/silme, F5 ile oturumun korunması, çıkış ve tekrar e-posta/parola ile giriş.
- Önceki başarılı ordu ve koordinat testleriyle birlikte mevcut tek sunuculu arayüzün temel işlevleri doğrulandı.
- Sıradaki adım: salt okunur/ROLLBACK ile anon tablo yetkileri ve gerçek JWT kimliği simülasyonu altında yönetici ile admin olmayan authenticated rolünün RLS davranışını kontrol et. Anon için SELECT/INSERT/UPDATE/DELETE yetkileri olmamalı; non-admin iş tablolarında hiçbir satır görmemeli ve insert reddedilmeli; yönetici mevcut kayıtları okuyabilmeli. Uygulama kodu veya veritabanı bu adımda değiştirilmedi.
- Ardından çoklu sunucu veri modeli ve mevcut kayıtların dünyaya atanması tasarlanacak; henüz kullanıcı/ekip izolasyonu tamamlanmış değil.
- 5 Aralık 08:00 sonrası ilk otomatik harita aktarımı kontrolü bekliyor.

## 2026-12-04 — Anonim erişim ve RLS politikaları doğrulandı

- Kullanıcı SQL sonuçları: ordular, rakipler, operasyonlar ve profiller için RLS true; anon SELECT/INSERT/UPDATE/DELETE yetkilerinin tümü false.
- pg_policies: üç iş tablosunda authenticated FOR ALL, USING ve WITH CHECK koşulları kendi admin profiline sahip olmayı gerektiriyor. profiller SELECT politikası auth.uid() = id ile sınırlı. Önceki migration ve canlı admin CRUD testleriyle uyumlu.
- Sıradaki kontrol: transaction içinde authenticated rolü ve profili bulunmayan geçici UUID ile JWT claim simülasyonu; dört tabloda görünür satır sayısının sıfır olması ve geçerli bir rakip INSERT girişiminin RLS (SQLSTATE 42501) nedeniyle reddedilmesi. ROLLBACK; gerçek kullanıcı veya kalıcı kayıt oluşturulmaz. Sonuç henüz alınmadı.
- Sonrasında çoklu sunucu veri modeli: eski iş kayıtlarının Europe 11'e ait olup olmadığını kullanıcıyla doğrula; world_id FK ve indeksler, güvenli sunucu seçimi, sorgular ve önbellek ayrımı. Yönetici erişimi ile ekip/üyelik izolasyonunu birbirine karıştırma.
- 5 Aralık 08:00 sonrası ilk otomatik aktarım kontrolü bekliyor. Bu aşamada uygulama kodu veya veritabanı değiştirilmedi.

## 2026-12-04 — Yönetici olmayan kimlik için okuma testi başarılı

- Kullanıcı, authenticated rolü ve profili olmayan UUID ile transaction/ROLLBACK okuma testinde ordular, rakipler, operasyonlar ve profiller için 0/0/0/0 görünür kayıt sonucunu aldı. Bu senaryoda RLS okuma engeli doğrulandı.
- Sıradaki test: aynı kimlikle rakipler tablosuna açık negatif id kullanarak geçerli deneme kaydı INSERT et; SQLSTATE 42501 yakalanmalı ve hata metni RLS ihlalini göstermeli. Transaction ROLLBACK ile bitir; identity sequence kullanılmaz. Sonuç bekleniyor. Bu test yeni gerçek kullanıcı oluşturmaz.
- Ardından çoklu sunucu kayıt ayrımı için mevcut eski iş kayıtlarının Europe 11'e ait olup olmadığını doğrula ve dünya bazlı FK, indeks, istemci sorguları ve önbellek tasarımına geç. Bu aşamada uygulama kodu ve DB ayarları değiştirilmedi.
- 5 Aralık 08:00 sonrası ilk otomatik aktarım kontrolü bekliyor.

## 2026-12-04 — Temel yetkilendirme testleri tamamlandı

- Kullanıcı, authenticated rolü ve profili olmayan UUID ile rakipler INSERT testinde "ENGELLENDI: new row violates row-level security policy for table rakipler" sonucunu aldı. RLS yazma engeli bu senaryoda doğrulandı. Test transaction ROLLBACK ile bitirildi.
- Planlanan temel güvenlik ve canlı işlev testleri başarılı. Bu kapsamlı güvenlik denetimi değildir; mevcut tek yönetici modeli, ekip/üyelik ve dünya bazlı kullanıcı izolasyonu henüz geliştirilmedi.
- Sonraki aşama: çoklu dünya desteği. Önce eski ordular/rakipler/operasyonlar kayıtlarının Europe 11'e ait olup olmadığını kullanıcıdan teyit et. Sonra world_id FK ve indeksleri, mevcut kayıtların korunması, istemci sorgu ve yazmalarının dünya kapsamı, harita API/önbellek ve seçim arayüzünü birlikte tasarla. Geçiş sırasında mevcut tek dünya çalışır kalmalı; birden fazla dünya eklenmeden önce izolasyon testleri yapılmalı.
- Bu aşamada uygulama kodu veya DB ayarları değiştirilmedi. İlk otomatik aktarım kontrolü 5 Aralık 08:00 sonrası hâlâ bekliyor. Ücretsiz paketlerle devam.

## 2026-12-04 — Çoklu sunucu veri ayrımı başlatıldı

- Kullanıcı tüm mevcut ordular, rakipler ve operasyonlar kayıtlarının Europe 11'e ait olduğunu açıkça teyit etti.
- api/map-read.js mevcut Europe 11 dünyasını public.game_worlds hostname=ts11.x1.europe.travian.com üzerinden okuyor. SQL migration aynı hostname ile tek uuid bulacak; üç iş tablosuna NOT NULL world_id, game_worlds(id) FK ON DELETE RESTRICT ve (world_id,id) indeksi ekleyecek. Mevcut tüm satırlar korunup Europe 11'e bağlanacak.
- Geçici uyumluluk kararı: world_id DEFAULT Europe 11 UUID. Eski istemci çalışmaya devam eder. Birden fazla dünya etkinleştirilmeden önce tüm istemci SELECT/INSERT/UPDATE/DELETE işlemlerinde world_id açıkça kullanılmalı, önbellek ve eşzamanlı istekler dünya kapsamlı olmalı, geçici DEFAULT kaldırılmalı. Bu FK bir üyelik yetkilendirmesi değildir; mevcut admin tüm dünyalara erişebilir.
- Kullanıcıya transaction migration ve sonrasında kayıt sayısı/doğru dünya eşlemesi sorgusu verildi. SQL henüz kullanıcı tarafından çalıştırılmadı; uygulama kodu değişmedi. İkinci dünya eklenmeden önce mevcut dünyada CRUD ve izolasyon testleri yapılacak.
- İlk otomatik harita aktarımı kontrolü 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paketler.

## 2026-12-04 — Dünya bağlantıları doğrulandı, istemci sorguları kapsamlandı

- Kullanıcı migration SQL'inin başarılı olduğunu ve dünya bağlantı sayımlarını bildirdi: Europe 11, 5 ordular, 2 rakipler, 1 operasyonlar; toplam 8 kayıt.
- test dalı commit ceb8a78: index.html AKTIF_DUNYA sabit Europe 11 UUID 6e00bf4f-3c9a-47da-bda8-dd17646a942f; üç INSERT akışında açık world_id; üç SELECT ve dokuz UPDATE/DELETE akışında world_id filtresi. Toplu operasyon silme onayı dünya adını gösterir; toplu silme kapsamı dünya ile sınırlıdır. Harita cache anahtarı UUID bazlı; harita yanıtında dünya UUID ve hostname doğrulanır. Harita API halen Europe 11'e sabit. 15 iş tablosu sorgusu statik kontrol edildi; 3 inline JS bloğu derlendi. Yeni canlı test henüz yapılmadı.
- Geçici DEFAULT Europe 11 DB'de hâlâ mevcut. Vercel Ready ve Ctrl+F5 sonrasında mevcut 5/2/1 kayıtlarının, harita etiketinin, her üç tablo CRUD'unun ve yeni kayıt world_id bilgisinin doğrulanması gerekiyor. Yalnız deneme kayıtları üzerinde düzenleme/silme yap. Toplu silme gerçek kayıtlar üzerinde test edilmemeli. Ardından geçici default kaldırılacak, dünya listesi ve seçim arayüzü/API/istek izolasyonu geliştirilecek. İkinci sunucu henüz eklenmedi. Uygulama sorgu kapsamı DB üyelik izolasyonu değildir.
- İlk otomatik aktarım kontrolü 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paketler.

## 2026-12-04 — Dünya kapsamı canlı testleri başarılı; sunucu seçimi kodlandı

- Kullanıcı Vercel'de ceb8a78 ve 654d98a dağıtımlarının Ready olduğunu gösterdi; 8/8 canlı test başarılı (Auth, harita, mevcut 5/2/1 kayıt, üç iş tablosunda CRUD).
- test dalı 8e03535: api/map-read.js artık ?worlds=1 ile yalnız aktif, sync_enabled ve radius 200 olan en çok üç dünyanın açık metadata alanlarını listeler; ?world_id=UUID ile seçilen dünyanın son ready haritasını okur. Parametresiz eski Europe 11 erişimi korunur. UUID, dünya metadata ve snapshot bütünlüğü doğrulanır. Sahte iki dünya ile liste ve ikinci dünyanın harita okuma testi, geçersiz UUID reddi başarılı.
- test dalı 5307209: index.html üst menüye mobilde de görünen sunucu seçicisi ekler. Girişte doğrulanmış dünya listesini API'den alır, URL world parametresine göre seçim yapar; parametre yoksa Europe 11 (yoksa ilk aktif dünya), geçersiz seçili UUID için ana adresi açma uyarısı. Tek dünyada seçim pasif. Dünya değişiminde onay ve tam sayfa navigasyonu; oturum korunur, kaydedilmemiş formlar sıfırlanır, ayrı dünya UUID önbelleği ve tüm 15 sorgu kapsamı korunur. Harita tarihi dünya timezone'una göre etiketlenir. 3 JS bloğu derlendi ve 15 sorgu kapsamı statik kontrol edildi. Şu an 200 yarıçaplı en çok üç aktif/senkronize dünya desteklenecek; başka harita boyutları henüz desteklenmez. Dünya listesi alınmazsa panel açılmaz; geçici bağlantı hatasında yeniden giriş gerekebilir.
- Sıradaki kullanıcı testi: Vercel Ready, Ctrl+F5, Europe 11 seçici görünümü, harita ve eski veriler; sayfa yenileme/oturum, bir deneme kayıt ekleme. API liste endpoint'i ve seçili dünya summary yanıtını kontrol et. Sonra DB geçici world_id DEFAULT değerlerini kaldır ve yeni CRUD'u doğrula. İkinci dünyayı henüz ekleme; önce yeni sürümün doğrulanması ve cron kontrolü. Üyelik izolasyonu hâlâ yok; admin bütün dünyaları yönetebilir.
- İlk otomatik harita aktarımı 5 Aralık 08:00 sonrası kontrol edilecek. Ücretsiz paketler korunuyor.

## 2026-12-04 — Sunucu seçici canlı testi başarılı; portal birleşimi önceliklendirildi

- Kullanıcı yeni sürüm testlerinin başarılı olduğunu, F5 sonrası oturumun korunduğunu ancak giriş ekranının kısa süreli göründüğünü bildirdi.
- test dalı aae495e: index.html açılışta hem giriş hem ana panel gizli, bağımsız CSS ile AhirTools oturum kontrol ekranı görünür. Oturum ve admin doğrulaması bitince uygun ekran açılır. Üç inline JS bloğu sözdizimi kontrolünden geçti. Canlı test bekliyor.
- portal/index.html, portal/assets/nav.js ve portal/assets/app.js incelendi: mevcut portal hesaplayıcıları ve tabloları barındırıyor; dört eski iş modülü existing statüsünde, kök panele yönlendiren geçici açıklama gösteriyor. Kullanıcı ortak portal arayüzünde kullanıcı girişi, sunucu seçimi ve tüm araçların birleşmesini istedi. Ayrı siteler kalıcı çözüm değil.
- Güncellenen öncelik: açılış düzeltmesini doğrula; geçici world_id DEFAULT değerlerini kaldırıp açık world_id CRUD testlerini yap; ortak Supabase Auth ve dünya seçimi katmanını portal için çıkar; portal üst barında profil/giriş/çıkış ve sunucu seçimi; dört eski modülü kendi mevcut portal adreslerine taşırken çalışan işlevleri, harita/CRUD kapsamı ve RLS'yi koru. Eski kök adres ancak portal canlı testleri başarılı olduktan sonra portal ana sayfasına yönlendirilecek. İkinci dünyayı ekleme ve gerçek geçiş testleri bundan sonra; üyelik izolasyonu ayrıca geliştirilecek. Hesaplayıcı/tabloların mevcut işlevleri korunmalı. Bu turda portal kodu veya veritabanı değiştirilmedi.
- İlk otomatik harita aktarımı 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paketlerle devam.

## 2026-12-04 — Oturum açılış ekranı doğrulandı

- Kullanıcı aae495e sonrası sayfa açılışında "Oturum kontrol ediliyor..." ekranını gördüğünü doğruladı.
- Portal birleşimi öncesi sıradaki işlem: public.ordular, public.rakipler, public.operasyonlar world_id sütunlarındaki geçici Europe 11 DEFAULT değerlerini transaction içinde kaldır. NOT NULL ve FK kısıtları ile mevcut satırlar korunacak. 15 istemci sorgusu dünya kapsamlı, üç INSERT açık world_id gönderiyor. SQL kullanıcı tarafından henüz çalıştırılmadı.
- Sonra yeni deneme ordu/rakip/operasyon kayıtlarını oluşturup world_id değerlerinin Europe 11 olduğunu kontrol et; sadece deneme kayıtlarını sil. Ardından ortak portal Auth/dünya seçimi ve dört iş modülünün taşınmasına geç. Bu turda uygulama kodu veya DB değiştirilmedi.
- İlk otomatik harita aktarımı 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Geçici world_id varsayılanı kaldırıldı

- Kullanıcı üç iş tablosunun world_id DROP DEFAULT migration işleminin Success. No rows returned sonucuyla tamamlandığını bildirdi. Önceki kayıtlar ve NOT NULL/FK kısıtları korunur; yeni kayıtlar açık world_id gerektirir.
- Sıradaki kontrol: mevcut panelde birer yeni deneme ordu, rakip ve operasyon kaydı oluştur; SQL ile son kayıtların Europe 11 world_id bağlantısını ve üç sütunun varsayılanının null, is_nullable NO olduğunu doğrula; sadece deneme kayıtlarını sil. Ardından ortak portal Auth ve dünya seçimi entegrasyonuna geçilecek. Bu turda uygulama kodu değiştirilmedi.
- İlk otomatik harita aktarımı 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Açık world_id kayıtları doğrulandı; portal ortak oturum ve dünya seçimi

- Kullanıcı geçici DEFAULT kaldırıldıktan sonra yeni kayıt testi sonuçlarını bildirdi: Europe 11 ordular 7, rakipler 3, operasyonlar 5 (toplam 15). Açık world_id ile yazma çalışıyor. Deneme kayıtları henüz silinmiş sayılmaz.
- test commit 4fde03e: portal/assets/app.js ortak üst menüsünde gerçek Supabase Auth oturum doğrulaması, giriş, admin profil kontrolü, Profilim sayfası, çıkış; gerçek aktif dünya listesi /api/map-read?worlds=1 ve Oyun Dünyalarım sayfası. UUID ile dünya tercihi localStorage (yalnız tercih, yetki değil); portal sayfalarında korunur. Portal mevcut hesaplayıcı ve tabloları giriş zorunluluğu olmadan erişilebilir tutar; yönetim verileri mevcut RLS korumasında. Kullanıcı farklı bir erişim modeli isterse ayrıca değerlendir. Sadece publishable key, secret key yok. JS sözdizimi kontrolü geçti.
- test commit c9a486a: kök panel URL tab parametresinden yalnız izin verilen dört sekmeyi açar; portal seçili dünya UUID ve tab ile yönlendirir. Kök panel de ortak dünya tercihini kullanır; Portal dönüş bağlantısı eklendi. 3 inline JS bloğu derlendi. Modüller henüz portal içine taşınmadı; eski panel çalışmaya devam eder. Canlı tarayıcı testi bekliyor.
- Sıradaki test: Vercel Ready, /portal/ Ctrl+F5; Europe 11 üst barı ve sunucu dialogu; portal Yönetici görünümü, Profilim, Oyun Dünyalarım, çıkış/yeniden giriş, sayfa geçişinde oturum, eski panel linki seçili sekmeyi açar ve tekrar giriş istemez; bir hesaplayıcı ve Askerler tablosu smoke test. Portal public hesaplayıcıları korur. Sonra dört modülü kendi portal adreslerinde birer birer taşımak, kök adresi en son portala yönlendirmek. İkinci dünya daha sonra; üyelik izolasyonu tamamlanmadı.
- İlk otomatik harita aktarım kontrolü 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paketler.

## 2026-12-04 — Portal ortak giriş testleri başarılı, Ordular entegrasyonu başladı

- Kullanıcı 11/11 portal canlı testinin başarılı olduğunu bildirdi: dünya menüsü, Yönetici, Profilim, Oyun Dünyalarım, çıkış/yeniden giriş, sayfalar arası oturum, eski panel ile ortak oturum, hesaplayıcılar ve Askerler tablosu.
- test commit 66c945b: mevcut index.html motoru için yalnız iframe içinde embed=ordular sunum modu; eski başlık, mobil navigasyon ve giriş formu gizli, harita durumu görünür. Gerçek Supabase Auth ve admin doğrulaması, 15 dünya kapsamlı sorgu ve mevcut hesaplama/CRUD korunuyor. Geçici hata durumunda iframe ortak oturumu kapatmıyor. Eski kök panel normal kullanımda korunuyor. 4 inline JS bloğu sözdizimi kontrolü geçti.
- test commit d428b4e: /portal/birlik/bireysel/ordular/ artık yalnız doğrulanmış yönetici ve aktif dünya olduğunda aynı origin iframe içinde mevcut Ordular motorunu açar; çıkışta iframe kaldırılır, dünya değişiminde yeniden yüklenir. Oturum yoksa portal girişini açan düğme görünür. Tek motor, geçici iframe izolasyonu (Tailwind ve modal çakışmalarını önlemek için); henüz bağımsız native portal bileşeni olarak yeniden yazılmadı. c96964a: nav.js Ordular durumunu available yaptı. JS syntax başarılı. Canlı tarayıcı/iframe ve mobil görünüm testleri bekleniyor.
- Sıradaki test: Vercel Ready ve Ctrl+F5 sonrası /portal/birlik/bireysel/ordular/ sayfası; portal üst/yan menüleri korunuyor, ayrı giriş/legacy menü yok, Europe 11 harita etiketi ve eski kayıtlar görünüyor. Yeni deneme ordu ekle (koordinat autofill dahil), detay/durum/düzenleme/silme; portal çıkışında kayıtlar gizli, yeniden girişte görünür. Diğer üç modül henüz eski panele gider. Eski kök adresi yönlendirmeden önce motorun kalıcı ayrı adresi veya native modül tasarlanmalı. İkinci dünya daha sonra; ücretsiz paketler.
- 5 Aralık 08:00 sonrası ilk otomatik harita aktarımı kontrolü bekliyor.

## 2026-12-04 — Kullanıcı iframe tasarımını reddetti; native Ordular ve Ordu Arşivi

- Kullanıcı önceki Ordular modülünün tüm canlı testlerinin başarılı olduğunu, fakat ekran görüntüsünde açık portal temasının içinde koyu gömülü panel görünümünü ve her yenilemedeki oturum kontrolü kesintisini beğenmediğini bildirdi. İstenen kalıcı çözüm iframe değil, portalın kendi arayüzünde çalışan modüller.
- test 6c8dea3: portal/assets/native-army.js, mevcut Ordular ve Ordu Arşivi HTML/form/filtre/sıralama/detay/hesaplama motorunu native DOM'a uyarlıyor. Portalın doğrulanmış Supabase istemcisi ve world nesnesi kullanılıyor, ikinci Auth istemcisi yok. Dört yazma akışı ve SELECT world_id kapsamlı, harita cache UUID bazlı, sökümde eski istekler ve UI temizleniyor. Scoped CSS portal tema değişkenlerini kullanıyor; ekstra Tailwind CDN yok. Metin escaping iyileştirildi. Sahte DOM/DB ile iki tablonun render'ı, HTML escaping, world filtresi, harita ve cleanup doğrulandı; bu canlı tarayıcı testi değildir.
- test 6a11990, 654482c: portal/assets/app.js iframe oluşturma tamamen kaldırıldı; Ordular ve Arşiv doğrudan portal DOM'unda, tek portal oturum/dünya doğrulamasıyla yükleniyor. Tam ekran kesinti yerine içerik yer tutucusu; kod, dünya listesi ve oturum kontrolleri paralel. Ağ doğrulaması kaldırılmadı. Sayfalar arası tam navigasyon hâlâ mevcut; SPA henüz değil. f5db771: styles.css menüde uzayan durum noktaları ve yer tutucu düzeltmesi. 677c588: Arşiv portalda available. JS syntax kontrolleri başarılı. Kök eski panel korundu; eski embed modu kullanılmıyor ama kök kodunda henüz kaldırılmadı.
- Sıradaki canlı test: iki native portal adresinde açık/koyu temalar (modallar dahil), sayfa yenileme ve giriş/çıkış, harita/autofill, filtre/sıralama/detay/durum, yeni deneme ordu ekle/Arşivde düzenle/sil. Ekran görünümü ve mobil henüz test edilmedi. Sonra Rakipler ve Operasyon Kurgu da iframe olmadan native taşınacak. Ortak motorun kalan tekrarları temizlenecek; kök panel ancak tüm modüller doğrulandıktan sonra yönlendirilecek. İkinci dünya ve üyelik izolasyonu sonraki aşamalar.
- 5 Aralık 08:00 sonrası ilk otomatik harita aktarımı kontrolü bekliyor. Ücretsiz paketler.

## 2026-12-04 — Native Ordular/Arşiv testleri başarılı; native Rakipler

- Kullanıcı yeni native Ordular ve Ordu Arşivi sisteminin 8/8 canlı testlerinin başarılı olduğunu bildirdi (görünüm, açık/koyu tema, yenileme, ekleme, düzenleme/silme, sıralama/filtre/detay).
- test ddb80dc: portal/assets/native-rivals.js, mevcut Rakipler tablosu, hedef ekleme/düzenleme formları, koordinat otomatik doldurma, tekil ve toplu silmeyi doğrudan portal DOM'una taşıyor. Ortak Supabase client ve world nesnesi, tüm 5 sorguda dünya kapsamı (INSERT açık world_id); koordinat sınır kontrolü, HTML escaping, eski istek/DOM cleanup. Portal tema değişkenleri kullanılıyor; iframe ve ikinci auth yok.
- test e1682fb: app.js native Rakipler modülünü doğrulanmış oturum ve dünya ile yükler; 7832874: nav.js Rakipler available. JS syntax ve sahte DOM/DB ile liste, escaping, world filtresi, harita koordinat autofill, cleanup başarılı. Canlı görünüm ve CRUD henüz doğrulanmadı.
- Sıradaki kullanıcı testi: Vercel Ready, /portal/birlik/bireysel/rakipler/ Ctrl+F5; açık/koyu görünüm, mevcut hedefler, koordinat autofill, yeni deneme hedefi ekleme/düzenleme/tekil silme ve yalnız deneme kayıtları ile toplu silme; çıkışta kayıtlar gizli. Ardından Operasyon Kurgu native taşınacak (sihirbaz iki mod, zamanlama, toplu kayıt, WhatsApp çıktı dahil). Eski kök panel hâlâ korunuyor; tüm modüller doğrulanmadan yönlendirme yapılmaz. İkinci dünya eklenmedi.
- İlk otomatik harita aktarımı 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paketler.

## 2026-12-04 — Vercel build-rate-limit engeli

- Kullanıcının ekran görüntüsünde Rakipler sayfası eski placeholder'ı gösteriyor; canlı test yapılamadı. GitHub test dalında doğru sayfa id, app.js native-rivals yönlendirmesi ve nav.js available durumu doğrulandı.
- GitHub combined status: ddb80dc, e1682fb, 7832874 ve aff2320 commitlerinin tamamında hem Vercel ahirtools-test hem ahirtools failure; target_url upgradeToPro=build-rate-limit. Sorun dağıtım kotası; bu commitler canlıya ulaşmadı. Saatlik mi günlük mü olduğu ve kesin sıfırlanma zamanı dashboard'dan doğrulanmalı.
- Ücretli pakete geçilmeyecek. Kota açıldığında ahirtools-test Deployments > Create Deployment ile test dalının son commitini dağıt; eski Ready dağıtımı redeploy etme. Ready/Production ve Rakipler sayfası kontrolü sonrası önceki 9 canlı testi yap. Yeni kod değişikliği yok; bu kayıt dışında ek commit/dağıtım tetikleme.
- Sonraki geliştirmelerde kod, nav, CSS ve PROJECT_STATUS.md değişikliklerini mümkünse tek atomik Git commitinde birleştir, her ara adım için ayrı dağıtım oluşturma. Diğer Vercel projesinin test dalından gereksiz preview dağıtımları alıp almadığını kullanıcıyla kontrol et; main ve üretim ayarlarını değiştirme. Operasyon Kurgu henüz taşınmadı. Cron kontrolü 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Rakipler canlı testleri tamamlandı; native Operasyon Kurgu

- Kullanıcı 3f9c7d2 dağıtımının Ready/Production olduğunu ve Rakipler sayfasının üç mevcut kayıtla açıldığını gösterdi; 9/9 canlı testin başarılı olduğunu bildirdi. Önceki rate-limit engeli bu dağıtımda aşılmıştır; kesin kota türü bilinmiyor.
- Bu tek atomik commit: portal/assets/native-operation.js, app.js, nav.js, Operasyon Kurgu index.html ve PROJECT_STATUS.md birlikte. Native DOM, ortak portal Auth/client/world, iki sihirbaz modu, mevcut zamanlama formülleri, planlanan görevler, filtre/sıralama, düzenleme/tekil ve dünya kapsamlı toplu silme, WhatsApp metin/görsel çıktı (html2canvas gerektiğinde yüklenir). Ordu/rakip SELECT ve operasyon SELECT/INSERT/UPDATE/DELETE dünya kapsamlı. İframe yok. JS sözdizimi kontrolü geçti; gerçek tarayıcı ve işlem testleri henüz yapılmadı. Eski motorun zaman dilimi ve mesafe hesabı aynen korundu; kapsamlı oyun formülü doğrulaması yapılmadı.
- Sıradaki: Ready/Production dağıtım sonrası portal Operasyon Kurgu açık/koyu tema, eski görevler, iki sihirbaz modu, süre/çıkış/varış, bonuslar, yeni deneme kayıtları, filtre/sıralama, düzenleme/tekil silme, WhatsApp metin ve görsel kopyalama. Mevcut kayıtlar varken tümünü silme testi yapılmasın. Sonra kök paneli portal ana sayfasına yönlendirme ve geçiş performansı. İkinci dünya/üyelik izolasyonu daha sonra.
- Ücretsiz paketler; tek atomik commit çalışma prensibi uygulanmıştır. 5 Aralık 08:00 sonrası cron kontrolü bekliyor.

## 2026-12-04 — Operasyon canlı testleri 13/14; WhatsApp görsel uyumluluğu

- Kullanıcı 0332d69 dağıtımının Ready olduğunu ve önceki 14 testten yalnız WhatsApp görev görseli oluşturmanın başarısız olduğunu bildirdi. Her iki sihirbaz modu, süre/bonus hesapları, CRUD, filtre/sıralama, tema ve WhatsApp metin başarılı. Hata: html2canvas "Attempting to parse an unsupported color function \"color\"".
- Bu atomik commit native-operation.js içinde dışa aktarılan görev kartı rozetini portal color-mix CSS'inden ayırıyor; beş saldırı türü ve bilinmeyen tür için sabit HEX renkli inline rozet ve escaping. Klon kartının zemin/metin ve hücre alt sınır renkleri açıkça atanıyor. Portal tablosu ve hesaplama/kayıt mantığı korunuyor. app.js native-operation.js?v=2 önbellek sürümü. JS sözdizimi, altı rozet senaryosu ve export içindeki portal rozet bağımlılığının kaldırılması statik kontrol edildi. Gerçek html2canvas/tarayıcı testi bekliyor.
- Sıradaki: Ready/Production sonrası Operasyon Kurgu Ctrl+F5, mevcut görevden WhatsApp görseli kopyalama (tablodaki kamera ve dağıtım penceresindeki buton), açık/koyu temada kontrol; pano kısıtlıysa PNG indirme davranışı. Hata çözülünce portalın ana adres olması ve eski panelin kaldırılması planına geç. Ücretsiz paketler, tek atomik commit. Cron kontrolü 5 Aralık 08:00 sonrası bekliyor.

## 2026-12-04 — Yerel geliştirme düzeni, dört modül tamamlandı, ana giriş portala taşındı

- Kullanıcı Vercel Hobby günlük dağıtım engelini api-deployments-free-per-day (100; try again in 24 hours) mesajıyla doğruladı. Ücretli pakete geçilmedi.
- Windows yerel test aracı AhirTools-Baslat.bat + AhirTools-Yerel.py çalışıyor; GitHub Desktop ahirtools/test clone ve Pull origin düzeni kullanıcı tarafından doğrulandı. Yerel 127.0.0.1:8765/portal/ gerçek Supabase test veritabanına yazıyor, public /api/map-read isteklerini mevcut Vercel'e iletir; yerel API geliştirme/cron testi yerine geçmez. İki yerel başlatıcı dosya .gitignore ile dışarıda kalır; bunları commit etme. Yeni kodları atomik test commit, Fetch/Pull origin, Ctrl+F5, yerel test; yalnız onaylı sürümleri Vercel'den manuel dağıt.
- Kullanıcı aa732bd düzeltmesini yerelde test etti ve WhatsApp görev görseli kopyalama başarılı. Operasyon Kurgu 14/14 (13 önceki canlı + 1 yerel), Ordular/Arşiv 8/8, Rakipler 9/9; dört yönetim modülü portal DOM'unda çalışıyor.
- Bu atomik commit index.html eski panel motorunu ana girişten kaldırır, /portal/ yönlendirmesi ve dört eski tab parametresi için izin listeli portal adresleri ekler. Eski panel aa732bd commitinde Git geçmişinden kurtarılabilir; ayrı halka açık kopya bırakılmadı. app.js explicit world parametresini doğrulanmış aktif listeye göre seçer ve URL'den temizler; geçersiz dünya için kayıt modülü açılmaz. 4 yönlendirme simülasyonu ve JS syntax başarılı. Yerel Python kök / isteğini zaten /portal/ olarak yönlendirir, gerçek yeni index.html yönlendirmesi Vercel'de ayrıca test edilmeli.
- vercel.json git.deploymentEnabled.test=false: test dalı otomatik Git dağıtımları kapatılacak, main değiştirilmedi; cron 0 4 * * * korunur. Manuel Create Deployment (test SHA) ve otomatik tetiklemenin gerçekten durduğu sonraki Vercel kontrolünde doğrulanmalı. Canlı mevcut sürüm ve API'ler korunur. Kota sıfırlanmadan manuel dağıtım çalışmayabilir.
- Sıradaki yerel kontrol: Fetch/Pull origin, portal ana sayfa, ortak oturum ve Europe 11, dört yönetim modülü, hesaplayıcı/Askerler tablosu. Sonra tam sayfa navigasyonunun hızlandırılması ve ikinci dünya. 5 Aralık 08:00 sonrası ilk otomatik cron kontrolü bekliyor; üyelik izolasyonu tamamlanmadı.

## 2026-12-04 — Yerel portal geçişi doğrulandı; hızlı iç navigasyon

- Kullanıcı GitHub Desktop yerel yeni sürümünde dört yönetim modülü ve hesaplayıcıların açıldığını doğruladı. Vercel ana giriş/otomatik dağıtım ayarı canlı doğrulaması bekliyor.
- Bu tek atomik commit app.js içinde ana sayfa, Ordular, Ordu Arşivi, Rakipler, Operasyon Kurgu, Profilim ve Oyun Dünyalarım için History API tabanlı aynı-belge geçişi ekler. Ortak üst/sol menü, tema, doğrulanmış hesap/client ve aktif dünya korunur. Her modül ayrılırken cleanup, geç gelen yükleme sonuçları için revision, modül türüne göre Promise cache, yeni route bazlı scope ve geçmiş navigasyonu; ana sayfa slider timer/visibility listener cleanup. Açık form/2-3. sihirbaz adımında iç link geçişi için onay. Geri/ileri kaydedilmemiş taslakları sıfırlayabilir. Tam F5 oturum kontrolü sürer. Hesaplayıcı/tablolar ve diğer sayfalar bağımsız sayfa scriptleri nedeniyle şimdilik normal tam navigasyon kullanır. Sunucu değişimi de tam yenileme. Kayıtlar her modül açıldığında yeniden okunur, RLS/DB/API değişmedi.
- native-army ve native-operation: ayrılmış modüllerin geç tamamlanan bildirimlerini/clipboard fallback işlemlerini engelleyen alive guard; 7 hızlı route HTML'inde app.js sürüm etiketi, modül script sürümleri güncellendi. JS syntax ve statik kontroller yapıldı; gerçek tarayıcı testi bekliyor. Her sayfaya geçişte taslaklar sıfırlanır; kaydetme bitmeden navigasyon önerilmez.
- Sıradaki yerel test: Fetch/Pull origin, Ctrl+F5; ana sayfa -> dört yönetim modülü -> Profilim/Oyun Dünyalarım, menüler/başlık/adres/tema/oturum/sunucu korunumu, geri-ileri, hızlı ardışık tıklamalar, form açıkken onay, çıkışta kayıtlar gizli ve girişte tekrar yüklenir. Bir hesaplayıcıya geçip geri dönme smoke testi. Başarılı olunca ikinci Travian dünyası ve API/cron test planı. 5 Aralık 08:00 sonrası ilk cron kontrolü bekliyor.
- Ücretsiz paketler, tek commit ve yerel test önceliği.

## 2026-12-04 — Hızlı navigasyon doğrulandı; oyuncu takibi ve not/geçmiş altyapısı

- Kullanıcı hızlı navigasyon 9/9 testlerinin başarılı olduğunu bildirdi. Başarılı giriş sonrası hesap modalı açık kalıyordu; app.js artık doğrulama tamamlanınca kapatıyor (hata durumunda açık kalır).
- Kullanıcı Ordu Arşivi'ni yalnız ordu listesi değil, birlik oyuncularının çoklu ordu takibi, asker güncelleme karşılaştırmaları ve yönetim notları için kullanmak istiyor. Mevcut arşiv tablosu korunarak oyuncu takip bölümü eklendi: oyuncu tam adı, aynı dünyadaki güncel ordular ve toplamlar, her ordunun son üç kayıt görünümü, mancınık/güç farkı, tarihli kalıcı not ekleme. Notlar ilk sürümde eklemeli; düzenleme/silme yok. Son 200 geçmiş/50 not sorgusu; oyuncu kimliği şimdilik tam kayıtlı ad + world_id, ad değişiminde otomatik birleştirme yok. Geçmişteki silinen ordular adla aranabilir. Asker artmaması neden veya kayıp kanıtı değildir.
- sql/2026-12-04-oyuncu-takibi.sql: oyuncu_notlari ve ordu_gecmisi, admin RLS/grant, notlarda auth.uid yazar, geçmiş salt okunur; SECURITY DEFINER trigger insert, asker_verileri içeren update (aynı değer de olabilir), delete olaylarında snapshot alır. Durum değişimi tek başına geçmiş oluşturmaz. Geçmiş ordu silinince korunur. İlk snapshot mevcut kayıtları baz alır; eski üzerine yazılmış veriler geri getirilemez. SQL henüz çalıştırılmadı. Kullanıcı SQL Editor'da transaction dosyasını bir kez çalıştırmalı; sonra Fetch/Pull ve yerel test. Mevcut ordular tablosu kayıtları değiştirilmez. DB admin modeli bütün dünyaları yönetir; ekip üyeliği ayrıca.
- Yerel testte aynı oyuncunun çoklu orduları, aynı değerle/artan mancınıkla iki güncelleme, not ekleme ve yenileme, farklı oyuncuda not karışmaması, giriş modalının kapanması kontrol edilecek. JS syntax kontrolü geçti; DB migration ve gerçek tarayıcı testleri bekliyor.
- Sonrasında kaldığımız ana sıraya dön: ikinci Travian dünyası, dünya ayrımı, üyelik yetkilendirmesi, gelişim analizleri. 5 Aralık 08:00 sonrası ilk cron kontrolü bekliyor. Tek atomik commit, ücretsiz paket, yerel test önceliği.

## 2026-12-04 — Oyuncu takip SQL tamamlandı; kullanıcı geri bildirimleriyle arşiv düzeni

- Kullanıcı oyuncu takibi SQL transaction Success. No rows returned sonucunu ve çalışan ekran görüntülerini bildirdi. Aynı koordinattaki iki geçmiş satırın iki ordu sayılması hatası tespit edildi.
- Bu atomik commit: native-army.js oyuncu özeti world kapsamındaki her koordinat için son_guncelleme en yeni, eşitlikte id en büyük satırı seçer; sonra seçilen oyuncuyu filtreler. Aktif ordu sayısı yalnız güncel Aktif satırlar; toplam güç/koçbaşı/mancınık güncel tekil koordinatlardan (aktif ve pasif dahil). Kayıtlı ordu sayısı kaldırıldı. Güncel ordular ayrı kart, gerçek mevcut tribe-unit WebP ikonları ve kayıt motorundaki asker türlerinin ayrı sayıları. Cermen 0/2/5, Galya 1/3/5, Roma 0/2/4/5, Hun 4/3, Mısır 2/5, kuşatma 6/7 ve reis 8. Bilinmeyen ırk için ikon üretilmez. Geçmiş satırlar silinmedi.
- Oyuncu açılır menüsü + yazılı arama; eşleşen adlar filtrelenir, seçim doğrudan açar, tam/tek eşleşme Enter ile; başka adla not araması mümkün. Arşiv oyuncuya otomatik kapsamlanır; koordinat/köy açılır seçenekleri gerçek kayıtlarla dolar. İsteğe bağlı aynı koordinatlardaki farklı kullanıcı adlarının geçmiş kayıtları; kimlik birleştirilmez. Oyuncu notları tarih sırasıyla, 50'şer daha eski sayfa. Geçmiş karşılaştırma paneli ve ordu_gecmisi okuma kaldırıldı; DB geçmiş trigger ve kayıtlar korunur. Notlar hâlâ tam oyuncu adı + world_id ile bağlı. Yeni SQL gerekmez.
- Arşiv 16px metin, 14px başlık, 21px asker sayıları, büyük ikon ve yüksek kontrast; açık/koyu tema. Ortak portal menüsü ve muted renkler iyileştirildi, hesaplayıcı iç tasarımına özel müdahale yok. app.js script v4 ve kaydedilmemiş not geçiş uyarısı. Yerel test bekliyor. Tek commit.
- Sıradaki: TARANTULA aynı (76|21) iki eski kayıttan bir güncel ordu ve doğru toplam; farklı koordinatlı oyuncu; Cermen ikonları ve diğer ırklar, otomatik arşiv filtresi/eski ad seçeneği, not ekleme/yenileme/eski notlar, iki tema ve okunabilirlik. Başarılı sonra ikinci dünya planına dön. 5 Aralık 08:00 sonrası cron kontrolü bekliyor.

## 2026-12-04 — Ordu Arşivi: kompakt 10 birim, not düzenle/sil, sade filtre

- Kullanıcı önceki sürümde yazıların fazla büyük olduğunu, her ırkın standart asker sıralamasında savunma/casus/göçmen dahil 10 birimin görünmesini, not düzenleme/silme ve eski isimler kutusunun kaldırılmasını istedi. Önceki testlerin tamamı doğrulanmış sayılmıyor.
- native-army.js: mevcut troops-data.js listesindeki beş desteklenen ırkın (Roma, Cermen, Galya, Hun, Mısır) gerçek 0–9 ikon sıralaması kullanıldı; eski kayıt alanları eşleştirildi; kaydedilmeyen asker sayısı istek gereği 0 gösterilir (kayıt motoruna yeni asker giriş alanı eklenmedi). Aynı koordinatın en güncel kaydı korunur. 50 asker ikon sırası, Cermen Balta=5000, Mızrakçı=0, Mancınık=42 simülasyon kontrolleri başarılı. Arşiv kompaktlaştırıldı, genel yazı 14px, asker sayısı 17px, ikon 30px, koyu/açık kontrast korunuyor. Eski ad checkbox ve logic kaldırıldı; seçili oyuncu, koordinat/köy filtreleri korunur.
- Not düzenleme mevcut formda, iptal, silme onayı, world_id/player_name/id kapsamlı sorgular ve tek satır sonucu doğrulaması; ilk tarih korunur, düzenleme tarihi gösterilir. Yeni sql/2026-12-04-oyuncu-notlari-duzenle.sql migration gerekli: sadece admin UPDATE(note_text), DELETE RLS, updated_at trigger. Mevcut notlar silinmez. Migration kullanıcı tarafından henüz çalıştırılmadı; not sorguları updated_at alanı gerektirdiği için önce SQL uygulanmalı. DB geçmişi korunur. JS syntax ve unit mapping testleri geçti; gerçek tarayıcı ve SQL yetkilendirme testleri bekliyor.
- Sıradaki: SQL Editor yeni dosya, Fetch/Pull + Ctrl+F5; 100% zoom açık/koyu, 10 ikon/sayı, koordinat filtreleri, yeni deneme notu ekle/düzenle/iptal/sil, yenilemede tarih ve not doğru, farklı oyuncu notları karışmaz. Sonra ikinci Travian dünyası planına dön. İlk otomatik aktarım kontrolü 5 Aralık 08:00 sonrası bekliyor. Ücretsiz paket, tek atomik commit.

## 2026-12-04 — Arşiv sütunları kompaktlaştırıldı

- Kullanıcı oyuncu notları düzenleme migration SQL'inin Success. No rows returned sonucunu bildirdi; yeni arşiv görünümünü beğendi. Ekran görüntüsünde başlık/filtrelerin yan yana taşıp sütunları genişlettiği, yatay kaydırma gerektirdiği görüldü. Not düzenleme/silme testleri ayrıca doğrulanmış sayılmıyor.
- Bu atomik commit: yalnız Ordu Arşivi kayıt tablosuna id ve 13 sütunlu yüzde bazlı colgroup, fixed layout, başlık altına dikey filtre, daha dar padding ve filtre, metin sütunlarında satır kırılması, sayısal alanlar kompakt, tarih/saat iki satır, işlem ikonları daraltıldı. 990px tablo minimum genişliği küçük ekranlarda okunabilirlik için yatay kaydırmayı korur. Güncel orduların 10 ikonlu tablosu, notlar ve diğer modüller değişmedi. app.js native-army v6, arşiv HTML cache versiyonu güncellendi. JS syntax, 13 sütun ve 6 filtre yapısı kontrol edildi; gerçek tarayıcı görünümü bekleniyor.
- Sıradaki yerel kontrol: Fetch/Pull + Ctrl+F5, %100 zoomda 13 sütun, filtreler/sıralama, tarih ve işlem butonları; ardından ikinci dünya planı. Yeni SQL gerekmiyor. 5 Aralık 08:00 sonrası cron kontrolü bekliyor. Ücretsiz paket, tek commit.

## 2026-12-04 — Güncel ordu kartları ortak genişlikte

- Kullanıcı önceki arşiv düzeninden sonra Güncel ordular kartlarının gereksiz geniş olduğunu belirtti; sabit ve maksimum genişliği onayladı, 2×5 dizilimini kesin olarak reddetti. Standart 10 asker türü tek sırada kalmalı.
- Bu atomik commit yalnız güncel ordu kartlarının CSS'ini değiştirir: tüm kartlar 900px hedef genişlik, max-width:100%, border-box; sola hizalı, aynı boyut, 10 eşit sütun, 820px minimum asker tablosu genişliği. Dar ekranda kart içi yatay kaydırma korunur, asker sayısı genişliği değiştirmez. Hücre boşluğu ve başlık boşluğu biraz azaltıldı; asker sayıları 16px. İkonlar, asker sıralaması, veri/hesap mantığı, notlar ve arşiv kayıtları tablosu değişmedi. JS syntax ve CSS/tek sıra markup kontrolleri başarılı; tarayıcı görünümü henüz doğrulanmadı. Yeni SQL gerekmez.
- Sıradaki: Fetch/Pull + Ctrl+F5, birden çok ordu kartının eşit genişliği ve 10 birim tek sıra; ardından ikinci dünya planına dön. Ücretsiz paket, tek commit, yerel test. Otomatik harita kontrolü bekliyor.

## 2026-12-04 — Ordular detayında ortak 10 asker ikonlu kart

- Kullanıcı Ordular satırına tıklayınca açılan Taarruz Kadrosu etiketlerini, Ordu Arşivi Güncel orduları kartıyla aynı sunuma dönüştürmek istedi.
- Bu atomik commit native-army.js içinde ortak renderArmyCard(o) fonksiyonu ve iki sekmede aynı CSS: köy/koordinat, ırk/durum/güç, son güncelleme, mevcut gerçek WebP ikonları, standart sırada tek satır 10 asker ve sayıları. 900px hedef, max-width:100%, 820px minimum tablo, küçük ekranda kart içi yatay kaydırma. Kaydedilmeyen birimler 0. Eski tıklama/aç-kapat davranışı ve mevcut veri, sıralama, kayıt, hesaplama mantığı korunur. Arşiv kartı aynı ortak renderer kullanır; arşiv kayıtlarının kendi detay satırı değişmedi. JS syntax ve beş ırk için 10 ikon/sütun, sayı, sıfır ve escaping simülasyonu başarılı. Tarayıcı görünümü henüz doğrulanmadı. Yeni SQL yok.
- app.js native-army v8, iki sekme HTML cache etiketi güncellendi. Fetch/Pull + Ctrl+F5; Ordular'da satıra tıkla, aç/kapat, ikon/sayı ve iki tema kontrolü. Sonra ana plana dön: ikinci Travian dünyası ve dünya ayrımı; ilk otomatik harita aktarım kontrolü bekliyor. Ücretsiz paket, tek commit, yerel test.

## 2026-12-04 — Ordular açılır detay kartı %60 ölçeğinde

- Kullanıcı Ordular açılır detay kartının çalıştığını ekran görüntüsüyle gösterdi, ancak kartı mevcut boyutunun %60'ına küçültmek istedi.
- Sadece Ordular açılır kartına özel CSS: 900px → 540px, 30px ikon → 18px, 520px minimum iç tablo, daha kompakt padding ve yazı boyutları (başlık 12px, asker ismi 10px, sayı 12px). 10 birim tek satır ve eşit sütunlar; dar ekranda kart içi kaydırma. Ordu Arşivi Güncel Ordular kartı 900px olarak aynen korunur. Ortak renderer, kayıtlar, hesaplar ve diğer bölümler değişmedi. JS syntax ve yalnız CSS değiştiği kontrol edildi; canlı görünüm bekliyor.
- app.js native-army v9 ve Ordular HTML cache etiketi güncellendi. Fetch/Pull + Ctrl+F5 ile kontrol. Sonrasında ikinci Travian dünyası ve dünya ayrımı aşamasına dön. İlk otomatik harita aktarımı kontrolü bekliyor. Ücretsiz paket, tek commit, yeni SQL yok.

## 2026-12-04 — Ordular detay kartı son boyut ayarı

- Kullanıcı 540px detay kartını mevcut boyutuna göre %20 büyütmek istedi. Yalnız Ordular açılır detay kartı 648px, minimum iç tablo 624px; ikon 21.6px, asker isimleri 12px ve sayıları 14.4px. Boşluklar orantılı artırıldı. 10 birim tek sıra, arşiv 900px ve diğer modüller değişmedi. JS syntax ve sadece CSS değişikliği kontrol edildi. Tarayıcı görünümü bekliyor; yeni SQL yok.
- app.js native-army v10 ve Ordular HTML cache etiketi güncellendi. Tek atomik commit. Fetch/Pull + Ctrl+F5 sonrası ikinci dünya ve çoklu sunucu testleri planına dön. İlk otomatik harita aktarımı kontrolü bekliyor.

## 2026-12-04 — İkinci dünya seçildi: Europe 8

- Kullanıcı 648px Ordular detay kartı son düzenlemesini onayladı; ana çoklu dünya planına dönüldü.
- Kullanıcı ikinci dünya olarak ts8.x1.europe.travian.com (Europe 8, x1) seçti. Güncel dış sunucu listeleri aktif olduğunu gösteriyor. Doğrudan harita dosyası, yarıçap ve sunucu zaman dilimi henüz doğrulanmadı.
- Mevcut map-read ve map-import dünya bazlı çalışır; en çok 3 aktif/senkronize dünya, okuma 200 yarıçaplı dünyalarla sınırlı. Yeni dünya eklemeden önce canlı game_worlds sütunları ve Europe 11 metadata kontrolü, ardından doğru yeni kayıt ve ilk map import. Yerel test aracı canlı Vercel API'sine bağlı olduğundan API davranışı canlı doğrulanmalı. Cron ilk otomatik çalışma 5 Aralık 08:00 sonrası bekliyor. Europe 11 iş kayıtlarına dokunulmayacak. Üyelik izolasyonu sonraki aşama.
- Bu adımda yalnız proje durumu kaydedildi; yeni dünya DB'ye henüz eklenmedi, uygulama kodu değişmedi.

## 2026-12-04 — Europe 8 veritabanına eklendi

- Kullanıcı SQL INSERT başarı sonucunu ve game_worlds listesini doğruladı. Europe 8 UUID 2c2f0d28-fa81-4305-8d4b-774ddde746ec, hostname ts8.x1.europe.travian.com, Europe, speed=1, active, sync_enabled=true, map_radius=200, server_timezone=Europe/London, started_on=null. Europe 11 mevcut UUID ve metadata değişmedi. Radius ve timezone Europe 11 ile aynı varsayıldı; kaynak henüz bağımsız doğrulanmadı.
- Mevcut /api/map-import iki aktif dünyayı sırayla işler; bugün hazır Europe 11 kaydını atlar (already_ready), Europe 8 için ilk aktarımı dener. Vercel ahirtools-test Settings > Cron Jobs > /api/map-import > Run (varsa) ile mevcut dağıtım üzerinden tetikle; yeni deploy veya secret paylaşımı yok. Ardından map_snapshots/game_worlds LEFT JOIN ile iki dünyanın kayıt durumunu kontrol et. Europe 8 imported/ready henüz doğrulanmadı. Manuel çalıştırma otomatik zamanlama kanıtı değildir.
- Sonra yerel portal sunucu seçimi, harita koordinatları ve iş kayıtlarının iki dünya arasında ayrımı test edilecek. 5 Aralık 08:00 Türkiye saati sonrası planlı cron kontrolü bekliyor. Üyelik izolasyonu sonraki aşama. Uygulama kodu değişmedi.

## 2026-12-04 — İkinci dünya ilk harita aktarımı başarılı

- Kullanıcı Vercel manuel çalıştırma adımından sonra SQL sonuçlarını doğruladı: Europe 11, 2026-12-04, ready, 11077 köy, fetched_at 2026-12-04 04:53:35.643126+00; Europe 8, 2026-12-04, ready, 7078 köy, fetched_at 2026-12-04 12:08:58.724262+00. Toplam 18155 köy. İkinci dünya ilk aktarımı başarılı, mevcut Europe 11 kaydı korunmuş. Radius koordinat doğrulaması aktarım kodunda mevcut; timezone bağımsız doğrulanmadı. Manuel aktarım otomatik cron kanıtı değildir.
- Sıradaki kullanıcı testi: yerel portal 127.0.0.1:8765/portal/ Ctrl+F5, üst dünya seçicisi Europe 11 → Europe 8, yeni dünya ve 7078 köy harita etiketi, Ordular/Ordu Arşivi/Rakipler/Operasyon Kurgu ve oyuncu takibi başlangıçta boş; Europe 11'e dönünce önceki kayıtlar korunmalı. Sonra her iki dünyada koordinat otomatik doldurma ve geçici deneme kayıtlarıyla yazma/okuma/filtre/yenileme izolasyonu. İlk aşamada kayıt oluşturmadan veya silmeden kontrol. Oturum ve seçili dünya sayfa geçişlerinde korunmalı.
- 5 Aralık 08:00 Türkiye saati sonrası iki dünya için günlük cron sonucu kontrol edilecek. Üyelik izolasyonu sonraki aşama. Bu adımda uygulama kodu değişmedi, yeni SQL veya deploy gerekmiyor.

## 2026-12-04 — İki gerçek dünya geçiş testi 7/7 başarılı

- Kullanıcı 7 kontrolün tamamını doğruladı: Europe 8 seçiliyor, 7078 köy gösteriliyor, Ordular/Ordu Arşivi/Rakipler/Operasyon Kurgu başlangıçta boş, Europe 11'e dönüşte eski kayıtlar görünüyor. Okuma ve seçim ayrımı başarılı; yazma/düzenleme/silme ve üyelik izolasyonu henüz gerçek iki dünyada test edilmiş değil.
- Sıradaki: Europe 8'de gerçek harita koordinatıyla deneme ordusu ve rakip oluştur, oyuncu notu ve mümkünse deneme operasyonu ekle. Europe 11'e geçerek bunların görünmediğini ve eski kayıtların korunduğunu doğrula. Europe 8'e dön, kayıtları düzenle, yenile ve sadece deneme kayıtlarını sil. Koordinat autofill ve dünya bazlı kayıt sayıları SQL ile kontrol edilecek. Toplu silme yok. 5 Aralık 08:00 Türkiye saati sonrası iki dünya cron kontrolü bekliyor. Üyelik yetkilendirmesi sonraki aşama.
- Bu adımda yalnız proje durumu güncellendi; uygulama kodu değişmedi, yeni deploy gerekmiyor.

## 2026-12-04 — Çoklu sunucu kayıt testi 9/9 başarılı

- Kullanıcı 9 kontrolün tamamını doğruladı: Europe 8 ordu, rakip, oyuncu notu ve operasyon oluşturma; koordinat otomatik doldurma; Europe 8 kayıtlarının Europe 11'de görünmemesi; Europe 11 eski kayıtlarının korunması; Europe 8'e dönüşte yeni kayıtların görünmesi; yenilemede seçili dünyanın korunması.
- İki gerçek dünyada okuma, ekleme ve seçim kapsamı doğrulandı. Sıradaki son CRUD testi: yalnız Europe 8 deneme kayıtlarını düzenle, yenile ve doğrula; Europe 11'e geçerek önceki kayıtların etkilenmediğini kontrol et; Europe 8'e dön ve yalnız deneme operasyonu, rakip, oyuncu notu ve ordu kayıtlarını sil. Ordu geçmişi tasarım gereği kalır. Europe 11 kayıtlarının korunduğunu tekrar doğrula. Toplu silme kullanılmasın.
- Üyelik/RLS izolasyonu henüz yapılmadı; yönetici iki dünyayı yönetebiliyor. 5 Aralık 08:00 Türkiye saati sonrası otomatik harita aktarımı kontrolü bekliyor. Bu adımda yalnız proje durumu güncellendi; uygulama kodu değişmedi.

## 2026-12-04 — Çoklu sunucu düzenleme/silme testi başarılı

- Kullanıcı 10 maddelik düzenleme/silme testinin tamamını başarılı bildirdi; Europe 8 deneme ordu/rakip/oyuncu notu/operasyon düzenleme ve silme, yenileme, Europe 11 kayıtlarının korunması. İki gerçek dünya ile toplam 26 kullanıcı testi başarılı (7 geçiş + 9 ekleme + 10 düzenleme/silme).
- Sıradaki aşama: kullanıcı/birlik üyelik ve erişim modeli. Mevcut portal app.js yalnız profiller.rol=admin kabul ediyor; mevcut RLS admin tüm dünyaları yönetir. Dünya filtresi bir erişim yetkisi değildir. Önce canlı şema/politika/grant salt okunur incelemesi ve kullanıcı/birlik yetki modeli kararı; ardından RLS ve portal uyumlu aşamalı geçiş. Mevcut admin erişimi ve veriler korunmalı; normal kullanıcıya admin yetkisi verilmemeli. Anon erişim kapalı kalmalı.
- 5 Aralık 08:00 Türkiye saati sonrası iki dünya otomatik harita aktarımı kontrolü bekliyor. Bu turda yalnız proje durumu kaydedildi; uygulama kodu ve DB değiştirilmedi.

## 2026-12-04 — Bağımsız AhirTools grupları ve abonelik tasarımı

- Kullanıcı canlı altı tablo sütun listesini verdi. İş verilerinde world_id var; yalnız ordular.kullanici_id nullable, oyuncu_notlari.author_id zorunlu/default auth.uid(). profiller.birlik_adi metin ve varsayılan TÜRK, yetkilendirme kimliği değildir. ordu_gecmisi kendi world_id ve army_id alanını taşır; silinen ordu geçmişi korunur. Diğer kayıtlarda ortak grup/sahiplik henüz yok.
- Kullanıcı kesin gereksinimi: AhirTools grubu oyun içi birlikten bağımsızdır; isim üzerinden birlik sahiplenme yok. Grup kurucusu kendi adını seçer, aynı isimli bağımsız gruplara izin verilir; davetle farklı oyun birliklerinden veya birliksiz oyuncular katılabilir. Aynı dünyada ayrı grupların özel verileri kesinlikle ayrılır. Ödeme yapan yönetici ile ücretsiz davetli üyeler modeli; 60 üye kapasitesi ve ek 60 kapasite ücretini kullanıcı değerlendirmeye açtı, fiyat ve kota kesinleşmedi.
- 4 Aralık rakip araştırması: TravcoTools resmi fiyatları Basic ücretsiz, Plus EUR 2.99/ay, Professional EUR 6.99/ay (https://www.travcotools.com/en/pricing/); resmi grup dokümanı grup adı/dünya/oyun hesabı ve davet bağlantısı/rank izinleri (https://travcotools.com/en/documentation/general/basicsfirst-steps/creating-or-joining-a-travco-group/). 60 kişilik ücretli kota doğrulanmadı, liderin aboneliğinin diğer yetkililere tüm premium araçları açtığı doğrulanmadı. GetterTools trooptool ücretsiz (https://www.gettertools.com/en/20-Trooptool); çoklu grup ve join-link (https://www.gettertools.com/tt2wiki/index.php/FAQ_en), META hiyerarşisi (https://www.getter-tools.de/tt2wiki/index.php/Hierarchie_Howto_Meta_einrichten).
- Asistan önerisi (henüz kullanıcı onayı yok): Bireysel Yönetim özel, Ekip Ruhu grup alanı; world_id + group_id/owner_id erişim, aynı adlara izin, kullanıcı birden fazla gruba üye olabilir, kişisel verileri otomatik paylaşma yok; grup sahibi 60 aktif benzersiz hesap (kurucu dahil), ilave kapasite 60 blokları. Örnek fiyat 0/2.99/6.99 EUR aylık, +60 için 3 EUR yalnız tartışma önerisi; fiyatları DB koduna sabitleme. Önce güvenli grup/sahiplik ve davet altyapısı, test entitlement, sonra ödeme entegrasyonu. Ücretli Vercel/Supabase gerektirmeden test; gerçek ticari kullanım öncesi sağlayıcı koşulları ve maliyetler kontrol edilmeli.
- Mevcut admin ve geçmiş kayıtlar korunmalı; kişisel/grup kayıt kapsamı açıkça seçilmeli, eski kayıtların aidiyeti varsayılmamalı. Kullanıcı bu turda fikir ve rakip araştırması istedi; uygulama/DB şeması/ödeme veya erişim politikası değiştirilmedi. İlk otomatik iki dünya cron kontrolü 5 Aralık 08:00 Türkiye saati sonrası bekliyor.

## 2026-12-04 — Abonelik hakları ve grup yetkisi ayrımı

- Kullanıcı 4. bölümdeki kontenjan/güvenlik kurallarını mantıklı buldu. Grup üyeliği ücretsiz asker veri girişi ve kendi görevlerini görmeyi sağlayabilir; kurucunun aboneliği tüm üyelere kişisel Pro araçlarını açmaz. Yönetici grup asker verileriyle planlama yapabilir; Pro hakkı olmayan üyeye yalnız rol vererek ücretli planlama açılamaz. Üst paket üzerinden örneğin üç kişiye yalnız ilgili grup için ek planlama hakkı verilmesi olasılığı var. Ücretli yöneticinin kişisel yağma avantajları ücretsiz üyelere devrolmaz.
- Kullanıcı başlangıçta asker yönetimini ücretsiz sunmayı ve sonradan ücretlendirmeyi değerlendirdi. Ayrıca iki/üç farklı Bireysel Pro abonesinin ortak grup oluşturması fikrini tartışmaya açtı. Bunlar henüz kesin paket/fiyat kararları değil.
- Önerilen mimari: kişisel abonelik/özellik hakları, grup aboneliği/kapasitesi, grup içi rol/işlem izni üç ayrı katman. Grup planlaması için aktif grup hakkı VE uygun rol VE kişinin kendi planlama abonelik hakkı veya ilgili gruba atanmış planlama kontenjanı gerekli. Grup kontenjanı kişisel premium hak üretmez. Örnek paketler ücretsiz, Bireysel Pro EUR 2.99, Ekip Ruhu Pro EUR 6.99, Ekip Ruhu Plus EUR 12.99 (kurucu + 3 atanabilir grup planlama hakkı); tüm fiyatlar taslak. Ek 60 üye paketi ayrı kapasite hakkı. İlk sürümde ortak abonelik havuzu yerine tek ödeyen grup modeli öneriliyor; ileride ortak finansman, katkı iptali/eksilmesi, grubun salt okunur geçişi ve hakların tek gruba bağlanması tasarlanabilir. Başlangıç promosyonu/deneme hakları ayrı entitlement olarak tanımlanabilir; ödeme fiyatı, özellikleri ve kota kod içine sabitlenmemeli.
- Bağımsız gruplar ve davetler, kullanıcı/grup kapsamı ve RLS önce; abonelik/ödeme sonra. Bu turda yalnız tasarım notları güncellendi; uygulama, SQL ve ödeme sistemi değişmedi. Paket kararları kullanıcıyla netleştirilecek.

## 2026-12-04 — Üç paket ve ücretsiz tanıtım dönemi

- Kullanıcı grup içi rol ile kişinin Pro hakkının bağımsız olması gerektiğini kesin olarak onayladı. Pro aboneliği tek başına grup yönetim yetkisi oluşturmaz; kurucu ayrıca yetki verir. Ücretsiz üye grup sayesinde kendi askerlerini girer ve kendi görevlerini görür; yöneticinin kişisel premium hakları üyelere aktarılmaz.
- Kullanıcı paket sayısını az tutmayı istedi: Ücretsiz, Pro (örnek planlanan aylık USD 2.99), Ekip Ruhu Pro (örnek planlanan aylık USD 4.99). Önceki EUR fiyatları ve dördüncü Plus paket fikri artık başlangıç önerisi değil. Fiyatlar kullanıcı örneği, nihai satış fiyatı/ödeme koşulları kesinleşmedi.
- Başlangıçta ücretsiz tanıtım dönemini kullanıcı onayladı; planlanan fiyatlar üstü çizili, "Sınırlı süre ücretsiz" gösterilebilir. Gerçek eski satış fiyatı gibi sunulmamalı, planlanan fiyat olarak açıkça etiketlenmeli. Tanıtım süresi/sonlandırma, geçiş ve gerçek fiyatlar daha sonra belirlenecek. Ücretsiz deneme otomatik ücretli abonelik veya ödeme taahhüdü oluşturmaz.
- Asistan önerisi: 60 aktif üye (kurucu dahil), Ekip Ruhu Pro içinde 3 ek atanabilir grup planlama hakkı; kişisel Pro sahibi, uygun grup rolü verilmişse bu üç hakkı tüketmez. Bu üç yetki yalnız ilgili grupta geçerli; kişisel Pro yağma/analiz hakları sağlamaz. Üç ek yetkinin hangi pakete dahil olacağı kullanıcı tarafından henüz kesin seçilmedi. Kota, fiyat ve haklar konfigürasyonla değiştirilebilir olmalı. Çoklu Pro abonelerinin ortak grup kurma fikri kullanıcıyla ertelendi. Kontenjan ve güvenlik kuralları önceki bölümde kabul edildi.
- Sıradaki teknik adım: bağımsız grup kimliği/world_id, sahiplik ve üyelik, davet, kapsam ve RLS; ayrı entitlement/kota katmanı, tanıtım yetkisi. Eski kayıtların kişisel/grup aidiyeti güvenli şekilde ele alınmalı. Bu turda sadece tasarım notları güncellendi; uygulama, SQL veya ödeme sistemi değişmedi.

## 2026-12-04 — Paket kuralları kesinleşti, bağımsız grup şeması hazır

- Kullanıcı açıkça onayladı: ücretsiz tanıtım ve planlanan fiyatların önceden gösterilmesi; Ekip Ruhu Pro paketinde 3 ek grup planlama hakkı; uygun grup izni verilen kendi Pro abonelerinin bu 3 kontenjanı tüketmemesi; ücretsiz tanıtım bitiminde habersiz ücretlendirme yapılmaması. Üç paket Ücretsiz/Pro/Ekip Ruhu Pro, planlanan USD 0/2.99/4.99 aylık fiyatlar; 60 üye kapasitesi kurucu dahil. Gerçek ödeme, tanıtım bitiş tarihi ve ek 60 fiyatı henüz belirlenmedi. Grup planlama hakkı kişisel premium hakkı değildir. Ortak abonelik ertelendi.
- İlk teknik adım: sql/2026-12-04-grup-altyapisi.sql hazırlandı. public.gruplar UUID, world_id FK, owner_id auth.users FK, isim (benzersizlik yok), created_at. public.grup_uyeleri grup/user birleşik PK, member/manager rolü, can_plan izin bayrağı, joined_at. Kurucu aynı grubun üyesi olmak zorunda; deferred FK grup + kurucu üyeliğinin aynı transaction'da oluşmasını gerektirir. Kurucu rolü owner_id'den türetilir. can_plan tek başına ücretli planlama hakkı değildir. RLS açık, PUBLIC/anon/authenticated tüm tablo yetkileri geri alınmış, henüz istemci politikası/RPC yok. İki yeni boş tablo; mevcut veri ve politikalar değişmez. Yeni tabloya doğrudan istemci yazımı açılmayacak.
- Kullanıcı SQL Editor'de sohbetten verilen transaction'ı bir kez çalıştıracak, ardından RLS ve anon/authenticated SELECT/INSERT/UPDATE/DELETE izinleri sorgusunu paylaşacak. SQL henüz canlı uygulanmadı. Sonraki adım: güvenli atomik grup oluşturma RPC, paket/entitlement konfigürasyonu, 60 üye/3 delege planlama kontenjanı ve davet RPC (eşzamanlı kapasite kontrolü, iptal ve süre). Ardından grup üyelik okuma politikaları, kişisel ve grup verisi kapsamı, mevcut kayıtların güvenli sahipliği, portal. Mevcut admin ve çalışan iki dünya korunmalı.
- Bu commit şema dosyası + proje durumu, uygulama kodu değişmedi. Yeni Vercel deploy gerekmez. Otomatik harita kontrolü 5 Aralık 08:00 Türkiye saati sonrası bekliyor.

## 2026-12-04 — Grup tabloları doğrulandı, paket altyapısı hazır

- Kullanıcı grup altyapısı SQL'ini Run and enable RLS ile çalıştırdı; Success. No rows returned. Sonraki sorguda gruplar ve grup_uyeleri için RLS=true, anon SELECT/INSERT=false, authenticated SELECT/INSERT/UPDATE/DELETE=false doğrulandı. Kullanıcı Pro sahibinin grup izniyle üç ek kontenjanı tüketmemesi ve kurucunun kişisel Pro avantajlarının aktarılmaması kuralını tekrar onayladı.
- Yeni migration sql/2026-12-04-uyelik-paketleri.sql: public.uyelik_paketleri plan konfigürasyonu, public.kullanici_paketleri kullanıcı başına en fazla bir süreli paket ataması. free/pro/team_pro, USD planlanan fiyat sent 0/299/499, tanıtım fiyatı 0, personal_pro false/true/true, group_limit 0/0/1, member_limit 0/0/60, delegated_planner_limit 0/0/3. Tek Ekip Ruhu Pro grubu başlangıç varsayımı; değiştirilebilir. Ek kapasite satın alma, grup bazlı ek haklar ve özellik bazlı daha ayrıntılı yetkiler henüz uygulanmadı. Plan fiyatı yalnız bilgi; promosyon fiyatı erişim hakkı değildir. Test/promotion/manual atama kaynakları, zorunlu expires_at > starts_at. Geçerli atama yoksa ileride free kabul edilecek; istemciye hiçbir doğrudan paket okuma/yazma hakkı verilmedi, RLS açık. Atama tablosu başlangıçta boş, kimseye otomatik Pro verilmedi. Gerçek ödeme/otomatik yenileme yok.
- SQL dosyası hazır, canlı uygulama kullanıcıdan bekleniyor. SQL Editor'de sohbetten transaction çalıştır, üç paket satırını ve iki yeni tablonun RLS/erişim kontrolünü doğrula. Ardından süreli test paket ataması, güvenli grup oluşturma RPC (yetki/aktif dünya/tek grup limiti atomik, kurucu üyeliği aynı transaction), davet ve kapasite, grup içi planlama ve delege hakları. Mevcut veri tabloları/portal değişmedi. Yeni deploy gerekmiyor.

## 2026-12-04 — Paket güvenliği/test üyeliği doğrulandı, grup oluşturma RPC hazır

- Kullanıcı üyelik tabloları migration'ını Run and enable RLS ile çalıştırdı; başarı. Üç plan satırındaki USD 0/299/499 sent, 0 tanıtım fiyatı, personal_pro false/true/true, group_limit 0/0/1, member_limit 0/0/60, delegated_planner_limit 0/0/3 doğrulandı. İki paket tablosunda RLS=true, anon SELECT=false, authenticated SELECT/INSERT/UPDATE/DELETE=false.
- Mevcut tek admin profiline 30 günlük test team_pro ataması SQL ile oluşturuldu; kullanıcı sonucu doğruladı: starts_at 2026-12-04 13:11:41.418428+00, expires_at 2027-01-03 13:11:41.418428+00, personal_pro true, grup 1, kapasite 60, delege 3. Ödeme/yenileme yok.
- sql/2026-12-04-grup-olustur.sql: public.grup_olustur(uuid,text) SECURITY DEFINER, search_path boş, yalnız authenticated EXECUTE, auth.uid ve mevcut profil kontrolü (admin şartı yok), isim 1-80 trim, aktif sync_enabled radius200 dünya doğrulaması; kullanıcı paket satırında no-op UPDATE ile eşzamanlı oluşturma işlemlerini serileştirir (yüksek izolasyonda eski snapshot yarışını da engellemek için satır sürümü değişir), plan ve dünya satırında SHARE kilidi. Süreli paket/pozitif grup ve üye kapasitesi, kurucunun tüm dünyalardaki mevcut grup sayısı < plan limiti şartı. Tek işlemde grup ve kurucu manager/can_plan=true üyeliği, owner_id auth.uid, UUID döndürür; isim benzersizliği yok. Grup ve üyelik doğrudan istemci erişimleri kapalı kalır. Kurucunun can_plan bayrağı yalnız rol izni, henüz planlama RPC/entitlement kontrolü değildir. Paket üyelik ve grup erişim kontenjanları henüz tamamlanmadı.
- Migration henüz canlı uygulanmadı; kullanıcı SQL Editor'de sohbetten çalıştıracak. Sonra transaction ROLLBACK içinde authenticated admin simülasyonu ile ilk grup/kurucu oluşturma, ikinci grup limit reddi (dünyalar arası), anonim EXECUTE reddi ve paket hakkı olmayan kimlik reddi kontrol edilecek. Gerçek DB/SQL yürütme testi yapılmadı; mevcut iş tabloları ve portal değişmedi. Yeni deploy gerekmiyor.

## 2026-12-04 — Grup oluşturma testi başarılı, davet üretme altyapısı hazır

- Kullanıcı grup oluşturma RPC migration'ını başarıyla çalıştırdı. Authenticated admin simülasyonlu ROLLBACK test sonucu ABC Deneme Grubu / Europe 11 / manager / can_plan=true / kurucu=true; ikinci grup (Europe 8) girişimi için yalnız beklenen kontenjan hatasını kabul eden blok tamamlandı. Kalıcı grup oluşturulmadığı ROLLBACK tasarımına dayanıyor, ayrıca sayım ile doğrulanacak. Anon EXECUTE ve paketsiz gerçek profil testleri henüz ayrı doğrulanmadı.
- sql/2026-12-04-grup-davetleri.sql hazırlandı: grup_davetleri tablosu, grup FK, hash bytea 32 byte unique, oluşturucu, süre, maksimum kullanım/sayaç, revoked_at. RLS açık, doğrudan PUBLIC/anon/authenticated tablo grant yok. grup_daveti_olustur(uuid,integer,integer) SECURITY DEFINER search_path boş, sadece authenticated EXECUTE, auth.uid ve profil, aktif dünya ve yalnız grup sahibi, geçerli süreli grup paketi; grup/dünya/paket kilitleri. 2 rastgele UUID (64 hex karakter, 244 rastgele bit), SHA-256 hash saklanır, ham token sadece fonksiyon sonucu. Varsayılan 1 kullanım/7 gün, 1-30 gün ve 1..member_limit kullanım sınırı başlangıç teknik kararları. Bu sınır davet kullanımına ait, üyelik kapasitesi değildir. Ham token paylaşılmamalı; testlerde yalnız bool/uzunluk gösterilecek.
- Davet kabul, iptal ve listeleme RPC henüz yok. Katılımda grup kilidiyle eşzamanlı 60 üye kontrolü, kurucu paketinin geçerliliği, hash, süre, iptal ve kalan kullanım denetimi; zaten üye olan kişi tekrar kapasite/kullanım tüketmemeli; yeni üye member/can_plan=false. Sonraki test için ayrı normal Auth kullanıcıları/profilleri gerekebilir. Grup yönetici davet yetkisi daha sonra; ilk sürüm owner-only. Uygulama kodu, mevcut veri, ödeme ve portal değişmedi. SQL canlı uygulanmadı; kullanıcı SQL Editor'de sohbetten migration çalıştıracak, ardından ROLLBACK davet testi ve izin kontrolleri. Yeni deploy yok.

## 2026-12-04 — Davet üretme migration uygulandı, erken iptal ve listeleme hazır

- Kullanıcı grup_davetleri ve grup_daveti_olustur migration'ının Success. No rows returned sonucunu bildirdi. Süre seçimi (1, 2, 3 vb gün) ve kullanım kontenjanı onaylandı; davetin süre bitmeden kurucu tarafından iptal edilmesi açık gereksinim. Mevcut 1–30 gün sınırı, kullanım 1..member_limit; iptal mevcut üyeleri çıkarmamalı.
- sql/2026-12-04-grup-davet-yonetimi.sql hazır: grup_davetlerini_listele(uuid) yalnız kurucunun kendi grubundaki davet metadata (id, oluşturma/bitiş, max/used, iptal zamanı, revoked/expired/exhausted/active durum) döndürür; ham token/hash dönmez. 'active' sadece bağlantı durumu, grup aboneliği/üyelik kapasitesinin geçerli olduğunu garanti etmez. grup_davetini_iptal_et(uuid,uuid) yalnız kurucu, grup + davet eşleşmesi, grup kilidi önce, davet güncellemesi sonra; iptal tekrarlanırsa ilk iptal zamanı korunur. İptal ve listeleme süresi geçmiş grup paketinde de kurucuya açık, güvenlik için. Üyelik silinmez. SECURITY DEFINER search_path boş, PUBLIC/anon execute yok, authenticated execute var; doğrudan tablo grant yok. Katılım RPC henüz mevcut değil, iptal kontrolü orada zorunlu. Grup sahipliği şu an değiştirilemez. 
- Kullanıcı yeni SQL'i uygulayacak, sonra rollback ile gerçek kurucu simülasyonu, davet üretme (2 gün/ör. 10 kullanım), listede aktif ve doğru değerler, iptal sonrası revoked, tekrar iptalde aynı tarih, hash/ham token çıktı yok, yetkisiz/anon reddi testleri. Sonra katılım RPC ve grup kapasitesi (grup kilidi + satır sürümü; token süre/iptal/sayaç ve aktif paket), farklı gerçek normal kullanıcı testleri. Bu migration canlı DB'de henüz test edilmedi. Uygulama/portal değişmedi; deploy yok.

## 2026-12-04 — Davet üretme/iptal testi başarılı, katılım RPC hazır

- Kullanıcı davet yönetimi migration'ını başarıyla uyguladı. Authenticated kurucu ROLLBACK testi ABC Davet Testi / 10 kullanım / 0 kullanılan / 2 days / guvenli_hash=true / iptal_edildi=true; test içindeki token uzunluğu 64, aktif liste, ilk ve ikinci iptal timestamp eşitliği ve revoked liste durumu kontrolleri hatasız tamamlandı. Ham token paylaşılmadı. Katılım sırasında iptal reddi henüz test edilmedi.
- sql/2026-12-04-gruba-katil.sql: public.gruba_katil(text) SECURITY DEFINER search_path boş, yalnız authenticated EXECUTE, auth.uid + mevcut profil, 64 küçük hex karakter token doğrulama, SHA256 lookup, grup satırında no-op UPDATE (eşzamanlı farklı davetlerle kapasite aşımını önlemek için aynı grup satırında serileştirme, yüksek izolasyonda satır sürümü), ardından davet FOR UPDATE; iptal RPC ile aynı kilit sırası. Aktif dünya (sync/radius200), grup sahibinin süreli aktif grup paketi ve dinamik member_limit, iptal ve süre, mevcut üyelik, davet kullanım limiti ve grup üye sayısı kontrolleri. Kurucu dahil sayılır. Mevcut üye geçerli (iptal/süre açısından) daveti tekrar kullanırsa UUID döner, kullanım/üyelik artmaz; tüketilmiş davet bu mevcut üyelik dönüşüne engel değil, yeni üye için kesin engel. Yeni üye member/can_plan=false; üyelik ve sayaç tek işlemde. Kişisel Pro/planlama hakkı verilmez. Grup ve paket tabloları doğrudan istemci erişimine kapalı kalır.
- SQL henüz canlı uygulanmadı. Sonraki test için Supabase Auth'ta normal test hesabı ve profili gerekir; kullanıcı şifre/token paylaşmasın. ROLLBACK ile gerçek üyelik ekleme, tekrarlı kullanım, farklı davet/grup kapasitesi, iptal/süre/davet limiti/anon/paketsiz kurucu/izinsiz yönetim testleri; kapasite testi için geçici plan limiti düşürülüp rollback. Gerçek eşzamanlı istek testi ayrıca gerekir; henüz yapılmadı. Grup planlama delegasyonu, üyelikten çıkarma, kişisel ve grup kayıt RLS izolasyonu ve arayüz bekliyor. Mevcut uygulama/iş tabloları değişmedi, yeni Vercel deploy gerekmiyor.

## 2026-12-04 — Katılım/kontenjan testleri başarılı, planlama izinleri hazır

- Kullanıcı gruba_katil migration'ını başarıyla uyguladı; Auth'ta testuye@ahirtools.com oluşturup profiller rol=oyuncu, kullanici_adi=Test Üye, birlik_adi NULL tanımladı. Aktif paket yok; ücretsiz, pro=false, grup hakkı 0. Yönetici team_pro devam ediyor. Auth şifresi paylaşılmadı. Portal henüz sadece admin girişine izin veriyor.
- Gerçek iki Auth kimliğiyle authenticated/ROLLBACK katılım testi: ABC Katılım Testi kurucu manager/can_plan=true/kişisel Pro=true, Test Üye member/can_plan=false/kişisel Pro=false, davet used_count=1. Paketsiz grup oluşturma, iptal daveti, üyenin doğrudan UPDATE ile kendisini yükseltmesi engellendi; tekrarlı katılım ikinci kullanım harcamadı. Bunlar SQL rol/JWT simülasyonu, tarayıcı giriş testi değil.
- Ayrı ROLLBACK kontenjan testi: team_pro geçici member_limit=1/delegated_planner_limit=0, dolu davet ve süresi dolmuş davet simülasyonu; grup_kapasitesi_testi/davet_kontenjani_testi/davet_suresi_testi BAŞARILI, mevcut üye sayısı 1. Eşzamanlı gerçek istek testi yapılmadı; rollback tasarımı gereği kapasite 60/3 geri döndü.
- Yeni migration sql/2026-12-04-grup-planlama-izinleri.sql: grup_uyeleri.delegated_plan ayrı rezervasyon bayrağı; can_plan grup izni, personal_pro kişisel paket, delegated_plan yalnız gruba bağlı ek hak. grup_planlama_izni_ver(uuid,uuid,boolean) yalnız kurucu, hedef başka mevcut profilli üye, grup satırı no-op UPDATE ile ortak serileştirme, yetki geri alma paket sona ermişken de çalışır; verme için aktif dünya ve kurucu grup paketi, hedef aktif personal_pro ise kontenjan ayırmaz, değilse dinamik delegated_planner_limit (varsayılan 3) kontrolü; hedefin mevcut rezervasyonu tekrar sayılmaz. Üyenin role değeri değişmez; can_plan özel işlem iznidir. Pro sonradan sona erdiğinde daha önce kontenjan ayrılmamış kullanıcı planlama hakkını kaybeder, otomatik delege olmaz. Önceden delege rezervasyonu alan kişi Pro'ya geçerse rezervasyon otomatik silinmez; kurucu izni yeniden kaydederse Pro üzerinden hak tanımlanır ve yer boşalır. Bu teknik rezervasyon davranışı ileride otomatik paket geçişlerinde ayrıca ele alınacak. grup_planlama_hakki(uuid) sadece oturum sahibinin etkin hakkı: üyelik, profil, can_plan, aktif dünya, geçerli kurucu paketi ve kişisel Pro veya rezervasyon; kota düşüp ayrılan yer sayısını aşarsa delege kolu fail-closed, Pro kendi hakkıyla devam eder. İki RPC SECURITY DEFINER search_path boş, authenticated execute, anon/PUBLIC yok. Mevcut doğrudan tablo izinleri değişmedi.
- SQL henüz canlı uygulanmadı. Sonraki ROLLBACK testleri: kurucu ve üye gerçek kimlik simülasyonu, izinsiz Pro/ücretsiz üye, ücretsiz üyenin delege izni ile etkin hakkı, kişisel Pro hakkı değişmemesi, tekrar izin ve iptal, 0 delege kota altında Pro izni başarılı/ücretsiz ret, Pro süresi bitince etkin hak yok, başkasının izni değiştirmesi ve anon execute reddi. 3 gerçek delege/4. ret ve eşzamanlı test ayrıca. İş kayıtlarının RLS ve portal planlama erişimi henüz bağlanmadı, mevcut uygulama kodu değişmedi. Deploy gerekmiyor.

## 2026-12-04 — Pro aktivasyonunda otomatik delege kontenjanı iadesi

- Kullanıcı grup-planlama-izinleri migration'ını başarıyla çalıştırdı (Success. No rows returned). Planlama hakkı fonksiyonlarının davranış testleri henüz yapılmadı. Kullanıcı kesin onayı: kişisel Pro sona erdiğinde otomatik delege rezervasyonu oluşmaz, kurucu tekrar izin verir. Yeni kesin gereksinim: delege hakkı kullanan üye kişisel Pro kazandığında rezervasyon otomatik boşalmalı, kurucunun tekrar kaydetmesi gerekmemeli; önceki manuel yaklaşım iptal.
- sql/2026-12-04-pro-kontenjan-otomatik.sql hazır: mevcut grup_planlama_izni_ver fonksiyonu internal olarak yeniden adlandırılır, tüm istemci EXECUTE kaldırılır; aynı public imzalı SECURITY DEFINER wrapper kurucu/hedef kontrolü ve kişi bazında serileştirme sonra internal çağırır. Yeni planlama_kilitleri (auth.users FK, RLS açık, client grant yok) ve private helper no-op upsert ile kişi başına row version. Abonelik ataması INSERT/UPDATE trigger'ı aynı kilit ile etkin personal_pro kazanımında tüm üyeliklerde delegated_plan=false yapar, can_plan ve roller korunur. Paket konfigürasyonu personal_pro false→true olursa etkin atamaları olan hesaplar için de aynı işlem. Mevcut etkin Pro delege kayıtları migration'da temizlenir. Yetki verme ile aktivasyon arasındaki yarış için ortak kişi kilidi + mevcut grup kilidi; eşzamanlı gerçek test yapılmadı, deadlock/serialization durumunda işlem rollback/retry gerekebilir. Trigger/helper/internal public/anon/authenticated EXECUTE kapalı, yalnız dış wrapper authenticated execute. Grup_planlama_hakki değişmedi.
- Teknik karar: ileri tarihli paket ataması şu aşamada kabul edilmez; geleceğe planlanmış grant varsa migration durur, yeni grant starts_at > clock_timestamp reddedilir. Otomatik boşalma gerçek aktivasyon yazımında çalışır; gelecekte zamanlanmış paket başlangıcı gerekiyorsa ayrı aktivasyon mekanizması eklenmeli. Pro süresi sona erdiğinde eski delegated_plan geri gelmez, can_plan grup izni saklanır ama kişisel Pro veya yeniden açıkça verilen delege hakkı yoksa etkin planlama false. Kişisel Pro tekrar aktif olursa mevcut grup izni kapsamında planlama tekrar mümkün.
- Migration canlı uygulanmadı. Sıradaki SQL ROLLBACK testi gerçek admin/normal üye: izinsiz erişim false, ücretsiz üye izinle delegated true ve etkin hak true ama kişisel Pro false; geçerli Pro atamasında delegated false/can_plan true/etkin hak true, kurucu işlem yapmaz; Pro süresi geçmişe çekilince etkin hak false ve delegated false; kurucunun tekrar izniyle delegated true; iptal false. Sıfır delege kapasitesi Pro/ücretsiz ayrımı, yetkisiz çağrı, iç RPC execute engeli, 3/4 delege ve paralel istek testleri ayrıca. Uygulama/portal ve iş kayıtları değişmedi; deploy yok.

## 2026-12-04 — Planlama testleri tamamlandı, üyelik sonlandırma RPC hazır

- Kullanıcı otomatik Pro kontenjan iadesi migration'ını başarıyla uyguladı. Altı ROLLBACK testi BAŞARILI: izinsiz üye, yetki verme, otomatik kontenjan iadesi, Pro süresi sonu, yeniden yetkilendirme, yetki iptali; kullanilan_ek_kontenjan=0. Ek kontenjan 0 simülasyonunda dört kontrol BAŞARILI: ücretsiz üye engeli, izinsiz Pro engeli, kendi yetkisini verme engeli, izinli Pro erişimi; kullanilan_ek_kontenjan=0. SQL rol/JWT simülasyonu, gerçek tarayıcı ve eşzamanlı istek testi değil. Gerçek 3 delege/4. ret ve iç RPC/anon grant kontrolleri bekliyor.
- sql/2026-12-04-grup-uyelik-sonlandir.sql hazır: grup_uyeligini_sonlandir(uuid,uuid) SECURITY DEFINER search_path boş, yalnız authenticated EXECUTE. Kurucu aynı grubun başka üyesini çıkarabilir, üye yalnız kendi üyeliğini sonlandırabilir; kurucu üyeliği korunur. Grup satırında no-op UPDATE ile katılım/planlama değişiklikleriyle serileştirme; sadece hedef group_id/user_id satırı silinir, can_plan/delegated_plan ve üye kontenjanı doğal olarak kalkar. Kişisel paket, profil, diğer gruplar ve davet kullanım sayaçları değişmez. Süresi bitmiş paket de ayrılmayı/çıkarmayı engellemez. Kurucu olmayan yönetici henüz başka üyeleri çıkaramaz. Bu bir üyelik sonlandırma, kalıcı ban değil: geçerli ve kullanılabilir davetle tekrar katılım mümkün; eski daveti iptal etme mevcut RPC ile yapılabilir, kullanıcı bazlı engelleme ayrıca değerlendirilecek. Kurucu devir/grup kapatma henüz yok.
- SQL henüz canlı uygulanmadı. Sonraki ROLLBACK testi: iki mevcut hesap, kurucu grubunu kurar, üye davetle katılır ve delege hak alır; yetkisiz üyenin kurucuyu çıkarma denemesi reddi; kendi ayrılması, etkin planlama false/üye sayısı 1/rezervasyon 0; ikinci geçerli davetle yeniden katılım; kurucu çıkarma ve tekrar aynı kontroller; kurucu kendi üyeliğini sonlandıramaz. Kişisel Pro ve diğer grup izolasyon testleri ayrıca. Henüz iş tabloları grup RLS kapsamına bağlanmadı; üyeliğin kaldırılması o tablolara erişim kesildiğini kanıtlamaz. Portal değişmedi; yeni Vercel deploy gerekmiyor.

## 2026-12-04 — Üyelik sonlandırma uygulandı, grup devir altyapısı hazır

- Kullanıcı grup_uyeligini_sonlandir migration'ını başarıyla uyguladı; ayrılma/çıkarma kurallarını onayladı ve grup devri/kapatma geliştirmesini istedi. Üyelik sonlandırma davranış testleri henüz yapılmadı.
- sql/2026-12-04-grup-devri.sql: grup_devirleri tablosu, grup başına bir teklif, hedef üyelik FK ON DELETE CASCADE, 48 saatlik süre, RLS açık ve istemci tablo erişimi yok. Kurucu başka mevcut profilli üyeye teklif verir; yeni teklif eskisinin yerine geçer. Hedef kendi kimliğiyle kabul eder; aktif dünya, geçerli kişisel Pro + grup hakkı, toplam grup sayısı, üye ve ek delege kontenjanı kontrol edilir. Grup satırı kilidi ve yeni kurucu paket satırı no-op UPDATE, grup oluşturmayla ortak kota serileştirmesi. Grup UUID/dünya/diğer üyeler ve izinler korunur; eski kurucu normal üye ve planlama kapalı, yeni kurucu manager/can_plan=true/delegated=false. Eski davetler iptal edilir; kabul tek transaction, teklif silinir. Teklif veren veya hedef iptal/reddedebilir. Abonelikler devredilmez. 48 saat, eski kurucu rol sıfırlama ve davet iptali asistan güvenlik varsayımları. Üç RPC SECURITY DEFINER search_path boş, yalnız authenticated EXECUTE. Teklif listeleme/arayüz henüz yok.
- Kapatma için soft archive önerisi: closed_at, tüm mevcut ve gelecek grup erişim/işlem yollarında kapalı durum denetimi, aktif grup kotası serbest bırakma, davet/devir iptali; mevcut grup verilerini silmeden. Henüz kapatma migration'ı hazırlanmadı. Devir ve üyelik sonlandırma SQL davranış testleri, sonra arşivleme ve kapalı grup erişim testi. Gelecekte veri izolasyonu, gerçek 3/4 delege ve paralel istek testleri, normal portal giriş ve arayüz. Yeni devir SQL canlı test edilmedi, mevcut iş tabloları/uygulama değişmedi, deploy yok.

## 2026-12-04 — Üyelik sonlandırma ve devir başarılı, grup arşivleme hazır

- Kullanıcı grup-devri migration'ını başarıyla uyguladı; 48 saatlik teklif, hedef kabulü, eski kurucunun normal üyeye düşürülmesi ve eski davetlerin iptali önerilerini onayladı. Özellikle aboneliği bitmiş kurucunun yeni Ekip Ruhu Pro alan üyeye devir yapabilmesi gereksinimi. ROLLBACK testi ABC Devir Testi: Test Üye manager/can_plan=true/delegated=false/kurucu=true, Yönetici member/can_plan=false/delegated=false/kurucu=false, eski_davetler_iptal=true her iki satır. Test içindeki ayrılma, çıkarma, kurucunun ayrılma engeli, aboneliği bitmiş kurucunun teklif vermesi, ücretsiz hedefin reddi ve yeni team_pro ile kabul başarıyla tamamlandı. İş verilerinin grup kapsamı henüz kurulmadığı için iş kayıtlarının gerçek erişim testi yapılmış değil.
- sql/2026-12-04-grup-kapat.sql: gruplar.closed_at nullable ve aktif owner partial index. grup_olustur ve grup_devrini_kabul_et toplam sahip olunan aktif grup sayar. Davet oluşturma, katılım, planlama izin internal, etkin planlama hakkı, devir teklifi ve kabul mevcut fonksiyonlarının tanımlarına closed_at IS NULL koşulları eklenir. 8 hedefli pg_get_functiondef/regexp_replace yaması, her tanımda tam bir eşleşme zorunlu; uyumsuzlukta tüm transaction geri alınır. Repo kaynaklarında 8/8 tek eşleşme statik kontrol edildi; gerçek DB DDL testi henüz yok. Fonksiyon imzaları ve grantlar korunur.
- grup_kapat değil, public.grubu_kapat(uuid,text) SECURITY DEFINER search_path boş, sadece authenticated EXECUTE. Kurucu grup satırını FOR UPDATE kilitler, grup adının tam eşleşmesini ister, closed_at tarihini bir kez yazar, açık davetleri iptal eder, bekleyen devir teklifini siler. Grup/üyelik verileri ve abonelikler silinmez; aktif grup kontenjanı boşalır. Aboneliği bitmiş kurucu da kapatabilir. Arşiv kapalı iken planlama hakkı false, davet/katılım/yeni planlama izni/devir engellenir; kurucu tarihsel davet listesini görebilir, üyelik sonlandırma devam edebilir. Gelecek iş tablosu RLS/RPC ve UI tüm aktif işlemler için closed_at kontrolü içermeli. Arşivden geri açma, kalıcı silme ve veri saklama süresi henüz tanımlanmadı. 48 saat ve isim doğrulaması tasarım kararı.
- Kullanıcı SQL Editor'de sohbetten migration çalıştıracak. Ardından ROLLBACK ile yanlış isim, yetkisiz üye, aboneliği bitmiş kurucu kapatma, aynı kapatma tarihi, davet ve teklif iptali, üyelik korunması, etkin planlama false, kapalı gruba katılım/davet/plan/devir engeli ve yeni aktif grup yaratma kontenjanı testi. Arşiv görünümü ve normal kullanıcı portal erişimi henüz yok; gerçek paralel işlem testi ve iş veri izolasyonu bekliyor. Mevcut iş tabloları/uygulama değişmedi; yeni Vercel deploy gerekmiyor.

## 2026-12-04 — 30 günlük arşiv ve yeniden açma altyapısı hazır

- Kullanıcı grup-kapat migration'ını başarıyla uyguladı (Success. No rows returned). Kapatma davranış testi henüz yok. Kullanıcı arşivlenen grubun yeniden açılabilmesini ve 30 günlük veri saklamayı istedi.
- sql/2026-12-04-grup-yeniden-ac.sql: kapalı tarih partial index, public.grubu_yeniden_ac(uuid) SECURITY DEFINER search_path boş, yalnız authenticated EXECUTE. Kurucu + profil + kapalı grup, aktif dünya, geçerli kişisel Pro ve grup hakkı, aktif grup sayısı, mevcut üyeler ve rezerve delege kontenjanları denetlenir. 30 gün tam 720 saat, kapanıştan itibaren; sınırda/sonrasında yeniden açma reddedilir. Grup satırı FOR UPDATE, kullanıcı paket satırı no-op UPDATE ile oluşturma/devir kota serileştirmesi; plan/dünya SHARE kilidi. Başarılı açılışta yalnız closed_at=NULL, aynı grup kimliği ve mevcut üyelikler korunur; eski iptal davetleri ve silinen devir teklifi geri gelmez. Daha önce ayrılan/çıkarılan üye geri eklenmez. Paket sona ermiş kullanıcı yeniden açamaz. Yeni kapanış yeni arşiv süresi başlatır. Asistan teknik kararları: 720 saat, yeniden açma yalnız kurucu, paket ve kontenjan yeniden doğrulama, eski davetlerin kapalı kalması.
- 30 günlük saklama hedefi kabul edildi; otomatik fiziksel silme henüz etkinleştirilmedi. Önce iş kayıtlarının group_id/kişisel ayrımı, FK ve geçmiş kapsamı kurulmalı; sonra yalnız süresi dolmuş grup verilerini güvenli şekilde silen servis görevi, kilit/yarış ve rollback testleri, günlük zamanlama ve hata izleme. Kişisel kayıtlar/hesaplar, oyun haritası ve diğer gruplar asla silinmemeli. DB yedeklerinin saklama süreleri ayrıca değerlendirilecek. Şu an 30 gün dolunca yeniden açma engellenir, veri otomatik silinmez. 
- Yeni SQL canlı uygulanmadı. Sonraki birleşik ROLLBACK testleri: yanlış isim ve yetkisiz üye kapatma reddi, kapatma/idempotency, üyelik/davet/devir durumu, kapalı grupta planlama/davet/katılım/devir reddi; boş kontenjanla yeniden açma, dolu kontenjan/sona ermiş paket/30 gün dolmuş arşiv/yetkisiz kullanıcı reddi, eski davetlerin geçersiz kalması. Ardından normal kullanıcı giriş ve kişisel/grup veri izolasyonu. Mevcut iş tabloları/uygulama değişmedi, deploy yok. Eşzamanlı gerçek test yapılmadı.

## 2026-12-04 — 25. adım 13/13 başarılı, kişisel/grup veri ayrımı incelemesi

- Kullanıcı grup-yeniden-ac migration'ını başarıyla uyguladı. Supabase Dashboard ev internetinde 403 Forbidden; başka mobil ağ ve VPN ile erişim mümkün. IP/ağ kaynaklı engel olası, kesin neden doğrulanmadı. Free Dashboard Backups ücretli, CLI manuel yedekleme ve tam sıfırdan kurulum paketi bekliyor. GitHub'da 16 mevcut SQL kaynak/test dosyası doğrulandı; önceki yedek notu var ama dosya/içerik doğrulanmadı. Yeni yedek alınmadı.
- Kullanıcı 25. adım sonucunu bildirdi: grup_kapatma, yetkisiz_islem_engeli, kontenjan_kontrolu, yeniden_acma, uyeliklerin_korunmasi, eski_davet_ve_devir_iptali, arsiv_suresi_kontrolu tümü BAŞARILI, tamamlanan_test=13. Ek kontroller aynı kapanış zamanı, iki üyeliğin ve delege planlama izninin korunması, teklif silinmesi. Kapalı gruba katılım, kapalı gruba yeni yetki verme, aboneliği bitmiş kurucu kapatma/yeniden açma, gerçek paralel istekler ve otomatik 30 gün fiziksel silme henüz doğrulanmadı.
- 26. adım: kişisel ve grup verileri izolasyonu öncesi salt okunur sql/2026-12-04-veri-izolasyonu-inceleme.sql. profiller/ordular/rakipler/operasyonlar/oyuncu_notlari/ordu_gecmisi tablolarının kolon, kısıt, RLS politika, tetikleyici/fonksiyon ve istemci grant denetimi; satır içerikleri/şifreler okunmaz. Kullanıcı SQL Editor'de çalıştırıp sonucu gönderecek. Mevcut geçici admin-only RLS ve portal girişini koru; yeni normal kullanıcı erişimini veri izolasyonu testlerinden önce açma. Eski kayıtların kişisel aidiyetini doğrula, otomatik gruba paylaşma yok; ordular.kullanici_id eski FK'sini doğrudan sahiplik olarak kullanma. Grup dünya eşleşmesi, grup üyeliği/planlama, arşiv/abonelik, geçmiş snapshot kapsamı, kişisel kayıt sahipliği ve eski admin politikalarının kaldırılması ayrı dikkat gerektirir. Ücretsiz üyenin kendi ordu girişleri ve görev görme kuralı korunacak; ortak tablo erişim matrisi uygulama öncesi netleştirilecek. Henüz iş tabloları değiştirilmedi, yeni deploy yok.

## 2026-12-04 — 26.1 şema incelemesi tamamlandı, 26.2 kayıt kapsamı migration hazır

- Kullanıcı 6 tablonun canlı inceleme çıktısını paylaştı: RLS tamamında true. ordular/rakipler/operasyonlar authenticated ALL admin politikası ve CRUD grant, ordu_gecmisi admin SELECT ve SELECT grant, oyuncu_notlari dört admin politikası (INSERT author_id=auth.uid), tablo seviyesi SELECT/INSERT/DELETE (UPDATE kolon grantı ayrıca kontrol edilecek), profiller yalnız kendi satırı SELECT. ordular.kullanici_id nullable profiller FK ON DELETE CASCADE; diğer iş tablolarında ortak sahiplik yok. world_id NOT NULL FK ON DELETE RESTRICT tüm beş iş/geçmiş tablosunda. ordular AFTER INSERT/DELETE/UPDATE OF asker_verileri SECURITY DEFINER ordu_gecmisi_kaydet mevcut; oyuncu_notlari BEFORE UPDATE OF note_text timestamp trigger. Geçmiş army_id FK değil, silinen ordunun geçmişi korunur. 
- sql/2026-12-04-kayit-kapsami.sql: 5 tabloya owner_id UUID NOT NULL auth.users FK RESTRICT, default auth.uid(), nullable group_id + world_id birleşik FK gruplar(id,world_id) RESTRICT; grup/dünya eşleşmesi zorunlu. owner_id kişisel sahip, gelecekte grup kaydının oluşturucu hesabı; grup yetkisi bundan ayrı. Mevcut test kayıtları kişisel admin kapsamına atanır (kullanıcı geçmişte eski verilerin önemsiz denemeler olduğunu söyledi; bu atama asistan kararı), tam bir admin zorunlu, farklı ordular.kullanici_id veya not author_id varsa abort. Tarihsel silinmiş ordu snapshot'ları mevcut admin-only çalışma varsayımıyla admin'e atanır; eski kaynaklarda gerçek sahiplik yok. Hiçbir grup kaydı oluşturulmaz. Her tabloya kişisel/grup scope partial indeksleri ve RESTRICTIVE FOR ALL authenticated kisisel_kapsam_koruma (owner=auth.uid ve group NULL) eklenir; önceki admin-only izinler aynen kalır, normal kullanıcı erişimi henüz açılmaz, grup kaydı doğrudan istemciden yazılamaz. BEFORE UPDATE trigger owner/group/world/id değişimini engeller. ordu_gecmisi_kaydet yeni owner/group kapsamını OLD/NEW ordudan taşır, mevcut JSON alanları ve olaylar korunur; trigger fonksiyonlarının client EXECUTE kapatılır. Tek transaction, tablo kilitleri, veri silme yok. 
- Canlı SQL uygulanmadı. Sonraki test: 5 tabloda owner_id dolu/group NULL, admin mevcut kayıtları görür ve varsayılan owner ile yeni kayıt; Test Üye erişemez, başka owner ile insert/update ve scope değişimi reddedilir, geçmiş insert/update/delete doğru owner/world/group. Eski UI yerel CRUD regresyon testi; uygulama kodu değişmedi. İleride kişisel Pro/ücretsiz erişim matrisi ve grup üyeliği/planlama, arşiv read/write politikaları, yaratıcı hesabın silinmesi/retention, legacy kullanici_id cascade riski ve author_id/kimlik koruması ele alınmalı. RESTRICT FK sebebiyle hesap silme henüz desteklenmez; 30 günlük kalıcı grup temizliği FK ve geçmiş sırasına dikkat etmeli. Admin-only portal devam ediyor. Yeni Vercel deploy gerekmiyor.

## Codex devri — güncel devam noktası

- Kullanıcı 26.2 kayıt kapsamı migration'ını başarıyla uyguladı (Success. No rows returned). 26.3 testini henüz çalıştırmadı; ara verdi, ardından Codex'e geçmek istedi. İlk iş sql/tests/026_3_kayit_sahipligi.sql (önceki sohbet sorgusunun eşdeğeri, iki negatif test ID için çakışma kontrolü genişletildi). 8/8 henüz doğrulanmadı.
- Kullanıcı rutin SQL çalıştırma, test sonucu aktarma ve kod düzenlemelerinden çıkmak; yalnız karar, riskli işlem ve izin gerektiğinde müdahil olmak istiyor. AGENTS.md çalışma kuralları, CODEX_HANDOFF.md son durum/öncelikler; bu dosyalar eski tarihsel talimatlara göre öncelikli. Güvenli yerel terminal/DB bağlantısı ve yedekleme bir defa yapılandırılmalı; henüz yapılmadı. main veya canlı dağıtım değiştirilmedi.
- Devir dosyaları erişilebilir proje bağlamı ve repo günlüğünden hazırlandı; tam ham sohbet arşivi ve tüm eski ekler aktarılmadı. Canlı DB/site son durumları bu tur bağımsız doğrulanmadı.

## 2026-12-05 — Yerel ortam doğrulandı, 26.3 bağlantı hazırlığı

- Çalışma başlangıcında yerel `test`, `origin/test` ve GitHub'ın `test` ucu `333d952` ile eşleşiyordu. Çalışma ağacı temizdi. Depodaki üç devir belgesi ve 26.3 SQL'i, ek kopyalarla satır sonları ve sondaki boşluklar dışında eşleşti.
- GitHub Desktop ile gelen Git 2.56.1, Python 3.11.8 ve Node.js 26.13.1 çalışıyor. `node --test` iki mevcut test dosyasında başarılı. Yerel Python sunucusu loopback üzerinde kök yönlendirmesi, portal, JavaScript dosyası ve izin dışı yol için sırasıyla 302, 200, 200 ve 404 döndürdü. Yerel Auth veya harita API'si bu kontrolde sınanmadı. Docker istemcisi mevcut, motor çalışmıyor.
- Doğrudan Supabase PostgreSQL adresinin AAAA kaydı var. IPv6 üzerinden 5432 bağlantısı ağ rotası bulunamadığı için kurulamadı. EDB arşivi SHA-256 ile doğrulandı ve PostgreSQL 18.7 istemci araçları (`psql`, `pg_dump`, `pg_dumpall`, `pg_restore`) kullanıcı profiline kuruldu. Dört aracın sürüm çıktısı doğrulandı.
- `database/AhirTools-Test-Baglanti.ps1` Windows'ta bir defalık kurulum için hazırlandı. Session pooler (5432) ve yalnız `uugkawqalmdjovzgyrkn` proje kullanıcısıyla, panelden alınan sertifikayı kullanarak `sslmode=verify-full` altında salt okunur bağlantı denetler. Başarılı olduğunda parola Windows DPAPI ile kullanıcı profiline kaydedilir. Betik sözdizimi doğrulandı ve kurulum penceresi açıldı. Pooler erişimi ve kimlik doğrulaması henüz tamamlanmadı.
- 26.2'nin uygulanması önceki kullanıcı bildirimine dayanıyor. Bağlantı sonrasında salt okunur şema/RLS/grant ve fixture kontrolü, repo dışında roller/şema/veri yedeği ve ardından `sql/tests/026_3_kayit_sahipligi.sql` ile `ON_ERROR_STOP` ve `ROLLBACK` altında sekiz kontrol bekliyor. 26.3 çalıştırılmadı. Veritabanında değişiklik veya dağıtım yapılmadı.

## Sıradaki geliştirme — arayüz entegrasyonu

1. Önce `index.html` içindeki mevcut harita yükleme akışını, `HARITA_BELLEGI`, yerel önbellek ve tüm tüketicilerini incele. Mevcut `/api/sync` tek sunucuya bağlı ve eski harita sözlüğü döndürüyor.
2. Yeni veritabanından yalnızca `ready` harita kaydının okunabileceği güvenli bir API tasarla; sayfalama ve sonuç bütünlüğü, sunucu/harita tarihi ayrımı, hata ve önbellek davranışı önemli. Kullanıcı verileri veya ayrıcalıklı anahtarlar tarayıcıya çıkmamalı. Eski sistemle yan yana test et.
3. Europe 11 için yeni okuma yolunu mevcut çalışan ekranları bozmadan entegre et. Sunucu değişiminde önbelleklerin karışmamasını sağla. Diğer operasyon/ordu kayıtlarının sunucu kapsamını ayrıca incele; yalnızca harita değiştirerek tüm siteyi çoklu sunuculu ilan etme.
4. İkinci sunucu ve sekiz kayıt döngüsü testleri; kapasite ve cron hatalarının izlenmesi; son sistem testleri.
5. Her önemli aşama sonunda bu dosyayı gerçekleşen durum, ilgili commit, doğrulanan testler ve bekleyenler ile güncelle.

## Yeni sohbet başlatma

"AhirTools projesine kaldığımız yerden devam edelim. GitHub mahironem/ahirtools test dalındaki PROJECT_STATUS.md dosyasını oku; tamamlanan işleri tekrarlamadan sıradaki adımı ve bekleyen kontrolleri ele al."


## 2026-12-05 — Vercel anahtar güncellemesi sonrası harita okuması

Kullanıcı ahirtools-test Production yeniden dağıtımının Ready olduğunu bildirdi. İki ayrı dünya kimliğiyle yapılan map-read özet istekleri HTTP 200, Vercel cache MISS ve kaynak supabase döndürdü. 5 Aralık kayıtlarında Europe 11 için 11.028, Europe 8 için 7.522 köyün koordinat sayısı kayıt sayısıyla eşleşti. Cron kimlik doğrulaması ve aktarımın zamanlayıcı tarafından tetiklendiği bu okumayla doğrulanmadı. Eski gizli anahtarların iptali ve 26.3 veritabanı testi bekliyor.

Kullanıcı eski ahirtools_vercel_test anahtarını kaldırdığını bildirdi. İptal sonrası iki yeni istekte HTTP 200, cache MISS ve kaynak supabase doğrulandı. Europe 11 için 11.028, Europe 8 için 7.522 köy ve aynı sayıda doğrulanmış koordinat döndü. default anahtarının kullanım durumu henüz belirlenmedi.

Kullanıcı ifşa olan default gizli anahtarını da sildiğini bildirdi. Ardından iki bağımsız harita özet isteği HTTP 200 ve cache MISS ile Supabase kaynaklı sonuç verdi. Europe 11 için 11.028 ve Europe 8 için 7.522 koordinat doğrulandı. PostgreSQL bağlantısında önceki deneme parola doğrulamasında reddedildi. 26.3 henüz çalışmadı.

## 2026-12-05 — 26.3 test veritabanında 8/8 başarılı

Session pooler bağlantısı TLS verify-full ile doğrulandı. İki dünya, tek admin, oyuncu profilli Test Üye ve beş tabloda RLS önkoşulları sağlandı. Kullanıcı profilindeki AhirTools/backups altında roller (parolalar hariç, 5.956 bayt) ve şema/veri arşivi (1.425.591 bayt) alındı. Arşiv listesinde public.ordular ve auth.users verileri doğrulandı. Geri yükleme provası bekliyor.

26.3 SQL testi ON_ERROR_STOP ile çalıştırıldı. Eski kayıt sahipliği, yönetici erişimi, varsayılan sahiplik, başkası adına kayıt engeli, sahiplik ve dünya değişimi engelleri, yetkisiz okuma engeli ve ordu geçmişi başarılı. ROLLBACK sonrası iki test kimliğine ait ordu ve geçmiş satırı kalmadığı ayrı sorguyla doğrulandı. SQL rol/JWT simülasyonu kullanıldı. Sıradaki adım 26.4 kişisel erişim matrisi.

## 26.4 — Kişisel erişim matrisi için ön inceleme

Test DB üzerinde salt okunur kontrolde beş tabloda restrictive kişisel kapsam ve permissive admin politikaları görüldü. Yönetici için tarih aralığı geçerli bir paket ataması var. Operasyonlarda owner_id kayıt sahibini tutuyor; görevin atandığı Auth hesabı için ayrı sütun yok. Saldıran oyuncunun metin adı yetkilendirmede kullanılamaz. Free ve Pro için kişisel modül haklarının ayrıntısı ürün kararı bekliyor. Öneri: Free kendi ordu kayıtlarında CRUD; Pro ve Ekip Ruhu Pro ayrıca kişisel geçmişi okur ve kendi rakip, not ve operasyonlarını yönetir. Atanan görevi görme ayrı bir hesap-görev bağı gerektirir. Önerilen matris henüz uygulanmadı.

## 26.4 — Kişisel erişim matrisi uygulandı

Kullanıcı matrisi onayladı. sql/026_4_kisisel_erisim.sql doğrulanmış test DB üzerinde uygulandı. Kişisel ordular profilli hesaplara açık; rakip, operasyon, oyuncu notu ve salt okunur geçmiş geçerli personal_pro hakkı gerektiriyor. Eski admin politikaları kaldırıldı; restrictive sahip/dünya kapsamı ve değişmezlik tetikleyicileri korundu. Grup kapsamı kişisel politikalardan geçmez. Portal girişi değiştirilmedi.

sql/tests/026_4_kisisel_erisim.sql iki hesabı geçici olarak team_pro/pro ve ardından üyeyi süresi dolmuş Pro (Free erişimi) olarak sınadı. İki yönde okuma, güncelleme, silme izolasyonu; kişisel CRUD, geçmiş okuma, Free sınırları, eski kullanici_id ve not author_id korumaları doğrulandı. İlk denemede not tablosunun identity alanı test verisini reddetti; transaction iptal oldu. Test fixture düzeltildi, politikalar ancak test başarılı olduktan sonra commit edildi. Ayrı oturumdaki genişletilmiş SQL rol/JWT testi ROLLBACK ile geçti. Test ordusu/geçmişi kalmadığı doğrulandı. Önceki 26.3 özgün admin-only dönemi testidir; bugünkü regresyon dosyası 26.4'tür. Sırada grup erişimi ve görevlerin Auth hesabına atanması var. Gerçek tarayıcı ve paralel istek testi yapılmadı.

## Grup erişimine hazırlık — kişisel ekranların sorgu kapsamı

Kişisel ordu, not, rakip ve operasyon ekranlarında dünya filtresi kullanan 17 okuma/güncelleme/silme sorgusuna group_id IS NULL eklendi. Kişisel ekrandaki toplu operasyon silme de bu kapsamda. Üç JS dosyası node --check ile doğrulandı; iki mevcut harita testi geçti. Tarayıcı ve gerçek grup verisi testi henüz yapılmadı. Portalın kaynak sorguları seçilen dünyayı tek başına filtreliyordu. İleride sunucu grup erişimi açıldığında eski yayımlı istemcileri de korumak için grup işlemleri ayrı yetki denetimli RPC üzerinden tasarlanmalı. Mevcut doğrudan tablo politikaları kişisel kapsamla sınırlı. Operasyon satırının saldıran oyuncu metni hesap ataması için kullanılamaz. Arşivlenmiş grup ve süresi bitmiş paket için okuma matrisi ürün onayı bekliyor.

## Ürün kararı — bireysel operasyon ve Ekip Ruhu operasyonu

Bireysel Yönetim'de Pro kullanıcı dost oyuncuların koordinat ve asker sayılarını kendisi toplar, kendi özel alanına girer, planı hazırlar ve görevleri veya WhatsApp görsellerini kendisi dağıtır. Kişisel kaydın owner_id alanı bu işi yapan uygulama hesabıdır. Ordunun oyun içinde başka bir oyuncuya ait olması, o oyuncuya kayıt erişimi veya panel görevi vermez.

Ekip Ruhu'nda Ekip Ruhu Pro sahibi kurucu grup oluşturup üyeleri davet eder. Üye kendi grup ordusunu girer; kurucu bu grubun üyelerince girilen ordularla plan yapar ve görevleri ilgili üye hesaplarına atar. Üye kendi panelinde yalnız kendisine atanan görevleri okur. Ek grup planlama yetkisi olmayan Pro üye ile ücretsiz üyenin grup görünümü aynıdır. Bireysel Pro üyelik grup planlama yetkisi sağlamaz. Bireysel kayıtlar ile grup kayıtları otomatik paylaşılmaz. Abonelik bitişi ve kapalı grup arşivinin okuma kuralları bu açıklamayla karara bağlanmadı.

## 27.1 — Aktif grupta görev oluşturma ve kişisel görev listesi

Test DB üzerinde sql/027_1_grup_gorevleri.sql uygulandı. Mevcut kişisel operasyonların ataması boş kalır. Grup ve yaratıcı kimliği sunucudan gelir, atanan hesap aynı grubun üyesi olmalıdır. Görev oluşturma mevcut grup_planlama_hakki denetimini kullanır. Üyenin liste RPC’si yalnız kendi hesabına atanmış aktif grup görevlerini döndürür. Üyelik sona erdiğinde işlem geçmişini korumak için görev satırı kalır ve atama boşalır; yeniden katılım eski görevi açmaz. Kapalı/aboneliği bitmiş gruplar için ayrı arşiv okuma kararı bekliyor.

Gerçek test DB üzerinde SQL rol/JWT simülasyonu: aynı oyun adıyla farklı hesaplara atama, Free ve planlama izinsiz Pro hesabının yalnız kendi görevini okuması ve yazma reddi, grup dışı hedef reddi, anon RPC izinleri, kişisel sorguda grup operasyonlarının gizlenmesi ve üyeliğe yeniden katılım testi geçti. Test verileri geri alındı. Commit sonrası ayrı DB oturumlarında 26.4 ve 27.1 regresyonları geçti. Grup ordu girişi, planlayıcının ordu listesi ve portal arayüzü sonraki işlerdir.

## 27.2 — Aktif grupta üye ordusu ve planlayıcı listesi

Test DB üzerinde sql/027_2_grup_ordulari.sql uygulandı. Aktif grubun profilli üyesi kendi ordusunu ekleyebilir, okuyabilir ve düzenleyebilir. Dünya ve sahip sunucudan belirlenir. Geçerli grup planlama hakkı, aynı gruptaki mevcut üyelerin ordularını okumaya izin verir. Kişisel Pro tek başına erişimi genişletmez. Üyelik sona erdiğinde ilgili ordular aktif listeden çıkar; satırlar ve geçmiş korunur. Kapalı ve aboneliği sona ermiş gruplar aktif RPC kapsamı dışında, arşiv okuma kuralları daha sonra kararlaştırılacak. Silme ve portal arayüzü bu aşamada eklenmedi.

Gerçek test DB üzerinde 27.2 rol/JWT kontrolleri geçti: ücretsiz yazma ve kendi listesini okuma, kişisel Pro izni sınırı, planlayıcı listesi, başka üyeye yazma reddi, kişisel kayıt ve diğer dünya/grup izolasyonu, istemci sahipliği reddi, kapsamlı geçmiş, üyelik bitişi, kapatma ve abonelik bitişi. 26.4 ve 27.1 regresyonları da geçti. SQL test verileri geri alındı.

## Ekip Ruhu portalı — çalışma sürüyor

027_3 ekip listeleme ve yetkili üye listeleme SQL dosyası ile native-team.js taslağı hazırlandı, test DB'ye uygulanmadı. Ekran entegrasyonu, ordu düzenleme, doğru kabile askerleri ve planlama formu eksik. İki hesaplı tarayıcı testi yapılmadı. Normal kullanıcı portal girişi güvenlik doğrulanana kadar kapalı tutuldu. Dosyalar yerel çalışma ağacında commit edilmeden duruyor.

## Ekip Ruhu yerel portal bağlantısı — devam ediyor

027_3 ekiplerim ve grup_planlama_uyeleri RPC'leri test veritabanına uygulandı. Yerel portalda üye oturumu, grup seçimi, ordu kayıt/düzenleme, üyenin görevleri ve yetkili görev atama taslağı bağlandı. JavaScript sözdizimi ve mevcut Node testleri başarılı. İki gerçek hesapla tarayıcı testi henüz yapılmadı; görev planlama formu süre/hız ve zamanları elle alıyor. Bu aşama tamamlandı olarak değerlendirilmemeli. Ortak portalın üretim ortamında oyuncu girişi kapalı kalıyor.

## 2026-12-06 — Ekip Ruhu ilk uçtan uca yerel tarayıcı testi

- Europe 11 / Ekip Ruhu Deneme grubunda iki gerçek test hesabı kullanıldı. Test Üye kendi ordusunu (21|22, 80 Lejyoner) portalda oluşturdu, 95 Lejyoner olarak düzenledi. Yetkili bağlantısını açtığında yalnız kendi ordusunu gördü. Yönetici aynı grupta üyenin 95 Lejyonerlik ordusunu ve kendi 125 Lejyonerlik deneme ordusunu gördü.
- Yönetici, üyenin ordusunu seçerek Test Üye hesabına 30|31 hedefli deneme görevi atadı. Yönetici Görevlerim ekranında bu görev görünmedi. Test Üye Görevlerim ekranında yalnız kendisine atanmış görev; saldıran/hedef koordinatları, saldırı türü, yerel çıkış/varış saati, hız, süre ve not ile görüntülendi. Üyenin Bireysel Yönetim orduları boştu; grup ordusu kişisel listeye geçmedi.
- Görev ekranı UTC ham zaman yerine tarayıcının yerel tarih/saatini gösteriyor. `node --check` iki değişen JS dosyasında ve mevcut iki Node testi başarılı. Bunlar gerçek tarayıcı testidir; önceki SQL rol/JWT negatif testleri ayrı kayıtlarda duruyor. Test grubundaki iki ordu ve görev silinmedi; deneme verisi olarak kaldı.
- İlk akış yerelde çalışıyor. Görev planlama formunda hız, süre ve saatler elle giriliyor; hesaplama/çakışma denetimi, abonelik bitişi ve kapalı grup arşiv kuralları sonraki işler. Normal oyuncu girişi yalnız yerel hostta etkin; Vercel dağıtımı yapılmadı. Kod `test` dalında yerel commit `5f86c65` ile kaydedildi; GitHub'a push yapılmadı.

## 2026-12-06 — Grup yöneticisi görev kapsamı düzeltmesi

- Kullanıcı kuralı netleştirdi: grup kurucusu ve atadığı yöneticiler grup içindeki tüm operasyonları görür ve operasyon oluşturabilir. Yalnız aktif kişisel Pro'su olmayan yöneticiler, kurucunun üç ücretsiz yönetici kontenjanını tüketir; Pro üyeler yetkili olduklarında bu kotadan düşmez. Normal üye yalnız kendisine atanmış görevleri görür. Yönetici de kendi görevlerini ayrıca Görevlerim ekranından görebilir; tüm operasyonlar yetkili Operasyon Kurgu ekranında ayrı listelenir. Var olan bir görevi düzenleme arayüzü bu adımda yapılmadı.
- İlk uygulama, ücretsiz ve Pro yöneticileri aynı kontenjana saydı. Kullanıcı düzeltmesine göre migration kaynak dosyası revize edildi. Aktif Pro yöneticiler ücretsiz üç kotadan sayılmayacak; Pro sona ererse tekrar ücretsiz kota hesabına dönecek. Test DB'deki migration revizyonu henüz uygulanmadı; uygulamadan önce yeniden dry-run ve kapsamlı rollback testi yapılacak.
- `sql/tests/027_4_yonetici_gorev_gorunumu.sql` test DB'de ROLLBACK ile geçti: kurucu tüm görevleri, ücretsiz atanan yönetici kendisine atanmamış görevi dahil tümünü gördü; Görevlerim yalnız kendi görevini verdi; başka grup ve yetkisiz üye toplu listeyi alamadı; Pro'ya geçiş kota yerini boşaltmadı; yetki geri alma toplu erişimi kapattı; dolu kota yeni yetkiyi reddetti. Gerçek dört yönetici hesabıyla eşzamanlı 3/4 testi yapılmadı.
- Portalda yetkisiz üye Operasyon Kurgu ekranında yalnız “Grup planlama yetkisi gerekli” mesajını gördü. Kurucu/yetkili tarayıcı görünümü son doğrulamayı bekliyor. Kod `test` yerel dalında, push veya Vercel dağıtımı yapılmadı.

## 2026-12-06 — Pro yönetici kota düzeltmesi tamamlandı

- Kullanıcı üç kişilik sınırın yalnız ücretsiz yetki verilen üyeler için olduğunu açıkladı. Aktif kişisel Pro olan üye sırf Pro olduğu için yetki kazanmaz; kurucunun verdiği grup yetkisiyle yönetici olur ve ücretsiz üçlü kotadan düşmez. Pro olmayan yetkililer kotayı tüketir. Pro etkinleşince ücretsiz kota işareti kalkar, yönetici yetkisi kalır. Pro bitişinde işaret kendiliğinden geri gelmez; kurucunun yeniden yetki vermesi gerekir (önceden kabul edilen rezervasyon davranışı).
- `027_4_yonetici_gorev_gorunumu.sql` bu kuralla test DB'de yeniden uygulandı. `027_4_yonetici_gorev_gorunumu.sql` ROLLBACK testi geçti: ücretsiz yönetici ve Pro yöneticinin toplu görev erişimi, yetkisiz üyeye ret, Pro etkinleşince kota işaretinin kalkması, yetki geri alımı, sıfır ücretsiz kotada Pro yöneticiye izin ve ücretsiz üyeye ret. Kalıcı test verisi değişmedi. Gerçek 3 ücretsiz + çok sayıda Pro + 4. ücretsiz kullanıcı testi için ek profiller kurulmadı; kota sorgusu bu sınırı uygular.
- Kurucunun Operasyon Kurgu ekranında üyenin görevini “Tüm operasyonlar” bölümünde gördüğü gerçek tarayıcıda doğrulandı. Yerel JS sözdizimi kontrolü başarılı. Vercel yayını ve GitHub push yapılmadı.

## 2026-12-06 — Kurucu yönetici atama paneli

- `027_5_yonetici_paneli.sql` test DB'ye uygulandı. `grup_yonetim_uyeleri` yalnız açık grubun kurucusuna üye adı, yönetici yetkisi ve aktif kişisel Pro durumunu döndürür; anon EXECUTE kapalı. Yetki verme/geri alma mevcut `grup_planlama_izni_ver` RPC'sini kullanır; kota ve aktif grup kontrolleri sunucudadır.
- Yerel Birlik Üyeleri sayfası kurucuya üyeleri, ücretsiz yönetici hakkı sayısını ve “Yönetici yap / Yetkiyi kaldır” düğmelerini gösterir. Gerçek kurucu hesabında iki üye ve 0/3 sayaç tarayıcıda görüldü. Yetki düğmesine basılmadı; kalıcı yetki değişikliği yapılmadı. Yetkisiz hesabın panel görünümü ayrıca tarayıcıda sınanmadı; RPC kurucu koşuluyla boş döner.
- Kod yalnız yerel `test` dalında. GitHub push/Vercel yayını yok. Davet ve grup oluşturma arayüzleri sonraki aşama.

## 2026-12-06 — Grup oluşturma ve davet ekranı

- Ekip Ruhu Panelim sayfasına mevcut grupları seçme, grup oluşturma ve davet koduyla katılma formları bağlandı. Kurucu için davet oluşturma, durum/kullanım/süre listesini görme ve daveti iptal etme kontrolleri eklendi. Tek seferlik davet kodu yalnız oluşturma cevabından ekranda gösterilir; depoya veya tarayıcı kalıcı belleğine yazılmaz. İlgili mevcut sunucu RPC'leri kullanılır, yeni DB migration gerekmedi.
- Yönetici hesabında yerel tarayıcıda mevcut grubun seçimi, davet oluşturma formu ve boş davet listesi görüldü. Yeni grup, davet veya üyelik oluşturulmadı; yazma akışlarının tarayıcı doğrulaması bekliyor. Formların sözdizimi kontrolü yapıldı. Test dalında yerel çalışma, GitHub push/Vercel yayını yok.
- Takip testi: kurucu panelinden test daveti oluşturuldu, listede göründü, iptal edildi ve durum `revoked` doğrulandı. İptal edilmiş kodla katılım denendi; portal “Davet bağlantısı iptal edilmiş” yanıtı verdi ve üyelik yaratılmadı. Geçici davet kodu artık geçersizdir.
- Geçerli katılım: test2@ahirtools.com hesabına eksik `profiller` kaydı `oyuncu` rolüyle eklendi; parola veya ek yetki verilmedi. Kurucu tek kullanımlık davet oluşturdu. Test2 yerel portalda kodla katıldı ve “Gruba katıldın” gördü. Test DB salt okunur doğrulaması: Test2 `role=member`, `can_plan=false`, davet `used_count/max_uses=1/1`. Geçerli test daveti bir kullanımdan sonra tükendi; kişisel Pro veya yönetici yetkisi verilmedi.

## 2026-12-06 — Test2 ordu girişi ve yetkili görev ataması (yerel tarayıcı)

- `test2@ahirtools.com` üyesi yerel portalda `Ekip Ruhu Deneme` grubuna Test2 Grup Köyü (31|32), 125 Lejyoner kaydetti. “Ordularım” ekranında kayıt başarıyla göründü. “Görevlerim” ekranında henüz kendisine atanmış görev yoktu.
- Kurucu/yetkili oturumunda yetkili grup orduları ekranı Test2, Test Üye ve kurucu ordularını birlikte gösterdi. Form Test2 ordusundan Test2 üyeyi otomatik seçti.
- Yerel test için Test2’ye `Test Hedef` (40|41) hedefli, 7 asker hızında, 01:30 süreli ve 2026-12-07 12:00–13:30 yerel zamanlı görev atandı. Yetkili Operasyon Kurgu ekranında görev “Atanan: Test2” olarak göründü. Bu veriler test ortamında bırakıldı.
- Son uçtan uca kontrol: Test2 oturumuna dönüp yalnız bu görevin kendi Görevlerim ekranında göründüğünü ve kişisel ordu ekranının grup kaydını göstermediğini doğrula. Yerel Vercel yayını/GitHub push yapılmadı.
- Son E2E kontrolü tamamlandı: Test2 hesabı Görevlerim ekranında yalnız kendisine atanan “Test Hedef” görevini gördü; Test Üye’nin farklı görevi görünmedi. Test2’nin Bireysel Yönetim > Ordular sayfası “Kayıtlı ordu bulunamadı” gösterdi; grup ordusu bireysel alana sızmadı. İlk Ekip Ruhu ordu → yetkili planlama/atama → üyeye özel görev zinciri yerel tarayıcıda tamamlandı.
- Ek kontrol: Test2 kendi `Test2 Grup Köyü` kaydını “Düzenle” üzerinden 125'ten 126 Lejyonere güncelledi; ekran “Ordu kaydedildi” bildirimi ve yeni sayıyı gösterdi. Üye kendi grup ordusunu ekleyip düzenleyebiliyor.
## 2026-12-06 — Ekip Ruhu planlayıcısı için mimari gereksinim

- Kullanıcı, Ekip Ruhu operasyon planlayıcısının Bireysel Yönetim > Operasyon Kurgu ekranındaki kapsamlı arayüz ve akışın ikizi olmasını istedi: hedef/ordu odaklı iki mod, çoklu seçim, sıralama, ince ayar, zamanlama ve operasyon özeti.
- İki planlayıcı aynı sunum/hesaplama davranışını paylaşmalı; kayıtlar, sorgu kapsamı ve yetkilendirme tamamen ayrı kalmalı. Ekip Ruhu üyelerinin grup orduları ve yetkili planlayıcılar kullanılmalı; grup görevleri yalnızca `grup_gorevi_olustur` RPC'siyle atanmalı. Bireysel tablolar/RPC'ler grup ekranında kullanılmamalı.
- Yerel kodda bu gereksinimi karşılamayan daha basit bir grup görev formu ve seyahat önizlemesi üzerinde henüz commit edilmemiş deneme değişiklikleri var. Bu form nihai çözüm sayılmıyor; tam planlayıcıya geçiş öncesi yeniden düzenlenecek. DB'ye yeni yazma veya canlıya dağıtım yapılmadı.
- Bireysel akış rakip/istihbarat kayıtlarını kullanıyor; Ekip Ruhu için aynı hedef seçimi akışının grup kapsamındaki veri kaynağı henüz belirlenip uygulanmadı. Tam ikiz planlayıcı tamamlandı olarak raporlanmamalı.
- Takip geliştirmesi: üyenin kendi görevleri ve yetkilinin tüm grup görevleri, Operasyon Kurgu tablosuna benzer sütunlu/sağa kaydırılabilir tabloda gösterilecek şekilde `native-team.js` güncellendi. Okuma yine `grup_gorevlerim` / `grup_gorevleri_yetkili` RPC'lerinden; kişisel operasyon sorgusu eklenmedi. JS sözdizimi kontrolü geçti; veritabanına yazma yapılmadı.
- Yerel tarayıcı yenilemesinden sonra oturum ve dünya düğmeleri yüklenmemiş göründüğünden tablo gerçek oturumla doğrulanamadı. Tam iki modlu planlayıcı ve Ekip Ruhu Ordular / Arşiv / Rakipler ekranlarının mevcut bireysel arayüzlerle eşleştirilmesi hâlâ sırada. Bu adımdaki kod yerel `test` checkout'unda; commit/push/deploy yok.
- `node --check` portal modüllerinde ve `node --test` paketinde başarılı: 4/4 test geçti. Bunlar tarayıcı veya Supabase güvenlik testi yerine geçmez.

## 2026-12-06 — Ekip Ruhu ekran ikizleri (yerel test dalı)

- Ekip Ruhu Ordular, Ordularım/Ordu Ekle ve Ordu Arşivi sayfaları mevcut `native-army.js` tablo, sıralama, durum filtresi, asker detay kartı ve arşiv filtre/sayfalama yapısını kullanıyor. Grup arşivinde değişiklik snapshot tablosu da var. Üye yalnız kendi ordu satırlarını ve geçmişini görür; yetkili tüm üyeleri görür, sadece kendi ordusunu düzenleyip silebilir. Grup yazmaları `grup_ordusu_kaydet` / `grup_ordusu_sil` RPC'lerinden geçer; bireysel not takibi grup ekranında gizli.
- Grup Rakipler mevcut `native-rivals.js`; Grup Operasyon Kurgu mevcut `native-operation.js` iki modlu sihirbaz, hesaplama, görev tablosu ve düzenleme akışını grup RPC adaptörleriyle kullanıyor. Bireysel veri yolu kullanılmıyor; grup ekranında toplu görev silme kapalı. `app.js`, `native-team.js` ve `nav.js` cache sürümleri yükseltildi.
- `sql/027_6_ekip_hedefleri_ve_gorev_yonetimi.sql` TLS doğrulamalı `ahirtools-test` bağlantısıyla uygulandı. `sql/tests/027_6_ekip_hedefleri_ve_gorev_yonetimi.sql` ROLLBACK ile geçti: grup hedef/görev CRUD, üyenin sadece kendi ordu geçmişini görmesi, başka üyenin ordusunu silememesi, üyeye ait arşiv kaydı, anon erişiminin kapalılığı. Salt-okunur kontrolde anon EXECUTE kapalı, authenticated açık, deneme grubu sıfır.
- Yerel tarayıcıda kurucu oturumuyla aynı native ordu tablosunda üç grup ordusu, yetkiliye özel ordu satırı işlemleri, grup hedef ekranı, iki modlu Operasyon Kurgu ve altı kayıtlı değişiklik snapshot'ı görüldü. UI üzerinden kalıcı ekleme/silme yapılmadı.
- Son tarayıcı kontrolünde grup arşivi açıklaması yetkiye göre düzeltildi: kurucu için grup geçmişi, üye için kendi geçmişi. Ordu arşivi tablo ve satır sahipliği kontrolleri yerel oturumda doğrulandı.
- Ekip Ruhu menüsünde yinelenen eski Ordu Ekle bağlantısı kaldırıldı; Ordularım sayfası tek Ordu Ekle menüsü olarak adlandırıldı. Görevlerim, kendi `grup_gorevlerim` RPC sınırını koruyarak planlanan operasyon tablosunun sütun düzeni, filtre ve sıralama sunumuna yaklaştırıldı; kullanıcı ekranında görev düzenleme/silme sunulmuyor.
- Yerel tarayıcıda tek Ordu Ekle bağlantısı ve sayfa başlığı doğrulandı. Yönetici oturumunda Görevlerim tablosu 0/0 gösterdi; grupta başka üyeye atanmış görevler olmasına rağmen yönetici görev listesine sızmadı. Test üyesi oturumu bu turda yeniden denenmedi. JS ve paket testleri ayrıca çalıştırıldı.
- Yerel kontroller: değişen JS dosyalarında `node --check`, `node --test` (4/4) ve `git diff --check` geçti. Kod ve `PROJECT_STATUS.md` yerel `test` dalında; commit, push veya Vercel yayını yok.

## 2026-12-06 — Grup Travian hesabı ve köy eşleştirmesi

- Kullanıcı kararı: grup başına tek oyun dünyası; son günlük harita görüntüsü (yaklaşık 24 saat geriden) yeterli, canlı tarama yok. Travian oyuncu adı AhirTools hesap adı değildir ve sahiplik kanıtı olarak sunulmaz. Aynı oyun oyuncusu farklı gruplarda seçilebilir; aynı grupta tek üyeye bağlanır. Yetkili planlayıcı hatalı bağı kaldırabilir. AhirTools kayıt/kullanıcı adı değişikliği bu işin kapsamında değil.
- `sql/027_7_grup_harita_oyuncu_baglantisi.sql` `ahirtools-test` veritabanına uygulandı. En az 3 karakterli önekle en güncel hazır harita görüntüsünde oyuncu arama, üyenin bir grup oyuncusuna bağlanması, kendi köylerini görmesi, planlayıcının grup eşleşmelerini görüp kaldırması eklendi. Arama en fazla 20 sonuç döndürür; grup dışındaki bağlar birbirinden bağımsızdır.
- DB tetikleyicileri grup ordusunun oyuncu adını, köy adını ve kabilesini; görevde saldıran oyuncu adını haritadan türetir. Yalnızca bağlanmış oyuncunun harita köyüne ordu kaydını kabul eder; görev atanan üyenin hesabı ve ordu koordinatı eşleşmelidir. Sahiplik kaldırılınca eski ordu ve görev satırları korunur; yeni ordu kaydı/ataması için tekrar eşleşme gerekir. Grup üyeliği silinince eski görevde atanan kullanıcı alanı NULL olabilir; bu tarihî kaydı korumak için küçük `sql/027_8_gorev_uyesi_cikisi.sql` düzeltmesi uygulandı.
- `portal/assets/native-team.js` Panelim alanına oyuncu arama, eşleşme ve günlük harita köy listesini; grup yönetimi alanına eşleşme kaldırma akışını ekledi. Kullanıcıya harita güncelliği ve eşleşmenin doğrulanmış kimlik olmadığı açıklanıyor.
- `sql/tests/027_7_grup_harita_oyuncu_baglantisi.sql` ve ilişkili `027.1/2/4/6` güvenlik/iş akışı testleri TLS doğrulamalı test veritabanında geçti; tüm test fixture'ları `ROLLBACK` ile geri aldı. Kontroller: üç harf eşiği, oyuncu/köy listesi, aynı grupta tek sahip, farklı grup kapsamı, sahte koordinat ve saldıran adı reddi/türetilmesi, görev ataması, yetkisiz eşleşme kaldırma, yetki/kişisel görev ayrımı ve eşleşme kaldırma sonrası ordu/görevin korunması.
- Yerel panelim sayfasında oyuncu araması “Ali” öneki için sonuç, köy sayısı ve 2026-12-06 günlük harita tarihiyle doğrulandı. Kalıcı oyuncu eşleşmesi oluşturulmadı. `node --check` (native-team/native-army), `node --test` (4/4) ve son `git diff --check` doğrulanacak. Değişiklikler yalnız yerel `test` dalında; main, commit, push ve dağıtım değişmedi.

## 2026-12-07 — Ekip Ruhu Ordu Ekle: köy listesi ve toplu asker aktarımı

- Ordu Ekle sayfası, gruba bağlı Travian hesabının son günlük harita köylerini gösterir. Her köyde asker sayıları, TY ve tekil düzenleme/giriş düğmesi bulunur. Üyeler kendi grup ordularını yönetir; kişisel ordu tabloları kullanılmaz.
- Toplu yapıştırma, Travian asker tablosundaki tüm kabile birimlerini, casusları, reis/göçmen ve kahramanı okur. Bidi karakterleri ve Türkçe sayı biçimini normalize eder; harita köy adıyla tekil eşleştirme yapar, belirsiz/tekrarlı eşleşmeleri atlar ve kayıttan önce önizleme ister. Mevcut TY korunur. Eksik asker sütunları 0 olur; grup ordu geçmişi RPC akışıyla korunur.
- `sql/027_9_grup_ordulari_toplu_kaydet.sql` test veritabanına uygulanıp `027_7` güvenlik/regresyon testiyle ROLLBACK üzerinden doğrulandı; anon EXECUTE kapalı ve toplu işlem atomik. `tests/army-paste.test.js` ile yapıştırma ayrıştırması test edildi.
- Tarayıcı kontrolünde menüdeki `/ordularim/` rotasının `p-ekip-ruhu-ordularim` kimliği nedeniyle yeni köy görünümünü başlatmadığı görüldü. `native-team.js` artık iki eski/yeni sayfa kimliğini de yeni Ordu Ekle akışına yönlendiriyor. Yeniden yüklenen yerel tarayıcıda doğru Ordu Ekle başlığı ve (grupta henüz Travian hesabı bağlı olmadığı için) Panelim’den eşleştirme isteyen boş durum görüldü; konsolda hata yok.
- `node --check` ilgili JS dosyalarında geçti; `node --test` 8/8 geçti; `git diff --check` geçti. Kod `test` dalında; `main`, commit, push ve canlı yayın değişmedi. Kullanıcı kendi Travian eşleşmesini ve gerçek pano içeriğini yerel sayfada son kez deneyebilir; bu çalışmada hiçbir yeni eşleşme veya asker verisi kaydedilmedi.
- Kullanıcı geri bildirimi sonrası toplu aktarım sadeleştirildi: yapıştırınca otomatik ayrıştırma ve harita eşleşmesi çalışır; kontrol başarılıysa tik ve tek `Kaydet` düğmesi görünür. Kaydetme sonrası köy tablosu yenilenir, kısa başarı metni gösterilir ve modal kendiliğinden kapanır. Önizlemeyi oluştur, ek tablo incelemesi ve kaydetme sonrası alert adımları kaldırıldı. Eşleşmeyen satırlar uyarı olarak listelenir; eşleşenler tek kaydetme ile yazılır.
- Kullanıcının `22023: Geçersiz ordu bilgileri` hatasının kök nedeni bulundu: `grup_harita_koylerim` köy adını ve koordinatları döndürüyor, fakat `player_name` döndürmüyor. UI bu nedenle kaydetme payload'ında `kullanici_adi` alanını boş bırakıyordu; SQL'in doğru temel alan denetimi reddediyordu. Panelim'den dönen bağlı oyuncu adını köy kayıtlarına ekliyoruz; hem tekil asker girişi hem toplu aktarım artık bu alanı alır. Sahiplik/harita doğrulaması korunuyor, yeni DB migration gerekmiyor.
- Aktarım penceresi ortalanmış, en fazla 560px genişlikte ve 160px metin kutuludur; arka plan tablo görünür kalır. Kaydetme hatasında Supabase mesajı, hata kodu, detay ve ipucu (varsa) kullanıcıya gösterilir. Bu oturumdaki tarayıcı yeniden yükleme sonrası oturumsuz olduğundan gerçek kaydetme denemesi tekrarlanamadı; payload eşleştirmesi için birim testi eklendi.

## 2026-12-07 — Ekip Ruhu ordu paylaşımı ve planlama rolleri

- Kullanıcı kararı: Üye Ordu Ekle ekranında bütün harita köylerini görür; her köyü yöneticilerle bir kez paylaşmayı seçer ve sonraki asker güncellemeleri bu tercihi korur. Yetkili görünümü yalnız paylaşılmış ve en az bir asker içeren köyleri alır. Paylaşılmayan ordu planlamaya giremez.
- `sql/027_10_ordu_paylasimi_ve_roller.sql` hazırlandı. `grup_ordularim` üyenin, planlama yetkisi olsa da, tüm köylerini döndürür; `grup_ordulari` yetkili listesinde yalnız paylaşılan ve sıfır olmayan orduları döndürür. Ordu silme, paylaşım ve üye rol tercihleri sahip RPC'lerinden geçer; yönetici rol düzeltmesi ayrıca planlama yetkisine ve görünür orduya bağlıdır. Grup görev tetikleyicisi paylaşımsız, boş veya saldırı rolünde olmayan orduyla yeni görev atanmasını reddeder.
- Saldırı puanı birim sayısı × temel saldırı puanı toplamıdır. Savunma puanı piyade ve süvari savunma toplamlarının ortalamasıdır. Casus, göçmen ve kahraman rol puanına girmez; ordu tablosunda kayıtlı kalır. Üye ve yönetici tercihleri otomatik rolün üstünde saklanır; sonraki asker aktarımı tercihleri ezmez. Yönetici tercihini temizlerse üye tercihi, o da yoksa yeni otomatik rol uygulanır. Sayısal kaynak `troops-data.js` T4.6 modelidir.
- Ordu Ekle köy tablosuna paylaşım kutusu, rol seçimi ve birim simgeleri eklendi. Yönetici orduları görünümünde saldırı/savunma işaretleri ve yönetici rol seçimi var. Operasyon Kurgu veri adaptörü yalnız saldırı rolündeki paylaşılmış orduları seçime geçirir. `native-team.js`/`native-army.js` ve yükleyici cache sürümleri yükseltildi.
- `sql/tests/027_10_ordu_paylasimi_ve_roller.sql` rollback güvenlik testi eklendi; eski `027_1/2/4/6/7` SQL test fikstürleri paylaşım/saldırı şartına uyarlandı.
- `node --check` değişen JavaScript dosyalarında ve `node --test tests/*.test.js` (9/9) başarılı; `git diff --check` temiz. SQL migration ve rollback SQL testleri bu oturumda test veritabanında çalıştırılmadı; Supabase veritabanı parolası/profile dosyası depodan bağımsız kullanıcı alanında görünmüyor, psql yolu da beklenen yerde mevcut değil. Supabase SQL editörü açıldığında oturum açılması bekleniyor.
- Bu not yazıldığında değişiklikler yerel `test` dalında hazırlıktaydı ve migration uygulanmamıştı. Sonraki 2026-12-07 doğrulama bölümü migration'ın test DB'ye uygulanmış güncel durumunu kaydeder.

## 2026-12-07 — Ordu paylaşımı migration ve güvenlik doğrulaması

- `sql/027_10_ordu_paylasimi_ve_roller.sql` yalnızca `ahirtools-test` (`uugkawqalmdjovzgyrkn`) SQL Editor'ünde uygulandı; Supabase uyarısında yeni referans tablosu için RLS etkinleştirilerek çalıştırıldı. Son kontrolde `ordular` ve `ekip_ordu_birim_istatistikleri` için RLS açık, yeni yedi `ekip_*` kolonu mevcut, paylaşım/rol RPC'leri `anon` için kapalı ve `authenticated` için açık, rol hesaplayıcı doğrudan çağrılamaz durumda doğrulandı.
- İlk `027_10` rollback testi görev eklerken `grup_gorevi_harita_dogrula` içindeki eski regex sözdizimini yakaladı. `sql/027_11_gorev_koordinat_regex.sql` ile koordinat eşleştirmesi güvenli karakter sınıflarına çevrilip aynı test tekrar çalıştırıldı ve geçti. Test fixture'ı `ROLLBACK` sonrası temiz: `027.10 Ordu paylaşımı` adlı grup kalmadı.
- `sql/tests/027_10_ordu_paylasimi_ve_roller.sql`: otomatik saldırı/savunma rolü, üyenin tüm köyleri, yetkilinin yalnız paylaşılan ve dolu orduları, rol önceliği ve güncellemede tercihin korunması, yetkisiz rol yazımı, planlayıcı üyenin kendi tam listesi, görev atama ve paylaşım kapatılınca erişimin kesilmesi doğrulandı. SQL editöründe başarılı; fixture'lar rollback edildi.
- `node --check` (native-team/native-army/app), `node --test tests/*.test.js` (9/9) ve `git diff --check` geçti. Diğer değiştirilmiş 027.x SQL regresyon fixture'ları henüz yeniden çalıştırılmadı.
- Yerel Ordu Ekle sayfası 21 köyü gösterdi; sayfa yenilenince yerel portal oturumu kapandığı için yeni paylaşım kontrolleri ve iki hesaplı uçtan uca ekran testi tamamlanamadı. Bunun için test üyesi ve yetkili hesapla yerel portala yeniden giriş gerekir. Supabase test DB migration'ı uygulanmış ve doğrulanmıştır.
- Branch `test` kaldı. `main`, GitHub commit/push ve Vercel deploy değişmedi.

## 2026-12-07 — Ordu Ekle tablo sıkıştırma ve tahıl sıralaması

- `portal/assets/native-army.js` içindeki Ekip Ruhu köy tablosuna sabit ve dar kolon ölçüleri, küçültülmüş ikon/boşluklar, dar durum etiketleri ve iki satıra bölünmüş paylaşım/rol başlıkları eklendi. Dar ekranlarda tablo kendi içinde kaydırmalı kalır; masaüstü yatay taşmasını azaltmak hedeflendi.
- Köy listesine harita sırası ve temel birlik tahıl tüketimi artan/azalan sıralama seçenekleri eklendi. Hesap `troops-data.js` birim başına tahıl (`u`) değerlerini kullanır; kahraman tüketimi veri modelinde olmadığı için toplamın dışında tutulur. Rol seçenekleri daha kısa etiketlendi.
- `native-army.js` önbellek sürümü 18'e yükseltildi. Yerel 600px önizlemede sıralama menüsü ve sıkıştırılmış tablo açıldı; bu genişlik dar ekran olduğundan yatay tablo kaydırması sürüyor. Kullanıcının 1900px masaüstü görünümünde son görsel kontrolü, Chrome otomasyonunun URL güvenlik doğrulamasını yapamaması nedeniyle tamamlanamadı. Otomatik test çalıştırılmadı.
- Yalnız `test` dalı; main, commit/push ve deploy değişmedi.

## 2026-12-07 — Ekip Ruhu Panelim profil özeti ve Travian bağlantısını ayırma

- Panelim’de 21 köyü tek tek sıralayan görünüm, günlük harita verisinden üretilen kompakt Travian profil kartıyla değiştirildi: oyuncu, dünya ve harita tarihi; halk, birlik, toplam nüfus ve köy sayısı gösterilir.
- Üye kendi Travian hesabını gruptan ayırabilir. Yeni grup_harita_baglantimi_kaldir(uuid) RPC’si sadece çağıranın aktif grup üyeliğinde çalışır; eski ordu/görev kayıtlarını tutar, o üyeye ait ordu paylaşımını kapatır ve yönetici rol geçersiz kılmalarını sıfırlar. anon erişimi kapalı, authenticated erişimi açık.
- sql/027_12_ekip_travian_hesabi_ayirma.sql yalnızca ahirtools-test (uugkawqalmdjovzgyrkn) SQL Editor’ünde başarıyla uygulandı. Aynı editörde sorgu seçimi karışıklığı nedeniyle ayrıca yetki sorgusu teyit edilemedi; fonksiyonun fiilen çağrılması için rollback güvenlik fixture’ı henüz çalıştırılmadı.
- native-team.js önbellek sürümü app.js içinde 19’a yükseltildi. Mevcut Chrome yönetici oturumunda yenileme sonrası profil kartı görüldü: Galyalı, TÜRK., 16.493 nüfus ve 21 köy. Hesap ayırma düğmesi ekranda doğrulandı; gerçek ayırma işlemi yapılmadı.
- node --check native-team.js and app.js, git diff --check passed. Rollback security fixture passed; fixture group count is 0 after ROLLBACK. test branch only; no commit/push/deploy.

## 2026-12-07 — Birlik Üyeleri kimlik sütunları

- Birlik üyeleri görünümündeki birleştirilmiş oyuncu/hesap alanı ayrıldı: Travian kullanıcı adı, AhirTools kullanıcı adı, halk/kabile ve Travian birliği artık ayrı sütunlarda. Nüfus, köy sayısı, üyelik düzeyi, grup rolü ve kurucunun yetki kontrolü korunuyor; dar ekranlarda tablo kendi içinde yatay kayıyor.
- Yeni `AhirTools kullanıcı adı` mevcut `profiller.kullanici_adi` alanından geliyor. Bu değer sistem hesabına ait; Travian oyuncu adı ve oyun içi birlik bilgisi ayrı gösteriliyor. `native-team.js` önbellek anahtarı `app.js` içinde v21'e yükseltildi.
- Kayıt sırasında kullanıcı adı seçme isteği ürün gereksinimi olarak kaydedildi. Mevcut profiller tablosunda `kullanici_adi` zorunlu ve benzersiz; fakat portalda hesap oluşturma akışı ve Auth'tan profil üreten trigger yok. AGENTS.md gereği normal kullanıcı kaydı/girişi, güvenlik matrisi doğrulanmadan açılmayacak. Bu yüzden bu adımda public signup etkinleştirilmedi; güvenli kayıt akışı ayrı güvenlik işi olarak sırada.
- Bu değişiklik için otomatik test çalıştırılmadı. Uygulama `test` dalındaki çalışma ağacında; main, commit/push ve deploy değiştirilmedi.

## 2026-12-08 — Birlik Üyeleri başlık ve hizalama rötuşu

- Uzun sütun başlıkları iki satıra bölündü (`Travian / kullanıcı adı`, `AhirTools / kullanıcı adı`, `Travian / birliği`); `Halk / kabile` yerine `Kabile` kullanılıyor.
- Travian kullanıcı adı sütunu sola hizalı kaldı. Diğer başlıklar ve satır hücreleri ortalandı; sayı sütunlarındaki sağ hizalama kaldırıldı. `native-team.js` önbellek anahtarı `app.js` içinde v22 yapıldı.
- Otomatik test ve tarayıcı önizlemesi çalıştırılmadı. Değişiklikler test dalındaki çalışma ağacında; main, commit/push ve deploy değiştirilmedi.

## 2026-12-08 — Ekip Ruhu kişisel ordu geçmişi

- Ordu Ekle sayfasının altına oyuncunun kendi geçmişini gösteren bölüm eklendi. Zaman, köy/koordinat, işlem türü ve o kayıttaki sıfırdan büyük asker sayıları listelenir; artış/azalış hesabı yapılmaz. Kayıt sırası en yeniden eskiyedir.
- `sql/027_14_ekip_kendi_ordu_gecmisi.sql` yalnızca `ahirtools-test` (`uugkawqalmdjovzgyrkn`) projesine uygulandı. Yeni `grup_kendi_ordu_gecmisi(uuid)` RPC'si yalnızca oturum açmış üyenin aynı gruptaki `owner_id=auth.uid()` geçmişini döndürür; kurucu/yönetici rolü başka üyelerin geçmişini açmaz. Anon EXECUTE kapalı, authenticated açık.
- `sql/tests/027_14_ekip_kendi_ordu_gecmisi.sql` rollback senaryosu Supabase SQL Editor'de geçti: üye ve planlayıcı yalnız kendi geçmişini gördü, başka grup sonucu dönmedi. Son kontrolde RPC mevcut ve yetkiler doğru; rollback fixture grubu 0. Test tablosu değişikliği kalıcı değil.
- `native-team.js` cache sürümü app.js içinde v23'e çıkarıldı; iki JavaScript dosyasında `node --check` geçti. Yerel tarayıcıda Ordu Ekle rotası açıldı ancak bu tarayıcı oturumu girişsizdi; yeni panel kullanıcı verisiyle görsel olarak doğrulanamadı. Commit/push/deploy yapılmadı; yalnız test dalı çalışma ağacı hedeflendi.

## 2026-12-08 — Ordu Ekle kişisel geçmiş bölümünü geri alma

- Kullanıcı kararıyla Ordu Ekle'deki `Kendi ordu geçmişim` paneli ve çağrısı kaldırıldı. `native-team.js` cache anahtarı app.js içinde v24'e çıkarıldı.
- `sql/027_15_ekip_kendi_ordu_gecmisini_kaldir.sql` ahirtools-test projesine uygulandı; yalnızca öz geçmiş RPC'sini kaldırdı. Salt okunur doğrulama: `grup_kendi_ordu_gecmisi(uuid)` yok, ortak Ordu Arşivi `grup_ordu_gecmisi(uuid)` duruyor. Geçmiş tablosu veya kayıtları silinmedi/değiştirilmedi.
- Özellik artık uygulanmış migration geçmişinde 027_14 (ekleme) ardından 027_15 (kaldırma) olarak izlenir. Commit/push/deploy yapılmadı.

## 2026-12-08 — Görevlerim operasyon listesi görünümü

- Ekip Ruhu Görevlerim tablosu, Operasyon Kurgu'daki planlanan operasyonların görsel hiyerarşisine göre yeniden düzenlendi: koyu başlık ve kart, sütun başlıklarında filtreler, oyuncu/köy ve hedef satırları, saldırı türü rozeti, bonus etiketleri, çıkış/varış saatleri ve atanma durumu.
- Yalnızca `grup_gorevlerim` tarafından mevcut kullanıcıya döndürülen görevler kullanılıyor; yönetici dahil görev sorgusu/erişim kapsamı değiştirilmedi. Düzenleme/silme kontrolleri Görevlerim'e eklenmedi.
- `native-team.js` cache anahtarı app.js içinde v25'e çıkarıldı. `node --check` geçti. Tarayıcıda yeni görsel kontrol yapılmadı; commit/push/deploy yok.

## 2026-12-08 — Görevlerim başlıkları ve filtre sadeleştirmesi

- Görevlerim tablosu başlıkları Planlanan Operasyon Listesi ile uyumlu büyük harfe, kompakt aralığa ve başlık tonuna çekildi. Hedef araması ve saldırı türü filtresi başlık satırında yan yana gösteriliyor.
- Görevlerim oyuncu kapsamlı olduğundan saldıran filtresi ve filtre mantığı kaldırıldı. Hedef ve saldırı türü filtreleri korundu.
- `native-team.js` önbellek anahtarı app.js içinde v26 oldu. JavaScript sözdizimi kontrolü geçti; yerel tarayıcı görsel kontrolü yapılmadı. Commit/push/deploy yok.

## 2026-12-08 — Görevlerim filtre başlığı sıkıştırması

- Saldırı türü etiketi ve seçimi yatay satırdan dikey düzene alındı; seçim kutusu genişliği sınırlandı. Bu sütunun başlık alanındaki yatay kullanımı azaldı.
- `native-team.js` cache anahtarı app.js içinde v27 yapıldı. Otomatik test ve tarayıcı önizlemesi çalıştırılmadı; sadece CSS/HTML yerleşimi değişti. Commit/push/deploy yok.

## 2026-12-08 — Ekip Ruhu Plan rolü: üç seçenek ve tek otomatik öneri

- Kullanıcı isteği: Ordu Ekle ve yetkili ordu görünümünde plan rolü sadece Saldırı, Savunma veya Hibrit olsun. Sistem asker puanlarıyla başlangıç rolünü otomatik hesaplasın; kullanıcı ve yetkili seçimleri elle değiştirebilsin.
- `sql/027_16_ekip_ordu_rolllerini_tekil_yap.sql` hazırlandı ve yalnız `ahirtools-test` (`uugkawqalmdjovzgyrkn`) projesinde çalıştırıldı. Otomatik puan eşitliğinde saldırı seçilir; böylece sistem aynı anda saldırı+savunma önermez. Önceki “Kapalı” tercihlerini aktif role çevirmemek için migration önkoşul denetimi eklendi. Uygulama öncesi 28 grup ordusunda kapalı üye/yönetici rolü yoktu; uygulama sonrasında eşit puan kontrolü saldırı, otomatik rolde çakışma 0, kapalı eski rol 0 olarak doğrulandı.
- `portal/assets/native-army.js`: üye ve yetkili seçimlerinde yalnız Saldırı/Savunma/Hibrit var. Sistem önerisi varsayılan seçili ve etiketli; kullanıcı “Sistem önerisine dön” ile kendi müdahalesini, yetkili de “Üye / sistem kararına dön” ile kendi müdahalesini kaldırabiliyor. Elle seçilen hibrit iki rol bayrağını da etkinleştiriyor. Asset cache anahtarı `native-army.js?v=19` yapıldı.
- SQL rollback güvenlik testine eşit puanın tek saldırı önerdiği ve hibrit üye rolünün kaydedildiği kontroller eklendi. Bu oturumda tam SQL rollback senaryosu çalıştırılmadı; test veritabanında salt okunur eşitlik/rol sayımı sorgusu çalıştırıldı. `node --check` ilgili JS dosyalarında ve `node --test tests/*.test.js` (9/9) geçti; `git diff --check` geçti.
- Yerel tarayıcı Ordu Ekle sayfası açıldı; yenileme sonrasında yerel oturum kapalı olduğundan yeni seçimlerin girişli ekranda görsel kontrolü yapılamadı. Yalnız `test` dalındaki mevcut çalışma ağacı değişti; önceden var olan diğer yerel değişiklikler korundu. Commit, push, main ve deploy işlemi yapılmadı.

## 2026-12-08 — Ekip Ruhu özel ordusunda düzenleme hatası

- Kullanıcı, paylaşılmamış mevcut orduyu düzenlerken `Group army not found` hatasını bildirdi. Kök neden: Ordu Ekle görünümü sahibin tüm ordularını listeliyor (`grup_ordularim`), ancak `groupScopedDb` güncelleme öncesi kaydı yalnızca yetkiliye açık `grup_ordulari` listesinden arıyordu. Paylaşılmayan/sıfır ordular bu ikinci listede yer almadığından kayıt hatalı biçimde bulunamıyordu.
- `portal/assets/native-team.js` güncelleme sırasında Ordu Ekle bağlamında `grup_ordularim` RPC’sinden kaydı arıyor ve `owner_id===account.id` koşulunu doğruluyor; diğer grup görünümlerinin mevcut kapsamı değişmiyor. Ekip Ruhu yükleyicileri için `native-team.js?v=28`, iç ordu modülü için `native-army.js?v=19` kullanılıyor.
- Yerel tarayıcıda görüntüdeki paylaşılmamış `2.Diğer Yarım` ordusunun düzenleme penceresi açıldı ve koordinat/asker değerleri yüklendi. Test amacıyla gerçek kayda kaydetme yapılmadı; sayfa yenilendikten sonra yerel tarayıcı oturumu kapandığı için güncelleme gönderimi doğrulanamadı.
- `node --check` (native-team/app), otomatik testler (9/9) ve `git diff --check` geçti. Çalışma yalnız `test` dalında; mevcut değişiklikler commit/push edilmedi, main ve deploy etkilenmedi.

## 2026-12-08 — Ordu düzenlemede RPC alan filtresi

- Kullanıcı, ilk `Group army not found` düzeltmesinden sonra `Geçersiz ordu alanları` hatası bildirdi. `grup_ordusu_kaydet` yalnız dokuz düzenlenebilir alanı kabul ederken arayüz tam grup satırını payload'a kopyalıyordu; `map_player_id`, rol/paylaşım alanları ve diğer sunucu alanları allowlist'i bozuyordu.
- `native-team.js` güncelleme payload'ı artık yalnız `kullanici_adi`, `koy_adi`, koordinatlar, `irk`, TY, güç puanı, asker verileri ve durum alanlarını içeriyor. Değişiklik formundan gelen değerler öncelikli; formun göndermediği izinli değerler mevcut sahip olunan kayıttan korunuyor. `native-team.js` önbellek sürümü `v29` yapıldı.
- `node --check` (native-team/app), `node --test tests/*.test.js` (9/9) ve `git diff --check` geçti. Bu turda doğrulanmış yerel giriş oturumu olmadığı için kaydetme RPC'sini tarayıcıdan tekrar çalıştırmadım; test kullanıcı ordusuna dokunulmadı. Değişiklikler yalnız `test` çalışma ağacında, commit/push/deploy yok.

## 2026-12-08 — Ekip Ruhu Panelim grup alanı tasarımı

- Panelim’de “Gruplarım” bölümü, Travian hesabı profil kartıyla uyumlu altın vurgulu bir kart düzenine alındı. Grup sayısı, seçili grup ve dünya bilgisi; grup yoksa açıklayıcı boş durum gösteriliyor.
- “Grup oluştur” ve “Gruba katıl” formları eşleşen ayrı eylem kartları olarak biçimlendirildi; alanlar mobil ekranda tek sütuna düşüyor. Mevcut grup seçimi ve form gönderim davranışları korundu.
- `native-team.js` önbellek anahtarı `app.js` içinde v30 yapıldı. `node --check` iki JS dosyasında, `node --test tests/*.test.js` (9/9) ve `git diff --check` geçti.
- Yerel Panelim rotası açıldı ancak bu tarayıcı yüzeyinde uygulama içeriği yüklenmediğinden yeni kartın görsel doğrulaması tamamlanamadı. Değişiklikler yalnız `test` dalındaki mevcut çalışma ağacında; commit/push/deploy yapılmadı.

## 2026-12-08 — Panelim kartları açık tema uyumu

- Kullanıcının açık tema görüntüsündeki düşük kontrast düzeltildi. Gruplarım, seçili grup ve oluştur/katıl kartları açık temada sıcak açık yüzey ve koyu okunaklı metin kullanıyor; koyu tema tasarımı korunuyor.
- Travian profil kartı ve istatistik kutuları da tema seçimine uyumlu hale getirildi; açık temada koyu yüzey nedeniyle kaybolan yazılar düzeltiliyor. Grup/form davranışları değişmedi.
- `native-team.js` cache anahtarı `app.js` içinde v31 oldu. Panelim yerel oturumda yüklendi; grup, Travian profili ve iki formun içerikleri erişilebilirlik ağacında doğrulandı. `node --check` geçti; otomatik testler 9/9 geçti; `git diff --check` temiz.
- Yalnız `test` dalının mevcut çalışma ağacı değişti; commit/push/deploy yapılmadı.

## 2026-12-08 — Ekip Ruhu yetkili ordular birleşik saldırı/savunma görünümü

- `Ordular (Yetkili)` tablosunda mevcut tek güç hücresi saldırı puanı olarak adlandırıldı ve yanına savunma gücü eklendi. İki değer de asker sayısı × temel birlik puanıyla hesaplanır; zırh/demirci bonusu uygulanmaz, casus ve göçmen katkısı dışarıda tutulur. Savunma değeri yaya/atlı savunma puanlarının ortalamasıdır; otomatik rol önerisinin hesabıyla uyumludur.
- Tablo üstüne `Tüm ordular / Saldırı orduları / Savunma orduları` filtresi eklendi. Hibrit rol iki ilgili filtrede de görünür. Etkin rol önceliği ve yöneticinin rolü düzeltme imkânı korunur. Yeni saldırı/savunma sütunlarında puanlar sıralanabilir; bireysel yönetim tablosu ve DB/RPC değişmedi.
- `native-army.js` cache sürümü v20, `native-team.js` v32 oldu. Üç JS dosyasında `node --check` geçti; mevcut test paketi 9/9 geçti; `git diff --check` temiz.
- Yerel IAB sayfası açıldı ancak bu oturumda hesap kontrolü devre dışı kaldığından rol filtresi ve puanlar kullanıcı verisiyle tarayıcıda gözle doğrulanamadı. Yalnız `test` dalındaki mevcut çalışma ağacı değişti; commit/push/deploy yok.

## 2026-12-08 — Yetkili ordu tablosu: tam sayı, hızlı filtre ve taşma

- Savunma gücü toplamı en yakın tam sayıya yuvarlanıyor; ekranda küsurat gösterilmiyor.
- Açılır rol seçimi yan yana üç düğmeye dönüştü: Tüm ordular, Saldırı orduları, Savunma orduları. Seçili durum `aria-pressed` ile erişilebilir biçimde işaretlenir; hibritler saldırı ve savunma filtrelerinin ikisinde de kalır.
- Yetkili ordu tablosuna sabit sütun ölçüleri ve iç yatay kaydırma eklendi; dar ekranlarda sayfanın tamamı sağa taşmak yerine tablo kendi kapsayıcısında kayar. Bu düzen yalnız Ekip Ruhu yetkili listesine uygulanır.
- `native-army.js` önbellek sürümü v21 oldu. `node --check` üç JS dosyasında, test paketi 9/9 ve `git diff --check` başarılı. Gerçek üye oturumu bu tarayıcı yüzeyinde mevcut olmadığından canlı tablo görünümü kullanıcı verisiyle gözle doğrulanamadı.
- Değişiklikler `test` dalındaki çalışma ağacında; commit/push/deploy yapılmadı.

## 2026-12-08 — Yetkili ordu tablosu puan/tarih sütunlarını sıkıştırma

- Saldırı gücü, Savunma gücü ve Son güncelleme başlıkları iki satıra alındı. Güncelleme tarihi ile saati ayrı satırlarda gösteriliyor.
- Yetkili görünümündeki puanlar bin üstünde `K`, milyon üstünde `M` ile kısaltılıyor; milyon ölçeğinde tek ondalık kullanılıyor (ör. `6,7M`). Hücre üzerinde tam puan değeri korunuyor. Sütun toplamı yaklaşık 980 px'e indirildi; küçük görünümde yatay kaydırma yalnızca tablo kapsayıcısında kalır.
- `native-army.js` cache sürümü v22 oldu. JS sözdizimi kontrolleri ve test paketi (9/9) geçti; `git diff --check` temiz. IAB tarayıcı oturumunda hesap içeriği yüklenmediği için görünüm kullanıcı ekranında doğrulanamadı.
- Yalnız `test` dalı çalışma ağacında değişiklik yapıldı; commit/push/deploy yok.

## 2026-12-08 — Yetkili ordular: ekle düğmesi, tür sütunu ve durum yönetimi

- `Ordu Ekle` düğmesi üst başlıktaki tek başına duran konumundan rol filtrelerinin yanına taşındı.
- `Tür` sütunundaki “Üye / sistem kararı” ve “Yönetici kararı” açıklamaları kaldırıldı. Yönetici geçersiz kıldığı rolü küçük geri-al düğmesiyle otomatik/üye kararına döndürebilir.
- Durum düğmesi, planlama yetkili kullanıcılar için paylaşılan grup ordularında da görünür. Akıncı01 satırlarının önceki kilit nedeni sahibi hesabın farklı olması ve arayüzün sadece `owner_id===account.id` satırlarını düzenlenebilir saymasıydı.
- Grup ordusu durum değişikliği için `sql/027_17_grup_ordusu_durum_yetkisi.sql` migration'ı eklendi. Sunucu tarafı yalnızca grup planlama yetkisini olan kişiye; gruptaki sahibin paylaşılmış, boş olmayan ordusunda `Aktif`/`Pasif` değiştirme yetkisi verir. Ordu içeriğini değiştirme yetkisi vermez.
- `native-army.js` önbellek sürümü v24, `native-team.js` v33 oldu. Supabase SQL editöründe hedef proje `ahirtools-test` olarak görüldü; dal etiketi `main / PRODUCTION` olduğundan migration henüz çalıştırılmadı. Bu veritabanı hedefinin bu test projesindeki varsayılan dal olduğu kullanıcı tarafından ayrıca doğrulanmalı.
- `native-army.js`, `native-team.js`, `app.js` sözdizimi kontrolleri ve `git diff --check` başarılı. Yetkili durum güncellemesi migration Supabase'e uygulanana kadar çalışmayacak. Yalnız `test` Git dalındaki çalışma ağacı değişti; commit/push/deploy yok.

## 2026-12-08 — Yetkili ordular: oyuncu/köy özetiyle dar tablo

- Yetkili ordu tablosunda ayrı Koord, Oyuncu, Köy ve TY sütunları tek bir Oyuncu / Köy hücresine birleştirildi. Hücrede beyaz oyuncu adı ve sarı TY aynı satırda; yeşil koordinat ikinci satırda; ev simgesiyle mavi köy adı üçüncü satırda gösterilir.
- 12 sütunlu görünüm için tablo ölçüleri, yükleniyor/boş/detay colspan değerleri ve sıralama başlığı güncellendi. Filtreler, güç değerleri, KP, Tür rol seçimi ve Aktif/Pasif alanı korunur.
- `native-army.js` önbellek sürümü v25 oldu. Üç JavaScript sözdizim kontrolü ve `git diff --check` başarılı. Tarayıcıda görünüm giriş gerektirdiği için bu turda doğrulanmadı.
- Önceki adımdaki durum değişikliği SQL migration'ı Supabase `ahirtools-test` projesinde `main / PRODUCTION` etiketi görüldüğü için hâlâ uygulanmadı; kullanıcı onayı bekliyor. Yalnız `test` Git dalındaki çalışma ağacı değişti; commit/push/deploy yok.

## 2026-12-08 — Yetkili ordu tablosu boşluklarını sıkıştırma ve durum hatası teşhisi

- Birleşik oyuncu/köy sütununda ve saldırı/savunma dışındaki dar sütunlarda gereksiz genişliği azaltmak için yetkili tabloya özel kompakt ölçüler eklendi; tablo geniş ekranlarda 1180 px ile sınırlandırılıyor, dar ekranda yatay kaydırma tablo kapsayıcısında kalıyor. Bireysel ordu ve arşiv tablolarının ölçüleri etkilenmiyor.
- Yerel tarayıcı görünümü doğrulanırken açık olan IAB ekranında eski ayrı Koord/Oyuncu/Köy sütunları görülüyordu. `native-army.js` önbellek anahtarı v26 yapıldı; birleşik düzenin sınıfı yalnız yetkili tabloya uygulanıyor.
- Aktif/Pasif hatasının nedeni doğrulandı: arayüz `grup_ordusu_durum_degistir(p_grup, p_ordu_id, p_durum)` RPC'sini çağırıyor; aynı parametre imzasındaki güvenli SQL fonksiyonu `sql/027_17_grup_ordusu_durum_yetkisi.sql` içinde var, ancak Supabase'teki şema önbelleği fonksiyonu bulamıyor. Önceki Supabase ekranında hedef `ahirtools-test`, dal `main / PRODUCTION` göründüğü ve test dalı olduğu doğrulanmadığı için migration veritabanına uygulanmadı. Uygun test dalında çalıştırılmalı; migration sonunda PostgREST şema yenilemesi bildirimi zaten var.
- `native-army.js`, `native-team.js`, `app.js` için `node --check` ve `git diff --check` başarılı. Bu turda DB değişikliği, commit, push veya yayın yapılmadı.
- Cache yenilemesinden sonra yerel sayfada birleşik `OYUNCU / KÖY` görünümü, saldırı/savunma puanları ve rol filtresi doğrulandı. İnceleme penceresi dar olduğundan tablo diğer sütunlara kendi yatay kaydırmasıyla erişiyor; geniş ekran görünümü bu oturumda ayrı bir fiziksel ölçüde kontrol edilemedi.

## 2026-12-08 — Yetkili ordu tablosu okunabilirlik düzeltmesi

- `Tür` başlığı ve rol seçimi kendi sütununa alındı; saldırı/savunma rolü artık aktif/pasif durum alanıyla karışmıyor. `Durum (Tümü)` filtresi ve satırdaki aktif/pasif düğmesi ayrı kaldı.
- Irk ve KP sütunları kesilmeyecek genişliğe çıkarıldı; `VAR`/`YOK`, tam kabile adı ve son sütundaki durum görünür. Başlık ve hücre yazıları yaklaşık bir punto büyütüldü.
- Rol denetimi ve durum hücresinin ölçüleri ayrıldı; tablo 1320 px içerik genişliğiyle kendi kapsayıcısında yatay kayar. Detay ve boş durum satırlarının sütun sayısı yeni yapıya göre güncellendi.
- `native-army.js` önbellek sürümü v23 oldu. Üç JS sözdizim kontrolü ve `git diff --check` başarılı. Korumalı tablo, sayfa yenilemesinden sonra oturumun girişsiz görünmesi nedeniyle tarayıcıda yeniden görsel doğrulanamadı.
- Değişiklikler `test` dalındaki çalışma ağacında; commit/push/deploy yok.

## 2026-12-08 — Durum RPC migrationı test veritabanında uygulandı

- Kullanıcının isteğiyle, DPAPI korumalı yerel bağlantı profili ve TLS `verify-full` kullanılarak yalnız `ahirtools-test` Supabase projesine bağlanıldı. Proje kimliği yerel test profiliyle eşleşmeden SQL çalıştırılmadı. Git çalışma dalı `test`; Git `main` dalında işlem yapılmadı.
- `sql/027_17_grup_ordusu_durum_yetkisi.sql` başarıyla çalıştırıldı. Değişiklik yalnız durum değiştirme RPC fonksiyonunu ve izinlerini tanımlar; kayıt satırlarına dokunmaz. Fonksiyon, çağrıda grup planlama yetkisini ve ordunun paylaşılan/boş olmayan grup ordusu olduğunu doğrular.
- Salt okunur doğrulama fonksiyon imzasını `grup_ordusu_durum_degistir(uuid,bigint,text)`, `SECURITY DEFINER` ve boş `search_path` ile teyit etti. `authenticated` çalıştırabilir; `anon` ve `PUBLIC` çalıştıramaz. Migration PostgREST için şema yenileme bildirimi gönderdi.
- `node --check` ve `git diff --check` bu kod değişikliği turunda başarılıydı; bu migration sonrası uygulama ekranında gerçek üyeyle Aktif/Pasif tıklama henüz doğrulanmadı. Yerel sayfa yenilenerek test edilebilir.

## 2026-12-08 — Yetkili ordular: rol ve ayrıntı tablosu sıkıştırma

- Yetkili ordu satırındaki yönetici rolü seçiminin altındaki geri al simgesi kaldırıldı; rol seçimi Saldırı/Savunma/Hibrit seçenekleriyle doğrudan çalışıyor.
- Ordu ayrıntısındaki asker tablosu yalnız bu sayfada kart genişliğine sabitlendi. Birim sütunları ırkın asker sayısına göre eşit paylaşılıyor; adlar satıra sarılıyor ve simgeler küçültülüyor, yatay kaydırma kapatıldı. Arşiv tablosunun görünümü değişmedi.
- Durum filtresi başlığı iki satır oldu (`Durum` ve seçili değer); seçenek etiketleri `Tümü / Aktif / Pasif` olarak kısaltıldı. Oyuncu/köy sütunu 190 px'ten 170 px'e indirildi; TY değeri sıfır dahil her durumda metin olarak gösteriliyor.
- `native-army.js` cache anahtarı v27 oldu. Üç JavaScript dosyasında `node --check` ve `git diff --check` başarılı. Gerçek üye oturumunda ayrıntı tablosunun görünümü bu turda henüz tarayıcıda doğrulanmadı.

## 2026-12-08 — Yönetici ordusu ve atamasız grup görevi

- Ekip Ruhu `Ordular (Yetkili)` içindeki yönetici `Ordu Ekle` ve düzenle işlemleri, üye kaydından ayrı `grup_ordusu_yonetici_kaydet` RPC'sine yönlendirildi. Koordinat son günlük harita görüntüsündeki köyle doğrulanır. Aynı harita oyuncusu gruptaki doğrulanmış Travian hesabına bağlıysa kayıt o üyenin `owner_id`'siyle yazılır/güncellenir ve üye ordu listesine yansır; bağlantı yoksa yalnız grup kapsamında `owner_id=NULL` olarak kalır.
- `ordular.owner_id` ile grup ordu geçmişindeki `owner_id` nullable oldu; yeni kontrol sahipsiz orduların yalnız grup kaydı olmasını şart koşar. RLS açık kalır. Yetkili ordu sorgusu sahipsiz, dolu ve paylaşılmış kayıtları yalnız planlayıcılara verir. Sahipsiz yönetici kayıtları için planlayıcı düzenleme ve durum değiştirme var; silme yalnız sahipsiz kayıtla sınırlı.
- Sahipsiz orduyla kurgulanan operasyon `atanan_uye_id=NULL` alır. Harita/ordu doğrulaması bu görevin gerçekten paylaşılan sahipsiz yönetici ordusunu kullandığını ve saldırı rolü olduğunu doğrular. Yetkili planlanan operasyon listesi görevi döndürür; `grup_gorevlerim` üye eşleşmesi gerektirdiğinden hiçbir üyenin görev kutusuna girmez. Yetkili listede “Yönetici planı · atama yok” etiketi bulunur.
- `sql/027_18_yonetici_ordu_ve_atamasiz_gorev.sql` TLS `verify-full` ile yerel test bağlantı profilinden yalnız `ahirtools-test` veritabanına uygulandı. Salt okunur doğrulama: iki owner kolonu nullable; ordu tablosunda RLS açık; sahipsiz grup kısıtı kurulu; yeni RPC `SECURITY DEFINER`, boş `search_path`, `authenticated` execute true / `anon` false; görev RPC izni ve harita trigger'ı mevcut.
- `node --check` `app.js`, `native-team.js`, `native-army.js`, `native-operation.js` dosyalarında ve `git diff --check` başarılı. Bu aşamada test paketi ve tarayıcı uçtan uca testi çalıştırılmadı; iki hesapla yerel akışın görsel ve davranış teyidi bekliyor. Değişiklikler yalnız `test` dalı çalışma ağacında; commit, push ve yayın yok.

## 2026-12-09 — Yönetici ordu kaydı: UUID düzeltmesi ve mevcut kaydı forma alma

- Kaydetme hatasının kaynağı grup_ordusu_harita_dogrula tetikleyicisinde doğrulanmış harita oyuncusunun integer player_id değerinin UUID user_id değişkenine okunmasıydı. Yeni sql/027_19_yonetici_mevcut_ordu_duzeltmesi.sql migration'ı bunları ayrı değişkenlere ayırıyor.
- Yetkili Ordu Ekle penceresinde, girilen koordinat mevcut listede yöneticiyle paylaşılmış bir orduya uyuyorsa asker sayıları, TY, KP, ırk ve birlik bilgisi forma yükleniyor. Paylaşılmamış üye ordusunu yönetici kaydetme RPC'si artık güncelleyemez; bu, üyenin paylaşım tercihine uyuyor. Yeni koordinata geçerken asker alanları sıfırlanıyor.
- native-army.js ve uygulama cache sürümü güncellendi. node --check (native-army.js, app.js) ve git diff --check başarılı; test paketi çalıştırılmadı.
- sql/027_19_yonetici_mevcut_ordu_duzeltmesi.sql yalnız Supabase ahirtools-test projesine uygulandı. Salt okunur doğrulama player_id için ayrı integer değişkenini, SECURITY DEFINER, boş search_path, authenticated execute=true, anon execute=false ve paylaşım korumasını teyit etti. RLS değiştirilmedi. Supabase projesinin kendi main / PRODUCTION etiketi var; AhirTools Git dalı test kaldı ve Git main dalına dokunulmadı.
- Yerel yönetici sayfası yenilenerek native-army.js?v=29 yüklendi. Mevcut paylaşılan (-128,104) köyü için 50.000 Kılıçlı bilgisi, oyuncu/köy/birlik bilgisi forma geldi. Aynı değerlerle kayıt denemesi başarılı oldu; asker sayıları ve güç aynı kaldı, yalnız son güncelleme zamanı yenilendi.
- node --check (native-army.js, native-team.js, app.js) ve git diff --check başarılı. Test paketi çalıştırılmadı; iki hesaplı E2E senaryosu bu düzeltmenin kapsamı dışında kaldı. Değişiklikler yalnız test dalının yerel çalışma ağacında; commit, push ve yayın yapılmadı.

## 2026-12-09 — Yetkili ordu ekleme penceresinde asker ikonları

- `Ordular (Yetkili)` içindeki `Ordu Ekle` ve düzenleme pencerelerinin asker alanları, ordu ayrıntı tablosundaki aynı `troop-icons-v2` görsellerini ırk ve birlik sırasına göre gösteriyor. Her birim için ikon, adı, temel saldırı değeri ve sayı girişi kompakt bir kartta yer alıyor.
- Dar ekranlarda kart ızgarası uyum sağlıyor; açık tema için kart ve alan renkleri de tanımlandı. Kayıt verisi ve form alanı kimlikleri korunuyor.
- `native-army.js` cache anahtarı v30 oldu. `node --check` (native-army.js, native-team.js, app.js) ve `git diff --check` başarılı. Test paketi çalıştırılmadı.
- Tarayıcı sayfası yenilendi ancak yenileme sonrası mevcut kullanıcı oturumu gelmediği için pencereyi görsel olarak kontrol edemedim. Değişiklikler yalnız `test` dalındaki çalışma ağacında; commit, push veya yayın yapılmadı.

## 2026-12-09 — Yetkili ordu formunda on asker tek sıra

- Ordu ekleme ve düzenleme formlarından Kahraman alanı kaldırıldı; diğer 10 birlik aynı ırk sırasını koruyarak tek satırda gösteriliyor. Kart ve sayı girişleri 10 sütuna uyacak şekilde sıkıştırıldı.
- Yeni kayıtta Kahraman sayısı formdan üretilmiyor. Var olan kaydı düzenlerken kayıtlı Kahraman sayısı arka planda korunuyor; görünmeyen alan sıfırlanmıyor.
- `native-army.js` cache anahtarı v31 oldu. `node --check` ve `git diff --check` başarılı; test paketi çalıştırılmadı. Görsel tarayıcı kontrolü bu turda yapılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.


## 2026-12-09 — Asker formunda 10 sütun kuralı düzeltildi

- Kullanıcının ekran görüntüsündeki üç sütun sorununun nedeni, sayfanın ürettiği `#portal-native-army .grid-cols-3` CSS kuralının daha yüksek öncelikli olmasıydı. Asker formu ızgarası artık aynı kapsamda ve daha sonra yüklenen kural ile 10 sütuna sabitleniyor.
- Dar ekran kuralı da 10 sütunu koruyor; asker adları dar kartlara sarılarak sığıyor.
- Cache anahtarı v32 oldu. `node --check` (native-army.js, native-team.js, app.js) ve `git diff --check` başarılı. Görsel tarayıcı kontrolü yapılmadı; test paketi çalıştırılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.


## 2026-12-09 — Yetkili ordu formunda eski JS önbelleği giderildi

- Canlı tarayıcı incelemesinde formun 11 alanla (Kahraman dahil) ve üç sütunla açıldığı görüldü; sayfa `native-army.js?v=30` yüklemişti. Yeni kodun görünmemesinin nedeni ekip modülü önbellek sürümünün yenilenmemiş olmasıydı.
- Ekip yönetici sayfasının `index.html` dosyasındaki `app.js` adresine benzersiz sürüm eklendi; app loader `native-team.js?v=35`, bu modül de `native-army.js?v=33` yüklüyor. Asker giriş alanında on sütun, hedefli ve `!important` CSS kuralıyla sabitlendi.
- `node --check` (native-army.js, native-team.js, app.js) ve `git diff --check` başarılı. Ekran yenilendiğinde oturum düştüğü için yeni kodla giriş sonrası görsel doğrulama yapılamadı; test paketi çalıştırılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.


## 2026-12-09 — Ordu formu yalnız ikon ve sayı alanı

- Yetkili ordu ekleme ve düzenleme formlarında asker adı ile saldırı değeri yazıları kaldırıldı. Her kartta yalnız asker simgesi ve sayıyı girmek için boş alan var; erişilebilirlik için alanların `aria-label` değerleri korundu.
- 10 askerlik tek satır düzeni ve Kahraman alanının kaldırılması korundu. Önbellek sürümleri app loader'da `native-team.js?v=36` → `native-army.js?v=34`; yetkili ordu sayfası `app.js` adresi de yenilendi.
- `node --check` (native-army.js, native-team.js, app.js) ve `git diff --check` başarılı. Görsel tarayıcı kontrolü bu turda yapılmadı; test paketi çalıştırılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.


## 2026-12-09 — Ordu giriş penceresinde sayı alanı ve üst bilgiler

- Yetkili Ordu Ekle ve düzenleme pencereleri 1100px'e kadar genişletildi. On askerlik satır korunuyor; sayı alanları spinner gizli, kenar boşluğu azaltılmış biçimde altı haneli sayıya yer açıyor.
- Koordinat ve turnuva/KP satırı ağırlıklı sütunlarla düzenlendi; X/Y aralık metinleri kaldırıldı. Dar ekranda koordinat alanları iki sütuna geçiyor.
- Cache zinciri yenilendi: sayfa app.js anahtarı `team-army-grid-20261209-4`, native-team v37, native-army v35.
- `node --check` (native-army.js, native-team.js, app.js) ve `git diff --check` başarılı. Görsel tarayıcı kontrolü bu turda yapılmadı; test paketi çalıştırılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.


## 2026-12-09 — Ordu giriş formu alanları sıkıştırıldı

- Asker sayısı kutuları 50px genişlikte sınırlandı; sayı fontu/spinner ayarı altı hanenin görünmesine göre tutuldu.
- X, Y, turnuva yeri, KP boşluğu, köy adı, oyuncu adı ve birlik alanları tek satırlı bir düzene taşındı. Dar telefon ekranlarında okunabilirlik için alanlar dört sütunlu satırlara kırılır. X/Y etiketleri sadeleştirildi.
- Önbellek anahtarları güncellendi: `native-army.js?v=36`, `native-team.js?v=38`, ordu sayfası `app.js?v=team-army-grid-20261209-5`.
- Statik JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel tarayıcı kontrolü yapılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya yayın yapılmadı.

## 2026-12-09 — Ordu girişindeki asker kartları sadeleştirildi

- Asker ikonlarının çevresindeki büyük kart kenarlığı, arka planı ve iç boşluk kaldırıldı. İkon üzerinde küçük koyu/açık tema uyumlu zemin, altında altı haneye uygun sayı kutusu kaldı.
- Cache anahtarları güncellendi: `native-army.js?v=37`, `native-team.js?v=39`, ordu sayfası `app.js?v=team-army-grid-20261209-6`.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel tarayıcı kontrolü yapılmadı.
- Yalnız `test` dalı; commit/push/yayın yok.

## 2026-12-09 — Asker ikon zemini daraltıldı

- İkon zemin bandı tam sütun genişliğinden 38×32px boyutuna indirildi; böylece ikonun çevresinde kompakt bir alan kaldı.
- Cache zinciri `native-army.js?v=38`, `native-team.js?v=40`, `app.js?v=team-army-grid-20261209-7` olarak yenilendi.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel kontrol yapılmadı. Yalnız `test` dalında, commit/push/yayın yok.

## 2026-12-09 — Asker giriş ızgarası sıkılaştırıldı

- On askerlik satırda her öğe artık 56px sabit sütunda ve 4px aralıkta; öğeler sol baştan sıralandığı için sütunların içindeki geniş boşluklar kalktı. Dar ekranlarda beşli satırlara geçiyor.
- Cache sürümleri `native-army.js?v=39`, `native-team.js?v=41`, sayfada `app.js?v=team-army-grid-20261209-8` olarak güncellendi.
- JS sözdizimi ve `git diff --check` kontrolleri başarılı; görsel tarayıcı kontrolü yapılmadı.

## 2026-12-09 — Ordu formu alanları iki sıraya ayrıldı

- X/Y, turnuva yeri ve KP boşluğu üst satırda; köy adı, oyuncu adı ve birlik alt satırda. Satırlar ayrı, dar çerçeveli ve iki tema uyumlu hale getirildi. Asker ikon/sayı satırına dokunulmadı.
- Cache sürümleri `native-army.js?v=40`, `native-team.js?v=42`, sayfada `app.js?v=team-army-grid-20261209-9` olarak yenilendi.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel kontrol yapılmadı. Yalnız `test` dalında.

## 2026-12-09 — Ordu giriş penceresi tek kompakt alana toplandı

- Ekle/düzenle pencerelerinin enini 790px ile sınırladım. Koordinat, TY, KP, köy, oyuncu ve birlik alanları masaüstünde tek sıraya; 10 asker ikonu ve kaydet düğmesi aynı dar pencere genişliğine sığacak biçimde ayarlandı. Küçük telefon ekranlarında alan etiketleri okunabilir kalacak şekilde kontrollü satır kırılımı bulunuyor.
- Cache zinciri `native-army.js?v=41`, `native-team.js?v=43`, sayfa `app.js?v=team-army-grid-20261209-10` olarak yenilendi.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel kontrol yapılmadı. Yalnız `test` dalı.


## 2026-12-09 — Üst alanlar asker sırasıyla hizalandı

- Etiket “Turnuva” olarak kısaltıldı; KP ve X/Y alanları daraltıldı, X/Y başlıkları ortalandı. Yedi alanın tek satır genişliği yaklaşık 600px yapılarak 10 asker sütununun 596px genişliğiyle hizalandı.
- Cache sürümleri `native-army.js?v=42`, `native-team.js?v=44`, ordu sayfası `app.js?v=team-army-grid-20261209-11` olarak yenilendi.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; görsel kontrol yapılmadı. Yalnız `test` dalı.

## 2026-12-09 — Ordu penceresi kırmızı çerçeve ölçüsüne getirildi

- Ekle/düzenle pencereleri 640px ile sınırlandı; üstteki yedi alan tek satırda, asker ikonları ve kaydet düğmesi aynı pencere içinde kalıyor. Üst bilgi satırı ve asker ızgarası yaklaşık aynı genişliğe çekildi; giriş kutuları altı haneli sayıyı koruyor.
- Cache sürümleri `native-army.js?v=43`, `native-team.js?v=45`, ordu sayfası `app.js?v=team-army-grid-20261209-12` olarak yenilendi.
- JS sözdizimi kontrolleri ve `git diff --check` başarılı; tarayıcıda görsel doğrulama yapılmadı. Yalnız `test` dalı.


## 2026-12-09 — Savunma sayfaları kaldırıldı, ekip ordu arşivi özetlendi

- Ekip Ruhu içindeki “Savunma Orduları” ve “Savunma Ordu Arşivi” menü kayıtları ile iki sayfa dosyası kaldırıldı. Bireysel Yönetim sayfaları ve ana Ekip Ruhu “Ordu Arşivi” korundu.
- Ekip ordu geçmişi görünümü paylaşılan ordu kimlikleriyle sınırlandı; aynı ordu için aynı günün en güncel kaydı gösteriliyor. Birim bazında fark dökümü yerine toplam asker ve ordu gücü gösteriliyor.
- `sql/027_20_paylasilan_ordu_gelisim_arsivi.sql` hazırlandı: paylaşım açıldığında başlangıç kaydı, her asker kaydında günlük snapshot (sayılar aynı kalsa da), gün içi tekrarları tek kayıtta birleştirme ve arşiv RPC'sinde yalnız halen paylaşılmış orduları döndürme. Kişisel arşiv trigger davranışı korunuyor.
- **DB migration uygulanmadı**: bu oturumda `ahirtools-test` PostgreSQL bağlantısı yok. Bu nedenle veritabanı katmanındaki paylaşım filtresi ve günlük birleştirme henüz etkin değil; dosya hazırlanmış durumda.
- `node --check` (nav.js, native-team.js, app.js) ve `git diff --check` başarılı. Görsel tarayıcı kontrolü yapılmadı, SQL testi çalıştırılmadı.
- Değişiklikler yalnız `test` dalında; commit, push veya deploy yapılmadı.

## 2026-12-09 — Ekip ordu arşivi oyuncu gelişim ekranı

- İki ayrı arşiv bölümünü kaldırıp tek “Ordu gelişimi” ekranına çevirdim. Yetkili planlayıcı bir grup üyesi seçer; üye kendi gelişimini görür.
- Seçilen üyenin mevcut paylaşılmış ordularının geçmiş kayıtları gün bazında birleştirilerek toplam asker ve toplam ordu gücü zaman grafikleri, güncel özetler ve son 30 tarihsel toplam sunulur. Tek tek asker türü değişimleri gösterilmez.
- `portal/assets/native-team-archive.js` eklendi; arşiv sayfası artık ordu listeleme/işlem arşivi bileşenini yüklemiyor.
- `sql/027_21_ordu_arsivi_oyuncu_secimi.sql` geçmiş RPC'sine üye kimliğini ekler; yalnız mevcut grupta paylaşılan ve boş olmayan orduları döndürür, sıradan üyeye sadece kendi geçmişini verir. 027.20 uygulanmadıysa önce 027.20, sonra 027.21 uygulanmalı.
- `sql/027_21_ordu_arsivi_oyuncu_secimi.sql` geçmiş RPC'sine üye kimliğini ekler; yalnız mevcut grupta paylaşılan ve boş olmayan orduları döndürür, sıradan üyeye sadece kendi geçmişini verir. 027.20 uygulanmadıysa önce 027.20, sonra 027.21 uygulanmalı.
- Migration'lar bu oturumda uygulanmadı; DB bağlantısı yok. Tarayıcı görsel kontrolü yapılmadı. `node --check` ve `git diff --check` başarılı; yalnız mevcut SQL test dosyalarının satır sonu dönüşüm uyarısı var. Yalnız `test` dalı; commit/push/yayın yok.

## 2026-12-09 — Ordu arşivindeki boş oyuncu geçmişi düzeltmesi

- Ekran görüntüsünde seçilen üye mevcut, ancak geçmiş yok mesajı görülüyordu. Neden: 027.20 RPC çıktısında `owner_id` alanı yok; arayüz bu alanı zorunlu saydığı için gerçek geçmiş satırlarını atlıyordu.
- Arayüz artık eski RPC biçiminde sahibi, yalnız RPC'nin döndürdüğü ve sayfada paylaşıldığı doğrulanmış `army_id` üzerinden tamamlıyor; yeni 027.21 yanıtı da destekliyor. Cache sürümleri yenilendi.
- `node --check` ve `git diff --check` başarılı; tarayıcıda yenilenmiş ekran doğrulanmadı. DB'ye dokunulmadı.


## 2026-12-09 — Ekip Ruhu Savunma Organize ilk akış

- Savunma Organize sayfasına çoklu hedef girişi eklendi; her hedefte koordinat ve zorunlu savunma varış zamanı bulunuyor.
- Planlayıcı, aktif/paylaşılan savunma ordularından birini, gönderilecek asker sayısını ve tahmini hızı elle seçiyor. Arayüz mesafeyi, yol süresini, tahmini çıkış saatini ve saatin geçip geçmediğini gösteriyor; ordu dağılımı yapmıyor.
- Kaydetme mevcut grup görevi RPC akışını kullanarak atanan üyelerin Görevlerim listesine savunma görevi ekliyor. Gönderilecek miktar görev notunda belirtiliyor.
- UI `/portal/assets/native-team-defense.js`; yalnız planlama yetkisi olan kullanıcılar erişiyor.
- `node --check` (native-team-defense.js, native-team.js) ve ilgili `git diff --check` başarılı. Canlı veritabanı ve tarayıcı üzerinden doğrulama yapılmadı; deployment yapılmadı.
- Sınırlama: aynı orduyu plan içinde birden çok hedefe bölerek atamak şu sürümde engelleniyor; seçilen ordu bir hedefe atanabiliyor. Saldırı varışını ve ordu hızını yönetici giriyor; sistem oyun sunucusundan canlı veri okumuyor.

## 11 Aralık 2026 · Savunma dağılımı
Yedek ve hedefler arasında çoklu taşıma, tek taşıma geri alma ve birlik türüne göre bölme eklendi. İzlemedeki hedefler görev üretmez. 20 hedef ve 20 ordudan 5 hedefe dağıtım, toplam mevcudun korunması ve görev isteği yerel simülasyonda doğrulandı. Canlı görev teslimi doğrulanmadı.
Savunma planında hedef başına varsayılan 5 dakika varış payı, taşıma önizlemesi, oyuncuya göre WhatsApp metin/PNG kartları ve Görevlerim son çıkış sayacı eklendi. İki saatlik yol ve beş dakika payla 23.00 saldırısı için 20.55 çıkış yerel simülasyonda doğrulandı. Canlı teslim ve cihaz panosu denenmedi.
Savunma görevleri Görevlerim altında ayrı başlıklı yedi sütunlu tabloya alındı. Gönderen/TY/köy, savunulan oyuncu/köy, yol, son çıkış ve kayıtlı destek varışı gösteriliyor. Karma saldırı-savunma renderer simülasyonu ve JS sözdizimi kontrolleri geçti; tarayıcı görsel doğrulaması yapılmadı.

Savunma Organize sayfası grup görevlerini yetkili RPC ile yükleyip savunma görevlerini kalıcı planlanan savunmalar tablosunda gösteriyor. Var olan grup görevi silme RPC'si satırdan kullanılabiliyor. JS syntax ve karma görev render simülasyonu geçti. Veritabanı üzerinden entegrasyon yapılmadı.
Savunma seçim tablosu küçük seçim kutusu, oyuncu ve köy sütunları, ikonlu köy adı, yeşil koordinat, savunma gücü, asker türü adetleri, plan bazlı düzenlenebilir TY ve yaya/atlı süreleriyle güncellendi. Görev TY değeri plana özel alandan yazılıyor.

Savunma tablosunda casus, göçmen, reis, mancınık, koçbaşı ve kahraman dışlandı. Birlik satırında ikon, adet ve yanına yaya/atlı süreleri; hedefe kalan süreye göre yeşil/kırmızı durum; ordu geneli ve birlik türü başına ayrı seçim eklendi. Seçili türler dışındakiler mevcutta kalıyor.

Hedef koordinatı girişinde bulunmayan output erişiminin oluşturduğu hata giderildi; harita adı güncellemesi güvenli DOM kontrolüyle yapılıyor. Koordinat, varış ve pay değişince kalan süre gösteriliyor ve seçim ekranı güncelleniyor.

## 2026-12-11 — Savunma görev doğrulama migration'ı uygulandı

- `sql/027_22_savunma_gorevleri.sql` migration'ı doğrulanmış `ahirtools-test` Supabase projesine uygulandı. `public.grup_gorevi_harita_dogrula()` artık `Savunma` görevlerinde paylaşılan ve aktif savunma ordusu rolünü kontrol ediyor; atamasız yönetici orduları için de savunma rolünü dikkate alıyor.
- Veritabanı fonksiyonundan okunan doğrulama: savunma dalı mevcut (`true`), eski saldırı-ordusu hata mesajı yok (`false`), atamasız yönetici ordusu desteği mevcut (`true`). SQL Editor `Success. No rows returned` gösterdi.
- Kalıcı görev kaydı oluşturmamak için canlı UI üzerinden örnek görev gönderilmedi. Kullanıcı tarafında sayfayı yenileyip savunma planını tekrar kaydetmek, son entegrasyon kontrolü olacaktır.

## 2026-12-11 — Savunma görev kartlarında bonus ve birlik gösterimi

- Görevlerim savunma tablosuna Bonuslar / etkiler sütunu eklendi; kahraman pabuç seviyesi, flama seviyesi ve tılsım çarpanı ayrı rozetlerle gösteriliyor.
- Savunma planı kaydı, seçilen flama seviyesini görev notunda makinece ayrıştırılabilir bir alan olarak saklıyor. Mevcut görevlerde bulunmayan flama bilgisi “Yok” olarak gösterilir.
- Birlikler / not hücresi artık görevde ayrılan askerleri ikon, birlik adı ve sayı olarak gösteriyor; planlama notu varsa ayrı satırda kalıyor.
- `native-team.js` ve `native-team-defense.js` için `node --check`, değişen dosyalarda `git diff --check` başarılı. Tarayıcıda görsel kontrol yapılmadı.

## 2026-12-12 — Planlanan savunma listesi görev sunumuna eşitlendi

- Savunma Organize içindeki planlanan savunmalar, Görevlerim savunma tablosuyla aynı sütunlara ve satır düzenine alındı: gönderen, hedef, yol, son çıkış, varış, bonuslar, ikonlu birlikler/not ve durum.
- Ataması olmayan yönetici ordularının gönderen hücresinde “Yönetici planı · atama yok” etiketi gösteriliyor; Sil işlemi durum hücresinde korundu.
- Savunma görevi ve planlayıcı modülleri ile ilgili sayfalarda önbellek sürümleri yenilendi. `node --check` ve `git diff --check` başarılı; tarayıcıda görsel kontrol yapılmadı.

## 2026-12-12 — Ekip Ruhu çalışma alanı GitHub kaydı

- Ekip Ruhu menüleri, ordu girişi ve listeleri, arşiv, rakipler, saldırı/savunma planlama, sayfa yönlendirmeleri, testler ve migration dosyalarındaki çalışma alanı değişiklikleri `test` dalında tek commit olarak kaydedildi.
- `sql/027_23_plan_ve_savunma_stogu.sql` taslak migration'ı bu commit'e dahildir. Test veritabanında uygulanmadı. Grup plan kimliği ve savunma stoğu veritabanı koruması etkin değildir.
- Son eklenen savunma miktar bölme, grup üyelik işlemleri, grup seçimini saklama ve plan filtresi değişiklikleri statik olarak gözden geçirilmeli ve doğrulanmalıdır. Bu commit, çalışma alanındaki mevcut ilerlemeyi saklar; tüm özelliklerin tamamlandığı anlamına gelmez.
- Test DB'de yalnız okunur şema sorgusu yapıldı. `operasyonlar` tablosu mevcut, `grup_plani_kaydet(uuid,text,jsonb)` işlevi henüz yok. Migration henüz uygulanmadı.
- Bu kayıt öncesinde JavaScript dosyalarında `node --check`, repo farkında `git diff --check` çalıştırıldı. Tarayıcı uçtan uca testi ve DB migration testi çalıştırılmadı.

## 2026-12-12 — Ekip Ruhu menü düzeltmeleri ve plan migration'ı

- Ekip Ruhu alt grubunun durumu `available` yapıldı; Birlik Yönetimi bölümündeki alt grup kartları artık alt grubun gerçek durumunu kullanıyor. Bireysel Yönetim'in `preview` durumu korundu. İşlevi bağlı olmayan Tılsım Yönetimi menüsüne dokunulmadı ve `planned` olarak bırakıldı.
- Ekip Ruhu alt menülerindeki durumlar güncellendi ve eksik `Ordu Ekle` bağlantısı eklendi. `Ordu Ekle` yalnızca ordu bildirim formunu açıyor; `Ordularım` kendi köy/ordu listesini ve mevcut düzenleme akışını kullanıyor. Menü başlığı ve açıklaması buna göre ayrıştırıldı.
- Menü verisi tüm portal sayfalarında önbellek kırıcıyla yenilendi; Ekip Ruhu giriş sayfaları ve `native-team.js` yükleme sürümü de güncellendi.
- `sql/027_23_plan_ve_savunma_stogu.sql`, salt okunur ön kontrolde alan, işlev ve tetikleyicilerin bulunmadığı doğrulandıktan sonra yalnız `ahirtools-test` veritabanına uygulandı. İşlem transaction ile commit edildi. Salt okunur son kontrolde üç kolon, plan kaydetme RPC'si, savunma stok tetikleyicisi ve `authenticated` izni mevcut; `anon` izni yok.
- `app.js`, `nav.js`, `native-team.js` için `node --check` ve değişikliklerde `git diff --check` başarılı. Test paketi ve tarayıcı görsel/ uçtan uca kontrolü çalıştırılmadı.

## 2026-12-12 — Ordu Ekle ekranı geri yüklendi

- Önceki menü ayrıştırmasında `Ordu Ekle` sayfasının köy bazlı birlik tablosu ve toplu yapıştırma akışı yanlışlıkla sade forma indirgenmişti. Yerel köyleri gösteren özgün `villageOverview` ekranı geri yüklendi.
- `Ordularım` artık kullanıcının kendi ordu listesini normal tablo görünümünde açıyor; `Ordu Ekle` kendi kayıt kapsamını koruyarak zengin köy giriş akışını açıyor.
- Ekip Ruhu sayfalarında `app.js` ve dinamik `native-team.js` önbellek anahtarları yenilendi. `node --check` ve `git diff --check` başarılı; tarayıcı uçtan uca kontrolü yapılmadı.

## 2026-12-12 — Davet kayıtlarının temizlenmesi hazırlandı

- Davet paneli yalnızca kullanılabilir davetleri gösterecek şekilde düzenlendi. Kurucu bir daveti “Sil” ile kalıcı olarak kaldırabilir; işlem öncesi onay sorulur.
- Yeni SQL migration'ı son kullanımdan sonra davet satırını aynı üyelik işlemi içinde siliyor. Süresi dolan, iptal edilmiş ve tükenmiş eski kayıtlar, kurucu davet panelini açtığında otomatik temizleniyor. Ham davet kodu veya hash'i arayüze döndürülmüyor.
- `native-team.js` yükleme önbelleği `v=68` olarak yenilendi.
- `node --check` (app.js, native-team.js), `node --test` (9/9) ve `git diff --check` başarılı. SQL migration yerelde gözden geçirildi; PostgreSQL/Supabase CLI ve doğrulanmış DB oturumu bu ortamda bulunmadığı için `ahirtools-test` veritabanına uygulanmadı. Mevcut kayıtların temizliği ve RPC davranışı DB üzerinde doğrulanmayı bekliyor; canlı deploy yapılmadı.

## 2026-12-12 — Travian oyuncu bağlama ekranı düzenlendi

- Panelim'deki yerel `<select size=5>` kontrolü kaldırıldı. Oyuncu araması tema renkleriyle uyumlu kart alanına, sonuçlar köy/birlik bilgili seçilebilir satırlara, seçilen oyuncu ise vurgulu duruma alındı. Mobil yerleşim ve yükleniyor/boş/seçildi durumları eklendi.
- Arama istekleri için eski sorgunun yeni sonuçların üzerine yazmasını engelleyen sıra kontrolü eklendi. Panel sayfasında CSS ve uygulama önbellek anahtarları yenilendi.
- Yerel panel tarayıcıda açıldı. İlk görüntüde Travian profili bağlı olduğundan bağlama formu görünmedi; sekme yenilenince izole tarayıcı oturumu giriş ekranına döndü. Bu yüzden yeni formun piksel düzeyinde görsel doğrulaması yapılamadı. `node --check` (app.js, native-team.js) ve `git diff --check` başarılı; canlı yayın yok.

## 2026-12-12 — Ekip Ruhu ordu görünürlüğü düzeltmesi hazırlandı

- Ekip Ruhu `Ordular` sayfası artık planlama yetkisi olmayan üyeler için de açılıyor. Sunucu RPC'si her üyenin kendi ordularını döndürüyor; planlama yetkilisi ek olarak yalnızca paylaşılmış ve asker içeren grup ordularını görüyor. Başka üyelerin paylaşılmayan orduları RPC sonucuna girmiyor.
- Yetkisiz üyeler bu sayfada kendi ordularını düzenleyebilir; yetkili rol/ordu kontrolleri korunuyor. Planlama ve savunma ekranlarının yeni genişletilmiş ordu sonucundan kendi orduları paylaşılmamışsa etkilenmemesi için paylaşımlı/boş olmayan ordu filtresi eklendi.
- Menü başlığı ve açıklaması güncellendi; Ekip Ruhu sayfalarında nav/app cache anahtarları yenilendi. `027_24` migration'ı ve paylaşım görünürlüğü SQL testi hazırlandı.
- `node --check` (native-team.js, app.js, nav.js), `node --test` (9/9) ve `git diff --check` başarılı. Veritabanı CLI/oturumu bu ortamda bulunmadığı için SQL migration ve `sql/tests/027_10_ordu_paylasimi_ve_roller.sql` henüz çalıştırılmadı; canlı deploy yapılmadı.

## 2026-12-13 — Operasyon Kurgu taşma düzeltmesi

- Operasyon sayfasında içerik genişliğinin ana flex düzenini büyütmesi önlendi; tablo alanı kendi kapsayıcısında yatay kaydırılır hale getirildi.
- Ekip modunda sonradan eklenen plan seçimi ve iptal düğmesine hücre genişliğine uyan dikey yerleşim verildi. Grup seçicisinin portal form teması ve genişlik kuralları tamamlandı.
- İlgili CSS/JS cache anahtarları yenilendi. `node --check` (app.js, native-operation.js) ve `git diff --check` başarılı. Oturum girişsiz olduğundan yetkili sayfa tarayıcıda görsel olarak doğrulanamadı; canlı deploy yapılmadı.

## 2026-12-13 — Operasyon listesi başlıkları ve filtreleri

- Plan seçimi ve iptal kontrolleri ilk sütunda "Saldıran" başlığının altına ayrılmış, dar bir yerleşime alındı. Tablo genişliği sütun içeriklerini koruyor; ekranı aşan kısım kendi yatay kaydırma alanında kalıyor.
- Operasyon modülü önbellek anahtarı `v=7` olarak yenilendi. `node --check` ve `git diff --check` başarılı. Giriş gerektiren yerel sayfada gerçek verili tablo görsel olarak doğrulanamadı; canlı deploy yapılmadı.

## 2026-12-13 — Ekip Ruhu menüsünden Ordularım kaldırıldı

- `Ordularım` kaldırılarak menü kayıtları temizlendi; korunan `Ordular` sayfasına eski `/ordularim/` bağlantıları yönlendiriliyor.
- Gezinme dosyası önbellek anahtarı tüm portal HTML girişlerinde yenilendi. Ordu kayıtlarına, RPC'lere ve erişim kurallarına dokunulmadı. `node --check portal/assets/nav.js` ve `git diff --check` başarılı; canlı deploy yapılmadı.

## 2026-12-13 — Ekip Ruhu menü sırası güncellendi

- Menü sırası Panelim, Görevlerim, Ordu Ekle, Ordular, Ordu Arşivi, Rakipler, Operasyon Kurgu ve Savunma Organize olacak şekilde iki gezinme tanımında da düzenlendi. Kullanıcının listesinde yer almayan Grup Üyeleri silinmeden listenin sonuna taşındı.
- Paylaşılan nav önbellek anahtarı tüm portal HTML girişlerinde yenilendi. `node --check portal/assets/nav.js` ve `git diff --check` başarılı; canlı deploy yapılmadı.

## 2026-12-13 — Menü altındaki Genel bakış bağlantıları kaldırıldı

- Ortak portal kenar çubuğunda her bölüm başlığının altına otomatik eklenen `Genel bakış` bağlantısı kaldırıldı. Ana Sayfa ve bölüm altındaki araç bağlantıları korundu; kullanılmayan bağlantı stilleri temizlendi.
- Değişiklik için app.js önbellek anahtarı portal HTML sayfalarında yenilendi. `node --check portal/assets/app.js` ve `git diff --check` başarılı; canlı deploy yapılmadı.

## 2026-12-13 — Ana menü sırası ve kenar çubuğu sadeleştirildi

- Ana menü bölümleri Hesaplayıcılar, Tablolar, Yağma, Birlik Yönetimi, Harita & İstihbarat, Strateji & Lojistik, Raporlar & Analiz ve Hesap & Ayarlar sırasına alındı.
- Kenar çubuğundan ARAÇLAR etiketi ile Platform önizlemesi ve Yardım ve geri bildirim öğeleri kaldırıldı. İlgili kullanılmayan stiller temizlendi; içerik sayfaları ve hesap/yetkilendirme akışları değişmedi.
- app.js, nav.js ve styles.css cache anahtarları portal sayfalarında yenilendi. `node --check` (app.js, nav.js) ve `git diff --check` başarılı; canlı deploy yapılmadı.

## 2026-12-13 — Ana sayfadayken logo bağlantısı yenileme yapıyor

- Hızlı gezinme dinleyicisi aynı sayfaya giden bağlantılarda gezinmeyi durduruyordu; logo ana sayfada tıklanınca tarayıcının doğal `/portal/` bağlantısını izlemesine izin verildi. Böylece mevcut sayfada tam yenileme olur; diğer sayfalardan ana sayfaya dönüş davranışı korunur.
- app.js önbellek anahtarı tüm portal HTML girişlerinde yenilendi. `node --check portal/assets/app.js` ve `git diff --check` başarılı. Canlı deploy yapılmadı.

## 2026-12-13 — Ana menü ve üst bölüm sadeleştirildi

- Sol menüdeki Ana Sayfa bağlantısı kaldırıldı; logo ana sayfaya dönmeye devam ediyor. Üst gezinti alanındaki AhirTools kök yazısı gizlendi.
- Her sayfada görünen AHIRTOOLS PLATFORM ve TEST / ÖNİZLEME etiketleri kaldırıldı. Diğer sayfalarda sayfa başlıkları korundu; ana sayfada gereksiz boş başlık alanı bırakılmadı.
- app.js ve styles.css cache anahtarları portal HTML girişlerinde yenilendi. `node --check` (app.js) ve `git diff --check` başarılı; canlı deploy yapılmadı.

## 2026-12-13 — Ana sayfa tanıtımı yenilendi

- Tanıtım slaytları gerçek araç alanlarını ve kullanım faydalarını daha doğrudan anlatacak biçimde güncellendi; araçları keşfet ve Birlik Yönetimi bağlantıları eklendi.
- Eski panel sayacı/metni kaldırıldı. Ana sayfa kartları yalnızca kullanıma açık alanları gösteriyor; özetler mevcut araç verilerinden dinamik hesaplanıyor. Alt bilgi de önizleme/test ifadeleri yerine ürün tanımını kullanıyor.
- Yalnızca ana sayfanın app.js ve styles.css cache anahtarları yenilendi. `node --check` ve `git diff --check` başarılı; uygulama içi tarayıcıda içerik ve bağlantılar kontrol edildi, canlı deploy yapılmadı.

## 2026-12-13 — Bireysel ordular birleşik görünümü

- Bireysel Ordular ekranına Ekip Ruhu Ordular görünümündeki filtre çubuğu, birleşik tablo düzeni ve aynı ordu ekleme penceresi bağlandı.
- Saldırı/savunma gücü asker bileşiminden hesaplanıyor; otomatik tür filtresi ekip rol sınıflandırmasıyla aynı güç karşılaştırmasını kullanıyor (eşit güçte iki tür). Bireysel ekranda yönetici rolü seçimi bulunmuyor.
- Yalnız ilgili iki Ordular sayfasının uygulama önbellek anahtarı yenilendi. `node --check` ve `git diff --check` başarılı. Uygulama içi tarayıcıda rota açıldı; bu oturum girişli olmadığı için kayıt tablosu görsel olarak doğrulanamadı. Canlı deploy yapılmadı.
## 2026-12-13 — Bireysel ordu türü seçimi

- Bireysel Ordular satırında otomatik tür sınıflandırması yanında kullanıcı seçimi eklendi: otomatik, saldırı, savunma ve hibrit. Seçim ikonlu ve ekran okuyucu etiketli; kişisel filtreden seçili türe göre listeleme sürüyor.
- Tercih `ordular.bireysel_ordu_turu` alanında saklanıyor. Yeni `027_27_bireysel_ordu_turu.sql` migration'ı yalnız grup dışı kayıtlarda bu alanı kabul edecek şekilde sınırlandırıyor; Ekip Ruhu rol alanları ve RPC'leri değiştirilmedi.
- `node --check` ve `git diff --check` başarılı. Migration doğrulanmış `ahirtools-test` projesine uygulandı ve kontrol edildi: kolon/kısıt mevcut, `authenticated` için SELECT/INSERT/UPDATE yetkileri açık, grup kayıtlarında kişisel override sayısı 0. Canlı deploy yapılmadı; girişli uygulama oturumu bulunmadığından gerçek kullanıcı akışı bu turda tarayıcıdan test edilemedi.

## 2026-12-13 — Bireysel ordu türü seçimi Ekip Ruhu ile eşitlendi

- Bireysel Ordular’daki ikon düğmeleri tek bir açılır seçim alanına dönüştürüldü; ikonlu Otomatik, Saldırı, Savunma ve Hibrit seçenekleri korunuyor. Otomatik sınıflandırma açıklaması seçimin altında kalıyor.
- Seçim alanı Ekip Ruhu rol menüsüyle aynı kontrol biçiminde; yalnız bireysel `bireysel_ordu_turu` alanına yazıyor. İlgili asset önbellek sürümleri artırıldı.
- Canlı deploy yapılmadı.

## 2026-12-13 — Bireysel tür hücresi Ekip Ruhu tasarımıyla aynı

- Tür hücresinde üstte etkin tür ikonları, altta yalnız Saldırı/Savunma/Hibrit açılır menüsü gösteriliyor. Otomatik seçeneği ve öneri/elle seçildi açıklamaları kaldırıldı; başlangıç türü asker gücünden hesaplanmaya devam ediyor.
- İki ekran aynı seçenek üreticisini ve seçim kutusu CSS kurallarını kullanıyor. Bireysel kayıt tercihi kişisel alana yazılıyor; hata halinde menü kayıtlı türe geri dönüyor.
- Uygulama içi tarayıcıda gerçek liste ve üç seçenek doğrulandı; JS sözdizimi ve diff kontrolü başarılı. Canlı deploy yapılmadı.

## 2026-12-13 — Bireysel Ordu Ekle tam kabile kadrosu

- Bireysel Ordu Ekle penceresi Ekip Ruhu ile aynı kabile asker verisini kullanıyor. Koordinattan belirlenen kabileye ait on birlik ve asker ikonları gösteriliyor; mevcut modal düzeni ve bireysel kayıt akışı korunuyor.
- Yerel uygulama tarayıcısında Galya için on ikonlu asker girişi ve pencere düzeni görüldü. Canlı dağıtım yapılmadı.

## 2026-12-13 — Bireysel arşiv ordu kartları sadeleştirildi

- Güncel ordu kartlarında asker adları yerine ikonlar gösteriliyor; adlar erişilebilir etiket ve ipucunda korunuyor. Kart ve asker tablosu küçültüldü. Canlı dağıtım yapılmadı.

## 2026-12-13 — Bireysel arşiv satırı asker görünümü

- Geçmiş kayıtların açılan asker detayı güncel ordu kartıyla aynı ikonlu ve kompakt görünüme geçirildi; eski asker adı eşleştirmeleri ortak göstericide kullanılıyor. Canlı dağıtım yapılmadı.

## 2026-12-13 — Birlik menüleri geri getirildi

- İki savunma sayfasının kaldırılması sırasında yanlışlıkla boşaltılan Bireysel Yönetim ve Ekip Ruhu menüleri geri yüklendi; yalnız istenen iki sayfa kaldırılmış durumda. Menü önbellek anahtarı yenilendi.

## 2026-12-13 — Bireysel savunma organizasyonu

- Kişisel dünyadaki savunma ve hibrit ordularla çoklu hedef, mesafeye göre liste ve birlik bazında hedefe ayırma aşamaları eklendi. Seçimler geçici tutuluyor; sonuç ve yayımlama aşaması sonraki tasarıma bırakıldı.
- Yerel uygulama tarayıcısında hedef girişi ve ordu seçim aşamasına geçiş görüldü. Hesapta uygun savunma ordusu bulunmadığından birlik seçme ve dağıtım gerçek kayıtla doğrulanmadı. Canlıya dağıtılmadı.

## 2026-12-13 — Bireysel savunma özeti ve liste

- Hedef ve oyuncu bazlı özet, dağıtıma dönüş, kişi bazlı metin/görsel kopyalama ve kişisel operasyonlar tablosuna savunma planı kaydı eklendi. Planlar seçili dünya ve hesapla sınırlandırılıyor. Kod sözdizimi kontrol edildi; gerçek savunma ordusu bulunmadığı için kayıt ve paylaşım akışı uçtan uca doğrulanmadı. Canlı deploy yapılmadı.

## 2026-12-13 — Hedef bazlı savunma özeti

- Bireysel savunma özetinde her hedefin toplam, yaya ve atlı asker sayıları ile yayaya ve atlıya karşı temel savunma puanları gösteriliyor. Sayılar ayrılan birliklerden hesaplanıyor; görev listesi korunuyor.

## 2026-12-13 — Bireysel savunmada kahraman

- Kahraman gönderi bazında seçiliyor; pabuç, flama ve binek ayarları süre hesabına uygulanıyor. Kahramansız ve kahramanlı önizlemeler ve aynı oyuncunun birden çok gönderiye kahraman ayırmasını engelleyen kontrol eklendi.
- Yerel uygulama tarayıcısında iki süre, varsayılan ekipman, kahraman ve birlik seçimi, hedefe ekleme ve özet ekranı görüldü. Kalıcı gönderi kaydı yapılmadı; daha önce kaydedilmiş planlardaki kahramanın kullanılabilirliği oyun içinden kontrol edilmelidir.

## 2026-12-13 — Kahraman seçimi sadeleştirildi

- Bireysel savunmada kahraman asker simgesinden seçiliyor; seçilmiş kahraman aynı oyuncunun diğer köylerinde kullanılmış olarak işaretleniyor. İkinci süre sadece kahraman seçildiğinde gösteriliyor. Binek seçimi kaldırıldı ve bu ekran için kahramanın en yavaş asker olmadığı varsayılıyor.

## 2026-12-13 — Bireysel savunma seçim tablosu

- Savunma gücü sütunu bireysel seçim tablosundan kaldırıldı; kahraman pabuç ve flama ayarları dar etiketli iki seçimle yan yana düzenlendi.

## 2026-12-13 — Bireysel savunma tablosunda oyuncu ve köy

- Oyuncu, koordinat ve köy bilgisi tek sütunda birleştirildi; flama seçimi için pabuç seçiminden alan ayrıldı.

## 2026-12-13 — Bireysel ordu kahraman ekipmanları

- Ordu ekleme ve düzenleme penceresine pabuç (%0/25/50/75) ve sancak (%0/15/20/25) seçimleri eklendi. Kişisel kaydın asker verisi alanında saklanır, ordu listesinde görünür ve bireysel savunma hesaplarına başlangıç değeri olur. Eski kayıtlarda %0 varsayılır.
- Yerel uygulama içi tarayıcıda ordu sütunları ve %0 varsayılan giriş alanları görüldü. Kayıt yazma ve savunma akışı bu turda uçtan uca denenmedi; canlı dağıtım yapılmadı.

## 2026-12-13 — Bireysel ordu koordinatıyla güncelleme

- Ordu Ekle formu kayıtlı koordinatta en güncel kişisel orduyu askerleri, TY, KP, pabuç ve sancakla doldurur. Kaydetme mevcut kaydı günceller; kişisel geçmiş tetikleyicisi güncellemeyi kaydeder. Yeni koordinatlarda form sıfırlanır.
- Uygulama içi tarayıcıda kayıtlı Roma köyünde koordinat, TY ve asker sayılarının dolması kontrol edildi; veritabanına güncelleme gönderilmedi. Canlı dağıtım yapılmadı.

## 2026-12-15 — Bireysel ordu geçmişi gerçek kayıtları gösteriyor

- Bireysel arşiv, kişisel ve seçili dünyadaki ordu_gecmisi anlık görüntülerini ayrı ayrı okur; güncel ordular üstteki oyuncu özetinde kalır. Geçmiş satırları işlem türü ve saniyeli kayıt zamanı ile sunulur; eski snapshot içinde olmayan TY bilinmiyor olarak gösterilir. Geçmiş satırındaki eski ordu düzenleme/silme düğmeleri, yanlışlıkla güncel kaydı değiştirmemek için kaldırıldı.
- Yerel uygulama içi tarayıcıda aynı köyün 15 Aralık günündeki iki güncellemesi ayrı satırda; detaylarda sırasıyla 60.000 ve 50.000 Pretoryan olarak doğrulandı. Veritabanı değişikliği ve canlı dağıtım yapılmadı.

## 2026-12-15 — Bireysel geçmişte Turnuva Yeri

- `sql/027_28_bireysel_gecmis_turnuva.sql`, doğrulanmış `ahirtools-test` projesindeki mevcut geçmiş fonksiyonuna uygulandı. Yeni bireysel snapshot içinde turnuva_yeri saklanır; grup snapshot yapısı ve eski kayıtlar değiştirilmez. Tetikleyicinin etkinliği ve fonksiyon koşulu salt okunur sorguyla doğrulandı.
- Arşiv tablosunun mevcut gösterimi snapshot içindeki turnuva_yeri değerini zaten kullanıyor; önceki snapshot’larda olmayan değer — görünür. Yeni ordu güncellemesi göndererek uçtan uca test bu turda yapılmadı. Canlı deploy yapılmadı.

## 2026-12-16 — Bireysel savunma görevleri

- Planlanan savunmalarda filtre kapsamındaki görevler tek tek veya tümü seçilip onayla topluca silinebilir. Toplu silme sadece kullanıcının seçili dünyadaki kişisel savunma görevlerini etkiler ve işlem atomiktir.
- Kaydedilmiş görevlerde kahraman bilgisi gösterilir; kahraman destek varışına kadar kullanılmış sayılır. Eski görevde bilgi yoksa bilinmiyor gösterilir. Asker stokları mevcut davranışta görev silinene kadar ayrılmış kalır.
- `027_31` ve `027_32` yalnızca ahirtools-test veritabanına uygulandı. Yeni plan kaydında kişisel asker stoku ve kahraman çakışması veritabanında seri şekilde doğrulanır. Geri alınan işlem testlerinde kayıt, kahraman çakışması, varış sonrası kullanım, başarılı toplu silme ve hatalı seçimde kısmi silmenin engellenmesi doğrulandı. Uygulama içi tarayıcıda seçimler ve iptal edilen silme onayı kontrol edildi; gerçek kayıtlar silinmedi. Canlı dağıtım yapılmadı.

## 2026-12-17 — Savunma görevlerinde zaman güncellemeleri

- Bireysel planlarda varış zamanı geçen görevler "Varış zamanı geçti" olarak gösterilir; saat geçişinde etiket sayfa yenilemeden değişir. Bu etiket oyunda gerçek varışın doğrulandığını iddia etmez.
- Ordu seçiminde kayıtlı kahramanın varışa bağlı uygunluğu sadece etkilenen satırda güncellenir; satırda aktif giriş varsa güncelleme odak ayrılana kadar ertelenir. Asker ayrımları ve grup ekranı değiştirilmedi.
- Zaman sınırı ve aktif giriş koruması simüle edilerek, seçim ekranının açılması ve kahramanın seçime dahil olması uygulama içi tarayıcıda kontrol edildi. Mevcut kayıtlı görev olmadığı için gerçek zamanlı geçiş kayıtlı görevle uçtan uca sınanmadı. Veritabanı değişikliği ve canlı dağıtım yapılmadı.

## 2026-12-17 — Bireysel savunmada hedef dağılımı

- Hedef kartı ve üst sayaç, seçili hedefe ayrılan askerlerin toplamını gösterir. Hedef kartındaki saldırıya kalan süre saniyelik ve saat/dakika/saniye biçiminde güncellenir. Hedefe ayrılan listesinde oyuncu, köy ve koordinatla birlikte her asker türü ve miktarı gösterilir.
- Uygulama içi tarayıcıda üç türden toplam 75.000 asker hedefe eklenerek ayrıntılar ve sayaç doğrulandı; geri alma sonrasında toplam sıfırlandı. Geri sayımın değiştiği görüldü. Kurgu kaydedilmedi; veritabanı değişikliği ve canlı dağıtım yapılmadı.

- Bireysel savunmada seçilen birliklerin son çıkış saati hedefe eklenmeden önce denetlenir. Kontrol gönderinin en yavaş askerini, varış payını ve seçili bonusları hesaba katar. Seçimde geç kalan bir gönderi varsa ekleme işlemi uygulanmaz. İleri ve kayıt aşamalarındaki zaman kontrolleri sürer. Mesafe testi ve kontrollü saatle karma birlik, hızlı birlik, kahraman bonusu ve sonradan süre aşımı senaryoları doğrulandı.

## 2026-12-18 — Ekip Ruhu arşiv işlemleri

- Paylaşılan ordu geçmişine asker ve turnuva seviyesi düzenleme, tekli seçim ve filtre kapsamındaki kayıtları toplu silme eklendi. Tümü seçimi yalnız görüntülenen grup kayıtlarının kimliklerini gönderir. Silme onay ister ve düzenleme geçmiş snapshot ile sınırlıdır.
- `027_33_grup_ordu_gecmisi_islemleri.sql` yalnız ahirtools-test veritabanına uygulandı. Geri alınan veritabanı testinde üyenin başkasına erişememesi, kendi kaydını düzenlemesi, toplu silmede kısmi işlemin engellenmesi ve güncel ordunun korunması doğrulandı. Tarayıcıda seçim, düzenleme formu ve iptal edilen silme uyarısı kontrol edildi. Canlı dağıtım yapılmadı. Mevcut arşiv yalnız halen paylaşılan orduları kapsar.

## 2026-12-18 — Ekip Ruhu arşiv kontrolleri sadeleştirildi

- Ordu gelişimi başlığındaki gruptaki görünen geçmişi sil düğmesi ile köy geçmişindeki başlangıç ve bitiş tarihi filtreleri kaldırıldı. Köy seçimi, geçmiş kayıtlarını düzenleme ve seçili kayıtları onayla silme korunuyor.
- JavaScript sözdizimi, `git diff --check` ve mevcut Node testleri (9/9) başarılı. Girişli tarayıcıda görsel doğrulama yapılmadı; veritabanı değişikliği ve canlı dağıtım yapılmadı.

## 2026-12-18 — Ekip Ruhu arşivi bireysel düzene uyarlandı

- Oyuncu seçimi ve yazıyla arama içeren takip alanı ile başlangıçta tüm görünür geçmiş kayıtlarını gösteren filtreli, sayfalı tablo eklendi. Oyuncu seçimi güncel paylaşılan orduları ve ilgili geçmişi gösterir; satırlar asker ikonlarıyla açılır. Not bölümü yoktur. Düzenleme ve seçili kayıtları onayla silme mevcut grup RPC'lerini kullanır.
- Geçmişte saklanmamış alanlar bilinmiyor gösterilir; veri kapsamı yalnız halen paylaşılan ve rolün görmesine izin verilen ordulardır. Veritabanı veya yetki değişikliği yapılmadı.
- Girişli yerel tarayıcıda tüm kayıtların ilk görünümü, oyuncu seçimi, güncel ordular ve geçmiş satırı detayı görüldü. Gerçek düzenleme/silme yapılmadı; diğer üye hesabı ayrıca denenmedi. JavaScript kontrolleri, `git diff --check` ve Node testleri (9/9) başarılı; canlı dağıtım yapılmadı.

## 2026-12-18 — Ekip arşivi Turnuva Yeri ve üye yetkileri

- `027_34_grup_gecmisi_turnuva.sql`, mevcut tetikleyici/fonksiyon önkoşulları doğrulanarak yalnız ahirtools-test projesine uygulandı. Yeni grup geçmişi TY değerini saklar; yalnız TY güncellemesi de geçmiş kaydı oluşturur. Mevcut eski snapshot'lar değiştirilmedi. Tetikleyici kişisel kayıtlarda da yalnız TY değişimini kaydeder.
- Migration önce işlem içinde test edilip geri alındı; yalnız TY güncellemesinin seviyeyi geçmişe yazdığı doğrulandı. Uygulama sonrası fonksiyon ve tetikleyici doğrulandı. Rollback işlemlerinde sequence artmış olabilir.
- `027_14_grup_gecmis_yetki_turnuva.sql` SQL JWT/rol simülasyonuyla geri alınarak çalıştırıldı: farklı üyenin kendi geçmişini görmesi, düzenlemesi ve silmesi, başkasının kaydını görememesi/düzenleyememesi, karma toplu silmede kısmi silme olmaması ve güncel ordunun korunması doğrulandı. İlk testte fixture alanları eksikti; düzeltilip başarıyla tekrarlandı. Gerçek üye oturumunda tarayıcı testi ayrıca bekliyor. Canlı dağıtım yapılmadı.

## 2026-12-18 — Üye oturumunda arşiv kontrolü

- Test Üye hesabının gerçek yerel tarayıcı oturumunda yalnız kendisine ait iki geçmiş kaydı ve oyuncu seçeneği göründü. Oyuncu takibi, toplu seçim ve temizleme, düzenleme penceresi ve iptal edilen toplu silme onayı kontrol edildi. Kullanıcıya ait geçmiş değiştirilmedi veya silinmedi; düzenleme/silme RPC işlemleri önceki geri alınan SQL rol simülasyonunda sınandı.

## 2026-12-18 — Ekip Ruhu savunma düzeni bireysel akışla eşitlendi

- Grup savunma ekranında kahraman seçimi, pabuç/flama ve kahramanlı/kahramansız süreler, TY/tılsım ayarları, asker türü/miktarıyla dağıtım, hedef asker toplamı ve geri sayım, birlik ayrıntıları, hedef savunma özeti ve seçili görevlerin toplu silinmesi bireysel akışla eşitlendi. Grup görevleri üyeye atanır, Görevlerim görünümünde kahraman bilgisi de gösterilir. Eski görevlerin bilinmeyen kahraman bilgisi korunur.
- `027_35` yalnız doğrulanmış ahirtools-test projesine uygulandı. Grup kapsamındaki kahraman çakışması ve geçmiş çıkış sunucuda reddedilir; seçili savunma görevleri yalnız grup planlama yetkisiyle atomik silinir. Mevcut stok koruması sürer. Üye ataması ve kişisel/grup ayrımı korunur.
- Migration öncesi ve sonrası geri alınan SQL testlerinde görev ataması/üye görünümü, kahraman çakışması ve varış sonrası kullanımı, stok aşımı, geçmiş çıkış, yetkisiz üye silmesi ve hatalı seçimde kısmi silmeme doğrulandı. İlk testte silme sonrası sorgu değerlendirme sırası düzeltildi ve test tekrar geçti. Rollback işlemleri sequence artırmış olabilir.
- İzole örnek verili yerel tarayıcıda hedef girişi, kahramanlı/kahramansız süre, dağıtım, özet ve yetişemeyen gönderinin reddi görüldü. Gerçek grup planı oluşturulmadı; eşzamanlı istek ve gerçek yönetici/üye arayüz akışı bu turda uçtan uca sınanmadı. JS sözdizimi, diff kontrolü ve Node testleri (9/9) başarılı; canlı deploy yapılmadı.

## 2026-12-18 — Gerçek hesaplarla savunma görevi uçtan uca

- Ekip Ruhu Deneme grubunda gerçek Yönetici oturumuyla `UÇTAN UCA TEST 18-12-2026` isimli plan oluşturuldu; Test Üye ordusundan 1 Kılıçlı, kahraman, %25 pabuç ve TY 16 içeren görev atandı. Üyenin saldırı rolü test için geçici hibrit yapılıp kayıttan hemen sonra saldırıya geri döndürüldü.
- Gerçek Test Üye oturumunda Görevlerim > Savunma görevlerim tablosunda görev, oyuncu/köy, hedef, çıkış ve varış saatleri, 1 Kılıçlı, kahraman, pabuç ve test notuyla görüldü. Üyenin planlama ekranına yetkisiz erişimi engellendi.
- Kayıt sonrası seçim kutusunun yeniden çizilene kadar devre dışı kalması sorunu giderildi; JS sözdizimi ve diff kontrolü başarılı. Test planı bu kayıtta silinmedi; kullanıcı onayı bekleniyor. Canlı dağıtım yapılmadı.

## 2026-12-18 — Uçtan uca test görevi temizlendi

- Kullanıcının açık onayıyla `UÇTAN UCA TEST 18-12-2026` planına ait tek savunma görevi, test grubunda adı, notu ve koordinatları doğrulanarak transaction içinde silindi. Yenilenen Test Üye Görevlerim ekranı 0 görev gösterdi. Önceden geçici değiştirilen ordu rolü saldırıya geri alınmıştı.

## 2026-12-18 — Savunmada köy adlandırması

- Bireysel Yönetim ve Ekip Ruhu Savunma Organize ekranlarının ortak metinlerinde hedef ifadeleri bağlama göre savunulacak köy veya köy olarak değiştirildi; ekleme, seçim, dağıtım, özet ve uyarı metinleri güncellendi. Alan adları ve mevcut görev kayıtları korunuyor.
- JavaScript sözdizimi, `git diff --check` ve mevcut Node testleri (9/9) başarılı. Bu turda girişli görsel doğrulama yapılmadı; veritabanı değişikliği ve canlı dağıtım yapılmadı.

## 2026-12-19 — Pasif oyuncu hesaplaması başlangıcı

- Oyuncunun herhangi bir köyündeki nüfus artışını ayrı değerlendiren ve eksik gün, yeni köy veya sahip değişikliğinde pasiflik sonucu vermeyen karşılaştırma çekirdeği hazırlandı. İki Node testi başarılı.
- Pasif Oyuncu Ara ve Yağma Listesi ekranları, tarihsel veri servisi, liste içe aktarma ve kullanıcıya özel saklama henüz geliştirilmedi. Veritabanı veya dağıtım değişikliği yapılmadı.

## 2026-12-19 — Yağma listesi eşleştirme hazırlığı

- Koordinat ve birebir köy adıyla eşleştirme için bir çekirdek hazırlandı. Aynı adlı köyler belirsiz olarak işaretlenir. Gerçek Travian CTRL+A/CTRL+C çıktısı ile bütün sayfa, liste ayrıştırma, vaha ve farklı dil biçimleri henüz doğrulanmamıştır.
- Üç çekirdek testi başarılı. Pasif arama ve liste sayfaları, hesap bazlı saklama, tarihsel API ve uçtan uca entegrasyon henüz tamamlanmadı. DB veya canlı dağıtım değişikliği yok.

## 2026-12-19 — Pasif arama veri erişimi hazırlığı

- Aktif dünya kapsamındaki son sekiz snapshot için sayfalı okuma ve snapshot bütünlüğü kontrolü yapan `api/map-history.js` hazırlandı. Kullanıcı/dünya kapsamlı yağma listeleri için RLS içeren `027_36` SQL dosyası hazırlandı. İkisi henüz veritabanına veya yayınlanan API'ye uygulanmadı.
- Yeni servis sahte veriyle sınandı, mevcut Node testleri başarılı. Gerçek veriyle yeni servis, tablo yetkileri, iki sayfanın arayüzleri ve Travian sayfa yapıştırması henüz doğrulanmadı. Yerel başlatıcı yeni API'yi çalıştırmıyor ve mevcut yayımlı API geçmiş kayıtları sunmuyor.

## 2026-12-19 — Pasif arama ve yağma listesi geliştirme

- `027_36_yagma_listeleri.sql` yalnız doğrulanmış ahirtools-test projesine uygulandı. Öncesinde aynı tablo transaction içinde oluşturulup iki gerçek test kullanıcı kimliğiyle sahiplik, başka kullanıcının okuma/değiştirme/silmesinin engellenmesi ve başka kullanıcı adına kayıt açamama sınandı; işlem geri alındı. Test dosyası `sql/tests/027_36_yagma_listeleri_yetki.sql` olarak kaydedildi.
- Tarihsel harita servisi bir seferde tek gün verecek şekilde düzenlendi; tarayıcı tarafı pasiflik/filtreleme, oyuncu ve güncel birlik ayrıntısı, seçim, harita açma, liste önizleme ve kullanıcı/dünya bazlı kayıt arayüzü hazırlandı. Bu yeni API henüz dağıtılmadığı ve yerel sunucu bu API'yi çalıştırmadığı için mevcut yerel sayfalar geçmiş verisine erişemiyor; özellik uçtan uca kullanıma hazır değildir.
- Europe 11 veritabanındaki 12–19 Aralık kayıtlarından iki köylü bir oyuncunun nüfus değerleri SQL ile okundu ve yedi günlük karşılaştırma testi geçti. İzole tarayıcı denemesinde bu gerçek nüfus örneği ve taklit servis kullanılarak arama, oyuncu ayrıntısı ve bellekte tutulan liste önizleme/kayıt akışı denendi. Bu, tüm gerçek veri veya gerçek hesapla uçtan uca servis testi değildir.
- Kullanıcının gönderdiği gerçek Ctrl+A/C çıktısında yalnız açık listenin satırlarının bulunduğu görüldü. Tüm sayfa biçiminde yalnız yağma tablo satırları işlenir; haberler ve köy yan menüsü işlenmez. Kapalı listeler uyarılır; belirsiz eşleşmeler seçim bekler. Gerçek tam kopyanın gerçek harita verisiyle eşleştirilmesi ve gerçek kullanıcıyla kalıcı liste kaydı henüz doğrulanmadı.
- Yerel Node testleri ve sözdizimi kontrolleri başarılı. Canlı veya test Vercel dağıtımı yapılmadı; API'nin gerçek veriyle bütünlük, yanıt süresi ve boyutu, tarayıcıda kullanıcılar arası ayrım ve çoklu sekme işlemi ayrıca doğrulanmalı.

## 2026-12-19 — Pasif arama gerçek veri ve hesap testi

- Kullanıcının açık onayıyla test dalı GitHub'a aktarıldı ve yalnız Vercel `ahirtools-test` projesine `ad12343` dağıtıldı. Europe 11 tarih servisi 12–19 Aralık tarihlerini döndürdü; gerçek tam harita verisiyle (85|28), iki günlük aramada 1.385 köy, oyuncu/köy geçmişi, güncel birlik üyeleri, seçili 50 köy ve 10 satırlık sayfalama görüldü.
- Gerçek Yönetici oturumunda, kullanıcının gönderdiği Travian kopyasından iki gerçek satır içeren geçici liste önizlendi ve kaydedildi. “Listemde olan” 2 sonuç gösterdi; “Listemde olmayan” 1.383 sonuç gösterdi ve iki köyü çıkardı. Test kaydı kullanıcının açık onayıyla silindi; ekran kayıtlı liste olmadığını gösterdi. Gerçek tüm kopyanın tamamı, diğer üye oturumu ve çoklu sekme açılması henüz uçtan uca test edilmedi.
- Yerel 8765 sunucusu yeni API'yi yönlendirmediği için sadece bu yerel kökenin Vercel test API'sine salt okunur CORS erişimine yönelik düzeltme hazırlandı; ayrı dağıtım ve yerel tarayıcı doğrulaması bekliyor. Bu erişim veritabanı anahtarını tarayıcıya vermez.
- `b220825` yalnız ahirtools-test Vercel projesine dağıtıldı. Açık yerel 127.0.0.1:8765 portalında gerçek sekiz günlük kayıtlar ve (85|28) için 1.385 sonuç doğrulandı; bir seçili köy için Travian pozisyon URL'si doğru koordinatlarla yeni sekmede açıldı. Travian oyun oturumunda hedef ekleme ve 50 sekmenin birden açılması denenmedi.

## 2026-12-19 — Yağma sayfası hız ve liste filtresi düzeltmesi

- Kullanıcı 50 köyün ayrı sekmelerde açıldığını kendisi doğruladı. Sayfa yavaşlığının kaynağı: her iki sayfanın her açılışta sekiz haritayı yeniden istemesi ve her harita için veritabanı sayfalarının art arda okunması. Liste sayfası artık yalnız son haritayı yükler; geçmiş günler için snapshot kimliği ve kayıt sayısı doğrulanarak tarayıcı önbelleği kullanılır; veritabanı sayfaları sınırlı paralellikle okunur.
- Kullanıcının yönetici hesabında 743 köylük bir liste bulunduğu arayüzde görüldü. Arama filtresi daha önce gelişmiş bölümde ve varsayılan “Tümü” idi; şimdi ana alana taşındı, kayıtlı köy varsa “Listemde olmayanlar” varsayılan seçilir ve kayıtlı liste/köy sayısı gösterilir. Kullanıcının kaydı değiştirilmedi.
- 20 Node testi ve JS sözdizimi kontrolü geçti. Canlı test ortamında yeni sunucu sürümü ve kullanıcının 743 köyüyle davranışın yeniden doğrulanması bekliyor.
- `6865ad8` kullanıcının daha önce onayladığı ahirtools-test ortamına dağıtıldı. Yönetici oturumundaki mevcut 743 köylük liste değiştirilmeden incelendi: (85|28), 2 gün aramasında yeni varsayılan “listemde olmayanlar” 700; “listemde olanlar” 685 sonuç verdi (toplam 1.385). Yeniden açılışta önbellek kullanımıyla arayüz yaklaşık 1–2 saniyede açıldı; bu ortam ve ağ için gözlemdir, garanti değildir. Yerel Test2 oturumu farklı hesap olduğu için 0 liste gösterdi; hesap izolasyonu korunuyor. Liste sayfası tekrar açılışında güncel harita ve kayıt ekranı görüldü. Kullanıcının listesi değiştirilmedi veya silinmedi.

## 2026-12-20 — Yağma sayfalarında hızlı açılış ve tasarım

- Ortak hesap/dünya arayüzünün aynı kapsamda modülü tekrar kurması engellendi; hesap penceresi açılıp kapatıldığında arama formu ve sonuçları korunur.
- Hesap/dünya bilgileri alındıktan sonra arama formu ve kayıtlı yağma listeleri harita geçmişi beklenmeden gösterilir; arama düğmesi geçmiş hazır olana kadar devre dışıdır. Liste önizlemesi için güncel harita henüz hazır değilse kullanıcı uyarılır; gerçek liste verileri değiştirilmez.
- Arama ve liste kartları, başlıklar, boş durum, sonuç sayısı, filtreler ve sonuç tablosu portal temasıyla yeniden düzenlendi. Yerel gerçek Europe 11 verisiyle 20 Aralık araması (1.348 sonuç), liste önizlemesi ve hesap penceresi sonrası sonucun korunması görüldü. Bir tarayıcı denemesinde form yaklaşık 1–2 saniyede göründü; bu bütün ağlar için garanti değildir.
- 20 Node testi, JS sözdizimi ve diff kontrolü başarılı. Arayüz/test düzeltmeleri yerelde; test Vercel dağıtım durumu ayrıca kaydedilmeli. Kullanıcının 743 köylük listesi değiştirilmedi.
- `421b7ed` yalnız ahirtools-test Vercel projesine dağıtıldı; gerçek Yönetici oturumunda mevcut 743 köylük liste görüldü. İlk bağlantıda oturum/dünya servisleri bekletebilir; tek bir yerel gözlem tüm koşullar için hız garantisi değildir.

## 2026-12-20 — İlk açılış ölçümü ve geçmiş veri boyutu

- Yerel tarayıcıda gerçek Europe 11 verileriyle geçici zaman ölçümü yapıldı: önbelleksiz bir denemede form kabuğu yaklaşık 1 saniyede, geçmiş metadata 1,8 saniyede, 8 harita ve hesaplama 6,9 saniyede hazır oldu; yaklaşık 5,1 saniye harita istekleri/aktarımı içindi. Ölçüm kodu uygulamadan kaldırıldı.
- Geçmiş günler için isteğe bağlı kompakt API biçimi hazırlandı: yalnız köy kimliği, oyuncu kimliği ve nüfus taşınır; güncel harita tam alanlarla kalır. Önbellekteki eski tam kayıtlar kullanılabilir; geçmişte kompakt saklanan gün güncel hâle gelirse tam kayıt yeniden alınır. 21 Node testi ve JS kontrolleri geçti. Test ortamına dağıtım ve gerçek veriyle yeni süre/sonuç karşılaştırması bekleniyor.
- Kompakt servisle önbelleksiz aynı gerçek veri denemesinde harita ve hesaplama yaklaşık 5,5 saniyede hazır oldu; (85|28), 2 gün sonucu öncekiyle aynı 1.348 idi. Ağ koşullarına bağlı tek örnektir. Sonraki iyileştirme: istemcinin her seferinde güncel ve doğrulanmış snapshot kimliğini alması koşuluyla, değişmeyen kamuya açık harita cevabını test CDN'inde kısa süre önbelleğe almak; kullanıcı/liste verisi önbelleğe alınmaz. 22 Node testi başarılı; gerçek servis testi bekleniyor.
- `a164a53` yalnız ahirtools-test projesine dağıtıldı. Gerçek günlük kompakt istek için ölçüm: CDN MISS 3.380 ms, aynı sürüm HIT 404 ms, yanıt 181.760 bayt. Yerel tarayıcı önbelleği devre dışı ve CDN soğukken 8 günlük akış 6,52 saniye, aynı koşulda CDN ısındığında 1,45 saniye sürdü; ölçümler tekil örneklerdir. 20 Aralık Europe 11, (85|28), 2 günlük arama eski tam veri sonucuyla aynı 1.348; gerçek Yönetici hesabının 743 köylük listesi görünür, varsayılan liste dışı arama 666 sonuç verdi. Kişisel kayıt değiştirilmedi. Geçici ölçüm kodu kaldırıldı. Tamamen soğuk CDN'deki ilk istek hâlâ birkaç saniye sürebilir.

## 2026-12-20 — Soğuk harita okuması
- 027_37 test veritabanında RLS ve servis rolü izinleri kontrol edilip geri alma denemesi sonrasında uygulandı. Europe 11 güncel 10.991 köy, iki biçimde de doğrulandı. Kişisel veriler sorguya dahil değil.
- Sürümlü istek başına tek SQL sorgusu ve sıkı alan sıralı aktarım eklendi. 24 Node testi geçti. Vercel test ölçümü bekleniyor.

- 35ae800 yalnız ahirtools-test Vercel projesine dağıtıldı. Node ile sekiz günün tüm kayıtları eski yanıtlarla aynı. Metadata dahil yeni 8 MISS 2,68 sn, 8 HIT 1,47 sn, eski 8 MISS 3,28 sn (ayrı denemeler).
- Portalda açık harita okumaları oturum ve özel liste yüklemeleriyle paralel başladı. Yerel uygulama içi tarayıcıda IndexedDB okumadan ve benzersiz günlük URL ile Europe 11 arama hazır 2,84 / 2,52 sn, liste haritası hazır 2,01 sn. (85|28) 2 gün filtresiz 1.348 sonuç. Geçici ölçüm kodu kaldırıldı.
- 6c556fd ahirtools-test üzerinde Ready. Son dağıtımda 8 CDN MISS ile Node metadata + veri + indeks 2,95 sn, 1.348 sonuç. Test tarayıcısında Yönetici 743 köy ile varsayılan liste dışı 666 sonuç; yeniden gezinmede harita hazır işaretine kadar iki sayfa yaklaşık 1,04 sn. Bunlar tekil ölçümlerdir, DB ve işlem belleğinin tamamen boş olduğu doğrulanmadı. Kullanıcı listelerinde değişiklik yok.

## 2026-12-20 — Yağma sayfaları görsel düzeni
- Üç kullanıcı miğferi için küçük PNG varlıkları, nüfus/köy simgeleri, harita bağlantısı, sayfa seçimi ve sabit seçim çubuğu eklendi. Liste içe aktarma ve kayıtlı liste araması yenilendi. SQL ve kayıt biçimi değişmedi.
- Yerelde Europe 11 arama, 50 seçim ve temizleme, oyuncu penceresi, açık/koyu tema ve liste kartları görüldü. Node 25/25. Kayıtlı liste denemesi test dağıtımında yapılacak.
- f1f9eaa yalnız ahirtools-test projesine dağıtıldı. Yerel iki koordinat önizlemede eşleşti. Testte 743 köylük listenin ilk 50 ve 100 satırı, köy adı ile tek eşleşme ve varsayılan liste dışı 666 sonuç doğrulandı. Liste değiştirilmedi.

## 2026-12-20 — Pasif oyuncu gelişmiş filtreleri
- Aralıklar yan yana, oyuncu ve birlik seçimleri haritadan önerili ve kaldırılabilir etiketli. Kabile hariç tutma kutuları, ayrı Natar anahtarı ve etkin filtre sayacı eklendi. Harici kaynak çalıştırılmadı, yeni veri isteği yok.
- Yerelde Europe 11 açık/koyu temada iki oyuncu + 10 mesafede 4 köy, Cermen hariç 3 köy, sıfırlamada 1.348 sonuç. Node 25/25. DB değişmedi.
- 3f60858 yalnız ahirtools-test ortamında hazır. Yönetici oturumunda 743 köylük liste dışı 666 sonuç, mesafe üst sınırı 10 iken 4 sonuç. Kullanıcı listeleri değişmedi.

## 2026-12-20 — Yağma sayfalarında yenileme
- Formlar oturum/dünya/listeler beklenmeden kuruluyor. Erken arama ve önizleme doğru dünya, hesap, liste ve harita hazır olduğunda çalışıyor. Liste erişimi doğrulamadan sonra, kişisel içerik önbelleğe alınmıyor. İki yağma sayfası arasında belge yenilenmeden geçiliyor. Sürümü yeniden doğrulanan genel harita indeksi paylaşılabiliyor.
- Yerel uygulama içi tarayıcı, Test2 ve Europe 11. Önce yenilemede arama formu 858 ms, liste formu 815 ms. Son beş açılışta formlar 51–88 ms, güncel veri 801–903 ms (tarayıcı önbelleği dolu). Erken arama 1.348 sonuç, erken önizleme 2 eşleşme, menü ve geri geçişi doğrulandı. Geçici zaman ölçümü kaldırıldı. Node 25/25.
- 44c348d yalnız ahirtools-test üzerinde hazır. Yenileme sonrasında erken arama güncel 743 köylük listeyi bekleyerek 666 sonuç verdi. Liste formu hem geçişte hem yenilemede veriden önce açıldı, 743 köy ardından doğrulandı. Kayıt değiştirilmedi.

## Tek yağma listesi — 027_38
- Test DB şeması ve mevcut veriler kontrol edildi. Her kullanıcı/dünya için tek kayıt kısıtı ve sunucu güncelleme zamanı, geri alınan prova sonrası yalnız test DB'ye uygulandı. Mevcut 1 liste, 743 köy korundu. Tekrarlı kayıt, aynı kimlikle güncelleme, eski sürümle yazma ve başka hesabın erişimi işlem sonunda geri alınan SQL testinde doğrulandı.
- Liste adı kaldırıldı. İlk kayıt sonrasında aynı satır güncelleniyor. Önizleme eklenen/çıkarılan köyleri gösteriyor ve eksilmeyi onaylatıyor. Yerel boş hesapta 2 köy önizlendi, kayıt yapılmadı. Node 26/26.
- 4fc8be0 ahirtools-test üzerinde hazır. Kayıtlı 743 köy için iki farklı köyün önizlemesinde 2 eklenecek ve 743 çıkarılacak uyarısı doğrulandı. Kaydetmeden aramaya geçildi, liste dışı filtre ve 743 köy korundu.
- 21.12.2026 Europe 11 üye oturumu uçtan uca testi. İlk kayıt ve güncelleme sonrası aynı kimlikte tek satır ve iki köy, farklı güncelleme zamanı doğrulandı. Tam yenilemede liste korundu. İki günlük aramada 1.424 köyden 1.422 liste dışı ve 2 liste içi sonuç doğrulandı. Aynı oyuncunun iki köyü değiştirildiğinde filtreler doğru köyleri gösterdi. İki köylük test kaydı bırakıldı.

## Yağma — Kaç Asker Gerekli?
- Yerel test dalında ortak mesafe motoruyla çıkış başına birlik/hız, Turnuva Yeri, tılsım, aralık ve miktar ayarları eklendi. Her rota ayrı yukarı yuvarlanır. Geçersiz rotalar toplamı kısmi yapar. Deneme hedefleri ve manuel atamalar sayfa ömrüyle sınırlı.
- Türkçe tam sayfa içe aktarma, açık liste satırlarında kenar çubuğu ve mesafeyle doğrulanabilen çıkışı ve okunabilen asker miktarını villages içindeki routes dizisine ekler. Eski kayıtlar için manuel koordinat ve toplu taşıma var. Şema değişmedi.
- 29/29 Node testi geçti. Yerelde Europe 11 Test Üye hesabının iki kayıtlı hedefinde hız seçimi ve örnek metin önizlemesi denendi. Deneme rotasında tek yön 60 dk, 5 asker, 60/30 dk aralıkta 10/20 asker doğrulandı. İkinci çıkışta 40 alan, hız 10, TY 5 ve 2× tılsımla 15 asker doğrulandı. Gerçek listeye yazılmadı. Yeni biçimin veritabanına yazılıp geri okunması denenmedi. Dağıtım yapılmadı.

## Kaç Asker Gerekli — çıkış köyü ve liste raporu
- Yerelde Türkçe tam sayfa metninden çıkış başlığı, liste, nüfus, mesafe ve satır başına asker okunuyor. Kenar çubuğu ve tekil harita ismiyle koordinat bulunuyor. Tek kayıt içinde liste başlıkları ilk hedefte raidFolders alanında, rota satırları hedeflerin routes alanında yer alıyor. Kapalı listelerin okunmayan hedefleri eksik gösteriliyor.
- Asker sayısı alanı kaldırıldı. TY ve tılsım köy bazlı. Metinde hız ve aralık yok, 10 alan/sa ve 60 dk düzenlenebilir varsayım. Kayıt değiştirmeyen yapıştırma önizlemesi eklendi. Harita önbelleğindeki eski sürümleri temizlerken anahtar imlecinde oluşan hata giderildi.
- 31/31 Node testi geçti. Europe 11 yerel üye oturumunda iki çıkış, üç başlık ve dört örnek hedefin önizlemesi doğrulandı. TY ve tılsım değişikliği yalnız ilgili çıkışı etkiledi. Kalıcı kayıt yapılmadı, JSON dönüşü otomatik test edildi. Dağıtım yapılmadı.

## Kaç Asker Gerekli — karma gönderimler
- Yerel hesaplayıcı kayıtlı listeyi sorgulamıyor. Tek yağma aralığı tüm çıkışlara uygulanıyor. TY, tılsım ve koordinat düzeltmesi köy bazlı. Köy ve birlik türü toplamları tabloya taşındı.
- Doğrudan yapıştırmada HTML tablo hücrelerindeki birlik kodları, adları ve miktarları hedef adı, nüfus ve mesafeyle eşleniyor. Türü okunamayan satırlar hesaba katılmıyor. Aynı hedefte birden çok tip varsa en yavaş hız kullanılıyor. Yapıştırılan veri kaydedilmiyor.
- 34/34 Node testi geçti. Yerel Europe 11 tarayıcı testinde gerçek köy satırları ve simüle HTML simgeleriyle 60/30 dk için 196/388 asker, simgesiz metin uyarısı ve temizleme doğrulandı. Canlı oyun panosunun özgün HTML yapısı doğrulanmadı. Dağıtım yapılmadı.

## Kaç Asker Gerekli — gerçek pano simge biçimi
- Travian asker hücresindeki unit_small tribe3 t4 biçimini destekledik. Kabile ve asker sırası birlikte okunuyor. Dönüş süresi ayrıca gösteriliyor.
- Gerçek panodan yerel olarak ayrıştırılan 33 liste ve 540 hedefin tamamında birlik eşleşmesi ve pozitif süre/tur/ihtiyaç doğrulandı. Bu kontrol metindeki mesafeleri kullandı. Ham kopya kaydedilmedi. Tarayıcıda gerçek hücre yapısıyla oluşturulan iki farklı simgeli örnekte Europe 11 haritasıyla tüm sütunlar doğrulandı. Node 35/35. Dağıtım yok.

## Karma yağma listesi ve birlik türü toplamları
- Genel, köy, liste ve hedef ihtiyaçları birlik türüne göre gösterildi. Tekrar eden toplam sütunu kaldırıldı.
- 36/36 test geçti. İki köy ve üç birlik türü içeren örnekte TY ve tılsım etkisi doğrulandı. Gerçek karma liste denenmedi. Yerelde hazır, dağıtım yapılmadı.

## Kaç Asker Gerekli — hızlı açılış
- Form hesap ve dünya doğrulamasından önce açılıyor. Harita ilk yapıştırma veya hesaplama sırasında isteniyor. Geç gelen koordinatlar mevcut raporu ayarları koruyarak güncelliyor.
- Yerel tarayıcıda bir yenilemede form 128 ms içinde göründü (soğuk açılış ölçümü değil). Test Üye, Europe 11 haritası ve örnek tek hedefle 44 Toytatın Şimşeği doğrulandı. Gecikmiş ve başarısız harita yanıtları simüle edildi. 38/38 test geçti. Dağıtım yok.

## Yağma menüsü
- Kullanıcı isteğiyle Yağma Listesi Verimliliği ve Yağma Raporları sayfaları ve menü kayıtları kaldırıldı.

## Yağma Zamanlayıcısı
- /portal/yagma/zamanlayici/ sayfası eklendi. Son süre ve ton tarayıcıda tutulur. Sound ile üretilen uyarı Web Audio ile 65 saniye çalacak şekilde zamanlanır. Sayfadan ayrılınca sayaç kapanır.
- Yerel tarayıcıda üç saniyelik tur, yeniden başlatma, duraklatma, devam, süre değiştirme ve durdurma denendi. Ses örneği dinlendi. 65 saniyenin tamamı ve arka planda oynatma ölçülmedi. Mevcut 38 test geçti. Dağıtım yapılmadı.

## Saatlik Yağma
- /portal/yagma/saatlik-yagma/ sayfası haftalık toplamları kullanarak son aralık ve hafta ortalamasını hesaplar. Pazartesi 00.00 UTC haftası, seçilebilir saat farkı, geçmiş, düzenleme, silme ve dönem grafiği eklendi.
- 027_39 yalnız ahirtools-test veritabanına uygulandı. İki hesapla sahiplik ve işlem testleri rollback ile geçti. Europe 11 yerel tarayıcı önizlemesi UTC+3 ve UTC+5 ile doğrulandı. Tarayıcıdan kalıcı örnek kayıt eklenmedi. Vercel dağıtımı yok.

## Saatlik Yağma — kişisel hafta başlangıcı ve grafik
- 027_40 yalnız ahirtools-test veritabanına uygulandı. İki kullanıcıyla upsert ve erişim testleri geri alındı. Varsayılan pazartesi 00.00. Gün ve saat hesap/dünya bazında kaydedilir, cihazın yerel saatinde tüm geçmiş yeniden hesaplanır.
- Otomatik grafik bu hafta için aralıkları, uzun dönemler için hafta başından son ölçüme kadar olan ortalamaları gösterir. Gerçek 181 kayıtta pazartesi 03.00 ile 18 haftalık değer doğrulandı. Kullanıcı ayarı değiştirilmedi. Sekme testi 181 örnek ölçümle 360 ve 1000 pikselde yapıldı. Dağıtım yok.

## Yağma sayfalarındaki kısayollar
- Yağma Listesi kartından iki kısayol kaldırıldı. Pasif Oyuncu Ara içindeki Yağma listem bilgisi artık bağlantısız, ev simgesi ve dinamik köy sayısı korundu. Yerel testler 43/43.

## Ekip Ruhu — Kahramanım
- Görevlerim ile Ordu Ekle arasına Kahramanım eklendi. Pabuç ve flama grup ve üye bazında tutuluyor. Savunma Organize açıldığında grup_savunma_ordulari paylaşılan ordulara sahibinin varsayılanlarını ekler. Bireysel Yönetim ve ordu kayıtları değişmedi.
- 027_41 yalnız ahirtools-test üzerinde uygulandı. Üye kaydı, güncelleme, yetki ve planlayıcı okuma testi geri alındı. Yerel testler 44/44. Tarayıcıda Test Üye için aktif grup yoktu, menü ve boş durum görüldü. Dağıtım yapılmadı.
- İki hesapla yerel tarayıcı kontrolü tamamlandı. Gruba katılan üyenin kaydettiği %75 pabuç ve Birlik %20 flama yenilemede korundu ve yönetici ordu seçiminde otomatik geldi. Geçici paylaşım kapatıldı, üyelik ve ekipman korundu. Plan veya görev oluşturulmadı.

## Tılsım Yönetimi
- Bireysel ve Ekip Ruhu ortak relics-core.js, relics.js ve relics.css kullanıyor. Üye ekipmanını da içeren grup_savunma_ordulari tüm paylaşılan satırları getirir. Tılsım ekranı planlama yetkisini ve saldırı rolünü kontrol eder. Kişisel sorgu yalnız seçili dünya ve hesap içindir.
- Natar profilinde köy adı ile parantezdeki adın tekrarı aranır. TR/EN tür ve boyut eşlemesi var. Dağıtım sabit seçimler dışında en çok farklı oyuncu ve tılsımı en kısa toplam yol süresiyle eşleştirir. Taslak yalnız sekme içinde hesap, dünya ve grup bazında tutulur. Görev yayını yok.
- İki orijinal profilde 87/87 koordinat, tür ve boyut aynı. 20 örnek oyuncuyla 1.740 rota ve çakışmasız 20 atama iki dilde aynı çıktı. Yerel tarayıcıda profil kesiti ve kayıtlı ordularla iki ekran, sıralama, manuel seçim, öneri, yenileme ve kapsam ayrımı kontrol edildi. 49 test geçti. SQL veya dağıtım yok.

## Tılsım görevleri ve paylaşım
- Ekip Ruhu Planım mevcut grup_plani_kaydet ve grup_plani_iptal akışını kullanır. Çıkış boşsa gönderim anı, doluysa yerel saat kullanılır. Görevlerim içinde Tılsım görevlerim tablosu var. Tılsım görevleri operasyon listesinden ayrıldı. Yeni veritabanı şeması gerekmedi.
- Planım üzerinden tek oyuncu veya tüm plan için WhatsApp metni ve PNG kopyalanabilir. Ordu gücü paylaşılmaz. Tarayıcıda iki ayrı metin ve iki PNG çıktısı panodan doğrulandı. Plan adı, saat alanı ve geçmiş saat engeli kontrol edildi.
- 51 test başarılı. sql/tests/027_41_tilsim_gorevleri.sql test veritabanında yönetici ve üye bağlamlarıyla yayın, kişisel liste ve iptali doğrulayıp işlemi geri aldı. Tarayıcıdan kalıcı görev gönderilmedi. Dağıtım yapılmadı.

## Tılsım Yönetimi görsel ve işlevsel kontrolü
- İki kapsamda ikonlu tür filtreleri, kabile ve tılsım görselleri, özet kartları ve mobil eşleşme düzeni eklendi. Ekip Ruhu taslağı plan adını ve çıkış saatini de sekmede saklar.
- Üye kimliğine göre tek atama uygulanır. Aktif görevdeki üyeler ve koordinatlar varışa kadar yeni önerilerden çıkarılır. Gönderim öncesi görevler yeniden sorgulanır.
- 52 otomatik test geçti. Gerçek Türkçe ve İngilizce Natar profilleri 87 koordinat, tür ve boyutta eşleşti. Yerel masaüstü tarayıcısında örnek profil ve kayıtlı ordularla tür filtresi, iki bireysel atama, taslak ayrımı ve iki görevli üyenin dışlanması doğrulandı. Mevcut görevler değiştirilmedi. Test DB 027_41 görev testi geri alınarak geçti. Dağıtım yok.

## Harita & İstihbarat
- Altı yerel portal ekranı mevcut map-history servisini ve IndexedDB önbelleğini kullanıyor. Tam tarihçe yalnız harita bölümünde istenir. Sekiz kayıt ile yedi günlük fark hesaplanabilir. Aralıklı günler arasında olay çıkarılmaz. Köy devri nedeni ve boş tarla türü bilinmiyor.
- Dünya Haritası, Oyuncular, Birlikler, Köy ve Çevre, Harita Günlüğü ve Takip Listem mevcut URL'lerde. Yıldızlı takip bu tarayıcıda hesap/dünya kapsamında tutulur. Günlük sayfalıdır, profil ve takip özeti son 100 olayı içerir.
- Yerel masaüstü tarayıcıda Europe 11 için 18–25 Aralık 2026 aralığında 1.578 oyuncu, 93 birlik, 10.879 köy. Referans profillerin nüfus, üye, köy değerleri karşılaştırıldı. Takip denemesi geri alındı. Profil geçişinde portalın world parametresini kaldırmasıyla kaybolan filtre düzeltildi. 1.002 köylü birlik ve koordinat merkezleme tekrar doğrulandı. 56 test başarılı. SQL değişikliği ve dağıtım yok.

## Dünya haritası sürükleme ve karşılaştırma
- Harita üzerinde sürükleme, imleç merkezli tekerlek yakınlaştırması, tıklanabilir mini harita, birlik ve oyuncu karşılaştırma paneli eklendi. Seçimler geçicidir. Oyuncu işaretleri birlik renginin üzerine çizilir, ortak köyler bir kez listelenir.
- Europe 11 yerel tarayıcı testinde 150 sağa ve 90 aşağı sürükleme 1× ve 2× için sırasıyla (-80|48) ve (-40|24) verdi. İki birlik ile iki oyuncu 1.817 köy gösterdi. Gizleme, mini harita ve seçimleri temizleme doğrulandı. 59 test geçti. Dağıtım yapılmadı.

## Dünya haritası grupları
- Birlikler ve oyuncular aynı grupta renk ve isteğe bağlı ad ile kaydedilebilir. Hızlı seçimden grup oluşturma, düzenleme ve görünürlük eklendi. Kayıtlar tarayıcıda hesap ve dünya bazında tutulur. Oyuncu rengi birlikten önceliklidir.
- Europe 11 tarayıcı kontrolünde VIP, TÜRK. ve Rottweiler toplam 1.817 farklı köy gösterdi. Yenileme sonrası gruplar korundu. İlk grup gizlenince AkiGo4511 grubunun 23 köyü kaldı. Renk güncellemesi doğrulandı ve iki deneme grubu kaldırıldı. 62 test geçti. Dağıtım yapılmadı.

## Dünya haritası etki alanları
- Birlikler otomatik renklendirilir. Kayıtlı gruplar kendi rengiyle tek yoğunluk alanı oluşturur. Kenarlar sarılır, baskın yerel yoğunluk gösterilir. Kamera hareketinde katman tekrar kullanılır. Etki alanı, adlar ve ızgara ayrı kapatılabilir.
- Europe 11 üzerinde 10.879 köy, VIP hızlı seçiminde 1.002 köy, 2× yakınlaştırma, renk korunması ve alan anahtarı yerel tarayıcıda kontrol edildi. 66 test geçti. Dağıtım yok.

## Dünya haritası köy ölçeği ve kişisel işaretler
- 64× yakınlaştırma, ölçeğe bağlı yoğunluk geçişi, köy ve merkez simgeleri, çakışma kontrollü adlar, tam ekran ve koordinat/isimle odaklanma eklendi. Konum ve oyuncu işaretleri tarayıcıda hesap ve dünya bazında saklanır.
- Yerel Europe 11 kontrolünde tam ekrana giriş/çıkış, koordinattan köye gitme, keşif notu kaydetme, yenileme sonrası işarete dönme ve geçici notu kaldırma denendi. 32× köy etiketleri ve 64× yakınlaştırma doğrulandı. 68 test geçti. Dağıtım yapılmadı.

## Dikdörtgen dünya haritası ve sabit seçim
- Ana harita tıklaması yalnız seçimi ve not panelini günceller. Tuvalin gerçek oranı kamera, sürükleme, yakınlaştırma, etiketler, yoğunluk ve mini harita görünüm çerçevesine uygulanır. Tam ekranda katlanabilir panel seçimin karşı tarafına açılır. Yakında köy bilgi kartı eklendi.
- Europe 11 yerel tarayıcı testinde normal tuval 837 × 749, tam ekran 2048 × 1152. 16× (88|26) merkezinde iki farklı seçim kamerayı değiştirmedi. 145 px sağa ve 96 px aşağı sürükleme sonrası (85|28) doğrulandı. 70 test geçti. Dağıtım yapılmadı.

## Harita koordinatları ve aktiflik
- Dünya Haritası X/Y şeritleri normal ve tam ekranda doğrulandı. Harita altındaki köy tablosu kaldırıldı. Köy ve Çevre için mesafe filtresi açıklandı.
- Oyuncular ve Birlikler günlük toplam nüfus artışlarını gösteriyor. Europe 11 (25.12.2026) kontrolünde son üç günde 792 aktif oyuncu ve son günde 31 aktif birlik görüldü. Eksik günlerde sayaç veri eksikliğini bildirir.

## Bölgesel Analiz
- Köy ve Çevre menüsü mevcut adres korunarak yenilendi. Bölgesel radar, grup ve birlik payları, dost/rakip seçimi ve en yakın köyler, tarama merkezi kaydı, hareketler ve haritadan geçiş eklendi. Tercihler hesap/dünya bazında bu tarayıcıda tutulur.
- Yerel Europe 11 kontrolünde 20 karede 147 köy, 24 merkez, 2 yeni köy, 10 karede 35 köy doğrulandı. Harita geçişi ve birlik filtresi çalıştı. Test tarayıcısında grup olmadığından grup çakışması ve ilişkiler yapay verilerle sınandı. 76 test geçti. Dağıtım yok.

## Bölgesel Analiz ve harita sayaçları
- Altı sayfada dünya toplamları ve büyük aktif sayaçlar yer alıyor. Köy payı yalnız birlikleri gösteriyor. Dost ve rakip ayarları ayrı bölümde. İki günlük köy hareketi filtresinde eksik kayıt ve sahip değişimi belirsiz tutuluyor.
- Yerel Europe 11 testinde altı sayfada 792 aktif oyuncu ve 31 aktif birlik görüldü. 88|26 çevresinde 20 karede 147 köyün 80'i pasif, 66'sı büyüyen, 1'i belirsiz. 78 test geçti. Dağıtım yapılmadı.

## Bölgesel Analiz adresi ve hesap filtresi
- Yeni adres /portal/harita/bolgesel-analiz/. Önceki adres sorgu ve konum bilgilerini koruyarak yönlendirir. Genel sayaçlar sadece bu sayfadan kaldırıldı. İlişki ayarları ve köy hareketi seçimi kaldırıldı.
- İki günlük hesap filtresi tüm dünyadaki köyleri denetler. Eksik geçmişte hesap gizlenmez. Başlangıç tercihine dahil edildi.
- Europe 11 yerel tarayıcı kontrolünde 85|28, 20 kare için 154 köy ve 38 oyuncudan 127 köy ve 20 oyuncuya inildi. Eski adres, harita bağlantısı ve harita sayaçları doğrulandı. 79 test geçti. Dağıtım yok.

## Dünya Haritası pasif hesap filtresi
- Bölgesel Analiz ile aynı iki günlük hesap denetimi atlas-core içinde paylaşılıyor. Haritada köyler, arka plan, etki alanları, mini harita ve işaretler filtrelenir. Menü geçişlerinde bölge dosyalarının eksik kalması giderildi.
- Yerel Europe 11 testinde SGS 788 → 769 → 788 köy, tam ekranda filtreli 769. Menüden çift yönlü geçiş ve 85|28 bölge kontrolü (127 köy) başarılı. 80 test geçti. Dağıtım yok.

## Bölgesel Analiz radarı
- Radar köy üzerine gelince köy, koordinat, oyuncu, birlik ve nüfus bilgilerini gösteriyor. Tıklama oyuncu profilini açıyor. Europe 11 üzerinde iki profili açıp kapattıktan sonra (85|28), 20 kare, pasif hesap filtresi ve 127 köy korundu. 80 test geçti. Yalnızca yerel test dalında çalışıldı.

## Yeni sohbet için devir kaydı
- CODEX_HANDOFF.md başına güncel ürün durumu, son radar doğrulaması, çalışma sınırları ve başlangıç adımları eklendi. Eski devir tarihsel arşiv olarak korundu. Kullanıcının isteğiyle yerel test commitleri ve devir GitHub origin/test dalına gönderilecek. Dağıtım yapılmayacak.
