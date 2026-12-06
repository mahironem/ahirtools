# AhirTools proje haritası

- `portal/assets/app.js`: ortak portal kabuğu, giriş ve yönlendirme.
- `portal/assets/nav.js`: sayfa ve menü tanımları.
- `portal/assets/native-army.js`, `native-rivals.js`, `native-operation.js`: bireysel ordu, rakip ve operasyon ekranları.
- `portal/assets/styles.css`: portal görünümü.
- `portal/birlik/ekip-ruhu/`: ekip ekranları ve giriş noktaları.
- `api/`, `lib/`: Vercel uçları ve harita SQL ayrıştırıcısı. Gizli anahtar yalnız sunucuda.
- `sql/`: test veritabanı geçişleri. `sql/tests/`: geri alınabilir erişim regresyonları.
- `database/manual/`, `database/tests/`: harita şeması ve aktarım.
- `tests/`: Node testleri. Yerel kontrol: `node --test`.

## Çalışma başlangıcı

1. `AGENTS.md` içindeki dal ve güvenlik kurallarını uygula.
2. Güncel durum ve sıradaki adım için `PROJECT_STATUS.md` ile `CODEX_HANDOFF.md` oku.
3. Gerçek şema ve kodu bu haritadan üstün tut.
4. Yalnız `test` dalında çalış. Önemli geliştirme sonunda durum günlüğünü güncelle.
