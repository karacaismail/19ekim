# Fiyat tablosu yeniden tasarımı: ortak DOM sözleşmesi (7 Aralık 2026)

Bu belge paralel çalışan görünüm, test ve belge işlerinin ortak sözleşmesidir. Veri `src/data/paketDegeri.ts` içindedir.
Görünüm `src/views/FiyatlandirmaPage.tsx`, stil `src/styles/pazar.css`, test `tests/fiyatlandirma.spec.ts` ve
`tests/paket-degeri.spec.ts` dosyalarıdır.

## Bölüm sırası (`BOLUMLER`)

Sayfa fiyat tablosuyla başlar (kullanıcı isteği 7 Aralık 2026 Pazartesi). Sayfa başlığından hemen sonra paket kartları
gelir. Bu sayfada bölüm dizini yoktur. Eski giriş kutusu (`.pz-giris`) artık “Öneri özeti” bölümünün içindedir.

Fiyat bloğu ilk üç bölümdür (kullanıcı isteği 7 Aralık 2026 Pazartesi). Eski “Paket kapsamı” tabloları ayrı durmaz: her kapsam
satırı değer tablosunda bir satırın içindedir (`DegerSatiri.kapsam`, test denetler). Teklif kotası notu (`KOTA_NOTU`) değer
tablosunun notundadır. Ücretsiz paketin sınırları başlangıç şeridindedir.

1. `paketler` Önerilen paketler
2. `deger` Paket değer tablosu (eski kapsam satırları dahil)
3. `ek-moduller` Paket dışı ek modüller
4. `oz` Öneri özeti (eski giriş kutusu: önerinin özü, bugün ve öneri farkları, sayfa notu)
5. `bugun` Bugünkü fiyat planları
6. `elestiri` Bugünkü planların sorunları
7. `deneme` Deneme ve ödeme duvarı
8. `kararlar` Karar bekleyen sorular
9. `kaynaklar` Kaynaklar

## `#paketler`

- Ücretsiz paket karşılaştırmaya girmez. `div.pz-baslangic#oneri-ucretsiz` şerididir. Şeritte `.pz-paket-ad` (“Ücretsiz”),
  `.pz-paket-tutar` (“0 €”), `BASLANGIC.metin`, Ücretsiz paketin maddeleri ve geçiş cümlesi vardır. Başlığın yanında
  `BASLANGIC.hazirlik` hapı (“Hazır değil”) durur: Ücretsiz paket bugün istoc.com’da açılamaz.
- Üç ücretli paket: `ul.pz-paketler[data-sayi="3"]` > `li.pz-paket#oneri-{standart|pro|kurumsal}[data-seviye="1|2|3"]`.
  - Platinium (`pro`) ortadadır: `data-one` ve `data-edge="top"` taşır. Kartta `span.chip.pz-cip.pz-one-cip` “Önerimiz” yazar.
  - Kart sırası: `.pz-paket-seviye` (“Seviye 2: Büyüme”), `h3.pz-paket-ad`, `.pz-paket-baslik` (kartın `baslik`),
    `.pz-paket-kimin`, `.pz-paket-fiyat` > `.pz-paket-tutar` + `.pz-paket-birim`, `.pz-paket-yillik`, `.pz-paket-is`
    (kendi satırında “Bu paketin işi” etiketi, altında `is` cümlesi), `ul.pz-paket-maddeler` (her `oneCikanlar` satırı için hücre metni, hücre hazırlığı “hazir”
    değilse yanında `span.chip.pz-cip[data-hazirlik]` ve `DEGER_HAZIRLIK_ADI`), `.pz-paket-ekip` (başlık “Ekibimiz sizin
    için” ve `ekip` maddeleri), yalnız Platinium’da `.pz-paket-nedenler` (başlık “Neden Platinium?”), `.pz-paket-gecis`.
  - Fiyat, birim, yıllık, kimin ve geçiş `ONERI_PAKETLERI` kaydından gelir. Test `#oneri-pro .pz-paket-tutar` = “599 €”,
    `#oneri-standart .pz-paket-tutar` = “399 €”, `#oneri-kurumsal .pz-paket-tutar` = “Teklif” bekler.
- `#paketler` içinde fiyat tablosunda olmayan euro tutarı yazılmaz. `FIYAT_TABLOSU_NOTU` bölümün sonunda kalır.

## `#deger`

- Bölüm başlığı, açıklaması ve `.pz-notlar` notu yoktur (kullanıcı isteği 8 Aralık 2026 Salı).
- Hazırlık lejantı yoktur (kullanıcı isteği 8 Aralık 2026 Salı). Hazırlık hapları yalnız tabloda durur.
  Seviye lejantı `ul.pz-lejant.pz-seviye-lejanti` 0–3 seviyeyi ölçüyle gösterir.
- Her grup için `div.pz-deger-grup#deger-grup-{id}`: başlık satırı (`.pz-deger-grup-ust`: grup adı tablo başlığıdır,
  yanında `.pz-deger-soz` grubun sözü ve Kotler düzeyi ipucu düğmesi) ve bir `DataTable` (`id="deger-{grup.id}"`,
  `title=grup.ad`).
- Sütunlar:
  - `ad`: `rowHeader`, `editor: true`, `text: s.ad`, render = `Ipucu` düğmesi `button.pz-ipucu-dugme[data-tur="neden"]`.
    Düğmenin görünen yazısı satır adı ve bilgi simgesidir. Erişilebilir adı “{satır adı}: neden önemli” olur.
  - `standart`, `pro`, `kurumsal`: `editor: true`, başlık `span.pz-sutun-baslik` (paket adı ve “Seviye N: ad”),
    `label` = paket adı. Hücre `span.pz-deger-hucre[data-seviye]` içinde `span.pz-seviye[data-seviye]` (üç çubuklu ölçü,
    `aria-hidden`), `span.pz-seviye-ad` (SEVIYE_ADI), `span.pz-deger-metin`. Hücre hazırlığı satırdan farklıysa
    `span.chip.pz-cip[data-hazirlik]`. Hücrede `vurgu` varsa bütün hücre içeriği `button.pz-ipucu-dugme[data-tur="vurgu"]`
    içindedir (erişilebilir adı “{paket adı}, {satır adı}: bu pakette neden önemli”).
  - `durum`: `summary: true`, editor değil, başlık “Durum”, render = `span.chip.pz-cip[data-hazirlik]` + `DEGER_HAZIRLIK_ADI`.
- Öne çıkan sütun Platinium’dur. Tablo görünümünde Platinium başlığı ve hücreleri `--surface-changed` olmayan ama ayırt
  edici bir zeminle (vurgu yüzeyi) çizilir. Seçici `.pz-deger-grup table :is(th, td):nth-child(3)`.
- İpucu paneli Mantine `Popover` ile açılır (`classNames.dropdown: 'pz-ipucu-panel'`). Fareyle üzerine gelince açılır,
  çıkınca kapanır. Tıklama ve Enter/Space paneli sabitler ya da kapatır. Escape kapatır, odak düğmeye döner.
  Panel içeriği: `p.pz-ipucu-baslik` (“Neden önemli” ya da “{paket} paketinde neden önemli”), `p.pz-ipucu-metin`,
  satır ipucunda `p.pz-ipucu-dayanak` (kendi satırında “Dayanak” etiketi, sonra `cite[data-yalin="kunye"]` içinde yazar ve eser, sonra ilke), grup ipucunda Kotler düzeyi.
  Düğmede `aria-expanded` ve açıkken `aria-controls` vardır.
- Tablonun altında `ul.pz-ilkeler` > `li.pz-ilke#ilke-{id}` (her `SUNUM_ILKELERI` kaydı: ad, yazar, uygulama).

## Ortak kurallar

- En küçük metin 14 CSS px, en ince yazı 300. Sayfa 320–1280 px arasında yatay taşmaz. Düğme en az 44 CSS px.
- Kavisli vurgu kenarı yok, çevreleyen odak halkası yok, yüzey köşeleri 0. Hap yalnız `.chip`.
- Renk ve hareket yalnız tokendan gelir. JS içinde sabit süre ya da easing yok. Satır içi stil yok.
- Metinde noktalı virgül ve uzun çizgi yok. Tarih “7 Aralık 2026 Pazartesi” biçimindedir.

## Sayfa bölünmesi (kullanıcı isteği 8 Aralık 2026 Salı)

Fiyatlandırma sayfasında yalnız fiyat tablosu durur. Fiyat tablosuna girmeyen bilgi yeni “Fiyatlandırma gerekçesi”
sayfasındadır (`/gerekce/`, görünüm `src/views/GerekcePage.tsx`, kayıt `icerik.ts` kimliği `gerekce`, menüde
Fiyatlandırma’dan hemen sonra).

### `/pricing/`

- `.pz-sayfa` içinde yalnız iki bölüm vardır, sırasıyla `section#paketler` ve `section#deger` (kullanıcı isteği
  8 Aralık 2026 Salı). Karar soruları cevaplandı ve sayfadan kalktı, cevaplar gerekçe sayfasında `#kararlar` bölümündedir. `#paketler` ve `#deger` bölüm başlığı, numarası ve açıklaması olmadan durur
  (`data-basliksiz` taşır, iskelet testi bu bölümleri başlık ölçüsünden ayırır). Her bölümde ekran okuyucu için
  görünmez bir `h2.visually-hidden` vardır, bölüm `aria-labelledby` ile bu başlığa bağlanır. Böylece başlık düzeyi h1’den h3’e atlamaz. Sayfada
  `.pz-giris`, `.pz-degisim`, `.pz-elestiri`, `#bugun`, `#deneme`, `#kaynaklar`, `.pz-modul`, `.pz-ilkeler`, `.pz-ilgili`
  ve bölüm dizini yoktur.
- `#paketler` değişmez (başlangıç şeridi, üç kart, `FIYAT_TABLOSU_NOTU`).
- `#deger` içinde seviye lejantı ve yedi `.pz-deger-grup` durur. Yedinci grup
  `karar-disi` (“Bilerek vermediğimiz sözler”) bağlayıcı kararla verilmeyen maddeleri yazar: her hücre seviye 0
  “Verilmez”, hazırlık “Kararla kapalı”. Bu grup paketin özellik sayısına girmez. Grupların ardından
  `div.pz-ek-moduller#deger-ek-moduller` gelir. Bu blokta başlık “Paket dışı ek modüller” ve bir `DataTable`
  (`id="deger-ek-moduller-tablo"`) vardır. Satırlar `EK_MODULLER` sırasıyla, `rowKey` = modül kimliği.
  - Sütun `ad`: satır başlığı, `editor: true`, `text` = modül adı. İçerik `button.pz-ipucu-dugme[data-tur="modul"]`,
    erişilebilir adı “{modül adı}: ne verir”. Panelde `p.pz-ipucu-metin` = `verir`, ayrıca fiyat birimi (`birim`).
  - Sütunlar `standart`, `pro`, `kurumsal`: düz metin “Eklenebilir” ya da “Yok”. Paketler `ekModulPaketleri(m)`
    (`paketDegeri.ts`) ile `m.paketler` metninden çıkar: “Bütün paketler” → üçü, aksi hâlde metinde geçen paket adları.
  - Sütun `durum`: `summary: true`, `span.chip.pz-cip[data-hazirlik]` = `DEGER_HAZIRLIK_ADI[m.model.hazirlik]`
    (gelir modellerindeki hazırlık: hazir, yakinda, hazir-degil).
  - Bloğun sonunda `a.pz-gerekce-bag[href="/19ekim/gerekce/#ek-moduller"]`.
- `#deger` sonunda `a.pz-gerekce-bag[href="/19ekim/gerekce/"]` (“Fiyatlandırmanın gerekçesi”).

### `/gerekce/`

- h1 “Fiyatlandırma gerekçesi”. Sayfa önünde `.pz-giris[data-ust-kutu]` (ONERI, `.pz-degisim` × DEGISIMLER,
  `SAYFA_NOTU`) ve bölüm dizini.
- Bölümler sırasıyla: `bugun` (bugünkü planlar tablosu, `#bugun .pz-notlar` içinde `KOTA_NOTU`), `elestiri`
  (`.pz-elestiri` × ELESTIRILER, her birinde 3 `.pz-alan`), `deneme`, `ek-moduller` (`.pz-modul#modul-{id}` kartları:
  `.pz-modul-ust .chip` = `HAZIRLIK_ADI`, `.pz-modul-bag` gelir modeli bağlantısı, küresel örnekler ve kaynakları),
  `ilkeler` (`ul.pz-ilkeler li.pz-ilke#ilke-{id}` × SUNUM_ILKELERI), `kararlar` (`ol.pz-kurallar li.pz-kural#karar-{id}` × KARARLAR: soru ve `cevap`), `denetim` (`ul.pz-ilkeler.pz-bulgular
  li.pz-ilke#bulgu-{id}[data-durum]` × DENETIM_BULGULARI, `src/data/denetimBulgulari.ts`) ve `kaynaklar`. İlgili sayfalar listesi
  (`ul.pz-ilgili`) kaynaklardan önce, ilkeler bölümünün sonundadır. Karar soruları ve cevapları bu sayfadadır.
- Sayfa metninde “12 Kasım 2026” geçer. Dış bağlantılar yeni sekmede açılır (`target="_blank"`, `rel` içinde `noopener`).

## 18 Aralık 2026 notları

Toplantı notları 18 Aralık 2026 Cuma günü alındı. Kullanıcı açık soruları 20 Aralık 2026 Pazar günü cevapladı. Test
`tests/fiyat-notlari.spec.ts` dosyasıdır.

### Sayfa düzeni

- `/pricing/` içinde yalnız `section#paketler` durur. Bölümün sonunda `a.pz-ayrinti-bag` bağlantısı vardır. Bağlantının
  yazısı “Bütün paket ayrıntıları”, adresi `/19ekim/paket-ayrintilari/` olur.
- `/paket-ayrintilari/` sayfasının başlığı “Paket ayrıntıları” olur. Sayfada yalnız `section#deger` durur. Bölümün başında
  `a.pz-fiyat-bag` Fiyatlandırma sayfasına döner. Değer grupları, ek modüller ve gerekçe bağlantısı bu bölümdedir.
- Menüde sıra şöyledir: Fiyatlandırma, Paket ayrıntıları, Fiyatlandırma gerekçesi.

### Satır kararları

1. Tablodan şu satırlar kalktı: `hizli-baslangic`, `doviz`, `parti-mal`, `cari`, `finansman`, `vadeli-satis`, `denetim`,
   `satis-sozlesmesi`, `ortaklik`, `tavsiye-odulu`, `alici-odulu`, `kurucu`, `ihracat`. Karar dışı gruptan
   `yillik-bedava` ve `basic-varyant` kalktı.
2. Tabloya şu satırlar eklendi: `toplu-talep` (ortak toplu alım talebi), `sohbet-robotu`, `disa-aktarim`, `yz-kontor`, `sahte-belge`.
3. Üç satırın adı değişti. `istoc-adresi` satırının yeni kimliği `dukkan-adresi` olur. `sonuc-guvencesi` satırının yeni kimliği `satis-guvencesi` olur.
   `kurumsal-alici` satırının adı “Otel, okul ve şirketlere satış” olur.
4. İki satırın yeri değişti. `mesaj` ve `sohbet-robotu` CRM satırının hemen altına geçti. İçe ve dışa aktarım satırları
   alt alta durur.
5. Ek modüllere iki modül eklendi: “Ürün fotoğrafı çekimi (Media11)” ve “İhracat danışmanlığı”.

### Sonraya kalan notlar

- Katalogsuz hızlı başlangıç ve erken talep satırı şimdilik kalktı. Bu özellik sonra yeniden ele alınacak.
- Teklif isteği (RFQ) bugün yetersizdir. Tam tedarik zinciri yönetimi kurulmayacak. Pratis gibi örnekler incelenecek.
  Sonra teklif isteği güçlendirilecek.
- “Çarşı ölçeğinde toplu tedarik” notu ses kaydına göre güncellenecekti. Ses kaydı bu işte yoktu. Satır, ekran
  görüntüsündeki yazılı nota göre “Ortak toplu alım talebi” oldu.
- Yerinde denetim rozeti değer tablosundan kalktı. Rozet ek modül olarak duruyor. Ek modülün de kalkıp kalkmayacağı açık sorudur.
- Media11 ürün fotoğrafı çekiminin fiyatı belirlenmedi. Hazırlığı “Hazır değil” yazar.

