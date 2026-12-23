# Proje talimatları — iStoc saha ve pazarlama planı

Bu repo, iStoc için hazırlanan satış ve pazarlama operasyon planının herkese açık sitesidir:
<https://karacaismail.github.io/19ekim/>. Kullanıcı düzeyindeki kurallar
([/Users/w6x/AGENTS.md](/Users/w6x/AGENTS.md), [/Users/w6x/AGENT.md](/Users/w6x/AGENT.md)) geçerlidir; bu dosya
yalnız projeye özgü kararları ve gerçek komutları kaydeder.

## Yığın ve mimari

- Astro 7.4.0 (statik), @astrojs/react 7.1.0, React 19.3.1, @mantine/core 9.7.3, @mantine/dates 9.7.3 (dayjs 1.11),
  ECharts 6.1.0, TypeScript 6. Giderler sayfası ayrıca @fontsource-variable/roboto 5.3.0 ve Google Apps Script (V8) kullanır.
- Her sayfa tek bir React ağacıdır (`src/views/*`), `AppFrame` içinde `MantineProvider` + `ModelProvider` ile sunucuda
  çizilir ve `client:load` ile hidrasyon alır. Astro’da React bağlamı sayfa sınırını geçmez; Mantine bileşenleri ve
  `useModel()` her zaman `AppFrame` içinde kalır (sayfa bileşeni yalnız `AppFrame` + içerik bileşenini döndürür).
- **Tek veri kaynağı: parametreler.** Kararlaştırılan tarih, kişi sayısı, ücret, prim, kota, bütçe, hedef ve yasal tavan
  `src/data/params.ts` içindedir (`DEFAULT_PARAMS`, `PARAM_GROUPS`). `src/data/model.ts` → `buildModel(params)` tüm
  sayfaların verisini türetir (`makeProgram`, `makeRoles`, `makeDigital`, `makeGrowth`, `makeOrg`). Sayı ve tarih
  içeren yeni metin, parametreden üretilir; sabit yazılmaz.
- Takvim kayması: program başlangıcı tüm planı, Aralık başlangıcı organizatör / ekip lideri / Aralık saha kohortunu
  kaydırır. Metindeki “13 Kasım” gibi tarihler `shiftText` ile aynı gün sayısı kadar kayar (`src/lib/dates.ts`).
- `/parametreler/` değerleri düzenler; değişiklik anında tüm sayfaların modeline yansır ve `localStorage`
  (`istoc-plan-parametreler`, yalnız varsayılandan farklı anahtarlar) içinde saklanır. Yayındaki site herkes için
  varsayılanları gösterir; değişiklik varsa her sayfada not görünür. Varsayılanı kalıcı değiştirmek için `params.ts`.
  **Sayfa düzeni (kullanıcı kararı 2026-10-27, ux.md §3/§9, M13 ParameterGroup, M23 ReviewAndReset, UX-14/15; paket
  P6.3):** başlık (amaç; Kayıt: yalnız bu tarayıcı · Yayın: varsayılanlar) → kayıt durumu (`.param-status`:
  “N değer varsayılandan farklı; bu tarayıcıda kaydedildi ss:dd:ss (yerel depolama)”, önceki oturumdan geliyorsa
  “kayıtlı”, depolama kapalıysa “Bu tarayıcıda kaydedilemedi (depolama kapalı): değişiklikler yalnız bu sekme açıkken
  geçerli” — “kaydedildi” yalnız gerçekten yapılan kayıt için) ve **varsayılana dön** (iki adım; onay basılınca kapsam
  yazılır `.param-reset-kapsam`: kaç alan, yalnız bu tarayıcı, senaryo seçenekleri / notlar / tema değişmez; uygulanınca
  **Geri al** düğmesi önceki değerleri geri getirir — `ModelContext.restore` —, bir sonraki değişikliğe kadar) →
  **değişiklik özeti** (`.param-degisiklikler`: alan · grup, varsayılan → yeni, “Alana git” grubu açıp alanı odaklar,
  “Bu alanı geri al”) → **arama** (`role="search"`, “Parametre ara”: etiket, yardım, birim ve grup adında; eşleşen
  gruplar açılır, eşleşmeyenler gizlenir; sonuç sayısı `aria-live`) → **görev grupları** (`PARAM_GROUPS` → Mantine
  `Accordion`, h2 içinde düğme, `aria-expanded`, panel `region`; başlıkta “n alan, k değişiklik”; hepsi kapalı gelir,
  açılışta değiştirilmiş alanı olan gruplar açık; panelde grup açıklaması ve `fieldset`) → Türetilen değerler. Grup
  numarası yok. 320×480’de belge 12.683 px’ten ≈ 2.000 px’e indi, kapalı grupta görünür girdi yok
  (`ui.spec.ts → parametreler: görev grupları…`).
- İstemci JavaScript’i: React adaları, `BaseLayout.astro` içindeki satır içi betikler (ilk renk şeması, giriş işareti,
  merkezi klavye odak modu) ve grafikler; gezinme şeridinde etkin bağlantıyı görünür alana getirme `AppFrame`’de. `Chart` bileşeni ECharts’ı (`src/scripts/charts.ts` → `echarts-setup.ts`)
  yalnız grafik görünür olunca dinamik yükler; spec değişince aynı grafiği yeniden çizer. İstihdam, arşiv ve
  Parametreler sayfaları ECharts indirmez. Tema düğmesi Mantine `colorSchemeManager` ile `istoc-plan-tema` anahtarını
  kullanır.
- Site, İsmail Karaca ile yatırımcı arasındaki toplantı içindir: yalnız SMART (tarihli, ölçülebilir) veri, kısa bağlam.
  Sayfalar:
  - `/` yalnız ECharts organizasyon şeması (`src/data/tree.ts` → `ORG`).
  - `/roller/<rol>/` görevler ve ölçüt, KPI, aylık artış grafiği, rol Gantt’ı + adımlar, günlük zaman payı + program.
    `segika` rolü masa başı (CRM) rolünün kopyasıdır (kullanıcı kararı 2026-10-19).
  - `/roller/dijital-pazarlama/` veri türüne göre değil iş akışına göre kümelenir (kullanıcı kararı 2026-10-19):
    1 Ölçüm ve entegrasyonlar (GA4, Yandex Metrica, GTM…) → 2 AI-first paylaşım otomasyonu → 3 Üretim ve paylaşım
    otomasyonu → 4 İçerik planı (ne üretileceği) → 5 90 günlük plan → 6 Günlük düzen. Veri: `src/data/digital.ts`.
  - `/istihdam/` yalnız Mantine `Timeline` (işe alım sırası) ve Mantine dates `Month` takvimi.
  - `/hedefler/` 90 gün hedefleri, ciro köprüsü, açığı kapatma, aylık ciro, kaynak × ay.
  - `/eylem-plani/` istoc.com genel planı: Gantt + tablo (İsmail Karaca ve her rolün tarihli adımları).
  - `/karar-yetkisi/`, `/karar-bekleyenler/`, `/buyume-modeli/` (MLM: piramit, huni, hedefler, uyum).
  - `/arsiv/` tahtadan karara eşlemesi; Yardımcı menüsünde “Arşiv” (kullanıcı kararı 2026-10-28, docs/contents.md §5.2; CA-1)
    ve alt bilgiden bağlanır, sunum sırasında yok (veri kaybı olmasın diye); başlık “Arşiv: tahtadan karara” (içerik kaydıyla aynı).
  - `/parametreler/` karar parametreleri (yukarıda) ve türetilen değerler.
  - `/giderler/` OPEX (kullanıcı kararı 2026-10-20). Sıra: önce yıl ayrımı olmayan bölümler (`planOfModel`: Sheets ızgarasının 15
    ayı, Ekim 2026 – Aralık 2027; rapor ayıyla kaymaz — `PLAN_ILK_AY`) — aylık plan (özet ve yığın grafik; ay ay
    toplamlar kalemler tablosunun alt satırlarında) ve kalemler (veri tablosu `KalemTablosu`, kullanıcı kararı 2026-10-21: sayfanın %90’ı genişlikte;
    başlıktan sıralama — `aria-sort` —, her sütunda arama — metin veya “>50000”, “<=1.000” sayı koşulu —, her sütunda filtre
    (başlıktaki huni, `KolonFiltresi`: metin sütunlarında sayılı değer listesi — içinde arama, Tümü / Hiçbiri —, sayı
    sütunlarında en az / en çok ve boş “—” olanlar), ayrıca tablo filtreleri paneli (kullanıcı kararı:
    sütun filtrelerinden ayrı; seçimler yalnız onay kutulu `SecimKutusu`, kutuda hap/etiket yok, özet “Hepsi” / değer /
    “N seçili”): grup, kategori, bu ay, tür, para birimi, 2027 artışı, Toplam ₺ aralığı, boş aylı ve
    özel tutarlı kalemler; ikisi birlikte uygulanır;
    “Sütunlar” panelinde ay, yıl ve personel sütun grupları gizlenir; alt satırlar — `tfoot` — süzülmüş satırlardan, gövdeden
    belirgin ayrı (kalın koyu ayırıcı, farklı zemin); eski
    personel tablosunun brüt, kesinti, işveren payı, teşvik ve fatura KDV’si plan dönemi toplamı olarak sütunlarda;
    kalem bilgisi ve ay ay tutarlar tek tabloda: Kalem · Kategori · Tutar · Bu ay · 15 ay ·
    2026 ₺ · 2027 ₺ · Toplam ₺ · 2027 artışı; altta — eski aylık gider planı tablosu — grup ara toplamları (birden çok
    grup listelenirken), toplam ve önceki aya göre değişim; Kalem sütunu ≥ 48em’de kaydırırken sabit; üç grup süzgeci; teknoloji
    sağlayıcıları). **48em altında kalemler kayıt listesidir** (P4, kullanıcı kararı 2026-10-27; ux.md §8.2 “320 px kayıt
    örneği: gider kalemi”): aynı süzülmüş, sıralı satır ve görünen sütun modeli — kabuk `useKabuk`, liste `KayitListesi`
    (`src/components/ui.tsx`), iki kabuk aynı anda mount edilmez, `.opex-veri[data-kabuk]`. Her kalem bir kayıt
    (`.opex-kayitlar .kayit`): başlıkta kalem adı + **seçili ay** tutarı — seçili ay rapor ayıdır (“Bu ay”); ay alanları
    gizliyse ya da rapor ayı ızgara dışındaysa Toplam ₺ —; açılan panelde Kategori, Tür, Tutar (kaynak para birimi), Bu
    ay, 2027 artışı, Toplam ₺, yıl toplamları, 15 ay (— = o ay gider yok), uygulanabilen personel alanları (— olanlar
    sunulmaz) ve “Faturayı aç” bağlantısı (başlık düğmesinin içinde bağlantı olmaz). Alt satırlar listenin sonunda özet
    kayıtları (`.opex-kayitlar-ozet`: grup ara toplamları, Toplam (n kalem) `data-tone="total"`, Önceki aya göre; kalın
    koyu ayırıcı, gövdeden ayrı zemin). Tepsi (grup, hızlı filtreler, tablo filtreleri, Sütunlar, sayaç, Filtreleri
    temizle) iki kabukta ortak; kayıt kabuğunda ayrıca “Kalem ara” kutusu (Kalem sütunu aramasıyla aynı durum). Süzgeç
    kalemleri azaltınca durum satırında kapsam notu `.opex-veri-kapsam` “Süzülmüş toplam … (n kalem). Genel toplam …
    (m kalem)” (dönem toplamı, iki kabukta; UX-12); boş sonuçta “Bu filtrelerle kalem yok.” ve Filtreleri temizle
    (UX-13). Açık kayıtlar kalıcı kimlikle saklanır (`kimlik`: id güvenli anahtar); kabuk değişince süzgeç, sıra, arama
    ve açık kayıtlar korunur (UX-02). Sütun filtreleri/aramaları yalnız tablo başlığındadır; dar ekranda sıralama ölçütü
    ve yönü ile etkin filtre listesi kayıt kabuğunun araçlarında (`.opex-kayit-arac`, GA-4b; durum iki kabukta ortak). “Tabloyu yatay kaydırabilirsiniz” ipucu kaldırıldı (dar ekranda tablo kaymaz; 13 Kasım 2026’dan beri DataTable ≥ 48em’de taşarsa yeni yazılı ipucu çıkar, bkz. “Görsel inceleme kararları”); sonra yıl seçici (iki büyük sekme, APG Tabs: **2026** rapor ayından Aralık’a, **2027** 12 ay) ve
    seçili yılın bölümleri (`donemOf`, `kisiDonem`): özet, personel giderleri (özet ve bordro grafikleri; kişi tablosu kalemlerde), netten brüte aylık bordro (kümülatif GV,
    asgari ücret istisnası, SGK tavanı), 2027 varsayımları, SGK teşvikleri. Sayfada Parametreler bölümü yok (değerler
    Sheets → Parametreler’de); sayfa sonunda yalnız hesap damgası (zaman, motor sürümü, özet). Veri repoda yoktur: Google Sheets → Apps Script web
    uygulaması (`apps-script/`, POST + erişim anahtarı) → sayfa (`src/data/opex.ts`). Canlı bağlantı (kullanıcı kararı
    2026-10-20, “anlık, yalnız değişen değer”): sayfa görünürken bekleyen istek (`bekle: true`, uzun yoklama) gönderir;
    `doPost` önbellekteki özet değişene ya da ≈20 sn dolana kadar bekler, yanıt `bekledi: true` taşır, sayfa hemen yeniden
    sorar (en az 1,5 sn arayla). Bekletmeyen (eski) sunucuda 15 sn aralık. Yeni model aynı bileşenlere verilir (sayfa
    yeniden kurulmaz); grafikler `replaceMerge` + sıra kimliğiyle yerinde güncellenir, değişen değer kısa süre
    `data-changed` ile vurgulanır (yalnız veri özeti değişince; süzgeç/yıl değişince değil).
    Sheets’teki Pano/Bordro aynı motorla (`apps-script/src/Motor.js`) hesaplanır ve **düz değer** olarak yazılır
    (kullanıcı kararı 2026-10-20: “Yükleniyor…” olmasın; özel işlev `=OPEX(...)` kurulmaz, eski çağrılar çevrilir):
    `hesaplariYaz_` (Sheets.js) basit `onEdit` (girdi sayfası; hesaplanan sayfada elle değişiklik geri yazılır), `onOpen`,
    OPEX → Hesapları yenile, Kurulum `hesaplar` adımı ve kur değişince (GOOGLEFINANCE onEdit tetiklemez) `doPost`’tan
    çalışır; betik kilidi, girdi kilitle okunur, yalnız içeriği değişen blok yazılır (iz: konum + değer), metin kesme
    işaretiyle (tarih sanılmaz; yazılan alanlarda `@` biçimi yok). Kullanıcı kararı 2026-10-20: ayrı **Hesap** ve
    **Teşvikler** sayfası yok; Pano blokları (gösterge kutuları, küme özeti, köprü, plan, kişiler, grafik verileri,
    uyarılar; `OPEX_PANO`, en çok satırla sınırlı) doğrudan Pano’ya yazılır, grafikler bunlardan çizilir; teşvik
    tablosu hesapta kullanıldığı için Parametreler `H:P`’de (`OPEX_TESVIK_SUTUN`; Kurulum taşır, kodlarla doğrular,
    sonra eski sayfayı siler). Parametreler’de formül olan her hücre mavi. Kodun yazdığı hücreler (Toplam satırı, Personel `K:O`) girdi
    özetine girmez. Zamanlanmış/kurulu tetikleyici yoktur. Döviz kuru Parametreler’de canlı GOOGLEFINANCE formülüdür.
    Sayfalar (kullanıcı kararı 2026-10-20): “Giderler Hepsi” (kod hesaplar: `hepsi` raporu, gruplar Ofis / Teknoloji /
    Personel ay ay ₺), “Giderler OFİS” ve “Giderler TEKNOLOJİ” (ikisi de girdi `A:G`, `H` boşluk, ızgara `I:AL`; motorda
    `giderler2` ve `giderler` kaynakları; grubu sayfa belirler, kurulum Küme sütununu sayfayla eşitler; birleşik eski
    sayfada Küme sütunu) ve “Giderler PERSONEL” (girdi `A:I`, hesap `K:O`,
    ızgara `Q:AT`). Eski “Düzenli Giderler” (eski “Bu ay ödendi / Dahil / Fatura / Not” ve hesap sütunları kaldırıldı →
    ödeme takibi yok, `odeme.takip=false`) Küme’ye göre ikiye ayrılır (`giderSayfalariniAyir_`: önce değerlerden gizli
    yedek sekme, kopya geçici adla temizlenir, yarıda kalırsa yeniden çalıştırınca sürer; girdisi dolu “Toplam…” satırında
    durur); ayırma bitmeden OFİS okunmaz (çift sayım yok); eski adlar da okunur. Kurulum adımlıdır
    (`OPEX_KURULUM_ADIMLARI`, ~3,5 dk bütçe, ilerleme DocumentProperties’te; yeniden çalıştırınca sürer). Sheets’te marka
    “Türksab” (Pano başlığı). Kilit yok: kurulum hiçbir koruma eklemez, son adım (`korumalar`) mevcutları kaldırır; tablo
    “bağlantıya sahip herkes: görüntüleyen” paylaşılır (kullanıcı kararı 2026-10-20).
    Sayfadaki kalem süzgeci: Hepsi, Ofis, Teknoloji, Personel. Veri ucu sayfanın
    tamamını okur (sütunlar başlıkla, ızgara ay başlıklarıyla bulunur). Son veri satırının altında “Toplam (₺)” satırı:
    hesap yazımı düz değer yazar (`OpexMotor.kaynakToplami`: yalnız o sayfanın kalemleri); motor “Toplam…” satırını
    kalem/kişi saymaz. Asgari ücretlinin Tutar’ı yerel formül (`asgariNetFormulu_`). Gider tutarları satırın dövizinde görünür (`paraBicimi_`, `onEdit`);
    formül/kod sonucu hücreler mavi `#0000ff`; Pano gösterge kutuları sol hizalı, aralarında zemin boşluğu.
    Aylık ızgara (kullanıcı kararı 2026-10-20: 15 aylık plan = Ekim–Aralık 2026 + 2027’nin 12 ayı): her ay yan yana
    bir onay kutusu (“Eki 2026”; işaretsiz ay = o ay gider yok, bordroda matrah birikmez) ve bir tutar (“Eki 2026 tutar”).
    Kurulum her satırın tutar hücresine varsayılan formülü yazar (her ayda rakam görünür; 2027 zamlı/artışlı, adlandırılmış
    `p_*` parametrelerle); elle yazılan farklı tutar o aya özeldir, 0 = o ay ödeme yok. Izgarada olmayan ay (Ocak–Eylül
    2026) Ekim’de etkin satır için etkindir; Ekim’de etkin olmayan satır ilk etkin (>0) ayında başlar, öncesi yoktur
    (yeni işe giriş: matrah sıfırdan). Başlıklar metin biçimindedir (tarihe dönmez); motor tarihe dönmüş başlığı da okur. Izgara alanında yabancı
    içerik varsa Kurulum durur. Motor `aylikTl`/`aktif`/`ozel` üretir; sayfa bunu kalemler tablosunun ay sütunlarında
    gösterir (— = o ay gider yok, “özel” = o aya ayrı tutar); ızgarasız eski yanıt her ay etkin sayılır (`parseReply → aylariTamamla`). Yıl sekmelerinde seçim
    durumunu sağ üstte 2.125rem SVG radyo işareti gösterir (2026-10-21: 3rem’den ≈ %30 küçük) (seçili yeşil `--radio-checked`, iki temada ≥ 3:1; dar ekranda rakamın
    üstüne sarılır); odak göstergesi değildir. Yalnız bu sayfa Roboto ve en küçük metin 15 CSS px kullanır (`:root[data-page='giderler']`, BaseLayout `page`);
    grafik ad etiketleri (kişi, kategori) Roboto Condensed (`--font-condensed`, `@fontsource-variable/roboto-condensed`,
    çizimden önce `document.fonts.load` ile yüklenir; uzun ad sözcük arasından sarılır, telefonda etiket sütunu ≥ %42).
  - `/notlar/` basit not ve görev listesi (TickTick benzeri): listeler, ekle, işaretle, düzenle, iki adımlı sil. Varsayılan
    notlar `src/data/notes.ts` (kullanıcının 19 Ekim notları: partner ağı, İK yönetimi); değişiklikler `istoc-plan-notlar`
    anahtarıyla yalnız o tarayıcıda saklanır.
  - `/bcg/` genel BCG matrisi eğitimi (Türkçe; kullanıcı kararı 2026-10-19: iStoc’a uygulanmaz; menüde ve sunum sırasında yok, yalnız adresle açılır): eksenler, dört kutu ve
    nakit döngüsü, stratejiler, adımlar, kurgusal çalışılmış örnek (balon matrisi), hatalar, sınırlar, alıştırmalar (`src/data/bcg.ts`).
  - `/applet/` ücret ve performans applet’leri (kullanıcı kararı 2026-10-27: İstihdam menüsünde takvimden sonra
    numarasız “Applet” öğesi; `APPLET_NAV`; sunum sırasında yok): fatura kesen serbest çalışan ağı için meslekten bağımsız 17 örnek model, iki motor — rütbe (sabit
    ücret: katalog, rütbe matrisi, kademe serisi, iş değerleme, taban ücret zinciri, band içi konum), zam (liyakat
    matrisi, yıllık zam, terfi kapısı, kademe adımları), efor (performans karnesi, sprint skoru, prim eğrisi, şirket ×
    takım × birey, kâr paylaşımı) ve denetim (yapı denetimi, toplam hedef nakit). Kullanıcı kısıtı: yasal çerçeve
    yazılmaz, yalnız global gerçek örnekler (GitLab, Buffer, 37signals, Codacy, Mercer, WTW, Hay, SFIA, GS, Mondragon)
    “Dayanak” satırında. İlke: sabit oran performansla düşmez; düşük performansın karşılığı prim sıfır. Tutarlar baz
    birimin katıdır (varsayılan Parametreler’deki net asgari ücret; brüt veya özel birim/döviz seçilebilir); kişiler
    kurgusal (Kişi A…). Hesaplar saf işlevlerde `src/data/applet.ts` (`tests/applet-model.spec.ts`); durum
    `src/lib/appletStore.ts` (dilim başına abonelik, yalnız varsayılandan farklı dilimler `turksab-applet` anahtarıyla bu
    tarayıcıda; “Örnek değerlere dön” iki adımlı). Katalog (meslek, uzmanlık, seviye seti) tüm applet’leri besler.
    Kullanıcı kararı 2026-10-21: bir anda tek applet görünür (sekme gibi; diğerleri çizilmez). ≥ 64em solda yapışık,
    motorlara göre gruplu yan menü (`nav` “Applet’ler”, bağlantı + `aria-current`, numara rozeti; bant gizlenince
    üste kayar), dar ekranda gruplu seçim + Önceki/Sonraki; altında sunum sayfalarındaki gibi önceki/sonraki. Her
    applet’in adresi `#<id>` (derin bağlantı, geri/ileri; #’siz adres ilk applet); menüden seçilince odak panele taşınır.
    Form parçaları `src/components/appletKit.tsx`: açılır seçim Mantine Select (markalı panel `navmenu`, açılma/kapanma
    hareket tokenıyla; `Combobox.layer.css` BaseLayout’ta), anahtar `role="switch"`. Tablo hücresindeki etiketsiz
    alanın klavye odağı sol kenarda düz çubuk (değdiği köşeler o an radiussuz), etiketsiz onay kutusunda kutunun altında
    düz çizgi; etiketli alanda etiketin alt çizgisi.
  - `/partnership/` (İş ortaklığı) ve `/affilate/` (Affilate) sayfaları 2026-11-03 kararıyla kaldırıldı. İçerikleri
    `/satis-ortakligi/` sayfasına taşındı. Kullanılmayan `.ortak-*` ve `.af-*` stilleri 2026-11-05'te silindi.
  - `/nakit-akisi/` nakit akış tablosu (kullanıcı kararı 2026-10-27; “Finans” açılır menüsünde “Nakit akışı” — 2026-10-27’de
    açılan “Giderler” menüsü 2026-10-28 kararıyla (docs/contents.md §5.2, CA-1) Finans oldu, `FINANCE_NAV`: Gelir planı,
    Giderler, Nakit akışı; `COMMON_NAV` kalktı, Notlar Yardımcı menüsünde —, sunum sırasında Giderler’den sonra, kırıntı
    “Finans › Nakit akış tablosu”, başlık kırıntıda). Klasik
    düzen: nakit girişleri, nakit çıkışları, net nakit akışı, dönem başı ve dönem sonu nakit; Sheets ızgarasının 15 ayı
    (Ekim 2026 – Aralık 2027, `CASH_MONTHS`). İki kaynak: **çıkışlar** Google Sheets’ten (sayfa açılınca tek istek,
    `useOpexOnce` (`src/lib/useOpex.ts`) → `requestOpex`; Giderler’deki canlı yoklama yok) kategori bazında — kalemlerin
    `aylikTl` toplamı, bordrolu personel `maliyet` (teşvik düşülmüş), freelancer faturaları — artı plan parametrelerinden
    Meta reklam bütçesi ve satış primi (seçili senaryonun yeni aktif satıcısı × prim: üst sınır); **girişler** gelir
    planının senaryo serilerinden (kullanıcı kararı 2026-10-27: kötümser · medyan · iyimser her yerde): ilk ödemeler
    (aylık + yıllık peşin) ve yenilemeler aynı simülasyondan, Ekim 2026 boş (program Kasım’da başlar); yatırım girişi
    (`investmentAmount`, `investmentDate`) ve başlangıç nakdi (`openingCash`; Parametreler → “Nakit akışı” grubu). Veri
    `src/data/cashflow.ts` → `makeCashflow(params, program, revenue)` (model gelir planını önce kurar; `seri[senaryo]`) +
    `buildCashflow(plan, opexModel | null, senaryo = 'medyan')` (Sheets yoksa yalnız plan kalemleri; durum notu Giderler
    sayfasına bağlar; `toparlanma`: negatife düşen nakdin sıfırın üstüne çıktığı ay). Senaryo seçici (`SenaryoSecimi`,
    `src/components/Senaryo.tsx`; `useScenario` → localStorage `istoc-plan-senaryo`, gelir planıyla ortak) özet,
    karşılaştırma tablosu, grafik ve tablo başında; “Üç senaryo: 15 ayın özeti” tablosu (seçili satır
    `data-tone="secili"`); grafik görünümü `ModSecimi`: seçili senaryo (`nakit-ay`) ya da üçü üst üste (`kumulatif-tl`:
    üç senaryonun dönem sonu nakdi, sıfır çizgisi; seçili olmayanlar kesikli). Basit görünüm dört satır; “Ayrıntılı
    görünüm” anahtarı (`role="switch"`, `.nakit-anahtar`) kalemleri, ara toplamları ve dönem başı nakdi açar; Kalem sütunu
    sabit. Özet: 15 ay toplam giriş/çıkış/net, en düşük nakit ve ayı, nakit açığı tavanı (dönem sonu nakdi sıfırın
    altına düşürmeyen en küçük ek nakit). Grafik `nakit-ay` (geniş ekranda dikey giriş/çıkış çubukları + dönem sonu
    nakit çizgisi; dar ekranda yatay çubuk + işaret; dar ekranda kutu `--chart-h-xxl`). KDV, SGK/vergi ödeme gecikmesi ve
    sponsor/ekip lideri payı modellenmez (varsayımlar bölümünde yazılı). Testler: `tests/nakit.spec.ts` (sahte Sheets
    yanıtı, anahtar, senaryo seçici ve karşılaştırma, üst üste görünüm, menü, 320/390/1280, grafik) ve
    `tests/data.spec.ts` (girişler senaryo serileriyle aynı, Sheets kategori toplamları = aylık toplamlar, nakit zinciri,
    senaryo yalnız giriş ve primi değiştirir, yatırım/başlangıç nakdi). **Ana sonuç** (P6.2, M05; `ResultSummary`):
    sayfa başlığının altında, Özet bölümünden önce — “Sonuç · [senaryo]”, dönem, **nakit açığı tavanı** (₺) ve
    açıklaması, durum (iyi: hiç negatife düşmüyor; uyarı: en düşük ay + toparlanma ayı + gereken ek nakit; risk: dönem
    sonuna kadar sıfırın üstüne çıkmıyor), ardından senaryo seçici (eylem), üç senaryoda aynı ölçü (seçili işaretli),
    ikincil göstergeler (en düşük nakit, toparlanma, dönem sonu nakit, 15 ay net) ve kaynak satırı (Sheets okunamadıysa
    “yalnız plan kalemleri … tablo eksiktir”: eksik veri tam plan gibi görünmez). Değer özet kutusu ve karşılaştırma
    tablosuyla aynıdır (`nakit.spec.ts → ana sonuç`); 320×480’de kaydırmadan görünür.
  - `/gelir-plani/` gelir planı (kullanıcı kararı 2026-10-27; menüde Finans → Gelir planı — 2026-10-28 kararına kadar
    Pazarlama menüsünde 90 gün hedeflerinden sonraydı —, sunum sırasında 90 gün hedeflerinden sonra). **UX-first yeniden kurulum (kullanıcı kararı 2026-10-27: “seçenekleri en başta seçeyim, kalan tüm veri
    tek seferde değişsin; hazır seçenek kümeleri; seçili senaryonun özeti kaydırırken üstte sabit; enterprise olgunluk”):**
    sayfanın başında **senaryo kurucu** (`src/components/SenaryoKurucu.tsx`: hazır senaryolar — kötümser · medyan ·
    iyimser ve dört örnek bileşim saha ağırlıklı / dijital ağırlıklı / tutumlu / yatırımlı büyüme (`presetsOf`,
    `src/lib/scenarioOptions.ts`) — tek dokunuşla tüm seçenekleri kurar; “ayrıntılı seçenekler” ızgarası (geniş ekranda
    açık, dar ekranda kapalı gelir; `aria-expanded`): kapasite çarpanı, elde tutma, yıllık peşin payı, aylık ücret, ikinci
    saha ayı, ek saha, saha büyümesi, satıcı kazanım reklamı, reklam ölçeklenmesi, kur artışı, gider kaynağı, ek sabit
    gider, satış primi; bir seçenek değişince senaryo “Özel: temel + n değişiklik” olur; “Seçenekleri sıfırla”;
    “Bağlantıyı kopyala”). **Tek durum** `useScenarioOptions` (temel senaryo `istoc-plan-senaryo` nakit akışı ve istihdam
    takvimiyle ortak; seçenekler `istoc-plan-senaryo-secenekler`; adres çubuğu `?senaryo=…&kapasite=…&eksaha=…`
    paylaşılabilir bağlantı, açılışta adres > saklanan > varsayılan; `history.replaceState`). **Ana sonuç** (kullanıcı kararı 2026-10-27, ux.md §5.4/M05, paket P6.2;
    `ResultSummary`, `src/components/ResultSummary.tsx`, `.sonuc`): sayfa başlığının hemen altında, kurucudan **önce**
    (sıra: amaç → bağlam/senaryo + sonuç → eylem → veri; seçenek değişince şerit ve blok anında değişir) — başında
    **yapışkan özet** (`YapiskanOzet`, `.yapiskan`: `position: sticky`, geniş ekranda `--bant-h` altında; `role="status"`
    `aria-live`; senaryo adı rol tonunda + 100 aktif, ciro hedefi, ufuk sonu gelir, başabaş, geri ödeme, fon ihtiyacı
    çipleri; dar ekranda yatay kayar; `.wrap` içinde doğrudan durur, bloğun içine alınmaz), altında blok: “Sonuç ·
    [senaryo hapı]”, dönem (19 Ekim 2026 – Aralık 2027 · 15 ay), öncelikli değer **en çok fon ihtiyacı** (₺, sol kenar
    senaryo tonu) ve açıklaması (en düşük ay, ufuk gelir/gider/net, gider kaynağı), **durum** (`.sonuc-durum[data-ton]`:
    iyi = aylık başabaş tarihi + geri ödeme; uyarı = eğilimle ≈ tarih; risk = “Kapanmıyor… sürdürülebilir değil”) —
    kritik risk hiçbir zaman gizlenmez —, kıyas (hazır senaryolarda aynı ölçü, seçili işaretli; özel senaryo dördüncü
    satır), ikincil göstergeler (şeritteki çiplerle aynı dizi: tek kaynak). 320×480’de değer kaydırmadan tam görünür
    (`gelir.spec.ts → ana sonuç`); bu yüzden başlıkta Paket satırı yok (fiyat “Fiyat” bölümünde). Kurucu sonucun
    altındadır (kullanıcı kararı 2026-10-27 “seçenekler en başta” korunur: ilk bölümden önce). Bütün bölümler, tablolar ve grafikler bu tek durumdan `computeBreakeven`
    (`inputsOf`) ile hesaplanır; bölüm/tablo/grafik çubuklarında seçici değil senaryo etiketi (`.araclar-etiket`) ve
    görünüm anahtarları (`ModSecimi`, Eksen) vardır. **Takvim** (kullanıcı kararı 2026-10-27): tüm senaryolar
    `simStartDate` (19 Ekim 2026) ile başlar, `firstSaleDate` (6 Kasım 2026) öncesi satışa bağlı gelir 0 ₺ (`saleFactor`:
    o ay kalan gün oranı), ufuk `simEndDate` ayı sonu (Aralık 2027): `horizonOf` = 15 ay, nakit akış tablosuyla aynı
    ızgara; hedef günleri 19 Ekim’den; “Ufuk dışında” yerine “2027 sonuna kadar değil”. CSV dışa aktarma
    (`src/lib/csv.ts`, noktalı virgül, BOM): aylık tablo ve kadro tablosu. Hedefler sayfası 90 günde 100 aktif satıcıyı
    hedef koyar; bu sayfa aynı hedefe kadro kapasitesinden bakar: 1 saha personeli (ikincisi “sistem oturunca”,
    `secondSahaDate`), 1 CRM masa başı, organizatör (Aralık’tan), dijital pazarlama (satıcı kazanım reklamı + organik
    içerik) ve bağımsız temsilciler (ayda `repPerMonth` yeni, en çok `repCap`) ayda kaç yeni aktif satıcı getirir
    (`sahaActivesMonthly`, `crmActivesMonthly`, `organizatorActivesMonthly`; her kişinin ilk ayı %50, ikinci ayı %75,
    kendi başlangıç ayından). Üç temel senaryo (adları sabit): **kötümser** (`pessimisticFactor`,
    `pessimisticRetention`, büyüme yok), **medyan** (tam kapasite, plan elde tutma, her 6 ayda +1 saha), **iyimser**
    (%130, +10 puan, her 4 ayda +1 saha). Segmentli anahtar `Choice` (tek iz, ölçülerek kayan topuz, rol tonlu, `title`
    yok, görünür not) ve araç çubuğu `Araclar` (`data-edge="bottom"`, alt köşeler düz, `check-ui-gates` tanır).
    Grafik görünümü (`ModSecimi`: seçili / hazır senaryolar üst üste — kötümser, medyan, iyimser kendi seçenekleriyle,
    özel senaryo dördüncü eğri): kaynak × ay ↔ `seri-cizgi`, `gelir-ay` ↔ `grup-ay`, `huni` ↔ `hedef-adim`; “Hazır
    senaryolar üst üste” bölümü (`kumulatif-tl` + hedef çizgisi, `seri-cizgi` ödemeye devam eden; seçili olmayanlar
    kesikli, tabloda seçili satır `data-tone="secili"`). Hedef zinciri (ilk 10 → 50 → 100 aktif → 500 üye → 1 M₺ → ciro
    hedefi → 200 aktif): tarih (ay içinde doğrusal), başlangıçtan ve önceki hedeften süre (`sure`), o ayın geliri,
    kümülatif, hazır senaryoların tarihi kartta. Gelir = yıllık peşin ödeyenler (`annualShare`) × yıllık ücret + aylık
    ödeyen satıcı-ay × aylık ücret (o ayın ₺ fiyatıyla); aktif satıcı = ilk ödeme (hedefler sayfasıyla aynı tanım),
    “ödemeye devam eden” ayrı. Veri `src/data/revenue.ts` → `makeRevenue(params, program)` (`revMonths(params)`;
    `simulate(params, program, months, inputs)` serbest girdili simülasyon: kapasite çarpanı, elde tutma, yıllık payı, €
    ücret, ikinci saha ayı, `extraSaha`, `dijitalBudget`, `dijitalScale`, `fxGrowth`, `sahaGrowthEvery`, `exclude`
    kaynak ayıklama; `buildSources(p, prog, months, inputs)`, `adSchedule`, `priceSeries`, `growthHires`,
    `adCapacity`, `ltvOf`; `funnels`, `monthlyOnly`, `first3` senaryo başına; `inputsFor`, `sourcesFor(sc)`).
    Kaynaklar: saha1, saha2, (sahaEk), (sahaBuyume), crm, org, dijital (reklam + organik tek kaynak), rep.
    **Büyüme modeli** (kullanıcı kararı 2026-10-27: “gelirin artmadığı işletme batar; ya ileri ya geri”, düz çizgi
    yok): ₺ fiyat kurla her ay bileşik büyür (`eurTryGrowth` %/yıl; € sabit), temsilci ağı her ay `repPerMonth` büyür
    (`repCap`’e kadar), satıcı kazanım reklam bütçesi LTV ÷ CAC ≥ 3 ise her 3 ayda ×1,5 ölçeklenir (`SCALE_RULE`,
    tavan `dijitalScaleMax`; kayıt ve aktif bütçeyle orantılı), kârlı senaryolarda ikinci sahadan sonra periyodik ek
    saha personeli gelir (`Scenario.sahaGrowthEvery`: kötümser 0, medyan 6, iyimser 4; üst sınır `sahaMaxCount`; kaynak
    `sahaBuyume`, kadro tablosunda “Büyüme” satırı). Parametreler → “Büyüme” grubu. Nakit akışında reklam satırı
    senaryonun ölçeklenmiş bütçesidir (`CashSeries.reklam`).
    **Kadro: görev, gider, gelir katkısı** (kullanıcı kararı 2026-10-27: istihdam planı görevlerine göre giderler ve
    gelirler senaryolara yedirilir): `src/data/staffing.ts` → `makeStaffing(params, program, revenue, girdi?)`;
    `staffRoles` on rol (saha 1, saha 2, [ek saha], CRM, organizatör, dijital pazarlama uzmanı, satıcı kazanım reklamı,
    asistan, Segika CRM, ekip lideri farkı, temsilciler) ile görev, katkı yolu, aylık net maaş, aylık sabit maliyet
    (maaş × `costFactor`; reklam: bütçe), başlangıç; `staffScenario` her senaryoda 18 ay gider, yeni aktif ve **katkı =
    ayıklama** (o kaynak olmasaydı kaybedilecek gelir: `exclude`, reklam için `dijitalBudget: 0`, organik = dijital −
    reklam; model doğrusal → katkılar toplamı = 18 ay gelir), net ve katkı ÷ gider; dolaylı roller (asistan, Segika,
    lider) katkısız, giderli (`data-tone="total"`); `staffCosts` plan kadrosu gideri (başabaş); `staffingSheet` Google
    Sheets için düz tablo. Gelir planı 2. bölümde (tablo seçili / üç senaryo sütunları, `hedef-adim` rol × senaryo bin
    ₺) ve `/istihdam/` 3. bölümde (aynı tablo, ortak seçim).
    **Dijital pazarlama stratejisi: gider → gelir** (kullanıcı kararı 2026-10-27): `src/data/digitalStrategy.ts` →
    `makeDigitalStrategy`; parametreler “Dijital pazarlama: gider → gelir” grubu (`dijitalAdBudgetMonthly`,
    `dijitalCostPerLead`, `dijitalLeadToActive`, `dijitalAdStartDate`, `dijitalOrganicActivesMonthly`,
    `dijitalOrganicStartDate`). Zincir: bütçe ÷ kayıt maliyeti = kayıt; × dönüşüm × kapasite çarpanı = yeni aktif; CAC =
    bütçe ÷ yeni aktif; LTV = (1 − yıllık pay) × aylık ücret ÷ (1 − elde tutma) + yıllık pay × yıllık ücret; karar kuralı
    LTV ÷ CAC (≥ 3 bütçeyi artır, 1,5–3 koru, < 1,5 durdur). Altı kanal (Meta lead formu, Google Arama, organik içerik,
    CRM yaşam döngüsü, alıcı tarafı SEO, Meta işe alım), bütçe kademeleri (0 / 15 / 30 / 60 / 120 bin ₺ + parametre; 12
    ayda kayıt, aktif, gider, bütçe ayıklamasıyla katkı, net, CAC, LTV ÷ CAC; `hedef-adim` üç senaryo), takvim (kurulum →
    test → içerik makinesi → ölçek kararı), haftalık/aylık KPI, kurallar. Reklam bütçesi nakit akışında “Satıcı kazanım
    reklamı (plan)” çıkışı ve başabaşta giderdir; içerik üretim hattı /dijital/ sayfasında kalır.
    **Başabaş** bölümü (kullanıcı kararı 2026-10-27: “çok ayrıntılı, çok koşullu; üstünde filtreler”):
    `src/data/breakeven.ts` → `computeBreakeven(params, program, revenue, senaryo, filtreler, opexModel | null)`;
    filtreler sayfa durumudur (parametre değil): senaryo, kapasite çarpanı, elde tutma, yıllık peşin payı, aylık ücret,
    ikinci saha ayı (“Gelmez” dahil), **ek saha personeli** (0–3; ikinciyle aynı ay; hem kapasite hem maliyet), **satıcı
    kazanım reklamı** (yok / ½ / parametre / 2× / 4×; hem kayıt hem gider), gider kaynağı (Sheets canlı — `useOpexOnce`,
    2028 ayları 2027 ortalaması; Sheets’te olmayan Meta işe alım reklamı, satıcı kazanım reklamı ve ikinci/ek saha
    personelinin işveren maliyeti seçilen aydan eklenir (kullanıcı geri bildirimi 2026-10-27: “ikinci saha seçince gider
    çizgisi değişmiyordu”) — ya da plan kadrosu: `staffCosts` + YZ + Meta + reklam; Sheets okunamazsa plana düşer), ek
    sabit gider, satış primi; “Varsayılana dön”. Çıktılar: aylık başabaş (`crossing`), geri ödeme, en çok fon ihtiyacı,
    klasik başabaş noktası (adet) ve ulaşma ayı, duyarlılık ızgarası (`sensitivity`), **öngörü** (`ongoru`: ufuk
    içinde kesişim yoksa son 6 ayın en küçük kareler eğimiyle tahmini başabaş tarihi ve son ayın netiyle geri ödeme
    tarihi; `yon` ileri/geri/sabit — “Ufukta yok” yazılmaz, kullanıcı kararı 2026-10-27: ya “≈ tarih” ya “Kapanmıyor:
    aylık açık X, büyüyor/daralmıyor, sürdürülebilir değil”), ek filtreler reklam ölçeklenmesi, kur artışı, saha
    büyümesi (`inputsOf(p, rev, senaryo, f)` filtreleri simülasyon girdisine çevirir), **filtrelerin etkisi** tablosu
    (varsayılan girdilere göre ufuk (24 ay) gelir/gider/net, yeni aktif, başabaş, geri ödeme, fon ihtiyacı farkı: bir saha
    personeli gideri ve kapasiteyi birlikte değiştirir). Grafikler `basabas`, `kumulatif-tl` (sıfır çizgisi; seçili /
    üçü üst üste), `basabas-adet` (etiketler `markPoint`; `MarkPointComponent` `src/lib/echarts-setup.ts`’de kayıtlı —
    kayıtsız bileşen sessizce çizilmez). Aylık gelir/gider grafiğinin çubuğunda sağda **Eksen** anahtarı (kullanıcı
    kararı 2026-10-27): Aylık ↔ Kümülatif (`basabas` spec `names`; kümülatif eğriler kesişince geri ödeme
    işaretlenir); `.araclar > .secim + .secim` sağa yaslanır. Görünüm: hedef kartları (`.gelir-hedef`), Mantine `Timeline`, `.secim*`,
    `.araclar`, `.filtreler`. Testler: `tests/gelir.spec.ts` (dokuz bölüm, on grafik, seçici her bölüm/tablo/grafikte,
    segmentli topuz konumu ve hareketi, araç çubuğu kenarı, seçim sayfa geneli + saklama + nakit akışı ve istihdam
    takvimine yansıma, üst üste görünümleri, başabaş filtreleri ve filtre etkisi, dijital strateji ve kadro katkısı,
    320 px), `tests/data.spec.ts` (rampa, gelir formülü, hedef sırası, senaryo adları, dijital kanal; başabaş: plan/Sheets
    gider kaynakları ek saha ve reklamla, kesişimler, filtre ezme, adet noktası, duyarlılık; istihdam planı: on rol,
    katkıların toplamı = gelir, dolaylı roller, Sheets tablosu; dijital strateji: zincir, kademeler).
- `SEQUENCE` sunum sırasını ve önceki/sonraki gezinmesini belirler. İçerik `src/data/*` içindedir; görünümler veriyi
  çizer. Tarih, hedef ve sayı değişiklikleri veriden yapılır; `tests/data.spec.ts` sayıların her yerde tutarlı olduğunu
  denetler (600 kayıt / 100 aktif, 136 satıcı-ay, kontrol noktaları, temsilci ve saha sayıları).
- Geniş grafikler (`Chart wide`: organizasyon ve karar yetkisi şemaları, Gantt’lar, son tarih grafikleri, BCG örnek
  matrisi) dar ekranda (< 48em) **kaymaz** (P5, kullanıcı kararı 2026-10-27, ux.md §8.1, M20/M21): `Chart` kapsayıcıyı
  `DataTable` kalıbıyla ölçer ve aynı spec’ten eşdeğer listeyi çizer — ikinci bir hesap yok; iki kabuk aynı anda mount
  edilmez, ölçülmeden hiçbiri mount edilmez (`figure.chart[data-kabuk="grafik" | "esdeger"]`). Eşdeğerler
  (`src/components/ui.tsx → grafikEsdegeri`): `gantt` ve `deadlines` → **tarihli ajanda** (`Ajanda`, `.ajanda`: görevler
  başlangıç tarihine göre, ay başlıkları yıl taşır, kontrol noktaları — Gantt’ın kesikli çizgileri — kesikli ayraç olarak
  araya girer, her maddede tarih aralığı + sorumlu çipi + kilometre taşı, açıklama açılır panelde (kayıt sözleşmesi: h4
  içinde düğme, `dl` alanları Tarih · Sorumlu · Açıklama); açıklaması olmayan tek tarihli maddeler düz liste
  `data-tur="tarih"`); `org` ve `gov` → **dikey hiyerarşi** (`Hiyerarsi`, `.hiyerarsi`: iç içe `ul`, alt düğümler üst
  düğümün `li`’si içinde, rol tonlu kutu `data-edge="start"`, bağlantılı düğüm rol sayfasına gider, ≥ 44 px); `bcg-num` →
  **kutuya göre değerler** (`Degerler`, `.degerler`). Ölçü kapsayıcıdır (DataTable gibi): 768 px dikey tablette sayfa
  kenar boşlukları düşülünce kapsayıcı 48em’den dardır, eşdeğer liste çizilir; kapsayıcı ≥ 48em’de (≈ ≥ 850 px görünüm)
  ECharts aynen, grafik asgari genişliğinden darsa yalnız kendi kutusunda kayar (`.chart-scroll`, `role="region"`, ok
  tuşları); en küçük genişlikler `--chart-*-min` tokenlarındadır. “Grafiği yatay kaydırabilirsiniz” notu kaldırıldı. Olağan iş tabloları da dar ekranda kaymaz, kayıt
  listesine dönüşür.

## Tasarım kuralları (kaynakta uygulanmış)

- Tek token kaynağı `src/styles/tokens.css`; bileşenler sabit renk, yazı boyutu veya hareket değeri yazmaz.
- Marka: iStoc turuncusu `#FF8600` + mürekkep; varsayılan font Outfit; açık ve koyu tema, tema düğmesiyle seçilir.
- **Kavisli vurgu kenarı yasak.** Renkli vurgu çizgisi yalnız `[data-edge="start" | "top" | "bottom"]` kenar sistemiyle
  çizilir; kural çizgiyi düz pseudo-element olarak çizer, değdiği iki köşe her durumda radiussuzdur. Vurgu için önce gölge
  (`--shadow-soft`) kullanılır.
- **Köşe sözleşmesi (kullanıcı kararı 2026-10-27, `docs/ux.md` §6.3):** yüzey, kontrol ve kaplama köşeleri 0
  (`--radius-surface`, `--radius-control`, `--radius-overlay`; Mantine `theme.radius` xs–lg bunlara bağlı,
  `defaultRadius` md). Yalnız **hap** (kısa durum etiketi: `.chip`, `.opex-state`, `.opex-pill`, `.yapiskan-ad`,
  `.bcg-flow-chip`, `.ortak-bolum-program`) `--radius-pill`, **anahtar** izi ve topuzu (`.theme-track/thumb`,
  `.*-anahtar-iz/top`) `--radius-switch`, yazısız **nokta işareti** (sözde öğe, `.opex-dot`, `.opex-live-dot`) `50%`
  kullanır. Eski “diğer radiuslar korunur” kabulü kalktı (ux.md §1.3): numara rozetleri, avatarlar, segmentli anahtar,
  gezinme öğeleri, sekmeler ve kartlar köşelidir; Mantine `Timeline` `radius={0}`. Başka yüzey için köşe istisna kaydı
  (aşağıdaki sözleşme bölümü) ve kullanıcı onayı gerekir; kapı (`check-ui-gates`) kaynağı, `tests/ui.spec.ts → köşe
  sözleşmesi` hesaplanmış stilleri 320 ve 1280 px’te denetler.
- Odak: çevreleyen halka yok; yalnız Tab/Shift+Tab görünür odak modunu açar; gösterge tek kenardır (metin alt çizgisi
  veya düz sol çubuk). Tablo bölgelerinde çubuk `.table-frame` üzerinde çizilir.
- Hareket: `--motion-ease-standard: cubic-bezier(.65, 0, .35, 1)`, süre 120–320 ms; tek belgeli istisna
  `--motion-duration-loop` (800–2000 ms, Giderler yükleyicisi ve menüdeki yeni öğe noktası: sonsuz + alternate + aynı
  eğri; hareket azaltmada 0; kapı geçişte kullanımını reddeder); ECharts’ta `cubicInOut`
  ve token süresi seri, işaret çizgisi, durum (`stateAnimation`), ipucu işaretçisi ve açıklamaya ayrı ayrı yazılır
  (ECharts varsayılanları doğrusal/1000 ms’dir); hareket azaltma tercihinde animasyon kapanır. Test, çizilen
  grafiklerin modelini okuyarak bunu doğrular.
- Grafik seçenekleri kapsayıcı genişliğine göre kurulur (açıklama satır sayısı, eksen etiket genişliği); pay ve
  karma grafikleri yatay çubuktur (halka grafik dar ekranda etiketleri keser). Yazı boyutu `--text-sm` tokenından
  okunur (en az 14 CSS px, kullanıcının kök boyutunu izler); ilk çizim Outfit yüklenince yapılır. İpuçları grafik
  kutusunda kalır (`confine`). Grafik yüklenemezse kutu küçülür ve “Grafik yüklenemedi” + özet görünür.
- Grafiklerin ekran okuyucu metni kapsayıcıdaki Türkçe özettir (`role="img"`); ECharts `aria` kapalıdır. Özet, JS yoksa
  veya grafik yüklenemezse görünür yedek metindir.
- Başlık ve gezinme (kullanıcı kararları 2026-10-20/21): üst bantta logo (Türksab yazı imi “TURKS/AB”, ekran okuyucuya
  “Türksab”; kullanıcı kararı 2026-10-21). Logo metin değil, turksab.com logosu ölçülerek çizilmiş SVG’dir
  (`BrandMark.tsx`): harfler Roboto 900 dış hatları (orijinal gövde kalınlığı büyük harf yüksekliğinin ≈ %24’ü), her harf
  orijinaldeki ağırlık merkezinde; kırmızı eğik çizgi kalın paralelkenar (yatay kalınlık ≈ %24, eğim ≈ %35, renk
  `--brand-slash`, açık temada orijinalin #fe0000’ı). Boyut `--brand-mark-h` (büyük harf yüksekliği); “/” karakteri veya
  site fontuyla yazı imi kullanılmaz (ince ve orijinale aykırı) ve altında “Pazarlama & Finansal
  Planlama”; ≥ 64em gezinme aynı satırda, başlığın tam ortasında (üç sütunlu ızgara:
  logo · gezinme · tema düğmesi), 48–64em logonun altında güvenli ortalamayla (`safe center`) kendi satırında
  (bant ≥ 48em üstte sabit). **Dar ekranda (< 48em; kullanıcı kararı 2026-10-27, ux.md §3, M01/M02) yatay kayan şerit
  yok:** markanın altında “Menü” düğmesi (`.cekmece-tetik`, `aria-haspopup="dialog"`), tam gezinme sağdan açılan
  çekmecede (`CekmeceGezinme`, Mantine `Drawer`: `size="min(20rem, 100%)"`, odak tuzağı, Escape, kapanınca odak
  düğmeye döner, sayfa kaydırması kilitli; süre `--motion-duration-base`, eğri hareket tokenı; stil `.cekmece*`,
  BaseLayout `Overlay/ModalBase/CloseButton/Drawer.layer.css`). İçerik beş grup (İstihdam 1–7 + takvim + Applet, Pazarlama,
  Finans, Yönetim, Yardımcı; `NAV_GROUPS`, CA-1 2026-10-28) = 22 bağlantı; etkin sayfa `aria-current`, bölümü `data-section`. Kabuk `useMediaQuery('(min-width:
  48em)')` ile seçilir; şerit ve çekmece aynı anda mount edilmez. Testler `tests/ui.spec.ts` (320–390 px çekmece,
  768 px şerit, dokunmatik 48 px, 667×375 alçak ekran), `tests/giderler.spec.ts` (canlı durum Menü düğmesinin altında). Tema düğmesi: görünür yazı yok (adı “Koyu tema”), büyük anahtar; simge izin boş tarafında —
  açık temada beyaz izde ay, koyu temada turuncu izde güneş. Plan tarihi başlıkta yok. **Sayfa başlığı tek kalıp (kullanıcı kararı 2026-10-27, ux.md §3/§5.4, M03; paket P6.1):**
  `PageHeader` (`src/components/PageHeader.tsx`) kırıntı satırını ve başlığı birlikte çizer — kırıntı “19 Ekim” ile
  başlar, son kırıntı sayfanın **tek h1**’idir (`.crumbs-title`, `--text-crumb-title`; Giderler için verilen 2026-10-21
  kararı — 19 Ekim › Finans › OpEx › Operasyonel Giderler, ayrı başlık alanı yok — sayfa geneline yayıldı; eski hero,
  turuncu üst etiket ve `AppFrame titleInCrumbs` kalktı). Altında **bir cümlelik amaç** (`purpose`, `.page-purpose`) ve
  **dönem/kaynak satırı** (`meta`, `.page-meta`: Dönem, İlk satış, Paket, Kaynak, Kayıt…); ≥ 48em’de sığarsa amaç ve dönem
  satırı yan yana. Rol sayfasında simge + ad + durum hapı aynı kırıntı öğesinde, görev (`role.mission`, veri) amaç
  satırında, kişi/başlangıç/bağlı/ücret/aranan dönem satırında. Kırıntı yolu içerik kaydından (`kirinti()`, docs/contents.md
  F15; CA-1 2026-10-28): grup › (ebeveyn sayfa) › başlık, sunum sırasından bağımsız; tek parçalı yolda (doğrudan erişim:
  BCG, e-posta), 404’te ve ana sayfada kırıntı yolu yok, h1 satırda tek başına. Giderler’de amaç satırı yok (ilk ekran kararı 2026-10-21).
  Kırıntı satırı `.wrap` içinde doğrudan durur (yapışkan kalması için ayrı kapsayıcı yok); iki kutu `data-page-header`
  taşır ve testler ikisini birlikte ölçer. Kullanıcı kararı 2026-10-21: kırıntılar %10–20 büyük (`--text-crumb`: 1rem,
  Giderler 1.0625rem), başlık %10–20 küçük (`--text-crumb-title`, en çok 1.7rem). **Bölüm başlığı** (ux.md §3, P6.1):
  tek ana başlık + açıklama; üst çizgi hairline (`--rule`; kalın mürekkep çizgisi yok), numara ikincil renkte
  (`--text-secondary`) ve yalnız sırası anlamlı bölümlerde (`Section index` isteğe bağlı; Parametreler grupları ve nakit
  akışı bölümleri numarasız); ≥ 64em’de tek satır: [numara ·] başlık · açıklama (dar ekranda açıklama başlığın altında).
  Gezinme tek satır, beş açılır menü (kullanıcı
  kararı 2026-10-28, docs/contents.md §5.2; `NAV_GROUPS`, CA-1): “İstihdam” (organizasyon, 1–7 rol sayfaları, istihdam
  takvimi, Applet), “Pazarlama” (Temsilci ağı, İş ortaklığı, Affilate), “Finans” (Gelir planı, Giderler, Nakit akışı),
  “Yönetim” (Hedefler, Eylem planı, Kararlar, Karar yetkisi), “Yardımcı” (Varsayımlar ve ayarlar, Notlar, Arşiv); etiket
  içerik kaydının `menu` alanıdır, grup adı `GRUP_ADI` (kırıntının ilk parçasıyla aynı sözcük). Menüler tek bileşen (`NavMenu`,
  `NAV_MENUS`; Mantine Menu, markalı panel, oklar/Escape, odak alt çizgiyle, işaretçi modunda odak zemini yok; alçak
  ekranda panel kendi içinde kayar). Sayfa başlıkları sıkışık: her sayfa için önceki
  yüksekliğe göre rol ≥ %75, diğerleri ≥ %50 az (`tests/ui.spec.ts → ONCEKI`, 1280 px; 2026-10-27’den beri kırıntı
  satırı + amaç/dönem satırı birlikte ölçülür ve eski hero değerine o günkü 44 px kırıntı satırı eklenir). Kırıntı
  satırının sağında sayfa araçları yeri (`PAGE_TOOLS_ID`; Giderler döviz kurları), üst bantta tema düğmesinin solunda
  bant araçları yeri (`HEADER_TOOLS_ID`; Giderler canlı durumu). Bant araçları telefonda (< 48em) gezinmenin altında
  kendi satırında (marka ile tema düğmesi ilk satırda kalır), tablette ilk satırda; ≥ 64em’de üç sütunlu ızgaranın sağ
  sütununda (yan sütunlar `minmax(max-content, 1fr)`: sığdıkça gezinme tam ortada, sığmazsa üst üste binmez); bant
  araçları varken 64–80em’de gezinme kendi satırına iner.
- Kullanıcı kararları 2026-10-21 (başlık ve menü): üst gezinme öğelerinde simge (`mainnav-icon`; İstihdam, Pazarlama,
  Giderler, Notlar) ve aralarında ince dikey ayırıcı; simgeli etkin öğede nokta yok. İstihdam menüsü 1–7 sıralı
  numaralı, roller pozisyon adıyla (Organizasyon şeması — şema sayfası, pozisyon değil —, Dijital pazarlama uzmanı, İstoç Pazarlama CRM uzmanı, Saha satış
  uzmanı, Organizatör, Segika CRM, Asistan; `TREE_NAV`); numarasız öğelerde aynı sade nokta (`navmenu-bullet`, rozet
  genişliğinde, yazılar hizalı); numara ile yazı arası `--space-3` (Mantine öğe etiketinde, `navmenu-item-label`).
  Bant yapışıkken (≥ 48em ve ≥ 40em yükseklik) aşağı kaydırınca gizlenir, yukarı kaydırınca veya odak banda girince
  görünür (`data-bant-gizli`, `--bant-h`, AppFrame); kırıntı satırı (sayfa başlığı, Giderler kurları) üstte yapışık,
  zemini tam genişlikte, kaydırılınca tam genişlikte alt çizgi. Tema değişimi ani değil: görünüm geçişiyle çapraz
  solma (`--motion-duration-theme` 320 ms, simetrik eğri), anahtar canlı kalır ve kayar (Mantine `keepTransitions`);
  `aria-pressed` anında; görünüm geçişi yoksa veya hareket azaltılmışsa anında değişir.
- Giderler ilk ekranı (kullanıcı kararı 2026-10-20, yıl seçici plan ve kalemlerin altına alındı): canlı durum küçük
  şerit (nokta, kısa metin, simge düğmeler), kullanıcı kararı 2026-10-21 ile üst bantta tema düğmesinin solunda;
  gezinme ortalı kalsın diye ≥ 64em’de “Sheets ss:dd:ss · anlık” yazısı görünmez (ipucunda ve ekran okuyucuda), tablette
  görünür, telefonda düğmeler tek satırda ve en dar ekranda “Sheets” sözcüğü gizli. Döviz kurları (USD/TRY, EUR/TRY)
  kırıntı satırının sağında, başlık hizasında (`.opex-kur`); Kalemler veri tablosunun üstünde başlık ve açıklama yok
  (kalıcı), yalnız ayırıcı (`.opex-ayrac`; tablonun adı bölgede `aria-label`); tablo ile Teknoloji sağlayıcıları grafiği
  arasında ayırıcı (`.opex-ayrac-arada`). Filtre tepsisi (`.opex-tepsi`) tablonun eklentisi: hemen üstüne bitişik,
  çökük yüzeyde, birleşen köşeler düz; içindeki düğmeler yükseltilmiş yüzeyde. Araç satırında grup düğmeleri, hızlı
  filtreler (`HIZLI`: anahtar — Dövizli, Teşvikli, Bekleyen [bu ay ödeme takibi varken]; onay kutusu — Boş ay, Özel
  tutar, Artışlı; kısa ad, açıklama ipucunda; anahtar `role="switch"`, `Anahtar`) ve Sütunlar; dar ekranda sarar.
  Yıl kümesi (kullanıcı kararı 2026-10-21, `.opex-yil-kume`): 2026/2027 sekmeleri ve yıla göre değişen bölümler
  (`#yil-paneli`) tek küme; panel çökük yüzeyde, seçili sekme panelle aynı zeminde ve ona bitişik (klasör sekmesi),
  seçili olmayan sekme yükseltilmiş yüzeyde, kenarlıklı, boş halkayla açıkça seçilebilir; iki sekme aynı şablon
  (seçim değişince görünümler yer değiştirir); dar ekranda açıklama sekmelerin üstünde;
  ilk ekranda 15 aylık plan; 2026/2027 sekmeleri yıl
  bölümlerinin başında, aynı şablonda (seçim radyo noktasıyla). Aylık plan grafiği masaüstünde dikey ve alçak
  (`opex-stack`, 16rem, her ay yazılı), telefonda (grafik < 600 px) yatay ve satır sayısına göre; diğer grafikler yatay
  çubuk. Kategori ekseninde her ad yazılır (`interval: 0`); etiket sütunu adlar sığıyorsa en uzun ad kadar (ECharts
  ölçer), sığmıyorsa üst sınırda ve ad sarılır; grafik kutusu satır sayısına göre uzar (`rows`, `--chart-row-h*`: tek satır
  20 px, dar grafikte 44 px, telefonda 68 px; kısa ad — ay — için `shortLabels` 28 px; iç pay `--chart-row-pad`,
  açıklama ve değer ekseni payını `charts.ts → legendPad` hesaplar). Netten işveren maliyetine (kullanıcı kararı 2026-10-21: köprü
  yerine tek yığılmış çubuk, `opex-bilesim`): işveren maliyetinin parçaları soldan sağa (net, gelir ve damga vergisi,
  işçi SGK, işveren payı teşvik sonrası), tutar ve pay açıklamada (dar grafikte iki satır, sayı bölünmez), toplam ve
  teşvik notta. Sabit Kalem sütunu yatay kaydırılınca sağ kenarında ince çizgi ve yumuşak gölge (kaymayan çerçevede tek
  katman, `--sabit-genislik`; birleşik kenarlıklı hücre gölge çizmez); sütun arama kutusunun üstü ve altı eşit boşluklu. Grafik vurgu bandı (axisPointer gölgesi) çubukların arkasında (`z: 0`). Kalemler tablosundaki
  durum etiketleri tam yuvarlak hap (`.opex-state`), her durum ayrı pastel zemin (`--pill-*`: var, off, paid, due,
  missing, bordro, fatura; iki temada yazı ≥ 6,7:1). Kategori sütunu da hap (`.opex-pill`): 8 pastel çift
  (`--pill-cat-1…8`), kategoriye ilk görünüş sırasıyla, süzgeçten bağımsız. Bordro bileşenleri ve köprü tam genişlikte (yan yana yarım genişlikte etiketler gizleniyordu).
- En küçük metin 14 CSS px, Giderler sayfasında 15 CSS px (grafik SVG metinleri dahil); en ince yazı ağırlığı 300 (kullanıcı kararı 2026-10-19); sayfa yatay taşmaz;
  bağımsız kontrol ve bağlantılar en az 44 CSS px (kaba işaretçide 48).
- **Uyarlanır veri görünümü (kullanıcı kararı 2026-10-27, ux.md §8; M08 `AdaptiveDataView` + M09 `RecordAccordion`):**
  ortak `DataTable` (`src/components/ui.tsx`) aynı sütun/satır modelini iki kabukta sunar, iki kabuk aynı anda mount
  edilmez. Taban dar ekrandır: kapsayıcı 48em’den darsa ve sütunların okunabilir toplam genişliği (`Column.minWidth`,
  yoksa 7rem) sığmıyorsa — ya da tablo ölçülünce taşıyorsa (güvenlik ağı) — **kayıt listesi** çizilir: Mantine
  `Accordion` (`multiple`, `order={4}`, süre `--motion-duration-base`, eğri `--motion-ease-standard`; kapalı paneller
  `keepMountedMode="display-none"` ile DOM’da kalır — varsayılan `activity` kipi React 19 Activity ile ertelenmiş
  çizer ve CI’daki Linux WebKit’te denetim kayıt alanlarını 0 saymıştı, 2026-10-28); her kayıt başlığı
  h4 içinde düğme (`aria-expanded`, `aria-controls` → `role="region"` panel), içinde kayıt adı (`.kayit-ad`, satır başlığı
  sütunu; başlık sütunu düzenleyiciyse `Column.text` düz metni) ve tek özet alan (`.kayit-ozet`: `Column.summary` —
  tanısal alan — ya da ilk düzenleyici olmayan veri sütunu); `Column.editor` sütunlar (girdi, seçim, onay, düğme) yalnız
  açılan paneldedir, başlığa taşınmaz (ux_v2 §3.2 MUST); açılan panelde diğer alanlar
  `dl.kayit-alanlar` (dt = sütun başlığı ya da `Column.label`, dd = hücre). Birden çok kayıt açık kalabilir; açık
  kayıtlar `rowKey` kimliğiyle saklanır (kabuk değişince kaybolmaz). Kayıt ekseni `kayit="sutun"` ay sütunlu tablolarda
  (nakit akış tablosu, hedefler kaynak × ay): sütun = kayıt, satırlar alan, özet son satır (dönem sonu / toplam) — ux.md
  §8.5 PeriodExplorer; senaryo kıyas tablolarında (nakit üç senaryo, gelir planı senaryolar) `ozetSatir` seçili senaryoyu
  özet yapar ve panel üç senaryoyu art arda gösterir (ux_v2 §3.1 ölçüt bazlı kıyas; nakit kıyasında ölçüt sırası riske
  göre: en düşük nakit, açık tavanı, toparlanma, dönem sonu, sonra akışlar). Geniş alanda semantik tablo; yalnız ≥ 48em’de gerekirse kendi kutusunda kayar (sabit Kalem
  sütunu). “Tabloyu yatay kaydırabilirsiniz” ipucu kaldırıldı. 13 Kasım 2026’dan beri ≥ 48em’de taşan tabloda yazılı
  ipucu ve kenar gölgesi vardır (`useYanTasma`, bkz. “Görsel inceleme kararları”). Kabuk seçimi (`useKabuk`) ve kayıt listesi (`KayitListesi`,
  `Kayit` modeli) dışa açıktır: Giderler kalemler tablosu (`KalemTablosu`, `.opex-veri`) kendi süzgeç/sıra/sütun
  durumuyla aynı kalıbı kullanır (P4; davranış `/giderler/` maddesinde). Testler: `tests/ui.spec.ts` (320/360/375/390’da
  kayan tablo yok — `.opex-veri` dışlanmaz —, kayıt sözleşmesi, Enter/Space/Tab, 1280 ↔ 320 bilgi eşdeğerliği),
  `tests/nakit.spec.ts` (ay başına kayıt, 15 ay + Toplam, tablo ile aynı değerler), `tests/gelir.spec.ts` (320 px kadro
  kayıtları), `tests/giderler.spec.ts → kalemler kayıt listesi` (320/390 kayıt sözleşmesi ve özet kayıtları, panel
  alanları, 1280 ↔ 320 süzgeç/sıra eşdeğerliği ve açık kayıt korunumu, kapsam notu, Sütunlar, boş sonuç; 375 px).

## UX yeniden tasarım sözleşmesi (docs/ux.md, kullanıcı kararı 2026-10-27)

Bağımsız (Codex) UX eleştirisi `docs/ux.md` içindedir; kullanıcı 2026-10-27’de “risk almadan, TDD-first, verileri
koruyarak uygula” kararı verdi. Uygulama paketler hâlinde, her paket önce kırmızı test (RED), sonra en küçük uygulama
(GREEN), tam yerel QA ve yayın. Veri modeli (`src/data/*`) ve hesaplar hiçbir pakette değişmez; `tests/data.spec.ts`
bunu denetler.

| Paket | ux.md | Durum | Kanıt |
|---|---|---|---|
| P1 Köşe sözleşmesi: radius tokenları, Mantine ölçeği, hap/anahtar/nokta istisnaları | §6.3, UX-26 | **Tamam** (2026-10-27) | `check-ui-gates` köşe kuralı; `ui.spec.ts → köşe sözleşmesi` (320, 1280) |
| P2 Uyarlanır veri görünümü: `DataTable` kayıt listesi (RecordAccordion, PeriodExplorer ekseni) | §8.1–8.6, UX-01/02/03/07 | **Tamam** (2026-10-27) | `ui.spec.ts → uyarlanır veri görünümü`, 320–390 px kayan tablo yok; `nakit.spec.ts`; `gelir.spec.ts` |
| P3 Gezinme: < 48em’de yatay kayan şerit yerine tam gezinme çekmecesi (Drawer) | §3, M01/M02 | **Tamam** (2026-10-27) | `ui.spec.ts` çekmece testleri (320–390, dokunmatik, 667×375); `giderler.spec.ts` 320 px |
| P4 Giderler kalemler tablosu (`.opex-veri`) kayıt/filtre görünümü | §8.2 örnek, M08/M12 | **Tamam** (2026-10-27) | `giderler.spec.ts → kalemler kayıt listesi` (320/390, panel, 1280 ↔ 320 eşdeğerlik, kapsam, özet kayıtları), 375 px; `ui.spec.ts` dar ekran denetimi `.opex-veri`yi dışlamaz |
| P5 Grafiklerin dar ekran eşdeğeri (Gantt/son tarih → ajanda, şema → dikey hiyerarşi, BCG → değerler) | §8.1, M20/M21, UX-29/30 | **Tamam** (2026-10-27) | `ui.spec.ts → grafiklerin dar ekran eşdeğeri` (320/390’da hiçbir sayfada `.chart-scroll` yok; hiyerarşi ↔ ECharts ağacı, ajanda ↔ Gantt spec’i, son tarih ve BCG eşdeğerliği; kabuk geçişi; 768 px tablet kaydırma), genişlik denetimi `chartScroll = 0`; `partnership.spec.ts` (Takvim: dar ekranda 12 grafik + 2 ajanda) |
| P6.1 Sayfa başlığı tek kalıp (`PageHeader`: kırıntıda tek h1, bir cümlelik amaç, dönem/kaynak satırı) ve bölüm başlığı sadeleşmesi (hairline, numara yalnız sıralı bölümlerde) | §3, §5.4, M03 | **Tamam** (2026-10-27) | `ui.spec.ts → sayfa başlığı ve bölüm başlığı` (320), `ONCEKI` (1280, kırıntı satırı dahil), kırıntı testi; `gelir.spec.ts` dönem satırı |
| P6.2 `ResultSummary` (M05): gelir planı (en çok fon ihtiyacı, başabaş durumu) ve nakit akışında (nakit açığı tavanı) seçili senaryonun ana sonucu dönem, birim ve kıyasla 320×480 ilk ekranda; durum/risk gizlenmez; yapışkan özet şerit olarak bloğun başında (tek kaynak); gelirde sonuç kurucudan önce (§5.4 sırası) | §5.4, §5.15, §9, M05 | **Tamam** (2026-10-27) | `gelir.spec.ts → ana sonuç` (320×480, kıyas, risk, tek kaynak) ve sıra testi; `nakit.spec.ts → ana sonuç` (özet kutusu ve tabloyla aynı değer, seçici, kaynak uyarısı) |
| P6.3 Parametreler: aranabilir/daraltılabilir görev grupları (M13; kapalı gelir, arama grupları açar), değişiklik özeti (alan · grup, varsayılan → yeni, alana git, tek alanı geri al), “bu tarayıcıda kaydedildi/kaydedilemedi” açık yazımı (UX-15), “varsayılana dön” kapsamı onaydan önce + geri al (UX-14) | §3, §9, M13/M23, UX-14/15 | **Tamam** (2026-10-27) | `ui.spec.ts → parametreler: görev grupları…` (320×480 belge yüksekliği ve görünür girdi, arama, özet, kapsam + geri al, depolama kapalı); eski parametre testleri grupları açarak sürer |

### ux_v2.md: ilişki kabul birimi (kullanıcı kararı 2026-10-28)

İkinci belge `docs/ux_v2.md` (27 Ekim 2026, taban 5f15b62) biçim kurallarını değil **bilgi ilişkilerini** kabul birimi
yapar: tutar–ay–kaynak, faktör–katkı–eşik, kayıt–filtre–sürüm, girdi–kapsam–etki. Uygulanan paketler (TDD-first, veri
modeli değişmedi):

| Paket | ux_v2.md | Durum | Kanıt |
|---|---|---|---|
| V2-A Kayıt başlığında düzenleyici yok (MUST): `Column.editor` yalnız panelde, `Column.text` düz başlık; applet tabloları işaretli | §3.2, §5.2 | **Tamam** (2026-10-28) | `ui.spec.ts` audit `basliktaGirdi = 0` (her sayfa/genişlik); `applet.spec.ts` 17 applet 320 px |
| V2-B Tanısal özet ve ölçüt bazlı kıyas: `Column.summary` (nakit en düşük nakit, kadro gelire katkı, aylık gelir, net); senaryo kıyas tabloları `kayit="sutun"` + `ozetSatir` (seçili senaryo) | §3.1, §4.1 | **Tamam** (2026-10-28) | `nakit.spec.ts` ölçüt başına kayıt; `gelir.spec.ts` 320 px senaryolar/kadro |
| V2-C Bakiye toplanmaz ama boş kalmaz: nakit tablosu Toplam sütununda “Toplanmaz (bakiye)” | §3.1 | **Tamam** (2026-10-28) | `nakit.spec.ts` Toplam kaydı |
| V2-D Parametre alanında taslak ↔ geçerli değer ayrımı (`clampBehavior="blur"`, sınır dışı taslak modele gitmez), sıfırlama onayı süreye bağlı değil + “Vazgeç” | §3.4, WCAG 2.2.1 | **Tamam** (2026-10-28) | `ui.spec.ts → parametreler: ara yazım ve süreye bağlı olmayan sıfırlama onayı` |
| V2-E Ay gezgini (M10: seçili ay, önceki/sonraki, ay özeti) | §3.1 B/C | Bekliyor | ay başına kayıt listesi (P2) geçerli |
| V2-F Matris komşuluğu (seçili kesişim + komşu eşikler + katkı açıklaması) | §3.2 C | Bekliyor | — |
| V2-G OPEX canlı veride sunum sabitleme kararı, silinen kayıt/gecikmiş yanıt durumları | §3.3 | Bekliyor (ürün kararı) | — |
| Kullanıcı araştırması, gerçek yardımcı teknoloji, kontrast ölçümü | §5.1–5.3 | NOT_RUN | — |

### ifade.md: anlaşılır arayüz dili (kullanıcı kararı 2026-10-28)

Üçüncü belge `docs/ifade.md` (27 Ekim 2026, taban 1950925) arayüz metinlerini inceler: metin bilgiyi değil, okurun o
bilgiyle ne yapacağını ve anlam sınırını taşımalı (§2 dört bozukluk: anlamsal sıkıştırma, etiket çakışması, iddia düzeyi
kayması, bağlam borcu). Uygulama 2026-10-28: C01–C32’nin tamamı, önce `tests/ifade.spec.ts` (RED), sonra metin; hesap,
model ve davranış değişmedi (C32 davranışı V2-D ile zaten süresiz onay + Vazgeç). Terim kaydı (§7.1): “aktif satıcı” =
ilk abonelik ödemesini yapan satıcı (toplam; aboneliği devam edenle aynı değil); “gelir” = modeldeki abonelik ödemesi
toplamı (muhasebe dönemine dağıtılmış gelir değil; yıllık peşin ödendiği ayda bütünüyle); “birikmiş açık” = kümülatif net
(gelir − seçili gider) en düşük noktası, gereken finansman bunun büyüklüğü; “açığın kapanışı” = kümülatif netin ilk kez
sıfır/pozitif olduğu tarih (kredi ya da yatırımcı ödemesi değil); “katkı” = kaynak çıkarılınca tahmini ödemedeki fark
(performans ölçümü değil). Türkçe üretim kuralı (§7.3): dinamik sayıya apostrof eki eklenmez (`%20’i` yasak → “yüzde 20
kadarı”); `tests/ifade.spec.ts → C23` gelir planı sayfasında `%\d+’` arar. Teslim tablosu (ifade §10.4; “sonra” puanı
insan testi olmadan doldurulmaz — NOT_RUN):

| Kimlik | Önceki ifade | Yeni ifade (özet) | Anlam farkı | Kaynak / test |
|---|---|---|---|---|
| C01 | “… ne zaman gelir; kadro katkısı, dijital strateji ve başabaş.” | “Koşullu tahmin: seçtiğiniz senaryoya göre …” | Gelecek tahmini olduğu ve ilk adımın senaryo seçimi olduğu söylenir; 320×480 ilk ekranı korur | `RevenuePage.tsx` purpose; ifade.spec C01, gelir.spec M05 |
| C02 | “Kaynakların aylık yeni aktif satıcısı bu oranla çarpılır.” | “Her satış kanalından ayda kazanılması beklenen yeni satıcı sayısı bu oranla çarpılır; yeni satıcı = ilk ödeme …” | Kaynak = satış kanalı; çarpılan beklenen adet; oranın bazı | `SenaryoKurucu.tsx` |
| C03/C14/C25 | “Tam kapasite, elde tutma %70, her 6 ayda +1 saha …”, “+10 puan” | Plan senaryosu (ad Medyan; varsayım kümesi, istatistiksel medyan değil); yenileme oranı; “10 yüzde puan (%70 yerine %80)” | Sayaç başlangıcı, kişi, yüzde puan ile yüzde ayrımı | `scenarioOptions.ts`, `revenue.ts` desc; ifade.spec C03 |
| C04 | “Yıllık peşin payı” | + not: “Yıllık peşin ödeyen yeni satıcıların oranı: %20 → her 100 yeni satıcının 20’si” | Payda yeni satıcılar | `SenaryoKurucu.tsx` |
| C05/C06/C12 | “Aktif satıcı = ilk ödemesini yapan satıcı.”, “Her hedef: …” | Tarih + süre; tutarlar ayın tamamı; yıllık peşin ilk ayda bütünüyle; aktif toplamı ≠ devam eden | Toplam/ay ve stok/akış ayrımı | `RevenuePage.tsx` hedefler desc; ifade.spec C08 |
| C07 | “Hem işveren maliyeti hem kapasite; Sheets kaynağında da eklenir …” | “İkinci saha çalışanı başladığında model maliyetini gider, yeni satıcılarını satış hesabına ekler; Sheets dosyasını değiştirmez.” | Ne, nereye, dış dosya değişmez | `SenaryoKurucu.tsx` |
| C08/C09 | “O ayın geliri”, “Kümülatif gelir” (hedef kartı) | “Hedef ayının toplam abonelik ödemesi”, “Başlangıçtan ay sonuna kadar birikmiş ödeme” | Hedef günü ≠ ay toplamı; tahsilat varsayımı | `RevenuePage.tsx` HedefKartlari; ifade.spec C08 |
| C10 | “Geri ödeme” | “Açığın kapanışı” / “Birikmiş açığın kapanışı” + not: kredi ya da yatırımcıya ödeme değil | Nesne açık | yapışkan özet, başabaş Stats, filtre etkisi; ifade.spec C11 |
| C11 | “Fon ihtiyacı” (negatif) | “En yüksek birikmiş açık” (negatif değer) + “gereken finansman X ₺ (gider kaynağı …)” | İşaret ve kapsam | ResultSummary, Stats, çipler; ifade.spec C11 |
| C13 | “Aylık ücret” | “Aylık abonelik fiyatı” + not: personel maaşı değil | Çalışan maaşı ile abonelik ayrımı | `SenaryoKurucu.tsx`; ifade.spec C01 |
| C15/C29 | “…ayıklanarak ölçülür”, “modelde doğrudan gelir yok” | “kaynak çıkarılınca … ne kadar azaldığını gösterir; performans ölçümü değildir”, “ayrı satış katkısı hesaplamıyor; katkısı yok demek değildir” | Model karşıolgusu ≠ ölçüm; kapsam | `RevenuePage.tsx`; ifade.spec C15 |
| C16/C17/C27 | “Sheets (canlı)”, “…o ana kadar plan kadrosu…”, “…okunamadı …; plan kadrosu kullanılır.” | “Sheets gider verisi (açılışta okunur)”; okunuyor/okundu/okunamadı üç durum, yedek kapsamı (ofis, yazılım ekibi hariç), teknik neden ayrı | İstenen/kullanılan kaynak; tazelik | `SenaryoKurucu.tsx`, `RevenuePage.tsx` sheetsNotu; ifade.spec C16 |
| C18/C19/C20 | “Seçenekleri sıfırla”, “Bağlantıyı kopyala”, düğmede “Kopyalanamadı: …” | “Sayfa seçeneklerini sıfırla”, “Senaryo bağlantısını kopyala”, kapsam notu `.kurucu-kapsam`, sonuç `.kurucu-durum` (role=status) | Kapsam ve nesne; kopyalama ≠ paylaşım; durum düğmede değil | `SenaryoKurucu.tsx`; ifade.spec C18 |
| C21 | “…bu tarayıcıda kaydedildi …” | “bu tarayıcıya son kayıt …; başka cihaza aktarılmaz, Sheets dosyasını değiştirmez” (varsayılan durumda da) | Kayıt yeri ve sınırı | `ParamsPage.tsx` SaveStatus; ifade.spec C21 |
| C22 | “Bu tarihe kadar satışa bağlı gelir 0 ₺; o ay kalan gün oranıyla” | “…ödemeler bu tarihten önce sıfır kabul edilir; ilk ayın satış kapasitesi ayda kalan günlerin oranıyla hesaplanır” | Eksiltisiz | `params.ts`; ifade.spec C22 |
| C23 | “%20’i yıllık peşin” | “yüzde 20 kadarının yıllık peşin ödediği varsayılır” | Ek yok; varsayım kipi | `RevenuePage.tsx`, `revenue.ts`, `cashflow.ts`; ifade.spec C23 |
| C24 | “LTV ÷ CAC kuralı” notu | “satıcı değeri (LTV) ÷ satıcı edinme maliyeti (CAC) … LTV abonelik ödemesi tahminidir, kâr değildir; formül dijital strateji bölümünde” | Model tanımı ve sınır | `SenaryoKurucu.tsx` |
| C26/C30 | “Yeni aktif satıcı: hazır senaryolar üst üste”, “Kaynak, başlangıç, düzen, kapasite” | “Senaryolara göre aylık yeni satıcı tahmini: aynı aylar yan yana …”, “Satış kanalları: başlangıç, düzen ve ayda beklenen yeni satıcı” | Ölçüt, dönem, birim | `RevenuePage.tsx`; ifade.spec C26 |
| C28 | “Kapanmıyor” | “{ufuk} sonuna kadar kapanmıyor” (+ eğilim notu) | Dönem içi sonuç ≠ hiç | `RevenuePage.tsx` tarihYaz, Stats, sonucDurum; ifade.spec C28 |
| C31 | “Sistem kuruldu: ilk 10 aktif satıcı” | “İlk 10 satıcının ödeme yapması” | Hedef ≠ sistemin kurulduğu hükmü | `revenue.ts` milestone adı (veri etiketi, hesap değil) |
| C32 | “Emin misiniz? Tekrar basın” | “Genel ayarları sıfırla (onayla)” + kapsam cümlesi (alan sayısı, yalnız bu tarayıcı, değişmeyenler) + Vazgeç | Nesne ve kapsam; süresiz onay (V2-D) | `ParamsPage.tsx`; ifade.spec C32, ui.spec |

Kabul: `tests/ifade.spec.ts` (12 senaryo, Chromium/Firefox/WebKit) içerik ve ilişki denetimi; insanla anlama testi
(ifade §8.4) ve kalan uzman puanlaması **NOT_RUN**. Açık karar: “gelir” sözcüğünün üründe toptan “ödeme” yapılması
(ifade §7.1) alan terminolojisi kararıdır, yapılmadı.

**Köşe istisna kaydı** (ux.md §6.3 şablonu: kimlik · bileşen/slot · kullanıcı yararı · neden köşeli yetersiz · izinli
durum · erişilebilirlik · onay · doğrulama). Kayıtlı olanlar: **K-01** hap (`StatePill`: `.chip`, `.opex-state`,
`.opex-pill`, `.yapiskan-ad`, `.bcg-flow-chip`, `.ortak-bolum-program`) — kısa durum/kategori etiketi, pill şekli etiketi
eylemden ayırır; yalnız metin etiketi; onay ux.md §1.1; kapı + tarayıcı testi. **K-02** anahtar izi/topuzu (`Switch`:
tema anahtarı, `Anahtar` role="switch" bileşenleri, kazanç planının büyük katkı anahtarı `.pol-kz-anahtar-iz` /
`.pol-kz-anahtar-top`) — ikili durum göstergesi; onay ux.md §1.1, kazanç planı anahtarı için kullanıcı onayı
17 Kasım 2026 Salı (“switch button radius %100 olsun”). **K-03** yazısız nokta
işareti (rol noktası, menü noktası, legend/durum noktası ≤ 16 px) — semantik çizim geometrisi; sözde öğe ya da `.opex-dot`
/ `.opex-live-dot`. Başka yüzey (avatar, numara rozeti, kart, sekme, düğme) kayıtsızdır ve köşelidir.

**Yatay kaydırma istisna kaydı** (ux.md §8.7): **Y-01 (daraltıldı, P5 2026-10-27)** geniş grafikler (`Chart wide`;
`.chart-scroll`) — yalnız kapsayıcı **≥ 48em** iken (≈ ≥ 850 px görünüm; yatay tablet / dar masaüstü), grafik asgari
genişliğinden dar kapsayıcıda ECharts grafiği (Gantt, şemalar) kendi kutusunda kayar (`role="region"`, `tabIndex=0`, ok
tuşları; `ui.spec.ts` 900 px testi). Dar kapsayıcıda (< 48em; 768 px dikey tablet dahil) istisna yoktur: her geniş grafiğin yerinde aynı spec’ten eşdeğer liste çizilir (ajanda / hiyerarşi / değerler; yukarıda), 320 ve
390 px’te hiçbir sayfada `.chart-scroll` bulunmaz (`ui.spec.ts` genişlik denetimi ve eşdeğer testleri). Eski kayıt (“iki
boyutlu şema başka düzende aynı ilişkiyi vermiyor”, görünür “Grafiği yatay kaydırabilirsiniz” notu) kapandı. **Y-02** Giderler kalemler tablosu istisnası P4 ile 2026-10-27’de kapandı: tablo 48em altında kayıt
listesidir; `ui.spec.ts` dar ekran denetimi `.opex-veri`yi dışlamaz.

### gorsel_algi.md: görsel algı, okunabilirlik ve belge takibi (kullanıcı kararı 2026-10-28)

Dördüncü belge `docs/gorsel_algi.md` (28 Ekim 2026, taban 34a4bd2; kanonik kopya depodaki bu dosyadır) bilginin hangi
görsel alana ait olduğunu tanımlar: değer seçenek alanına, ölçülen şey grup etiketine, kaynak ve otomatik güncelleme
davranışı ayrı bağlam alanına, neden ve yöntem yardım alanına (§1, §5.1); karşılaştırma aynı anda yapılabilmeli (F08).
Uygulama sırası belgenin §7’sidir: GA-1 etiket + davranış (F01/F02/F03) → GA-2 kritik anlam (F16/F17/F18) → GA-3 ortak
durumlar (F13/F14/F15/F23) → GA-4 mobil karar görevleri (F07/F08/F09/F10) → GA-5 görsel ritim ve belge akışı
(F04/F05/F06/F11/F19/F21/F22/F24); F20 izlenebilirlik her adımda. Her paket test önce; hesap, model, varsayılan değer,
birim, depolama ve adres sözleşmeleri değişmez (§7 uygulama sözleşmesi). Durum sözlüğü (F20): planlandı · uygulandı ·
yerelde doğrulandı · CI doğrulandı · yayında doğrulandı · ertelendi (gerekçe) · bağlam nedeniyle uygulanmadı (gerekçe).
`H` düzeyi kayıtlar insan testi olmadan “kanıtlandı” olmaz (NOT_RUN).

**GA-0** (kullanıcı isteği 2026-10-28, ekran görüntüsü; F15 ve §4 süreklilik satırı): gelir planı kadro ve ay
tablolarında görünüm varyantı değişince araç çubuğu bileşenleri yer değiştirmez — iki varyant aynı araç çubuğunu paylaşır
(`katkiAraclar`, `aylikAraclar`: Dışa aktar + Görünüm; görünüm anahtarı her çubukta en sağda), başlık varyantla değişmez ve
senaryo adını tekrar etmez (`katkiBaslik`, `aylikBaslik`; senaryo adı `.araclar-etiket`’te), varyanta bağlı yöntem notu
tablonun altında (`DataTable.altNot`, `.table-note-alt`); “Üçü üst üste” görünümünde de CSV indirilir (`csvKadroUc`,
`csvAylikUc`: `gelir-plani-{kadro|aylik}-senaryolar-*.csv`, görünen sütunlar). `.araclar` dar ekran tabanı sola hizalı
akış; ≥ 48em etiketten sonraki ilk araç grubu sağa yaslanır, sonrakiler ona bitişik (serbest alan gruplar arasında
bölüşülmez; etiketsiz çubukta ikinci grup sağda kalır). Test: `gelir.spec.ts → "görünüm değişince araç çubuğu
bileşenleri yerinde kalır"` (320 ve 1280 px; konumlar blok içinde ±1 px, başlık sabit, CSV içeriği hazır senaryo sütunlu).

**GA-1** (F01/F02/F03 ve F06/F12 parçaları; kullanıcı kararı 2026-10-28): senaryo kurucu seçenekleri yalnız değer taşır
(`%100`, `399 €`, `Ocak 2027`, `%25`, `30.000 ₺`, `Özel`); grup etiketi ölçülen şeyi söyler (“Aylık reklam bütçesi”,
“Yıllık kur artışı”, “Aylık ek sabit gider”); kaynak bilgisi seçenekte değil: başlangıç değeri genel parametreden gelen
gruplarda (yıllık peşin payı, abonelik fiyatı, ikinci saha, reklam bütçesi) `ParametreKaynagi` satırı (`.secim-kaynak`,
Parametreler bağlantısı); kaynağı izleyebilen gruplarda (kapasite, elde tutma, saha büyümesi → temel senaryo; kur artışı →
genel parametre) `Baglanti` anahtarı (`ui.tsx Anahtar`, `role="switch"`, “Senaryoyla / Genel parametreyle birlikte
güncellenir”, `.anahtar-aciklama` durum satırı): aynı etkili değer bir kez görünür, değer seçmek sabitler (`null → sayı`),
anahtarı açmak kaynağa bağlar (`→ null`); iç anahtarlar, adres (`kapasite=1` / anahtar yok) ve saklama sözleşmesi
değişmedi. Saklama okuması düzeltildi: varsayılanı `null` olan alanda sabitlenmiş sayı yeniden açılışta ve başka
sayfadan senaryo değişince artık korunur (önceden tür denetimi onu düşürüyordu; V03). Liste dışı geçerli değer
(ör. `?ucret=449`) tek gerçek seçenek. `Choice`: yardım gruba `aria-describedby` ile bağlı (F12), `baglam` yuvası (§5.1
sırası: etiket → kontrol → etkin bağlam / kaynak → yardım), sunum içerik genişliğinden türer (§5.2: tek satır segment;
sığmazsa ≤ 5 seçenek kısa açık liste `data-sunum="liste"`, daha çoğu markalı Mantine `Select` `data-sunum="secim"`;
gereken genişlik düğme yazı tipinden ölçülür, yazı tipi yüklenince yeniden; seçim kutusu kipinde son ölçüm korunur,
salınım yok); `.filtreler` sütunu en az 28rem (1280 px’te iki sütun, bütün gruplar tek satır; 320 px’te hazır senaryolar
seçim kutusu, sayısal gruplar liste). Seçili düğmenin ağırlığı değişmez (F06 / V08: seçim geometriyi oynatmaz). Görünüm
anahtarı neyi etkilediğini söyler (F03 / C014: “Grafik görünümü”, “Tablo görünümü”, “Grafik ve tablo görünümü”); grafik
başlıkları varyanta göre değişmez, varyant açıklaması grafiğin altında (`Chart.altNot`, `.chart-altnot`; ifade C26 metni
orada korunur). `Dugmeler` / OPEX `Toggles` ortak sözleşmesi GA-5’e kaldı (F03 kalan). Test: `tests/gorsel-algi.spec.ts`
(V01, V02/V03, V04, V05, V06/V08 320 + 1280, V11); `gelir.spec.ts` araç çubuğu testi grafikleri de kapsar.

**GA-2** (F16/F17/F18; kullanıcı kararı 2026-10-28): **İşaret ve ad sözlüğü (F16):** aynı ölçüt her yerde aynı adla —
“En yüksek birikmiş açık” (negatif değer: en düşük kümülatif net; yapışkan özet çipi, ana sonuç, başabaş Stats, senaryo
tablosu sütunu ve başlığı, filtre etkisi satırı; “fon ihtiyacı” adı kalktı), “gereken finansman” onun büyüklüğü (pozitif);
nakit akışındaki “nakit açığı tavanı” ayrı ölçüttür (başlangıç nakdi ve yatırım girişini sayar) ve iki sayfa bunu birbirine
atıfla söyler (gelir ana sonuç kıyas başlığı, nakit “Okuma” notu). Applet yüzde başlıkları paydayı taşır (“Ağırlık payı”,
“Başlangıç ücretine göre”, “Matris (tabanın yüzdesi)”; “Hedef primin” / “Tabanın” / “Yıllık tabanın” zaten). OPEX yıl
kapsamı zaten görünür (sekmede ay aralığı, özet kutusunda ay sayısı); sekme metni değiştirilmedi (gezinme ortalama
kararı, giderler.spec). **“—” sözlüğü (F17):** sıfır `0 ₺` (nakit tablosu; eski “— sıfır demektir” notu kalktı), veri
eksik “Veri yok”, geçerli değil “Uygulanmıyor” (kadro dolaylı rollerde yeni aktif ve katkı ÷ gider, CAC / LTV ÷ CAC,
başabaş noktası, hedef kartı süreleri, OPEX “Önceki aya göre” ve 2027 değişim sütunu, applet kademe/terfi/sprint
alanları), ulaşılmayan tarih “Dönem içinde yok” (`kisaGun`), senaryo kıyasında “Senaryoda yok” (tablo ve CSV), “Yok”
(kapı/şişme), “Son seviye”; yoğun OPEX kalemler tablosunda kısa sembol korunur ve görünür efsanesi vardır
(`.opex-sembol-efsanesi`: o ay gider yok = 0 ₺; personel sütunlarında bordrosuz kalem için uygulanmıyor). **Kaynak tonu
(F18):** alt bilgi cümlesi sayfa türüne göre (`AppFrame altBilgiNotu`: karar sayfaları “kesinleşen karar”, gelir / nakit /
hedefler / büyüme “koşullu tahmin”, applet “örnek veri”, Giderler “Sheets dosyasından açılışta okunur; varsayım kaynakları
arama bağlantısıdır”); OPEX varsayımlarında “Kaynak arama bağlantısı (arama sonucu; doğrulanmış kaynak değildir, tarih ve
sürümü kullanıcı denetler)”; üst bant şeridi “Canlı” demez: “Sheets” + Sheets’teki son değişiklik saati + güncelleme
ritmi (genişlik aynı; gezinme ortalı kalır). `Dayanak` yapısal ayrımı (kaynak kimliği / tarih / şirket uyarlaması; 17
applet metni) GA-5’e kaldı. Test: `tests/gorsel-algi.spec.ts` GA-2 (V24, V25, F18); `giderler.spec` “Önceki aya göre”
beklentisi “Uygulanmıyor”.

**GA-3** (F13/F14/F15/F23 ve F12 parçası; kullanıcı kararı 2026-10-28): **Sessiz düzeltme yok (F13):** applet `Sayi`
sınırı önceden yazar (“En az 2, en çok 15.” açıklamada), odaktan çıkınca sınıra çekilen ya da geri alınan değer
nedeniyle bildirilir (`.param-duzeltme`, `role="status"`, açıklama tonu — hata rengi ve `aria-invalid` değil; yeni
yazımda kalkar: “40 yerine üst sınır 15 uygulandı.”, “Geçersiz yazım; son geçerli değer 7 korundu.”); `Metin` boş ad
geri dönüşünü söyler; Parametreler `SayiAlani` aynı kalıp. **Süresiz onay (F14, WCAG 2.2.1):** `appletKit.Eylem` ve
Notlar `ConfirmButton` 4 sn zamanlayıcısı kalktı; onay etiketi nesne ve kapsamı taşır (“Notu sil (onayla)” + gizli
“Not: …”, “Varsayılan notlara dön (onayla)”, “N applet’i örnek değerlere döndür (onayla)”, `Eylem.onay` /
`{eylem}: {ad} (onayla)`), yanında “Vazgeç”; ilk basış veri değiştirmez; applet çizim hatası (`AppletHata`) gerçek
nedeni yazar, kayıt bozulması teşhisini kesinleştirmez ve toplu sıfırlamanın kapsamını (bütün applet’ler) açık ve
onaylı sunar. **Durum mesajı (F15):** senaryo bağlantısı kopyalama hatası durum satırında kalır (başarı 2,5 sn),
düğmeler yer değiştirmez (V23). **Bekleme (F23):** Giderler yüklenirken “N sn geçti. Bu süre ilerleme oranı değildir.”, 20 sn
sonra sonraki adım (Bağlantı / Şimdi yenile). **Uzun içerik (F12):** not düzenleyici çok satırlı Mantine `Textarea`
(autosize; Enter satır, Kaydet ya da Ctrl/Cmd+Enter kaydeder, Esc vazgeçer), sil düğmesinin erişilebilir adı notun kısa
tanımını taşır. Kalan: `GirisEkrani` bekleme nedeni, OPEX eski veri / yeniden bağlanma ekranı (F23) ve `Secim` /
`ConnectForm` uzun içerik (F12) GA-5’e. Test: `tests/gorsel-algi.spec.ts` GA-3 (V20 ×2, V21 ×2, V23, F12, F23);
`applet.spec` / `ui.spec` onay ve düzenleme beklentileri güncel.

**GA-4a** (F07/F08; kullanıcı kararı 2026-10-28): **Açık özet sözleşmesi (F07):** her `DataTable` kapalı kaydın özet
ölçütünü açıkça verir — 90’ı aşkın tabloda `Column.summary` iş ölçütüyle (kişi → gelire katkı / aylık artış / ödeme,
ay → net, karar → karar veren, iş → tarih / ölçüt / durum, applet → sonuç sütunu), sütun eksenli tablolarda `ozetSatir`
açık (nakit tablosu: dönem sonu nakit; kaynak × ay: toplam satırı), bütün veri sütunları düzenleyici olan tablolarda
`ozetYok` (katalog seviye/çarpan, terfi kriterleri: başlık yeter); sütunlar değişkenle kurulan OPEX tablolarında
kullanım yerinde `columns={columns /* summary: … */}` işareti. Sütun ekseninde `kiyas` yalnız ölçüt bazlı kıyas tablolarında (senaryo kıyasları: özet satır panelde de yinelenir, üç senaryo art arda); diğerlerinde (nakit tablosu) özet satır panelde yinelenmez. UI kapısı özeti olmayan `DataTable`’ı reddeder
(`summary:` / `ozetSatir` / `kayit="matris"` / `ozetYok`; element sınırı aynı girintideki `/>`): özet kolon
sırasından türemez (V12). **Matris kıyas profili (F08, ux_v2 V2-F kapandı):** `DataTable kayit="matris"` +
`eksenEtiketi` → dar ekranda `MatrisKiyas` (`.matris-kiyas`): satır ekseni `Choice` ile seçilir (segment / liste /
seçim kutusu), diğer eksenin bütün sütunları aynı anda `dl.matris-alanlar` açık listesinde (kayıt paneliyle aynı dl),
düzenleyici ve sonucu aynı bağlamda, kapat/aç ve ezber yok; masaüstü tablo, sıra, birim ve eksen aynı. Kullanım:
liyakat zam matrisi (`merit-matris`, eksen “Performans”), gelir planı duyarlılık (`duyarlilik`, eksen “Kapasite
çarpanı”; not “Dönem içinde yok” sözlüğüyle). Band konumu / kademe serisi “fark satırı” (C054/C057) GA-5’e. Test:
`tests/gorsel-algi.spec.ts` GA-4a (V12/F07 üç sayfada özet etiketi; V13/F08 liyakat ve duyarlılık 320 px).

**GA-4b** (F09/F10; kullanıcı kararı 2026-10-28): **Giderler dar ekran araçları (F09 / C109):** kalemler kayıt kabuğunda
(`.opex-kayit-arac`) arama kutusunun altında sıralama ölçütü (`Choice` “Sırala”: varsayılan sıra ya da görünen sütun) ve
yönü (“Yön”: artan / azalan) ile etkin filtre listesi (`.opex-etkin-filtreler`: grup, masaüstünden kalan sütun filtreleri,
kategori / bu ay / tür / para birimi / 2027 artışı, toplam ₺ sınırları, hızlı filtreler; her satırda “Kaldır”); durum
kabuğun dışında, iki kabuk aynı sırayı ve süzgeci paylaşır. **Yapışkan özet (F10 / C017):** < 48em yalnız öncelikli sonuç
(`YapiskanOzet.oncelikli`, gelir planında “En yüksek birikmiş açık”) tek satırda senaryo adı ile “Diğer n” düğmesi
arasında (etiket sarar, şerit kaydırmaz; çubuk ≈ 77 px, 320×480 ilk ekranda ana sonuç görünür kalır), açılan liste
13 Kasım 2026’dan beri şeridin altında katmandır (`.yapiskan-digerleri`, `aria-expanded`; sayfa kayınca, Escape, dışarı
dokununca ya da odak çıkınca kapanır; uzun liste kendi içinde kayar); yardımcı teknolojiye
yalnız ad ve öncelikli sonuç bildirilir (gizli `role="status"`; F23). ≥ 48em bütün çipler tek satırda (eski görünüm).
**İş ortaklığı bölüm gezgini (F10 / C154; 2026-10-28 kararıyla önceki yatay şerit kararı güncellendi):** < 48em
`BolumGezgini` — markalı seçim kutusunda konum ve ad (“6 / 8 · Ölçüm”), bütün bölümlere açık erişim; panel `role="region"`
+ `aria-label`; önceki / sonraki bölümün altındaki “Bölüm sırası”nda (yinelenmez). ≥ 48em gerçek sekmeler (APG) ve
`tabpanel` sürer. Test: `tests/gorsel-algi.spec.ts` GA-4b (V15 sıralama + yön + filtre kaldırma 320 px; V16/F10 320 ↔
1280; V17 gezgin + adres); `giderlerAc` iki kabuğu bekler.

**GA-5** (F19/F24/F21/F05/F12/F23/F08 parçaları; kullanıcı kararı 2026-10-28): **Gezinti sözlüğü (F19):** `tree.ts`
`Stop.tam` — menü kısa adı ile sayfa başlığı farklıysa tam ad orada (rol sayfaları: “Dijital pazarlama uzmanı” …,
büyüme modeli, `APPLET_NAV` “Ücret ve performans applet’leri”); kural: h1 ∈ {kısa ad, tam ad, kırıntı sonu}; her durak
testle doğrulanır (V18; CA-1’den sonra kırıntı sonu = içerik kaydının `baslik`’i ve beş menünün her öğesi de aynı
testte: menü etiketi ya da kayıt başlığı). Numara sözlüğü değişmedi (rol numarası = organizasyon sırası; bölüm numarası = sayfa sırası).
**Bölüm dizini (F24):** `BolumDizini` (ui.tsx) → `nav#bolum-dizini` (“Bölümler”, kalıcı `#id` bağlantıları, kısa adlar) ana
sonucun altında, kurucunun üstünde (sayfa başında dokuz bağlantı 320×480 ilk ekranda ana sonucu aşağı itiyordu);
`Section.dizin` → bölüm sonunda “Bölüm dizini” dönüşü; gelir planında dokuz bölüm; `.section { scroll-margin-top }`
bağlantıyla gelen bölümü yapışkan bant ve özetin altından çıkarır. Bölüm sırası değişmedi (belgenin önerdiği akış ayrı
içerik kararı). **Oran çubuğu (F21 / C026):** `Cubuk` 1’in üstünde `data-asim` + aşım işareti (`.applet-cubuk-asim`);
gerçek değer yanındaki sayıda; `ShareBar` oranları ≤ 1. **Kademe serisi (F08 / C054):** “Fark (geometrik − aritmetik)”
sütunu. **Parametre uyarısı (F05 / C002):** kısa durum + Parametreler bağlantısı. **Bağlantı formu (F12 / C098):** “Bu
cihazda hatırla” + ayrı açıklama (`.opex-check-desc`). **Bekleme (F23):** giriş düğmesinin pasif nedeni
(`.giris-durum`: hazırlanıyor / denetleniyor); Giderler eski veri notu son değişiklik ve denetim saatiyle sonraki adımı
yazar. **Ertelenen (gerekçeyle):** F11 zaman görünümleri (ana görünüm seçimi içerik ve ürün kararı; beş görünüm aynı olay
kimliğine bağlı, veri kaybı yok), F06 büyük harf etiketler (kısa etiketlerde sorun yok; uzun etiket segmentte yok), F22
renk sözlüğü (marka ve ton kararı; durumlar metinle zaten ayrışır), F03 `Dugmeler` / `Toggles` görsel birleştirme (durum
sözleşmesi aynı: `aria-pressed`; görünüm kullanıcı kararı), F18 `Dayanak` yapısal ayrımı (17 applet metni; içerik
kararı). Test: `tests/gorsel-algi.spec.ts` GA-5a (V18, V29, F08/F21, F05/F12).

**GA-6 — kapanış (F20, belge §11; 2026-10-28):** Paket commit’leri: GA-0 `6a50e5b`, GA-1 `327a8ae`, GA-2 `431e716`,
GA-3 `61fd2ff`, GA-4a `cc3e856`, GA-4b `324f805`, GA-5 `15011e9`. Doğrulama durumları: hepsi yerelde doğrulandı (kapı +
derleme + üç tarayıcıda tam tur); CI: GA-1…GA-5 commit’leri main’de yeşil (GA-4a koşusu eşzamanlılık kuralıyla GA-4b koşusuna devredildi); son yayın GA-5 15011e9, Pages dağıtımı 2026-10-28 08:47 UTC — yayında doğrulandı. Her bulgu iz tablosunda `uygulandı` / `ertelendi (gerekçe)` olarak kapandı;
“genel olarak daha temiz oldu” kapanış sayılmadı. **NOT_RUN (insan ya da ayrı kanıt gerektirir):** insanla anlama
testi (“hangi değer seçili, bu sayı neyin yüzdesi, bu işlem neyi değiştirecek?”); 200 % metin ve WCAG metin aralığı
(V09); 400 % yakınlaştırma (V10); gerçek Safari / iOS / Android; forced-colors ve reduced-motion tam seti (V28); ağ
gecikmesi / eski veri / yeniden bağlanma senaryosu (V26); ekran okuyucu; kontrast AA iddiası yok. Önce / sonra
görüntüleri oturumda alındı (320 ve 1280 px), depoya konmadı; etkilenen durumların test sonucu
`tests/gorsel-algi.spec.ts` ve tam tur kayıtlarıdır. `H` kayıtları uygulayıcının beğenisiyle “kanıtlandı” sayılmadı.

İz tablosu (F20; bulgu → kapsam → test taslağı (belge §6) → durum):

| Bulgu | Kapsam (bileşen) | Test | Durum (2026-10-28) |
|---|---|---|---|
| F01 Seçenek etiketinde tek bilgi türü | `SenaryoKurucu.tsx`, `Choice` | V01, V05–V08 | uygulandı (GA-1), yerelde doğrulandı |
| F02 Otomatik/sabit değer ayrımı | `scenarioOptions.ts`, `SenaryoKurucu.tsx` (`Baglanti`), `ui.tsx Anahtar` | V02–V04 | uygulandı (GA-1), yerelde doğrulandı |
| F03 Kontrol görevi (değer / görünüm / gezinti / anahtar / işlem) | `Choice`, `ModSecimi`, `Dugmeler`, OPEX `Toggles` | V08, V28 | GA-1: görünüm anahtarı adı, ikili kural = `Anahtar` (switch); `Dugmeler` / `Toggles` görsel birleştirme ertelendi (durum sözleşmesi aynı: `aria-pressed`; görünüm kullanıcı kararı) |
| F04 Kontrol–yardım–bölüm ritmi | `SenaryoKurucu.tsx`, `Choice.note` → `aria-describedby`, `Girdiler` | V11 | uygulandı (GA-1: etiket → kontrol → bağlam → yardım sırası, aria-describedby; iç boşluk < grup boşluğu mevcut) |
| F05 Bağlam/özet tekrarları | `YapiskanOzet`, `ResultSummary`, `Section`, `ParamsNotice` | V16 | uygulandı (GA-0/GA-1 başlıklar senaryo adını yinelemez; GA-4b dar ekran tek öncelikli sonuç; GA-5 kısa parametre uyarısı) |
| F06 Tipografik hiyerarşi | `.secim-etiket`, `.secim-dugme` seçili ağırlık, `Stats` | V07, V09 | GA-1: seçili ağırlık sabit (V08); büyük harf etiket ve `Stats` ağırlıkları ertelendi (kısa etiket; tasarım kararı, H) |
| F07 Mobil kayıt özeti sözleşmesi | `DataTable` tüketicileri (`summary` / `ozetSatir` / `ozetYok`), UI kapısı kuralı | V12 | uygulandı (GA-4a), yerelde doğrulandı |
| F08 Karşılaştırma komşuluğu (matris) | `DataTable kayit="matris"` (`MatrisKiyas`); liyakat matrisi, duyarlılık; kademe serisi fark sütunu | V13 | uygulandı (GA-4a, GA-5), yerelde doğrulandı; `BandKonumu` fark sütunu zaten var (“Fark (aylık)”) |
| F09 Mobil OPEX araçları (sıralama, filtre) | `OpexPage.tsx` `KalemTablosu` (`.opex-kayit-arac`) | V15 | uygulandı (GA-4b), yerelde doğrulandı |
| F10 Kritik bilgi yatay alan dışında | `YapiskanOzet` (320: öncelikli sonuç + liste), `PartnershipPage` `BolumGezgini` | V16, V17 | uygulandı (GA-4b), yerelde doğrulandı |
| F11 Zaman görünümleri tekrarı | `HiringContent`, `PlanContent`, `Takvim` | — | ertelendi: ana zaman görünümü seçimi içerik / ürün kararı (H); görünümler aynı olay kimliğine bağlı, mobil sıra kronolojiyle aynı |
| F12 Uzun içerik kısa alanda | `NoteRow`, `Secim`, `ConnectForm`, `Choice.note` | V19 | uygulandı: `Choice.note` (GA-1), `NoteRow` (GA-3), `ConnectForm` kısa etiket + açıklama (GA-5); `Secim` uzun ad (Mantine Select sarar) mevcut |
| F13 Sessiz otomatik düzeltme | `SayiAlani`, applet `Sayi` / `Metin` | V20 | uygulandı (GA-3), yerelde doğrulandı |
| F14 Süresiz onay her yerde | `appletKit.Eylem`, `NotesPage.ConfirmButton`, `AppletHata` | V21, V22 | uygulandı (GA-3), yerelde doğrulandı (V22 geri al: yalnız Parametreler’de mümkün, diğerlerinde sunulmaz) |
| F15 Durum mesajı / varyant değişimi düğmeyi oynatmaz | `SenaryoKurucu` kopyalama durumu (GA-3); gelir planı tablo (GA-0) ve grafik (GA-1) araç çubukları | V23; `gelir.spec` araç çubuğu | uygulandı (GA-0/GA-1/GA-3), yerelde doğrulandı |
| F16 Birim / işaret / dönem / yüzde tabanı | gelir ↔ nakit açık/finansman adı ve işareti; applet yüzde paydası; OPEX yıl kapsamı (zaten görünür) | V24 | uygulandı (GA-2), yerelde doğrulandı |
| F17 “—” sözlüğü | nakit, gelir, applet, OPEX (efsane), senaryo kıyası, tarih alanları | V25 | uygulandı (GA-2), yerelde doğrulandı; OPEX hücreleri sembol + efsane |
| F18 Kaynak / varsayım / sonuç tonu | `AppFrame` alt bilgi, OPEX `Assumptions`, `LiveStrip` (GA-2); `Dayanak` yapısı | V26, F18 testi | GA-2 uygulandı, yerelde doğrulandı; `Dayanak` yapısal ayrımı ertelendi (17 applet metni, içerik kararı) |
| F19 Gezinti sözlüğü | `tree.ts` `Stop.tam` eşlemesi; Partnership `Sira` | V18, V29 | uygulandı (GA-5), yerelde doğrulandı (her durak testte) |
| F20 Sürüm ve izlenebilirlik | bu tablo; kanonik `docs/*.md` (kök kopyası yok) | V30 | uygulandı: her bulgu kimlik · kapsam · test · durum ile; durum sözlüğü uygulanıyor (GA-6 kapanışı) |
| F21 Grafik okuma sorusu | `Chart` eşdeğerleri, `Cubuk`, `ShareBar` | V27 | GA-5: `Cubuk` aşım işareti; grafik başlıkları ölçü, varyant notu altta (GA-1); “hangi soru” satırı ve birim sözlüğü ertelendi (28 grafik içerik geçişi) |
| F22 Kimlik / seçim / durum / odak dili | tokenlar; `RoleChip` / `StatusChip` | V28 | ertelendi: renk sözlüğü marka ve ton kararı (H); seçim topuzla, durum metinle, odak merkezi politikayla zaten ayrışır |
| F23 Bekleme / hata / boş / eski veri | OPEX `Loader` / `Body`, `GirisEkrani`, `AppletHata` | V26 | uygulandı (GA-3: `Loader`, `AppletHata`; GA-5: giriş bekleme nedeni, eski veri notu saat + sonraki adım); ağ gecikmesi / yeniden bağlanma senaryosu testi NOT_RUN |
| F24 Uzun sayfa belge takibi | gelir planı bölüm dizini, kalıcı adres, dizine dönüş | V29 | uygulandı (GA-5), yerelde doğrulandı; bölüm sırası ve bölüm soruları ertelendi (içerik kararı) |

### affilate.md: Segika satış ortaklığı simülasyonu (kullanıcı kararı 2026-10-28)

Kanonik görev tanımı `docs/affilate.md` (Codex raporu; depoda). Sayfa **Pazarlama → Affilate**, adres `/affilate/`
(yayında `/19ekim/affilate/`); `MARKETING_NAV` ve `SEQUENCE` durağı İş ortaklığı’nın yanında, kırıntı “Affilate”, tam ad
“Affilate · Segika satış ortaklığı simülasyonu”. Mevcut `/partnership/` korunur; `/buyume-modeli/` MLM hesapları taşınmadı.

- **Hesap motoru** `src/data/affilate.ts`: DOM, React, depolama ve ağdan bağımsız saf hesap. Para kuruş (tam sayı), oran
  baz puan (%15 = 1500), BigInt ile kesin bölme ve yarım-yukarı yuvarlama; kümülatif taksit dağıtımı
  `kümülatif(k) = roundHalfUp(C × k / N)` (100 ₺ / 12 → 8 × 8,33 + 4 × 8,34; 2., 5., 8., 11. taksit 8,34). Fatura bazlı
  kümülatif tahsilat komisyonu `(F − X) × Q / F` (parçalı tahsilat toplamı değiştirmez; `F = 0` bölme yok). Komisyon yaşı
  müşteri bazlıdır (dönemler takvim yılı değil); ay ekleme ilk tarihin gününe göre, kısa ayda son gün, kalıcı kayma yok
  (31 Ocak → 28 Şubat → 31 Mart). Hizmet ayı sonu olayının tarihi dönemin bitiş sınırıdır (1 Ocak başlayan müşteri için
  1 Şubat; hareket Şubat raporunda) — bu yüzden 12 hizmet ayının tamamı 13 takvim aylık ufukta görünür; tek yıllık
  hazır senaryolar yenilemeyi `iptalHizmetAyi: 12` ile kapatır. Aynı tarihte işleme sırası: fatura → tahsilat/iade →
  ay sonu (destek, hakediş) → ortak ödemesi; ödeme kazanılmamış tutarı avans olarak ödemez, eksik kalan plan geri
  alınacak bakiyeden mahsup edilir. Üç ortak modeli örnek başlangıçtır (ilk fatura tavsiyesi %10; satış ortağı 12 ay %15 / 12
  ay %10 / 12 ay %0; çözüm ortağı 12 ay %25 / 12 ay %15 / 12 ay %0; sonrası %0) — hiçbir yüzde iş kuralı olarak gömülü
  değildir, hepsi girdidir, %0 geçerlidir. Kapsam: ilk fatura (ilk pozitif fatura, ödeme sırasından bağımsız; iade yeni ilk
  fatura doğurmaz) / süreli (oran-dönem matrisi, ardışık, sonrası açık girdi). Politikalar: tahsilatta kazan aynı ay öde ·
  hizmet ayı sonunda kazan ve öde · tahsilatta kazan taksitle öde; gecikme ayrı girdi. Destek (ortak sorumluysa): aktif /
  sağlanmadı / belirsiz; sağlanmayan ay hak kazandırmaz (tahsilatta kazanılmışsa geri alma düzeltmesi), belirsiz ay
  `beklet` ile koşullu bekler; pay kalan aylara dağıtılmaz; oran kendiliğinden düşürülmez. İptal gelecek faturaları
  durdurur, tahsilatta kazanılmış taksitleri sıfırlamaz; iade net bazı düşürür (düzeltme, geri alınacak bakiye); aynı
  olay kimliği ikinci kez uygulanmaz. Ölçütler ayrı: planlanan / kazanılan / düzeltme / net hakediş / ödenen / ödenecek /
  geri alınacak / koşullu / bekleyen; Segika komisyon bazı, komisyon sonrası tutar ve komisyon ödemeleri sonrası nakit
  (kâr değil). Para birimleri (TRY, EUR) ayrı toplanır. `karsilastir` aynı satışın üç alternatifini ayrı hesaplar
  (toplanmaz). Doğrulama (`dogrula`): negatif, %101, boş, sıfır taksit, geçersiz tarih, fazla tahsilat alan hatası; motor
  hesap üretmez. Teknik sınırlar: ufuk 1–120 ay, en çok 100 müşteri grubu, 12 dönem.
- **Kurgu katmanı** `src/data/affilateKurgu.ts`: sayfanın düzenlediği girdiler (müşteri grubu: adet, başlangıç, aylık /
  paket, ortak, tahsilat planı = faturanın yüzdesi + gecikme ayı, iade = fatura no + gecikme + yüzde, destek ay kayıtları
  ve kayıtsız ay varsayımı, hariç kalem yüzdesi; fiyat kurucu; üç ortak kuralı; ufuk) → motor senaryosu (`senaryoKur`;
  açık olay listesi gerekiyorsa bütün gruplar için üretilir). Dokuz hazır senaryo (İlk satış, Aylık müşteri, Yıllık peşin,
  10 aylık fiyat / 12 aylık hizmet, İkinci döneme geçiş, Kısmi ödeme, Destek kesintisi, İade, Üç ortaklı portföy) aynı
  motoru kullanır. JSON içe aktarma (`kurguOku`) şema, oran, tarih, tutar ve kimlik doğrulamasından geçer; geçmeyen dosya
  mevcut durumu değiştirmez. Başlangıca göre değişiklik özeti (`degisiklikler`).
- **Saklama** `src/lib/affilateStore.ts`: sayfaya özel anahtar `segika-affilate-v1` (sürüm 1: kurgu + adlandırılmış
  kayıtlar); genel parametreler, gelir planı senaryosu, notlar ve tema değişmez. Yazım başarısızsa “kaydedildi” denmez
  (durum satırı “Kaydedilemedi … JSON dışa aktarın”). Geri alma yığını bellekte (40 adım; sıfırlama dahil).
- **Sayfa** `src/views/AffilatePage.tsx` (+ `src/pages/affilate.astro`, Combobox CSS yalnız bu sayfada): başlık ve
  `ResultSummary` (seçili müşterinin planlanan toplam komisyonu; dönem ve para birimi; ufuk içinde kazanılan, ödenen,
  ödenecek, seçili ay, Segika komisyon sonrası; üç alternatifin kıyası; “Neden bu tutar?” hesap açıklaması: baz, kapsam ve
  oran-dönem, kazanma/ödeme, destek, yuvarlama, ilk hakediş hareketi). Dört bölüm tek panelde, adres `#model` /
  `#karsilastirma` / `#aylik` / `#varsayimlar` (geri/ileri; girdiler ve seçili ay korunur): ≥ 48em APG sekmeler
  (`.af-sekmeler`, ok tuşları), dar ekranda Choice “Bölüm” (konum + ad). Model: hazır senaryo, ufuk, müşteri grubu
  (istisnalar accordion’da: tahsilat düzeni, iptal ve iade, destek ve hariç kalem), fiyat kurucu (tek etkin kaynak; türetilen
  paket / aylık eşdeğer “komisyon değil” / indirim görünür), üç ortak editörü accordion’da (seçili ortak açık; kapsam,
  dönem satırları ekle/kaldır, sonraki oran, politika + taksit + gecikme, destek sorumlusu / ihlali / maliyet anahtarı).
  Karşılaştırma: `DataTable kayit="matris" eksenEtiketi="Ölçüt"` (ölçüt seçilir, üç ortağın değeri aynı anda) ve kayıtlı
  senaryolar. Aylık döküm: ay gezgini (önceki / seçim / sonraki), ayın özeti, hareket tablosu (tutar özet), bütün dönem
  özeti (“Bu dönemden sonra” ödenecek ve koşullu; nakit kâr değil). Varsayımlar: başlangıca göre değişiklikler, hesap
  sözlüğü, kayıt durumu (`#af-kayit-durum`), senaryo kaydet / yükle / sil (onaylı), JSON dışa/içe, hareket CSV (metin
  hücrelerinde formül koruması), başlangıca döndür (iki adım + Vazgeç) ve Geri al. Alt bilgi notu Affilate için ayrı
  (simülasyon; sözleşme değil). Seçeneklerde yalnız değer (`%10`, `12 ay`, `Aylık × katsayı`); sayısal alanlar
  appletKit `Sayi` sözleşmesini izler (sınır önceden yazılır, sessiz düzeltme yok, boş alan sıfıra çevrilmez).
- **320 px tabanı**: ilk ekranda (320×480) seçili müşterinin sonucu; yatay taşma yok; üç ayar paneli üst üste açılmaz
  (accordion); dönem satırları dikey; matris profili karşılaştırma. Ölçüldü: Chromium 320/640 px testleri + yerel tarayıcı
  (320 px: en küçük yazı ≥ 14 px, hedefler ≥ 44 px, içerik 296 / 320 px).
- **Testler**: `tests/affilate-model.spec.ts` (M01–M44, §9 örnekleri, §12.3 dönüşümsel kontroller, kurgu / hazır senaryo /
  JSON; 46 test, yalnız Chromium) ve `tests/affilate.spec.ts` (U01–U17, U19 ve 320×480 ilk ekran; 14 test, üç tarayıcı).
  NOT_RUN: U20 ve P01–P04 insanla anlama testi; U18 forced-colors / reduced-motion tam seti; gerçek Safari / iOS /
  Android; ekran okuyucu. `docs/affilate.md §14` commit yazarı/`Co-Authored-By` kuralı depo geleneğiyle çelişir; depo
  geleneği (Türkçe tek konulu mesaj, `Co-Authored-By: Claude Fable 5.1`) sürdürüldü. Kaynak fotoğraf ve dosyalar depoya
  kopyalanmadı; gerçek müşteri verisi yok (kurgusal “Müşteri A”).

### contents.md: içerik mimarisi — anlam, ana adres ve sunum sözleşmesi (kullanıcı kararı 2026-10-28)

Kanonik belge `docs/contents.md` (Codex raporu; `61fd2ff` anının denetimi, Affilate’ten önce hazırlandı — kullanıcı
kararıyla Affilate dahil bütün içerik aynı felsefeyle güncellenir). Çelişkide doğrudan kullanıcı kararı önceliklidir;
belge mevcut açık kararı kendiliğinden kaldırmaz (§1.2). `MUST` teslim koşulu, `SHOULD` gerekçeyle uyarlanır, `MAY`
sonraya kalır. Belge kod değiştirmez; her dönüşüm önce kabul testiyle (IA-xx) kurulur.

**Korunan doğrudan kararlar (§5.1):** `/` organizasyon şeması; `/applet/` İstihdam → Applet (tek model görünür);
`/affilate/` Pazarlama → Affilate (ad düzeltilmez); `/partnership/` iki program; `/bcg/` yalnız doğrudan erişim;
`/arsiv/` ikincil erişim (silme ve geçmiş yazma yok); OPEX kaynak modeli korunur (bu belge kaynak taşıma yetkisi vermez).

**Paketler (program CA, tek sabit payda 9; her paket test önce, tam tur, tek konulu commit):**
CA-0 içerik envanteri ve belge · CA-1 navigasyon yeniden gruplama ve kırıntı ayrımı · CA-2 Kararlar (karar kaydı,
çelişki kayıtları F02/F03/F04/F16) · CA-3 Pazarlama operasyonu (dijital rol ve gelir planı ayrıştırma) · CA-4 Strateji
ve Müşteri yolculuğu · CA-5 Ücret ve çalışma modeli · CA-6 metrik sözlüğü, Ölçüm, Hedefler/Eylem/İstihdam · CA-7 Genel
bakış, Kaynaklar, kapsam notları (F13), Affilate uyarlaması (N08, §9.4, §12.1) · CA-8 kapanış (IA durumu, insan testi
`not_run`). Durum bu bölümün altındaki paket kayıtlarında.

**CA-0 — İçerik envanteri (§4.2–§4.4, §6, IA-01/02/04/10; 2026-10-28):** `src/data/icerik.ts` her yayımlanan sayfanın
tek ana kaydı: `sinif` (strateji / operasyon / politika / finans-model / kaynak-veri / yöntem / kişisel / sistem),
`kullaniciSorusu`, `grup` (ana ebeveyn: pazarlama / istihdam / finans / yönetim / yardımcı / doğrudan / sistem),
`ebeveyn`, `marka`, `sahip` (“belirlenmedi” — hayali kişi yok), `durum` (taslak … arşiv), `kanit` (ölçülmüş …
bilinmiyor), `kaynak`, `asOf`, `gozdenGecirme`, `duzenleme` (yayın varsayılanı / bu tarayıcı / bu senaryo / dış
kaynak), `kapsam` (alt bilgi cümlesi, F10), `iliskili`, `menu`; planlanan yedi ana adres (`planlandi`: Genel bakış,
Strateji ve teklif, Müşteri yolculuğu, Pazarlama operasyonu, Ücret ve çalışma modeli, Ölçüm ve sonuçlar, Kaynaklar ve
tanımlar) içerik taşınana kadar dosya olarak açılmaz (boş kabuk yok, §8). Alt bilgi (`AppFrame`) kapsam cümlesini
kayıttan okur: öneri (İş ortaklığı), eğitim (BCG), örnek (Applet, Affilate), kişisel taslak (Notlar, E-posta) artık
“kesinleşen karar” varsayılanıyla sunulmaz; finans sayfaları koşullu tahmin, Giderler Sheets planı (plan ≠ ödeme;
kaynak kurum Türksab, markaya dağıtım belirlenmedi → F16 karar kaydı). Kırıntı yardımcıları (`kirinti`) hazır; etkin
kullanım CA-1’de (F15). Testler: `tests/icerik.spec.ts` (yalnız Chromium): sayfa ↔ kayıt birebir (404 dahil; sayı elle yazılmaz),
tekil kimlik/yol, ilişkiler çözülür, planlanan sayfa dosyasız, Applet/BCG/arşiv/e-posta konumları, F10 kapsam cümleleri,
F15 kırıntı; `tests/gorsel-algi.spec.ts` F18 alt bilgi beklentileri yeni cümlelere göre.

**CA-1 — Navigasyon yeniden gruplama ve kırıntı ayrımı (§5.2, §5.3, F01, F15; IA-07/08/09/10/11/46; 2026-10-28):** Üst
gezinme göreve göre beş grup (`src/data/tree.ts NAV_GROUPS`; adresler değişmedi): İstihdam (organizasyon, 1–7 rol,
takvim, Applet — 2026-10-20/21 kararları korunur), Pazarlama (Temsilci ağı, İş ortaklığı, Affilate), Finans (Gelir planı,
Giderler, Nakit akışı), Yönetim (Hedefler, Eylem planı, Kararlar, Karar yetkisi), Yardımcı (Varsayımlar ve ayarlar, Notlar,
Arşiv). Menü etiketi ve yol içerik kaydından (`menu`, `path`; `icerikKaydi`), grup adı `GRUP_ADI` (“Yardımcı”, §5.2’deki
“Yardımcı erişim”in kısa adı; kırıntıyla aynı sözcük). Eski “Pazarlama” (dokuz öğe) ve “Giderler” menüleri ile ayrık
Notlar bağlantısı (`COMMON_NAV`, `NavItem`) kalktı; çekmecede beş grup (bağlantı sayısı testte `NAV_GROUPS`'tan hesaplanır). Geniş ekranda (≥ 80em; içerik
genişliği 74rem) beş menü, Giderler canlı durum şeridiyle tek satırda ve gezinme ortalı kalsın (2026-10-21) diye menü
öğesi dolgusu/simge aralığı, bant sütun aralığı ve işaretçili ekranda şerit simge düğmelerinin genişliği (36 px;
yükseklik 44, dokunmatikte 44) bir kademe sıkı (`global.css` ≥ 80em blokları; tablet 48–80em değişmedi). Kırıntı (`PageHeader`) artık
`kirinti()` ile içerik kaydından türer: grup › (ebeveyn) › başlık — roller “İstihdam › Organizasyon şeması › …”, Applet
“İstihdam › …”, Notlar/Arşiv “Yardımcı › …”; Giderler’in 2026-10-21 kırıntısı kayıttaki `kirintiYolu` ile korunur
(“Finans › OpEx › Operasyonel Giderler”); tek parçalı yol (BCG, e-posta), 404 ve ana sayfa kırıntısız. `SEQUENCE` yalnız
sunum sırasıdır (`crumb` alanı kaldırıldı; `Stop.tam` F19 için kaldı, Giderler’e “Operasyonel Giderler” eklendi). Arşiv
Yardımcı grubuna geçti (ikincil erişim sürüyor; sunum sırasında yok), sayfa başlığı kayıtla aynı: “Arşiv: tahtadan
karara”; büyüme modeli kaydının başlığı sayfa başlığıyla eşitlendi (“… (MLM)”). F19 sözlüğü genişledi: V18 sunum
duraklarına ek olarak beş menünün her öğesini açar; h1 ∈ {kısa ad, tam ad, kayıt başlığı}. **Bilinen gerilim (§5.3.8 ↔
F19):** menü kısa adları (“Hedefler”, “Kararlar”, “Temsilci ağı”, “Varsayımlar ve ayarlar”) sayfa başlıklarından farklı
(“90 gün hedefleri”, “Karar bekleyenler”, “Çok katmanlı pazarlama ağı (MLM)”, “Parametreler”); rol menüsündeki “Asistan →
Yönetici asistanı” gibi kabul edildi, başlıkların menüyle aynı dil düzeyine getirilmesi CA-6/CA-7’de kullanıcı kararıyla.
Testler: `tests/icerik.spec.ts` IA-04 (grup adı = `GRUP_ADI`, menü etiketi = kayıt, sırada `crumb` yok), IA-10 (arşiv
Yardımcı), F15 (applet, notlar, arşiv, e-posta kırıntıları); `tests/ui.spec.ts` (beş menü ve kapsamları, 22 bağlantı,
beş simge/ayırıcı, Applet kırıntılı); `tests/gelir.spec.ts`, `tests/nakit.spec.ts` (Finans menüsü); `tests/gorsel-algi.spec.ts`
V18 genişletildi. Hesap ve model değişmedi.

### archetype.md: değişime dayanıklı mimari yönergesi (kullanıcı kararı 2026-10-28: contents.md programından sonra)

Kanonik belge `docs/archetype.md` (Codex raporu, `15011e9` anının denetimi) depoda **rol sürümüyle** (2026-10-28, Codex MS-26):
§11.4’teki kişi adları rol adıyla değiştirildi; kişi/erişim devir kaydı sahibin bilgisayarındaki özgün kopyada kalır. Öneri: özellik modüllerine ayrılmış
tek uygulama + saf hesap çekirdeği + React’e uygun ViewModel katmanı + sürümlü veri sözleşmeleri + yayımdan önce durduran
kalite kapıları; Astro/React/Mantine/ECharts korunur, toplu yeniden yazma yok (§12 aşamalı dönüşüm 0–7; önerilen pilot:
gelir → nakit özel senaryo bağı, F04/IA-23 ile örtüşür). Durum: **paket açılmadı**; uygulama CA-8 kapanışından sonra.
Belgedeki “önerilen” ad, dizin ve komutlar mevcut özellik gibi sunulmaz (belge yalnız yönergedir; §Teslim notu).

### birlesik_plan.md: birleşik düzenleme ve bitirme planı B1 (taslak, 2026-10-28)

Kullanıcı isteği 2026-10-28 (“yaklaşımların toplamında çelişki kaldı mı; asıl ihtiyaca odaklı eleştirel inceleme, toplu plan,
Codex eleştirisi, uygula, cilala, bitir”). `docs/birlesik_plan.md`: asıl ihtiyaç hipotezi (S0), yedi programın durumu,
yapısal bulgular (Y1–Y10), belgeler arası çelişkiler (Ç1–Ç13), kod denetimi (F02/F03/F04/F16/F13 kanıtları; altı okuma
işinin kapsamı), sahip kararları (K1–K13, varsayılanlarıyla), plan B0–B8 (payda 9; CA-2…CA-8 ve archetype’ın gereken
parçaları tek listede; ertelenen/kesilenler gerekçeli), bitiş tanımı ve Codex’e eleştiri soruları. Durum: **taslak** —
sahibin S0/K cevapları ve Codex eleştirisi (`docs/birlesik_plan_elestiri.md`, önek `bp-`) bekleniyor; B paketleri
başlayınca ilerleme `X/9 tamamlandı, Z/9 aktif` sayacıyla bu bölümün altına yazılır. Teknik P0 (B2: Nakit akışı eklenen
saha personelinin maaşını saymıyor; Gelir planı seçenekleri taşınmıyor) K13 ile Codex’i beklemeden başlayabilir.

Kullanıcı kararı 2026-10-28: S0 (asıl ihtiyaç tanımı) onaylandı; K1–K13 cevapları plan §4.1’de (K2 komisyon aylık %10 /
yıllık %15 girdi; K3 şirket yapısı Türksab → Mogem [Segika/SGK] ve iStoc Company [iStoc, Toptan], tutarlar Sheets’te; K4 “SMART
hedefler”; K6 sunum sırası güncellenir; K10 e-posta gizli kalır; K11 marka bazlı faturalanan → tahsilat → kasa; K12 pilot sahip);
cevapsız K1/K7/K8/K9 varsayılan; açık alt sorular §4.2. Plan **sürüm 2** (payda 10): yeni B3 şirket yapısı, eski B3–B8 → B4–B9.
**Codex denetimi `docs/missings.md` (2026-10-28 18:11; `5b3453e`/`fa58509` incelemesi) plana işlendi (sürüm 3; §3.4 MS→paket, §9 T01–T20):**
B2.1 doğrulandı; B2 Codex bulgularıyla yeniden açıldı (B2c: MS-03 toparlanma, MS-02/10/11 metin ve kapsam); B6’nın iki dar
koruması öne alındı (MS-04 Affilate bozuk/uyumsuz kayıt, MS-05 parametre doğrulama); K1 “karar bekliyor” (varsayılanla onay yok);
K8 bağlayıcı kural; K9 archetype rol sürümü depoda; Ç13 yanlış pozitif geri alındı (MS-25).
**B2c (adım 2c) — Codex bulguları MS-03/02/10/11 (docs/missings.md; 2026-10-28), test önce:** **Toparlanma (MS-03, T03):**
`cashflow.ts → toparlanmaOf(donemSonu)` iki ölçüt verir — `ilk` (ilk negatif aydan sonra ilk `>= 0` ay) ve `kalici` (son
negatif aydan sonraki ay: incelenen dönemin kalanında hep `>= 0`); eski hesap küresel en düşükten sonraki ilk `>= 0` ayı
“kalıcı” sayıyordu (`[-100, 50, -30, 50]` → Kasım; artık ilk Kasım, kalıcı Ocak). `Cashflow.toparlanma = { ilk, kalici }`;
sayfa durumu üç hâl: kalıcı (uyarı; “incelenen dönemin kalanında … inmiyor”, varsa ilk toparlanma ve yeniden açık notu,
“dönem sonrası için güvence değildir”), yalnız ilk (risk; “yeniden açık verir ve son ayda hâlâ sıfırın altında”), hiç
(risk). İkincil ölçüt ve kıyas sütunu “Kalıcı toparlanma”. **Kapsam ve metin (MS-02, MS-10):** nakit ana sonucunun kaynak
satırı “Kapsam: iStoc girişleri (abonelik) × Sheets’teki ortak gider planının tamamı (kaynak kurum Türksab; markaya dağıtım
belirlenmedi)” ile başlar (“Türksab toplam” denmez); Sheets okunamazsa ana tutarın açıklaması “yalnız plan kalemleriyle; tam
finansman ihtiyacı değildir”; “aynen / aynı etkin girdiler” iddiaları kalktı — senaryo kurucu, `KayitDurumu` etkisi,
`.nakit-secenekler` ve varsayımlar “hesap seçenekleri aynı, gider kaynağı seçeneği hariç; çıkışlar Sheets + plan kalemleri”
der. **Alt bilgi (MS-11):** içerik kaydına `turetim` alanı (tahta / sheets / öneri / örnek / eğitim / kişisel / sistem);
`altBilgiOnCumle()` yalnız `tahta` için “19 Ekim … kalibre edilir” ön cümlesini verir (BCG, Notlar, E-posta, Applet, Affilate,
Giderler, İş ortaklığı, 404’te yok); nakit kapsam cümlesi mevcut davranışı anlatır (gelecek vaadi yok); “(Kararlar)”
atıfları “karar bekliyor / henüz verilmedi” oldu (K1 kararı üretilmez). Testler: `tests/data.spec.ts` B2c (yedi karşı
örnek), `tests/nakit.spec.ts` (kapsam, kalıcı toparlanma etiketi, Sheets yokken açıklama, seçenek notu), `tests/gelir.spec.ts`
(kurucu kapsamı), `tests/icerik.spec.ts` (`turetim`, `altBilgiOnCumle`, sayfada ön cümle kuralı). **B2 tamam (2a/2b/2c).**

**B6-öncü dar korumalar — MS-04 Affilate kayıt koruması, MS-05 parametre doğrulama (docs/missings.md; T05/T06; 2026-10-28),
test önce:** `src/lib/affilateStore.ts → oku()` beş durum verir (`bos` / `gecerli` / `kismi` / `bozuk` / `uyumsuz`); yalnız
`bos` ve `gecerli` otomatik yazımı açar, diğerleri **ham kaydı korur** (sayfa açılıp kapanınca byte düzeyinde aynı; değişiklik
yapılsa da yazılmaz). Sayfada `#af-kayit-sorun` (Varsayımlar › Kayıt): sorun açıklaması (başka sürüm vN / bozuk veri / n kayıtlı
senaryo okunamadı), “Ham kaydı dışa aktar” (JSON, dönüştürülmeden) ve “Başlangıçla devam et (üzerine yaz)” (`ustuneYaz`: sorun
kapanır, yazım açılır); `#af-kayit-durum` bu sırada “Kayıt korunuyor…” der. Başka sekmenin yazdığı sorunlu kayıt buradaki durumu
ezmez. `src/data/params.ts → loadParamsDetay()`: `gecerliParametre(key, value)` tür + tarih biçimi/geçerliliği (ISO gün, Şubat 30
değil) + alan tanımı min–max ile doğrular; geçersiz alan varsayılana döner ve `gecersiz` listesinde bildirilir; ham kayıt ilk
kullanıcı yazımına kadar dokunulmaz; `loadParams()` aynı sonucu verir. `ModelContext` `gecersiz` taşır (başarılı kayıtta boşalır);
Parametreler sayfasında `.param-gecersiz` (“N kayıtlı değer geçersizdi ve varsayılana döndü: alan adları…”). Testler:
`tests/affilate.spec.ts` MS-04 ×3 (v=99, bozuk JSON, kısmi: ham korunur, değişiklik çalışır ama yazılmaz, dışa aktar düğmesi,
üzerine yazma yalnız kararla → v1 ve değişiklik kaydı), `tests/data.spec.ts` MS-05 (negatif fiyat, geçersiz/olmayan tarih, aralık
dışı, tür dışı; geçerli kalır; bozuk/boş kayıt), `tests/ui.spec.ts` MS-05 sayfada. B6’nın kalanı (sürümlü anlık görüntü, migration,
iki sekme çakışması, updater saflığı, dışa/içe aktarma genelleme) açık.

**B1a (adım 1a) — Karar defteri (docs/birlesik_plan.md B1; ct-F02/F03/F16, ct-IA-05/34; docs/missings.md MS-13; 2026-10-28),
test önce:** `src/data/kararlar.ts → makeKararlar(p, prog)`: tek kayıt türü `KararKaydi` (kimlik, soru, seçenekler / öneri,
etki, karar veren — yalnız `yonetici` ya da `yatirimci` —, hazırlayan, son tarih, durum `bekliyor` | `verildi`, sonuç, karar
tarihi, yürürlük tarihi, politika, açık alt sorular, kaynak, ilgili sayfalar). Görünen durum bugünden türetilir
(`kararDurumu`): son tarihi geçen bekleyen “gecikti”, yürürlük tarihi gelen verilmiş karar “yürürlükte”; gerçek karar
girilmeden “verildi” üretilmez. Kayıtlar: 19 Ekim tahta kararları (`program.ts decisions` → verildi 2026-10-19, yürürlük
program/Aralık başlangıcına bağlı) ve açık soruları (`openDecisions` → bekliyor, 26 Ekim son tarihli ikisi bugün gecikmiş);
28 Ekim sahip cevapları: `is-modeli` (K1 — **bekliyor**, üç seçenek; yanıtsızlık onay değil), `segika-komisyon` (K2 verildi:
oran girdi, aylık %10 / yıllık %15; politika sürümü taslak, uygulama bekliyor; açık: süre, taban, ortak tipleri),
`gider-kapsami` (K3 verildi: Türksab grubu → Mogem, iStoc Company; tutarlar Sheets’te; açık: Toptan, Şirket sütunu, Gelirler
sayfası), `senaryo-aktarimi` (yürürlükte 28 Ekim), `hedef-adi`, `kirinti-derinligi`, `eposta-sayfasi`, `gelir-terimleri`,
`insan-testi`. Tutar ve kişi adı yok. Model: `m.kararlar` (`ozet(bugun)`: bekleyen / gecikmiş / verilen / yürürlükte).
Kararlar sayfası (`OtherPages PendingContent`): amaç satırı sayılarla; bekleyen tablo (`#karar-tablo`: son tarih + durum
“Gecikti · n gün” / “Son tarih yok”, soru, öneri ya da numaralı seçenekler, etki, karar veren + hazırlayan); verilen tablo
(`#verilen-tablo`: karar tarihi, konu, karar + politika + açık alt sorular, durum “Yürürlükte · tarih” / “Verildi · yürürlük
tarih” / “Verildi · uygulama bekliyor”, ilgili sayfa bağlantıları); bugün yalnız istemcide (sunucu çiziminde tarihsiz,
hidrasyon bozulmaz); son tarih grafiği bekleyenlerden. Bölüm kimlikleri (`#bekleyen`, `#kesin`) korundu; ücret / CRM / mesai
bölümleri taşınana (B5) kadar burada. Testler: `tests/data.spec.ts` “karar defteri” ×3 (kayıt sözleşmesi; durum türetimi;
19 Ekim / 28 Ekim kayıtları, özet, gizlilik), `tests/ui.spec.ts` “karar defteri — sayfada”. RED: `src/data/kararlar` yok; GREEN sonrası Chromium 13/13; tam tur üç tarayıcıda 1143 geçti, 22 atlandı, 2 kırmızı — Firefox `tests/ui.spec.ts` “grafiklerin dar ekran eşdeğeri” 320/390 px 30 sn test zaman aşımı (üç tarayıcı eşzamanlı yük; sayfa döngüsü 30 sn bütçeyi aştı); aynı testler Firefox’ta yalnız başına 8/8 yeşil (9 sn), uygulama değişmedi. **Kalan (B1b):** menü adı =
başlık (K4 “SMART hedefler”), sunum sırası (K6), K2 politikasının İş ortaklığı metnine ve Affilate politika sürümü
preset’ine bağlanması (MS-09), yayın ↔ politika durumu alanları (MS-12), çapraz bağlantılar.

**Sayaç (sürüm 3): 1/10 tamamlandı (B2), 3/10 aktif (B0, B1 — 1a tamam, B6 — dar korumalar yapıldı).**

**B2.1 — Gelir → Nakit bütünlüğü (docs/birlesik_plan.md §3.3-C, §5 B2; ct-F04, ar-13/14, ct-IA-23; 2026-10-28), test önce:**
Nakit akışı sayfası gelir planıyla aynı senaryo durumunu okur (`useScenarioOptions`: temel senaryo + seçenekler,
`istoc-plan-senaryo` ve `istoc-plan-senaryo-secenekler`; adres çubuğuna da yazılır): üç temel senaryo aynı seçeneklerle
hesaplanır (`cashflow.ts → cashSeriesOf(p, prog, rev, inputsOf(…))`, `buildCashflow(plan, opex, senaryo, { seri, ekSabit,
primDahil })`), ad gelir planıyla aynı (`scenarioOptions.ts → scenarioLabel`: hazır küme adı ya da “Özel: Temel + n
değişiklik”), Özet’te `.nakit-secenekler` notu (kaç değişiklik, Gelir planı bağlantısı; gider kaynağı seçeneği burada
uygulanmaz — çıkışlar her zaman Sheets’ten). **Sayısal düzeltme:** gelir planının eklediği saha personelinin (ikinci, ek,
büyüme kuralı) işveren maliyeti çıkış satırı “Eklenen saha personeli (plan)” (`CashSeries.sahaEk`,
`staffing.ts → addedSahaCosts`; temel senaryolarda da) — önceden nakit akışı bu kişilerin gelirini sayıyor, maaşını
saymıyordu, nakit açığı tavanı olduğundan küçük görünüyordu. Ek sabit gider seçeneği ayrı satır; prim hariç seçeneğinde
prim satırı yok. Varsayımlar listesine iki madde; senaryo kurucuda “Seçenekler Nakit akışı sayfasına da aynen uygulanır”.
Değişmez (ar-13): aynı girdilerle gelir planının gideri/geliri ile nakit akışının çıkışı/girişi ay ay eşit. Testler:
`tests/data.spec.ts` B2 ×3 (sahaEk = addedSahaCosts, ikinci saha ayında tek kişi; “Saha ağırlıklı” ile ay ay eşitlik ve
Aralık 2026’da üç kişi; ek sabit / prim / fiyat seçenekleri), `tests/nakit.spec.ts` B2 (ad, satır, not, temel değişince
seçenekler kalır), `tests/gelir.spec.ts` (nakit akışında “Özel: İyimser + 2 değişiklik”). CA-1 artığı: `PageHeader`
kullanılmayan `normalizePath` içe aktarımı kaldırıldı.

**B2.2 (adım 2b) — kayıt durumu, tek uyarı bileşeni, kırıntı derinliği (ct-F13, ux UX-15, K5; 2026-10-28), test önce:**
`useScenarioOptions` yazımın sonucunu bildirir (`kayit: { durum: yok | kayitli | kaydedildi | kaydedilemedi; zaman }`;
açılıştaki yeniden yazım “kaydedildi” sayılmaz, kayıt varsa “kayıtlı”; seçenek ve temel senaryo birlikte yazılır, yazım
başarısızsa “kaydedilemedi”). Tek bileşen `KayitDurumu` (ui.tsx; `.kayit-durumu`, `role="status"`, `data-durum`): tek dil —
“<kapsam>: bu tarayıcıda kaydedildi ss:dd:ss (yerel depolama)” / “kayıtlı (önceki oturumdan)” / “kaydedilemedi (depolama
kapalı); değişiklikler yalnız bu sekme açıkken geçerli” + etki cümlesi (“Gelir planı ve Nakit akışı aynı seçenekleri okur” /
“Nakit akışı sayfasına taşınmaz”). Senaryo kurucu bunu kullanır (`.kurucu-kayit`); Parametreler, Applet, Affilate ve Notlar
aynı bileşene **adım 7**’de geçer (mevcut `.param-status` vb. metinleri testli, dokunulmadı). **K5 kırıntı derinliği
(“test et, karar ver”):** 320×480’de rol kırıntısı üç satırdı; karar — dar ekranda (< 48em) bağlantısız grup kırıntısı
gizlenir (`icerik.ts → kirintiGrubu`, `PageHeader` `li[data-grup]`, CSS), bağlantılı ebeveyn ve başlık kalır
(“19 Ekim › Organizasyon şeması › rol”); ≥ 48em tam yol; Giderler’in belgeli yolu (Finans › OpEx) her genişlikte. Ertelenen
(adım 7): tek etkin girdi anlık görüntüsü ve sürümlü kayıt anahtarı (geçiş/kurtarma ile birlikte). Testler:
`tests/gelir.spec.ts` adım 2b ×2 (kaydedildi + saat + etki; depolama kapalı → kaydedilemedi, yalnız bu sekme, taşınmaz),
`tests/ui.spec.ts` kırıntı derinliği (320: gizli grup, ebeveyn + başlık, başlık ilk ekranda; 1280: tam yol; Giderler),
`tests/icerik.spec.ts` `kirintiGrubu`. **B2 tamam.**

### Satış ortaklığı v1 ve v2 (kullanıcı kararları 2026-11-03)

- `/satis-ortakligi/` iki sürümlüdür. Sarmalayıcı `src/views/SatisOrtakligiSurumleri.tsx` sunucuda v1’i çizer, `?surum=v2` ya da kayıtlı seçim varsa istemcide v2’ye geçer. v1 (`SatisOrtakligiPage.tsx`, `satisOrtakligi.ts`, `kosullar.ts`, `.so2-*`) değişmez. v2 yalnız `*V2` dosyalarını, `data/ozetV2.ts` ve `styles/{satisOrtakligiV2,ozetPaneliV2}.css` (`v2-` önekli sınıflar) kullanır. `tests/surum.spec.ts` iki yönlü import ayrımını ve önekleri denetler.
- v2 modeli: persona ayrı, segment ayrı, kampanya ayrı. Fiyatlandırma robotu herkes için aynıdır; bağımsız ortakların kazancını segment (Başlangıç, Gümüş, Altın, Profesyonel çözüm ortağı rozeti) ve satıştaki katkı belirler. Kadrolu satış uzmanı aynı eşiklerle kariyer basamağı kazanır. Ağ en çok 2 kademedir; pay yalnız gerçek satıştan doğar.
- v2 düzeni: ≥80em kap 1440 px (`.wrap[data-wide]:has(.v2-so2)`): üstte “Standart ayarlar” bandı; solda personaya özel ayarlar ve açık program kuralları (290–340 px); ortada sekmeler ve persona paneli (~600 px); sağda sayfa başlığının altından başlayan yapışık özet. Ürün satırı ve sekmeler ≥64em ve ≥40em yükseklikte başlığa yapışır.
- Uyarlanmış teslim: `useMediaQuery('(min-width: 64em)')` kabuğu değiştirir. 64em altında ayarlar sayfada çizilmez; alttaki sonuç çubuğundan açılan çekmecededir (Standart, Persona, Kurallar). 80em altında özet sondadır ve canlı sonuç alttaki çubukta görünür. Kabuk değişince odak aynı etiketli alana ya da açan düğmeye taşınır, çekmece geniş ekranda kapanır. CSS kırılımı `(width < 64em)`; JS ile aynı sınır.
- Arkadaşını getir (kullanıcı kararı 2026-11-04): yeni müşterinin ödemesi tavsiyeden sonraki `tavsiyeSure` ay içinde tahsil edilirse hakediş oluşur. Varsayılan 3 ay, yani 90 gündür. Süre hesabında her ay 30 gün sayılır (`AY_GUN`). Ödül bedava ay adedidir: “Tavsiye eden müşteriye” (`krediAy`) ve “Tavsiyeyle gelen müşteriye” (`yeniKrediAy`) etiketleri kullanıcı kararıdır (2026-11-04). “Yılda en çok tavsiye” sınırı da kullanıcı kararıyla kalır. Süre ve adet girdileri `.v2-so2-kutu` kenarlıklı kutusunda birlikte durur. Aynı süre kuralı Segika’nın tek seferlik tavsiye komisyonuna da uygulanır.
- Koşullar penceresi (`components/KosullarV2.tsx`: segment ve kariyer merdiveni, ağ kuralları ve diyagram, kampanyalar) `React.lazy` ile ilk açılışta yüklenir, düğmeye gelince önceden yüklenir. Odak açan düğmeye sayfa tarafından döndürülür (Safari tıklamada odak vermez).
- Test: `npm run build` sonra `npx playwright test tests/satis-ortakligi-v2.spec.ts tests/satis-ortakligi.spec.ts tests/surum.spec.ts --project=chromium --project=webkit`. Firefox kullanıcı kararıyla çalıştırılmaz.

### Hizmetler ve küresel pazaryerleri sayfaları (kullanıcı kararları 2026-11-12)

- `/kuresel-pazaryerleri/` (menüde “Küresel pazaryerleri”) titanlar.com araştırmasını gösterir: “Küresel B2B Pazaryerleri: Ekosistem,
  Gelir ve Freemium Mimarisi”, 12 Kasım 2026. Kullanıcı bu belgeyi kesin karar olarak verdi (içerik kaydında durum `onaylandi`).
  Sayfada üç bilgi türü ayrı etiketle görünür:
  - Belgeden: rakam, oran ve kaynak bağlantısı belgeden aynen alınır. Cümleler yalın Türkçeyle yeniden yazılır. Sayı aralığı
    “%5 ile %8 arası” biçimindedir. Belgedeki 33 bağlantının hepsi sayfadadır (`BELGE_BAGLANTILARI`, testle denetlenir).
  - Belgenin şeması: “3 model, 7 platform” ve “3 faz, 2 kapı” şemaları belgenin metninde yok. Harita, ödeme duvarı şeması ve
    modül sırası belgenin metninden kurulur. Her birinin önünde bunu söyleyen görünür bir not (`.pz-notlar`) durur.
  - Sitenin karşılaştırması: istoc.com kutuları, “Bugün burada” işareti ve istoc.com sonucu belgede yoktur. Bu bilgiler
    “sitenin karşılaştırması” notunu taşır. Değerleri canlı paket verisinden türetilir (`hizmetler.ts → deger()`, `bas()`).
  - Belgede kaynağı gösterilmeyen cümle (`kaynaksiz`) ayrı notla yazılır. Her bölümde belgenin çıkarımı örneklerden önce gelir.
  - “İkincil kaynak” etiketi platformun kendi yayını olmayan kaynağı gösterir. Belge beş kaynağı etiketledi. Sayfa dört
    kaynağı daha etiketledi (`ikincil: 'sayfa'`) ve bunu kaynaklar bölümünde yazar.
  - Belgenin adlandırması korunur: tanıştıran platformlar “dizin modeli”, ödemeyi taşıyanlar “işlem modeli”dir.
  Veri `src/data/kuresel.ts`, görünüm `src/views/KureselPazaryerleriPage.tsx`.
- `/services/` (menüde ve başlıkta “Hizmetler”; adres kullanıcının istediği gibi İngilizce) üç bilgi türünü ayrı gösterir:
  bugün var (canlı olgu), araştırmanın ilkesi (ücretsiz ve ücretli ayrımı) ve planlanan (`gelirModelleri.ts` hazırlık durumu).
  Yeşil yalnız bugün ücretsiz olanı gösterir. Planlanan hizmetin hazırlık hapı nötrdür. “Yakında” işaretli özellik tabloda
  “Var” değil “Yakında” yazar. Paketteki özellik ile planlanan ek hizmet aynı işi anlatıyor gibi görünürse satırda farkları yazılır.
- Paket fiyatı ve özellikleri istoc.com fiyat planları ucundan okunur. `node scripts/canli-paketler.mjs` komutu ucu canlı okur ve
  `src/data/canliPaketler.ts` dosyasını üretir. Kaydedilmiş yanıtla çalışırken okunma günü verilir:
  `node scripts/canli-paketler.mjs yanit.json --okundu=YYYY-AA-GG`. Bu dosya elle değiştirilmez. Metindeki paket adı, sayı,
  komisyon ve okunma tarihi bu dosyadan türetilir. Elle sayı yazılmaz. Canlı uçta kodu `free` olan paketin adı Basic’tir ve
  ücretlidir. Kullanıcı kararı 13 Kasım 2026 (5.3): bütün sayfalar istoc.com’daki adları yazar: Basic, Platinium, Enterprise.
  Adlar canlı paket verisinden gelir (`gelirModelleri.ts → BASIC`, `PLATINIUM`, `ENTERPRISE`). İç kimlikler (`standart`,
  `pro`, `kurumsal`) onboarding için kalır.
- Menü sırası: Değer önerisi → Hizmetler → Fiyatlandırma → Gelir modelleri → Küresel pazaryerleri. Hizmetler, Fiyatlandırma
  ve Küresel pazaryerleri `yeni` işaretlidir. Öğe artık yeni sayılmayınca `yeni` alanı içerik kaydından silinir. Menü
  testlerindeki “Yeni” sayısı da düşürülür. Menü sırasını denetleyen testler sırayı sabit sayıyla değil komşu öğeyle arar.
- Ortak stil `src/styles/pazar.css` (`.pz-*`): düz köşeli yüzeyler, kenar sistemi (`data-edge`), tanıştıran küme `--viz-1`,
  ödemeyi taşıyan küme `--viz-credit`, ücretsiz durum yeşili, ücretli vurgu yüzeyi. Kapı ve duvar anı iki temada da
  `--surface-changed` yüzeyini kullanır. Renkli ya da gömük kutudaki hap kart yüzeyine çıkar. Hap biçimi yalnız
  `.chip.pz-cip` etiketlerindedir. Hizmet satırında ad 64em’den itibaren solda, daha dar ekranda üsttedir.
- Kaynak bağlantıları sitenin geri kalanı gibi yeni sekmede açılır (`target="_blank"`, `rel="noopener noreferrer"`).
  Düzyazıdaki kaynak cümlenin sonunda satır içi bağlantıdır. Tablodaki ve listedeki kaynak en az 44 px yüksekliktedir.
- Testler: `tests/kuresel-pazaryerleri.spec.ts` ve `tests/hizmetler.spec.ts`. Genişlikler 320, 360, 375, 390, 768, 1024 ve
  1280 px ile yatay telefon (844 × 390) olur. Testler taşmayı, en küçük metni ve noktalı virgül ile uzun çizgi yasağını
  denetler. Canlı paket değerlerini, görünür notları, belgedeki bütün bağlantıları, planlanan hizmetin gelir modeli
  kartına bağlantısını ve menü yerini de denetler.

### Fiyatlandırma önerisi sayfası (kullanıcı isteği 2026-11-12)

- `/pricing/` (menüde ve başlıkta “Fiyatlandırma”; adres kullanıcının istediği gibi İngilizce) bugünkü satıcı paketlerini
  eleştirir ve yeni paket adlarını, fiyatlarını, kapsamlarını ve ek modülleri önerir. Menüde Hizmetler’den sonra gelir.
- İki ad ayrı tutulur. “istoc.com fiyat planları” canlı sitedeki paketlerdir (`canliPaketler.ts`). “Fiyat tablosu” sitenin
  kararlaştırılmış fiyatıdır (`paketler(params)`, gelir modelleri sayfası). Sayfa yayın varsayılanını (`DEFAULT_PARAMS`) kullanır.
- Sayfa öneridir. Fiyat tablosu, istoc.com fiyat planları ve gelir planı parametreleri değişmez. Fiyat kuralı ve indirim
  yasağı (2026-11-10) korunur. Öneri indirim, pazarlık ya da kişiye özel süre içermez. Ücretsiz paket herkes için aynı
  kuraldır. Önerilen Basic ve Platinium fiyatı fiyat tablosundan gelir. Test, paketler bölümündeki her euro tutarının fiyat
  tablosunda olduğunu denetler.
- 13 Kasım 2026 kararları sayfaya işlendi (16 Kasım 2026). Paket adları istoc.com’daki adlardır ve tablodan gelir. Sayfa
  ad değiştirmeyi önermez. Ücretsiz paketin ürün sınırı `UCRETSIZ_URUN` değeridir. Ücretsiz paket teklif isteğine yanıt
  vermez. Kararlaştırılan konu “Karar bekleyen sorular” listesine yazılmaz. Test: `fiyatlandırma: 13 Kasım 2026 kararlarına uyar`.
- Her eleştiri yalnız koşulu canlı veride hâlâ geçerliyse görünür. Pakette karşılığı olmayan madde yazılmaz. Önerilen
  deneme, canlı deneme ayarının bağlı olduğu paketi korur (`CANLI_DENEME_PAKETI`).
- Bugünkü değerler canlı paket anlık görüntüsünden türetilir. Canlı paket açıklamasındaki çelişki yalnız açıklama hâlâ
  tabloyla çelişiyorsa yazılır (`aciklamaCeliskileri`). Üretici betik plan kodunu, açıklamayı ve canlı özellik adını da saklar.
- Önerinin yeni sayıları `ONERI_SAYILARI` içindedir ve başlangıç değeridir. Basic ve Platinium paketlerinin teklif yanıt kotası
  Alibaba.com Starter ve Growth paketlerine dayanır. Sayfa bunu kapsam tablosunun önünde yazar.
- Küresel fiyatlar 12 Kasım 2026 günü okundu. TL karşılığı TCMB’nin o günkü döviz satış kuruyla hesaplanır (`KUR`). Bir
  fiyat değişirse kaynak yeniden okunur ve tarih güncellenir.
- Ek modüllerin hazırlığı ve örnek hesabı `gelirModelleri.ts` dosyasından gelir. Hazır olmayan modül satılmaz ve esnafa söz
  verilmez. Kapsam satırları 7 Aralık 2026’dan beri paket değer tablosunun içindedir.
- Veri `src/data/fiyatlandirma.ts`, görünüm `src/views/FiyatlandirmaPage.tsx` ve `src/views/GerekcePage.tsx`, test
  `tests/fiyatlandirma.spec.ts`.
- Paket değer tablosu (kullanıcı isteği 7 Aralık 2026 Pazartesi):
  - Sayfaya `#deger` bölümü eklendi. Bölüm `#paketler` bölümünden sonra, `#kapsam` bölümünden önce gelir. Veri
    `src/data/paketDegeri.ts` dosyasındadır. Paketin değeri yalnız yazılım değildir. Ekip hizmeti, iş akışı, güvence ve
    topluluk da pakete dağıtılır.
  - Ücretsiz paket karşılaştırmaya girmez. Paketlerin önünde giriş şerididir (`BASLANGIC`). Üç ücretli kart yan yana
    durur. Platinium ortadadır, öne çıkar ve “Önerimiz” hapını taşır.
  - Tablo altı gruptur. Her grup Philip Kotler’in ürün düzeylerinden birine bağlanır (`duzey`, `duzeyNeden`): çekirdek
    fayda, beklenen ürün, artırılmış ürün ve potansiyel ürün. Grup başlığındaki ipucu bu düzeyi söyler.
  - Her satırın başlığında nedensellik ipucu vardır. İpucu satırın neden değer ürettiğini (`neden`) ve dayanağını
    (`dayanak`: yazar, eser, ilke) yazar.
  - Her hücre pakete göre seviyeyi yazar: 0 Yok, 1 Temel, 2 Güçlü, 3 Tam (`SEVIYE_ADI`). Pakette öne çıkan hücrenin ayrı
    ipucu vardır (`vurgu`). İpucu bu özelliğin bu pakette neden önemli olduğunu söyler.
  - Altı hazırlık adı vardır: “Bugün çalışır”, “Ayarla açılır”, “Ekip hizmeti”, “Yakında”, “Hazır değil” ve “Planlanan”
    (`DEGER_HAZIRLIK_ADI`). Satış görüşmesinde yalnız “Bugün çalışır”, “Ayarla açılır” ve “Ekip hizmeti” satırları söz
    olarak verilir (`SOZ_VERILIR`).
  - Dürüstlük testi satırları `YAZILIM_DURUMU` listesine bağlar. Canlı özellik anahtarı yazılım incelemesinde hazır
    değilse satır hazır yazılamaz.
  - Tablonun altında sunum ve fiyat psikolojisi ilkeleri görünür (`SUNUM_ILKELERI`). Sayfa bu ilkeleri okura açıkça yazar.
  - `paketDegeri.ts` içinde euro tutarı yazılmaz. Fiyat `ONERI_PAKETLERI` ve fiyat tablosundan gelir. Test bunu denetler.
  - Görünüm, stil, test ve belge işlerinin ortak sözleşmesi `docs/fiyat-tablosu-sozlesmesi.md` dosyasıdır. Test
    `tests/paket-degeri.spec.ts`.
  - Geliştirme panosunun fotoğrafları satırların `pano` alanına kaynak oldu. Panolar muhasebe, ödeme, lojistik, fiyat
    kural motoru, SEO ve GEO ve CRM yapay zekâ ile kayıt panolarıdır. Hakediş ve sipariş motoru panoları satıcıya
    görünen ayrı bir değer üretmediği için tabloya satır olarak girmedi.
  - Hazırlık tradehub_core 15. sürüm koduyla denetlendi (7 Aralık 2026 Pazartesi). Kodda kart ödemesi, e-fatura
    entegratörü, kargo firması bağlantısı, Merchant Center akışı, WhatsApp bildirimi, SSO ve iki adımlı doğrulama yoktur.
    Aylık teklif yanıtı kotası ve aynı anda yayında ürün sınırı kodda denetlenmez. Bu yüzden ürün satırı yalnız kayıtlı
    ürün sınırını yazar. Pakette öne çıkan hücre (`vurgu`) yalnız söz verilebilen hücrede durur (test denetler).
  - İki yeni karar sorusu `KARARLAR` listesine girdi. `kurulum`: kurulum hizmeti (fotoğraf çekimi ve ürün yükleme)
    Platinium paketin içinde olsun mu? `ekip-hizmetleri`: ekip hizmetleri, işi yapacak rol kadroya girmeden başlasın mı?
    Söz 20 sorusu kurulum kararına bağlandı.
  - Sayfa fiyat tablosuyla başlar (kullanıcı isteği 7 Aralık 2026 Pazartesi). Fiyat bloğu: önerilen paketler, paket
    değer tablosu ve ek modüller. Eski kapsam tabloları ayrı durmaz, her satırı değer tablosundadır (`DegerSatiri.kapsam`,
    test denetler). Yeni satırlar: aynı anda yayında ürün (Yakında) ve anahtar kelime reklamı (Hazır değil). Sonra öneri özeti (eski
    giriş kutusu, artık bir bölüm), bugünkü planlar, sorunlar, deneme, karar soruları ve kaynaklar. Sayfa iskeleti (K8) sayfa önü kutusunu bölümlerden önce istediği için giriş kutusu
    bölüme dönüştü ve bu sayfada bölüm dizini kaldırıldı. Test: `paket değeri: bölüm sırası`.
  - Masaüstündeki board klasörünün 180 fotoğrafı okundu (7 Aralık 2026 Pazartesi, 6 paralel ajan) ve tradehub_core kodunda
    doğrulandı. Eklenen satırlar: kampanya ve Al X Öde Y, marka sayfası ve vitrini, puan ve yorum, aynı ürünü satanlar
    arasında sıralama, iptal ve iade, sonuç güvencesi, müşteriye otomatik bildirim, kendi satış ortaklarınız. Kademeli fiyat
    ve akıllı katalog satırları koda göre düzeltildi. Kodda çalışan: adede göre kademeli fiyat, puan ve yorum, otomatik
    sıralama, iade, e-posta ve tarayıcı bildirimi, sütun eşleştirme güven puanı. Kodda olmayan: Al X Öde Y, müşteri grubu
    fiyatı, vade farkı, sepeti terk hatırlatması, satış ortaklığı, emanet ödeme, sonuç güvencesi. “Buybox” adı sitede
    kullanılmaz (13 Kasım 2026 kararı), satır “Aynı ürünü satanlar arasında sıralama” adını taşır.
  - Sayfa bölündü (kullanıcı isteği 8 Aralık 2026 Salı). `/pricing/` sayfasında yalnız fiyat tablosu durur: karar bekleyen
    sorular (en üstte), önerilen paketler ve paket değer tablosu. Ek modüller değer tablosunun son parçasıdır
    (`#deger-ek-moduller`, paketler `ekModulPaketleri`, hazırlık gelir modellerinden). Fiyat tablosuna girmeyen bilgi
    `/gerekce/` sayfasındadır (“Fiyatlandırma gerekçesi”, `src/views/GerekcePage.tsx`, menüde Fiyatlandırma’dan sonra):
    öneri özeti ve bugünle farkı, bugünkü planlar ve kota notu, eleştiri, deneme, ek modüllerin ayrıntısı, sunum ilkeleri,
    ilgili sayfalar ve kaynaklar. Ortak küçük parçalar `src/components/pazarKit.tsx` içindedir.
  - Rapordaki 38 aday tabloya işlendi (kullanıcı isteği 8 Aralık 2026 Salı, rapor: Claude Docs “Fiyat tablosuna eklenebilecekler
    raporu”). 18 yeni satır (karşılama programı, klinik, sektör buluşması, video, rehberlik, hizmet ortakları, WhatsApp
    bağlantısı, teklif PDF’i, fatura finansmanı, stok paneli, dövizle fiyat, satış bölgesi, QR levha, parti mal vitrini,
    kendi müşterini getirme, hızlı cevap rozeti, alıcı gizliliği). Ek modüllere ilk fiyat sütunu ve ticari alacak sigortası,
    Ücretsiz şeride bütün sınırlar eklendi. Kararla çelişen maddeler üç karar sorusu oldu (yıllık ödeme dili, tavsiye
    ödülü, Basic kurulum). Yazılım adayları tradehub_core’da bulunamadığı için Planlanan ya da Yakında yazar.
  - Satır motoru (kullanıcı isteği 8 Aralık 2026 Salı, `src/lib/satirMotoru.ts`): kümeleri sayar, satırları kümede 1’den
    numaralandırır ve her paketin özellik sayısını (seviyesi 0’dan büyük satırlar) verir. Sayılar veriden gelir, eklenen
    satır kendiliğinden sayılır. Sayfadaki işaretler: küme kutusunda `data-grup-kodu` ve `data-satir-sayisi`, satır
    başlığında `data-satir-kodu` (`<küme>.<satır>`), `data-satir-sira` ve `data-grup-kodu`, paket kartında ve sütun
    başlığında `data-paket` ve `data-ozellik-sayisi`. Ek modüller de motorda bir kümedir (`ek-moduller`).
  - Yayın akışı (kullanıcı kararı 8 Aralık 2026 Salı, `.github/workflows/pages.yml`): PR'da ve `main`'e birleşmede yalnız
    tip denetimi, UI kapısı ve derleme çalışır. `main`'e birleşince site yayınlanır. GitHub hiçbir testi çalıştırmaz
    (kullanıcı kararı 8 Aralık 2026 Salı, “asla test yapmasın GitHub”): tarayıcı testi işi ve persona sunucu testi
    adımı akıştan çıktı. Testler yalnız yerelde, kullanıcı isteyince çalışır. Aynı daldaki yeni çalışma eskisini iptal eder.
  - Gemini denetimi (kullanıcı isteği 8 Aralık 2026 Salı, “önerilmeyenler dahil, tüm bulguları ekle”): Gemini
    (Antigravity) fiyat tablosunu tradehub_core sürüm 15 koduyla karşılaştırdı. Her iddia kodda yeniden doğrulandı.
    - Yeni satırlar: depolama (500 MB, 5 GB, sınırsız), aylık görsel trafiği ve yapay zekâ işlemi, eşleştirme hafızası,
      görsel işleme ve 90 gün adres koruma, ilan denemesi, canlı mesaj ve randevu, soru ve cevap, toptan sipariş
      kuralları, koli ve palet sevkiyatı, toptan satış sözleşmesi, kalite belgesi, 14 gün vitrin güvencesi, satıcı
      paneli, oda ve dernek iş birlikleri. Planlananlar: numune, vadeli satış, kurumsal alıcı uyumu, ilk sipariş
      teşviki, sektör açılışı, hızlı başlangıç, teklif analizi, çarşı rotası, ortak sepet, toplu tedarik, uyuşmazlık,
      hesap yöneticisi.
    - Kararla çelişen 11 madde yeni `karar-disi` grubundadır (“Bilerek vermediğimiz sözler”, hazırlık “Kararla kapalı”).
      Hücreleri seviye 0 “Verilmez”dir, söz değil sınır yazar.
    - Rolü kadroya girmemiş ekip hizmeti “Planlanan” yazılır (talep toplayan ekip Ocak 2027, hesap yöneticisi Mart
      2027, kurulum Şubat 2027). Destek satırı yazılımın ölçtüğü yanıt süresini yazar (8 ve 48 saat, 2 ve 8 saat,
      30 dakika ve 4 saat, mesai içi). Haftanın her günü ve her saati sözü kaldırıldı.
    - Tablonun kendi tutarsızlıkları gerekçe sayfasında `#denetim` bölümündedir (`src/data/denetimBulgulari.ts`). Açık
      kalanlar: alt kullanıcı sayısında canlı ayar ile başlangıç verisi farkı, aylık teklif yanıtı sayacı, deneme
      önerisi ile ücretsiz süre kuralı ve 14 gün vitrin güvencesi ile ek süre kuralı.
  - Karar sorularının cevapları (kullanıcı kararı 8 Aralık 2026 Salı). Sorular fiyatlandırma sayfasından kalktı, cevaplar
    gerekçe sayfasında `#kararlar` bölümündedir (`KARARLAR[].cevap`).
    - Teklif yanıtı: Basic ayda 10 (20 değil), Platinium ayda 40 (`ONERI_SAYILARI.standartYanit`).
    - Deneme kalır ama faydaları sınırlıdır. Deneme bitince satıcı Ücretsiz pakete iner.
    - Basic fiyatı korunur. “Ticaret Güvencesi” adı değişmez. İlk ek modül kurulum ve eğitimdir.
    - Kurulum Platinium paketin içindedir. Basic pakette ilk 20 ürünün yüklenmesi ücretsizdir, tam kurulum ek hizmettir.
      İlk sektörde yerinde doğrulama ücretsizdir. Kurulum ve eğitim ek modülü yalnız Basic pakete eklenir.
    - Roller kadroya girdi: talep toplayan ekip, hesap yöneticisi, büyüme görüşmesi ve kurulum “Ekip hizmeti”dir.
    - Yıllık peşin ödeme kararı 20 Aralık 2026 Pazar günü değişti. Yıllık peşin ödemede %15 indirim vardır, “2 ay
      bedava” denmez (`yillik-odeme` satırı, kartlardaki yıllık metin). Eski kural 10 aylık ücretti.
    - Tavsiye ödülü fiyat tablosundan kalktı (18 Aralık 2026 Cuma notu). Tavsiye ödülü iş ortaklığı rehberlerinde
      ücretsiz ay olarak kalır. Tavsiyeye paket indirimi (%7, %15 ya da %20) verilmez.
    - Değer önerisi söz 7 sınırlı deneme ve Ücretsiz paketle, söz 20 kurulum kararıyla uyumlu yazıldı.
  - Fiyatlandırma sayfasının düzeni (kullanıcı isteği 8 Aralık 2026 Salı): sayfa paket kartlarıyla başlar. Paketler ve
    değer tablosu bölüm başlığı, numarası ve açıklaması olmadan durur. Hazırlık lejantı ve tablo notu
    (`DEGER_TABLOSU_NOTU`) sayfadan silindi. Karar soruları cevaplanıp sayfadan kalktı.
  - Seviye ölçüsünün renkleri (kullanıcı kararı 8 Aralık 2026 Salı): Yok gri ve pasif (boş iz, gri ad), Temel turuncu, Güçlü misket limonu,
    Tam parlak yeşil. Renkler `tokens.css` içinde `--seviye-temel`, `--seviye-guclu`, `--seviye-tam`
    tokenlarıdır, açık ve koyu temada ayrı tanımlıdır.
  - Simge kitaplığı Tabler olarak kalır, proje bütünlüğü korunur. Kullanıcının kişisel tercihi Phosphor’dur. Bu açık
    sorudur, simgeler değiştirilmedi.
- 18 Aralık 2026 Cuma toplantı notları ve 20 Aralık 2026 Pazar kararları (36 ekran görüntüsü ve toplantı sohbeti).
  Test: `tests/fiyat-notlari.spec.ts`. Ayrıntı `docs/fiyat-tablosu-sozlesmesi.md` belgesinin “18 Aralık 2026 notları” bölümündedir.
  - Fiyat sayfası sadedir. `/pricing/` yalnız paket kartlarını ve öne çıkanları gösterir. Değer tablosu ve ek modüller
    yeni “Paket ayrıntıları” sayfasındadır (`/paket-ayrintilari/`, menüde Fiyatlandırma’dan hemen sonra).
  - Yıllık peşin ödemede “2 ay bedava” denmez. Yıllık peşin ödemede %15 indirim vardır. Bu kural bütün sitede geçerlidir
    (`DEFAULT_PARAMS.annualDiscountPct`, `yillikAySayisi`). Bu karar indirim yasağının (2026-11-10) tek istisnasıdır.
  - Basic pakette de olanlar: anahtar kelime reklamı, varyant, Excel CSV XML aktarımı, sektör buluşması, oda ve dernek
    duyurusu, kalite belgesi (tam), dışa aktarım. Yazılım bağlantısı (API), randevu, ödeme koşulu kuralı ve sohbet robotu
    yalnız Platinium ve Enterprise paketindedir. Resmi marka yalnız Enterprise paketindedir.
  - Tablodan kalkanlar: hızlı başlangıç (sonraya not düşüldü), dövizle fiyat (her pakette var), kapalı parti mal (kampanya
    yönetimine girdi), cari hesap, fatura finansmanı, siparişte vadeli satış, yerinde denetim rozeti, toptan satış sözleşmesi,
    satış ortakları, tavsiye ödülü, alıcı getirme ödülü, kurucu satıcı, ihracat (ek modüle taşındı).
  - Tavsiye için %7 indirim satırı eklenmez. Toplantı tutanağı notu fiyat tablosuna girmez (kullanıcı kararları 20 Aralık 2026 Pazar).
  - İş ortaklığı seti ve iStoc onboarding belgeleri %15 kuralıyla yeniden üretildi (20 Aralık 2026 Pazar). Yıllık bedel
    `brosur/istoc/veri.mjs` içindeki `fiyat` kaydındadır. Birim testi bedeli `params.ts` dosyasındaki indirimle karşılaştırır.

### Oyunlaştırma sayfası (kullanıcı kararları 2026-11-04)

- `/oyunlastirma/` Pazarlama menüsündedir, Gelir modellerinden sonra gelir. Veri `src/data/oyunlastirma.ts`, görünüm `src/views/OyunlastirmaPage.tsx`, stil `global.css` içindeki `.oy-*` bloğudur. Test: `tests/oyunlastirma.spec.ts`.
- Her strateji kartta başlık ve özetle durur. Karta basınca Mantine Modal açılır: amaç, ödül, adım adım uygulama yol haritası (ne zaman, kim, ne yapılır, bitti sayılır), başarı ölçütü ve dikkat notu. Dar ekranda pencere tam ekrandır. Pencere kapanınca odak sayfa tarafından açan karta döner.
- Kartlar öneri sahibini yazıyla etiketler: Claude (`docs/oyunlastirma-yalin/`), ChatGPT (`docs/oyunlastirma/`, S01–S08), Gemini (sohbete yapıştırılan metin, G1–G5). Gemini kartlarının “Dikkat” alanı, önerinin projedeki bugünkü kararlarla çeliştiği yerleri yansız bir dille yazar: işlem payı, vade, ihracat, söz yerine hedef. Sayfa “Öneri sahibi” süzgeciyle süzülür. Yeni bir analiz eklenirse yeni bir `Kaynak` değeri ve kendi grubu eklenir, eski kartlar değişmez.
- Rakamlar pilotta ayarlanacak örnek değerlerdir. Sipariş ve ödeme platformda çalışmadığı sürece Claude stratejilerinin ödülleri bugün kaydedilebilen olaylara bağlıdır.

### Yeni kayıt adımları (kullanıcı kararları 2026-11-10)

- `/onboarding/` Pazarlama menüsünde “Yeni kayıtlar” adıyla, Oyunlaştırma’dan sonra gelir. Başlık “Yeni kayıt gelince ne yapılır?”.
  Adres değişmedi. Menü adı genel yazım politikası gereği Türkçedir: politika “onboarding” kelimesi yerine Türkçe anlatım ister.
  Veri `src/data/onboarding.ts`, görünüm `src/views/OnboardingPage.tsx`, stil `src/styles/onboarding.css` (önek `ob-`).
- Okuyucu CRM masası sorumlusudur. Kullanıcı kararı: yöneticiye öğreten metin, gerekçe, ikna ilkesi ya da karar listesi
  yazılmaz. Yalnız durumlar ve her durum için yalın, sıralı adımlar ile kayıt kartına yazılacak sonuç yazılır.
- Ana akış dört aşamadır: İlk temas, Kurulum, Takip, Karar. Kullanıcı kararı: her aşamanın nerede başlayıp nerede bittiği
  ve sonra hangi aşamanın geldiği görünür olmalıdır. Bu yüzden her aşamada “Başlar” kutusu, numaralı durumlar (1.1,
  1.2…), solda aşamanın sonuna inen çizgi ve “Biter” kutusu vardır. Biter kutusu her çıkış için koşulu, kayıt kartı
  durumunu ve sonraki aşamayı verir. Sayfanın başındaki aşama haritası dört aşamayı ve sürecin sonunu sırayla gösterir.
  Kaydın aşaması kayıt kartındaki durumdan anlaşılır (`ASAMALAR.kartDurumu`, `KAPANIS_DURUMLARI`).
- Itirazlar ve özel durumlar aşamaya bağlı değildir (`yer: 'her-an'`) ve sayfanın sonunda numarasız durur.
- Durumlar `details` ile kapalı gelir. Başka duruma geçiş bağlantısı hedefi açar ve odağı başlığına taşır. Hazır metinler
  ilgili durumun içinde “Metni kopyala” düğmesiyle durur. Paket ücretleri `paketler(params)` ve kur Parametreler’den gelir.
  Hiçbir adım satıcıya satış ya da sipariş sözü vermez.
- **Fiyat kuralı (kullanıcı kararı 2026-11-10, kesin):** fiyat, fiyat tablosundaki fiyattır (`paketler(params)`). Ürün
  bir SaaS aboneliğidir. Fiyat pazarlıkla değişmez ve indirim verilmez. “Ücret sorarsa söz vermeyin” ya da “İsmail
  Karaca’ya sorun” gibi fiyatı erteleyen veya birine yönlendiren adım yazılmaz. CRM sorumlusu fiyatı tablodan aylık ve
  yıllık peşin olarak kendisi söyler. İndirim ya da pazarlık isteyene fiyatın herkes için aynı olduğu söylenir, talep
  kimseye iletilmez. “Bilmediğiniz konuda İsmail Karaca’ya sorun” kuralı fiyatı kapsamaz (“Fiyat dışında…”). Ekranda tutar
  ile para birimi bölünmez (`tutarBitisik`). Testler: `onboarding.spec.ts` “fiyat:” ve “tutar ile para birimi” testleri.
- **İndirim söz konusu değildir (kullanıcı kararı 2026-11-10, kesin).** Ücretsiz ay, ek süre, özel fiyat ve tablo dışı
  ödeme koşulu da önerilmez. Benzer fiyat durumlarının her biri kendi akışıyla karşılanır: Fiyatı sordu, İndirim ya da
  pazarlık istedi, Ücretsiz ay ya da ek süre istedi, “Başka yer daha ucuz” dedi, Taksit, vade ya da sonra ödeme istedi,
  “Bana indirim sözü verilmişti” dedi. “Hayır” ve hatırlatma akışları geri kazanmak için indirim önermez. Önlem testi
  (“fiyat: benzer fiyat durumları…”) her yeni metni de denetler: fiyatı değiştiren bir kavram geçen her cümle onu reddetmeli
  ya da satıcının isteğini anlatmalı, hazır metinlerde bu kavramlar hiç geçmemeli, metindeki her euro tutarı fiyat
  tablosunda olmalı. Karşılaştırma Türkçe küçük harfle yapılır (`kucuk`), çünkü JavaScript’in `i` bayrağı “İ” ile “i”
  harfini eşlemez. Yeni bir fiyat durumu eklenirse bu teste de eklenir.
- **Yalın dil (kullanıcı kararı 2026-11-10, kesin).** Sayfayı CRM sorumlusu ilk okuyuşta rahatça anlamalıdır. Aşama
  haritasındaki “Biter: …”, “Kayıt kartı: …”, “Başka sonuç: …” satırları ve “Gün 0 ile Gün 5 arası” kalıbı kullanıcıya
  İngilizceden kelime kelime çevrilmiş gibi geldi. Bu yüzden etiket dizisi cümle yerine geçmez. Aşamanın her sonu
  `kosul` ve `sonuc` alanlarından tek cümle olarak kurulur (“Satıcı vazgeçerse kayıt kapanır.”). Ardından “Kayıt
  kartında durumu “X” yapın.” gelir. Başlar kutusu “{baslar} başlar.” yazar. İleri çıkışın koşulu ile sonraki aşamanın
  `baslar` alanı aynı sabittir (`KURULUM_GUNU`, `VITRIN_HAZIR`, `KARAR_GUNU`). Her aşamanın tek kart durumu vardır: Yeni,
  Kurulumda, Etkin, Karar bekliyor. Eski “Ulaşıldı” durumu kaldırıldı. Günler “3. gün” biçiminde yazılır. Kayıt kartı
  talimatı “Durumu “Etkin” yapın.” gibi cümledir, “Durum: Etkin.” yazılmaz. Test: `onboarding.spec.ts` “dil:” testi.
  Genel yazım politikası (Claude ve Codex ortak kural seti, 2026-11-10) bütün metne uygulanır: talimat en çok 10,
  açıklama en çok 15 kelime. Ölçüt, okurken desteğe ihtiyaç duyan kişinin metni ilk okuyuşta anlamasıdır. Adımlar ve kayıt
  kartı talimattır. Kurallar, aşama cümleleri ve hazır e-postalar açıklamadır. Test: `onboarding.spec.ts` “dil: talimat
  cümlesi en çok 10…” testi. Sayfadaki geçişlerin adı her yerde “durum”dur, “akış” yazılmaz. Hazır metin satırı tam
  cümledir: “Bu durumda “X” hazır metnini kullanın.” Fiyat listesi “Standart 399 €, Pro 599 €” biçimindedir.
- Aşama sınırı tek anlamlıdır: bir aşamanın ileri çıkış koşulu sonraki aşamanın başlama koşuludur ve çıkışın kart
  durumu sonraki aşamanın kart durumudur (`tests/onboarding.spec.ts` veri testi). “Şimdi değil” kapanış değildir, kayıt
  bekler (`bekler: true`, `BEKLEME_NOTU`). Aşama başlığı h2 “Aşama n: ad”, Başlar ve Biter h3’tür. Adres `#durum-…` ise
  durum açılır (`useAdrestekiDurum`).
- İçerik kullanıcı tarafından 2026-11-10’da onaylandı. Test: `npm run build` sonra
  `npx playwright test tests/onboarding.spec.ts --project=chromium --project=webkit`. Firefox kullanıcı kararıyla
  çalıştırılmaz. WebKit’te summary klavye odağı ve pano okuma testleri atlanır (not_run).

### Bütün sayfalarda yalın Türkçe (kullanıcı kararı 2026-11-11)

- Genel yazım politikası bütün sayfalara uygulanır. Ölçüt, okurken desteğe ihtiyaç duyan kişinin metni ilk okuyuşta
  anlamasıdır. Onboarding ve Arşiv sayfaları da 14 Kasım 2026'dan beri bu testtedir.
- Test `tests/yalin-turkce.spec.ts` dosyasıdır. Test her kayıtlı sayfayı 1280 px ve 375 px genişlikte açar. Kapalı
  panelleri, anahtarları ve sekmeleri tek tek açar. Ana içeriği ve alt bilgiyi denetler. Applet’lerin her biri kendi
  adresinde denetlenir. İstihdam ve satış ortaklığı sayfalarında v2 de denetlenir.
- Testin kuralları şunlardır: noktalı virgül, uzun çizgi ve orta nokta yok. “Gün 30” ve “1. ile 3. gün” kalıbı yok.
  Tam cümlede okla fikir bağlanmaz. Açıklama en çok 15, talimat en çok 10 kelimedir. Açıklama “Etiket: açıklama.”
  biçiminde kurulmaz. Kısa değer alanı (en çok 3 kelime) ve yüklemli giriş (“… şunlardır:”) serbesttir.
- Başlık ve grafik özeti yalnız işaretler için denetlenir. Grafik özeti bir veri listesidir. Bu yüzden özet maddeleri
  `join('. ')` ile ayrılır, noktalı virgül kullanılmaz.
- Kesin istisnalar (kullanıcı kararı 2026-11-11): Arşiv sayfasındaki tahta notları aynen kopyadır ve değiştirilmez.
  Bu notlar `data-yalin="alinti"` taşır ve denetlenmez. Arşivin geri kalanı denetlenir. Durum numarası (“1.3”)
  `data-yalin="kod"` taşır, ondalık sayı sayılmaz. Onboarding verisinden gelen adım, kural ve hazır e-posta metni
  `data-yalin="veri"` taşır. Bu metni `tests/onboarding.spec.ts` satır satır denetler. `veri` işareti başka sayfada
  kullanılırsa test başarısız olur.
  Boş hücredeki tek `—` işareti veri işaretidir. Bu işareti anlatan açıklama işareti tırnak içinde yazar (“—”).
  Kaynak künyesi `data-yalin="kunye"` taşır. Google Sheets’ten gelen metin `data-kaynak="sheets"` taşır ve Sheets’te
  düzeltilir. Örneğin teşvik koşulları Sheets verisidir.
- Yazım biçimleri: değer ile açıklama orta noktayla bağlanmaz. Kısa değerde parantez kullanılır: “Toplam (15 kalem)”,
  “Yürürlükte (3 Kasım)”. Ad listesi cümle içinde virgülle uzatılmaz, madde listesi olur. Parametre yardımı önce
  açıklamayı, sonra “Varsayılan değer: …” alanını yazar. Kayıt alanı “Sorumlu”, “Ne zaman” gibi etiketlerle `dl` olur.
- Test: `npm run build` sonra `npx playwright test tests/yalin-turkce.spec.ts --project=chromium`. Metin tarayıcıdan
  bağımsızdır, bu yüzden test yalnız Chromium’da çalışır.
- Sayfa listesi ve gezinme `tests/sayfa-gezgini.ts` dosyasındadır. Liste derlenmiş `dist` klasöründen okunur. Böylece
  `/politikalar/cozum/` gibi alt sayfalar da denetlenir. Yalın Türkçe ve boşluk testleri aynı gezgini kullanır.
- Okunur değer yazımı (kullanıcı kararı 13 Kasım 2026): tarih “1 Mayıs 2027 Cumartesi” biçimindedir. “2027-05-01”
  yazılmaz. Ondalık ayırıcı virgüldür: “3,5”. Yüzde işareti sayıdan öncedir: “%20”. Birimler eğik çizgiyle zincir
  yapılmaz, cümle yazılır. Kaynak tablosundaki değer için `metin` alanı vardır (`gelir2027Kaynak.json`). Test bu biçimleri
  künye dışındaki bütün metinde arar.
- Kısaltma kuralı (kullanıcı kararı 13 Kasım 2026): her kısaltma sayfasında en az bir kez açılır. Tercih edilen açılış
  önce Türkçe adı, sonra kısaltmayı yazar: “kişisel veri (KVKK)”. Kısaltma önce gelirse açılış hemen ardından
  parantezde ve bir kelimeyle başlar: “B2B (işletmeden işletmeye)”. Sözlükteki terim (`dt`) ve tanımı (`dd`) da açılış
  sayılır. Virgüllü liste açılış sayılmaz: “(GA4, Yandex Metrica, GTM)”. Kısaltma en az iki büyük harf taşır. Örneğin
  B2B, GA4 ve OpEx de kısaltmadır. Okurun her gün gördüğü kısaltmalar (TL, KDV, SGK, CRM, USD, EUR) ve marka adları serbesttir.
  Listeler testin başındadır (`BILINEN`, `ADLAR`). Anlamı kaynakta yazmayan kısaltma uydurularak açılmaz. Kullanıcıya
  sorulur ve o sürece `SORULACAK` listesinde durur. Örneğin notlardaki “ECA” böyledir.
- Test ana içeriğin yanında sekme adını, sayfa açıklamasını, ipuçlarını (`title`), grafik yazılarını, açılır pencereleri
  ve seçim listelerini de okur. Ana sayfada üst menüler ve menü çekmecesi açılır. Giriş ekranı ve bulunamayan sayfa
  ayrı testte okunur.
- Satır içi kaynak bağlantısı da `data-yalin="kunye"` taşır. Test bu bağlantıyı cümlede yer tutucuyla değiştirir.
  Böylece yayın adındaki kısaltma ya da işaret metin kuralına takılmaz.
- Politika rehberindeki program adları `src/data/politikalar/terimler.ts` ile açık yazılır (`acikAd`). Örneğin “OSGB”
  yerine “Ortak sağlık ve güvenlik birimi” görünür. Akış görünümü ve rehber aynı işlevi kullanır.

### Bütün sayfaların okur gözüyle okunması (13 Kasım 2026)

- Otomatik test her şeyi yakalamaz. Örneğin küçük harfli İngilizce terimleri ve çelişen bilgileri yakalamaz. Bu yüzden
  her sayfa bir kez baştan sona okundu. Döküm betiği `reports/yalin-turkce/site-dokum/butun-durumlar.mjs` dosyasıdır.
- Okuma bulguları `reports/yalin-turkce/okuma-bulgulari/`, uygulanan düzeltme listeleri `reports/yalin-turkce/yamalar/`
  klasöründedir. Ürün kararı isteyen sorular `reports/yalin-turkce/karar-listesi.md` dosyasındadır.
- Menüdeki “Applet” adı “Hesap araçları” oldu. Adres `/applet/` olarak kaldı.
- Sayfa başlığındaki amaç satırı tek cümledir (ux.md P6.1). Rol sayfasında görev tanımının ve ücretin yalnız ilk cümlesi
  başlıkta durur. Kalan cümleler başlığın hemen altındaki paragraftadır (`.rol-gorev-ozeti`).
- Yüzde alanında işaret sayıdan önce gelir (“%70”). Giderler sayfasında tutar simgesi sayıdan sonra gelir
  (“50,00 €”). Para birimi süzgecinde “TRY” yerine “₺” görünür. Veri kodu “TRY” kalır.
- Ajandada tarih ay adı ve gün adıyla yazılır (“2 Kasım Pazartesi”). Aralık “2 Kasım Pazartesi ile 27 Kasım Cuma arası” biçimindedir.
- Başabaş kesişimi, değerin ilk kez sıfıra indiği ayın içindedir (`breakeven.ts` `crossing()`). Eski kod tarihi bir ay
  erken gösteriyordu. Test `tests/data.spec.ts` “başabaş kesişimi” testidir.
- Çalışma rehberlerinde proje ayrımı korunur. iStoc rehberinde “Segika”, Segika rehberinde “iStoc” adı geçmez
  (`tests/politikalar.spec.ts`).
- Gizli `/email/` sayfasına hiçbir yerden bağlantı verilmez. Kararlar sayfasındaki bağlantı kaldırıldı.

### Boşluk: zeminli öğede iç boşluk (kullanıcı kararı 13 Kasım 2026)

- Zemin alan her öğede yazı ve simge kenara yapışmaz. Zemin kalıcı olabilir, üzerine gelince ya da açılınca da
  gelebilir. Örneğin açılır panel düğmesinin gri üzerine gelme zemini iç boşluk ister.
- Değerler `tokens.css` içindeki `--clear-*` tokenlarıdır. Kart ve panelde yatay 12 px, dikey 8 px boşluk kalır.
  Düğme, rozet ve hücrede yatay 8 px, dikey 4 px boşluk kalır. Bileşen içinde sabit değer yazılmaz.
- Panel başlığı iç boşluk alınca panel içeriği de aynı boşlukla içeri alınır. Böylece başlık ve içerik aynı çizgide kalır.
- Boş durumdaki grafik yedek metni JavaScript çalışırken gizlidir. Grafik çizilemezse yedek metin görünür. Özet her
  durumda `aria-label` içindedir.
- Test `tests/bosluk.spec.ts` dosyasıdır. Test bütün sayfaları dört genişlikte gezer: 1280, 768, 375 ve 320 px.
  Paneller, sekmeler, açılır pencereler, seçim listeleri, üst menüler ve menü çekmecesi açılır. Zemin rengi, durum
  kuralındaki zemin (`:hover`, `[aria-expanded]`, `[open]`, `:checked` gibi), gölge ve kenarlık ölçülür.
- Test 48 px’ten alçak öğede yatay 8, dikey 3 px arar. Dikeydeki 1 px, yazı kutusunun yuvarlama payıdır. Daha yüksek
  öğede yatay 12, dikey 8 px arar. Süsleme katmanı (`::before`, `::after`) ölçülmez. Test:
  `npx playwright test tests/bosluk.spec.ts --project=chromium`.
- Geniş ekranda üst menü ayırıcısının iki yanında 4 px boşluk vardır. Bant araçları varken (Giderler) bu boşluk sıfırdır.
  Böylece gezinme tek satıra sığar ve ortalı kalır.
- Açılır katman (mutlak konumlu ve kendi zemini olan alt öğe) kendi kutusu olarak ölçülür. Katmandaki yazı üst öğenin
  ölçümüne katılmaz (`katmanIcinde`). Örnek: yapışık özet şeridinin altında açılan liste.

### Karar listesi cevapları (kullanıcı kararları 13 Kasım 2026)

Kullanıcı karar listesini düğmeli sorularla cevapladı. Cevaplar `reports/yalin-turkce/karar-listesi.md` dosyasındadır.
Sitede uygulanan kalıcı kurallar şunlardır:

- Rol adı her yerde menüdeki addır. Örneğin “İstoç Pazarlama CRM uzmanı”, “Saha satış uzmanı”, “Segika CRM”. “Ağaç” ve
  “Kurmay” önekleri kullanılmaz. İstoç ve Segika iki ayrı projedir, iki CRM rolü birleştirilmez.
- Sayfa adları şunlardır: “Parametreler”, “Nakit akışı”, “MLM (çok katmanlı pazarlama)”, “OPEX (işletme giderleri)”.
  Kısaltma adın içinde açılır. OPEX kırıntısı “Finans › OPEX (işletme giderleri)” olur.
- “Medyan” senaryosunun ve gelir öngörüsünün adı “Plan”dır. İstihdam v2’deki kadro seçeneğinin adı “Orta”dır (karar 16
  Kasım 2026). Kodda kimlik `medyan` kalır. Gerçek istatistik ortancası yine “medyan” yazılabilir.
- Para birimi her yerde “₺” yazılır. Ek “lira” sözüne göre ses uyumu alır: “₺’dır”, “₺’dan”, “₺’ya”, “₺’lık”. Gizli
  e-posta sayfasındaki kişisel mektup metni bu kuralın dışındadır.
- Her tarihte gün adı yazılır, tablo ve grafik dahil (`src/lib/dates.ts → longDate`, `shortDate`). Cümlede tarihten sonra
  “günü” gelir: “23 Kasım Pazartesi günü başlar”, “gününden”, “gününe”. Grafik ekseninin ölçek yazısı gün adsızdır, çünkü
  eksen bir olayın günü değil, ölçektir. Bayram ve olay adlarının içindeki tarihe gün adı eklenmez. Kırıntının kökündeki “19 Ekim” sitenin
  adıdır, tarih değildir. `shiftText` gün adını yeniden hesaplar ve tarihin biçimini korur.
- Aktif satıcı, ilk ödemesini yapmış ve ürünleri yayında olan satıcıdır. Rol sayfalarındaki “Kavramlar” kutusu yalnız o
  sayfada geçen terimleri tanımlar (`src/data/kavramlar.ts`). Kullanıcı 16 Kasım 2026'da kararları ajana bıraktı
  (“kararları sen ver”). Bu yüzden kaynakta tanımı olmayan terimin anlamı, terimin sitedeki kullanımından çıkarılır.
  Tanım kavram listesine ya da terimin geçtiği tek cümleye yazılır. Örneğin “ECA (olay, koşul, eylem)”.
- Ortağa ödeme günleri müşterinin ödeme gününden sayılır. “İlk 90 gün” ve “6. ay” kayıt gününden sayılır. Haftalar
  programın başlangıcından sayılır.
- Hedefleri İsmail Karaca günceller. Ekip liderini İsmail Karaca seçer. Temsilci ağının uyum kurallarını her ay İsmail
  Karaca kontrol eder. Harcama yetki sınırının tutarı henüz belirlenmedi. Güncel eylem planındaki her aşamanın ve olayın
  sorumlusu yazılıdır (`istihdamPlani.ts → sorumlu`).
- Gün sayma kuralı tektir (karar 16 Kasım 2026): başlangıç günü 0. gündür. “N. gün”, başlangıçtan N gün sonradır.
  Her “30., 60., 90. gün” yazısı hangi günden sayıldığını söyler.
- Temsilci ağında pay en çok 2 kademe yukarı gider: sponsor ve sponsorun sponsoru (`agDerinlik` en çok 2). İkinci
  kademenin tutarı satış başına 250 ₺’dır (karar 16 Kasım 2026, `params.sponsorShare2`). Bu tutar satış ortaklığı
  hesabındaki ikinci kademe payıyla aynıdır.
- Satıştan komisyon alınmaz (karar listesi 9.7). Komisyon alındığını ya da komisyon indirimi verildiğini söyleyen metin
  yazılmaz. Ortağa ödenen komisyon bu kuralın dışındadır. Emanet ödeme (escrow) ileri tarihli bir özelliktir. Değer
  önerisi bu sözü “İleride verilir” rozetiyle ve gelecek zamanla yazar. Kupon kalır (9.6). Pazar hedefi globaldir (9.5).
- İş modeli kararı verildi (16 Kasım 2026, `kararlar.ts → is-modeli`): abonelik esas alınır. Likidite pilotu seçenek
  olarak görünür kalır. Oyunlaştırma ödülleri abonelik üzerinden verilir.
- Satış ortaklığı hesabının varsayılan kuru sitenin genel kurudur (`DEFAULT_PARAMS.eurTry`, karar listesi 5.6). Ortak
  kayıttaki (Sheets “Persona Ayarları”) kur da bu değerdir. Sürüm 2 testlerinin senaryoları örnek kurla (56) çalışır.
- 2027 bütçesi abonelik gelirini kullanır. Gelir kartı, gelir öngörüsünün aynı kadroyla öngördüğü ciroyu da söyler
  (karar listesi 5.4, `planCirosu`). Fiyat tablosu ile hesap aynı 2027 fiyatını kullanır (`fiyat2027Of`). Dolar fiyatlı
  kalemde 2027 artışı yoktur (5.5).
- Değer önerisindeki P1 ile P7 arasındaki esnaf tipleri `ESNAF_TIPLERI` içinde tanımlıdır. Tanımlar her tipe yazılan
  sözlerden çıkarıldı.
- Gelir planında reklam bütçesi kuralı “Varsayımlar” bölümünde bir kez tam yazılır. Öteki yerler bu bölüme gönderir.
- Nakit akışında senaryo açıklaması yalnız sayfa başındaki sonuç kutusunda yazar (`SenaryoSecimi aciklamasiz`).
- Satış ortaklığı v2: paket adları Basic, Platinium, Enterprise. Sayfa kayınca araç satırındaki grup başlıkları görünmez
  olur, ekran okuyucuda grup adı kalır. Persona sekmeleri tek satırdadır ve yana kayar. Özet sütunu kendi içinde kayar.

### Görsel inceleme kararları (13 Kasım 2026)

Kullanıcı bütün sayfa görsellerinin incelenmesini istedi. İnceleme bulguları `reports/gorsel-inceleme/bulgular/`
içindedir. Uygulanan kalıcı kararlar şunlardır:

- Kırıntı ayracı “›” önceki öğenin sonundadır. Satır sarınca ayraç yeni satırın başında tek kalmaz.
- Kırıntı satırı kayınca üst kenardan bir iç boşluk (`--kirinti-ek`) aşağıda durur. Zemini bu boşluğu kırpma alanıyla
  örter. Satırın boyu değişmez, sayfa kaymaz. Alttaki yapışık şeritler (`.yapiskan`, hesap araçları menüsü, satış
  ortaklığı v2) `--kirinti-h` ve `--kirinti-ek` toplamının altında durur. `--kirinti-h` AppFrame’de ölçülür.
- Tablo kutuya sığmazsa tablonun hemen altında yazılı ipucu çıkar: “Tablo ekrana sığmıyor. Diğer sütunları görmek için tabloyu
  yana kaydırın.” Gizli sütunun olduğu yanda yumuşak gölge görünür (`useYanTasma`, `.tablo-golge`). İpucu altta durur,
  çünkü ipucu çıkınca başlık ve araç çubuğu yerinden kaymamalıdır (`tests/gelir.spec.ts`).
- Tablo hücresindeki rozet sarabilir. Sarılan rozetin yüksekliği serbesttir ve iç boşluğu büyür.
- Telefondaki kayıt kartında başlık anlamlı ad olur, tarih değil. Örneğin Kararlar sayfasında kart başlığı sorudur.
  Tarih özet satırındadır. Uzun özet değeri sağa yaslanmaz, satırın başından okunur.
- Gecikmiş karar uyarı rengiyle yazılır. “Gecikti” sözü metinde de vardır.
- Son tarih grafiğinde “Bugün” çizgisi vardır. Bugün son tarihten sonraysa grafik bugünü de gösterir.
- Gantt çubuğunun etiketi gün adlı tarih aralığıdır (“1 Aralık Salı – 26 Aralık Cumartesi”). Uzun aralık metni özet ve listede kalır.
- İşveren maliyeti bileşim grafiğinde gelir vergisi ile damga vergisi tek dilimdir (aynı ton). Ayrıntı özet cümlesindedir.
- Yapışık özet şeridinde telefonda açılan liste şeridin altında katman olarak açılır. Sayfa kayınca ya da Escape ile kapanır.
- JSON panelinde kapalıyken “+”, açıkken “−” görünür.
- Hesap araçları yan menüsünde gizli öğe varsa alt ya da üst kenarda yumuşak gölge görünür.

### Gelir modelleri sayfa düzeni (kullanıcı kararı 13 Kasım 2026)

- Sayfa okurun sorularını sırayla cevaplar. Bölümlerin sırası şöyledir:
  1. kısa özet,
  2. bugünkü abonelik paketleri,
  3. önce denenecek üç model,
  4. bütün modeller,
  5. araştırma notu ve kısaltmalar.
- Kısa özet üç maddedir. Birinci madde bugünkü geliri, ikinci madde bugün satılabilen hizmeti söyler. Üçüncü madde
  satılamayan model sayısını söyler. Sayılar `MODELLER` verisinden hesaplanır, elle yazılmaz.
- Modeller hazırlık durumuna göre üç gruptadır: “Hazır”, “Yakında”, “Hazır değil”. Her grup okura ne yapacağını söyler
  (`HAZIRLIK_EYLEMI`). Örneğin “Esnafa söz vermeyin.” Grup rengi `--hazirlik-*` tokenlarındadır, durum metinle de yazılır.
- Kartın başında ad, hazırlık etiketi, öncelik etiketi, açıklama ve örnek hesap durur. Kim öder, uygunluk, risk ve
  gerekenler “Kimin ödediğini ve riskleri görün” panelindedir. Kart tıklanmaz, bu yüzden üzerine gelince zemini değişmez.
- Test `tests/gelir-modelleri.spec.ts` dosyasıdır. Test bölüm sırasını, özet sayılarını, grupları, paneli ve 320, 390,
  1280 px genişlikte taşmayı denetler.
- Model kartı 13 Kasım 2026’da görsel olarak yenilendi. Kullanıcı güçlü bir estetik ve birden fazla küçük parça istedi.
  Kart kenarlıksızdır, yüzey tonu ve `--shadow-soft` ile ayrılır. Kartın parçaları şunlardır:
  - Üst çizgi hazırlık rengindedir. Çizgi kenar sistemiyle düz çizilir (`data-edge="top"`, `--edge-color`).
  - Simge kutusu modelin simgesidir (`SIMGE` eşlemesi, Tabler). Yeni modelde madeni para simgesi görünür. Simge süstür.
  - Hazırlık etiketi üç çizgili ölçek taşır: “Hazır” 3, “Yakında” 2, “Hazır değil” 1 dolu çizgi. Durumu yazı söyler.
  - Öncelik bayrak simgesiyle yazılır. “İlk denenecek” vurgu rengindedir.
  - İlk fiyat etikettir: küçük dönem (“Ayda”) ve büyük tutar (“50 €”). Okunan metin aynı kalır.
  - Örnek hesap fiş biçimlidir: kesikli üst çizgi, hesap makinesi simgesi, uyarı satırı. Tutar ve yüzde kalın yazılır.
  - “Kimin ödediğini ve riskleri görün” kartın alt şerididir. Şerit kartın iki kenarına uzanır, yazı içerik hizasındadır.
    Sağdaki ok kutusu 32 px’tir.
  - Panelde dört simgeli bilgi kutusu vardır. Risk kutusu sıcak tondadır. Geniş kartta kutular ikişerli dizilir.
- Kart genişliği `gm-modeller` kapsayıcısına göre ölçülür (container query, 46rem). Geniş kartta örnek hesap sağ
  sütundadır. Okuma ve DOM sırası değişmez: ad, açıklama, fiyat, örnek hesap, ayrıntı.

### Paket kararları, ilk fiyatlar ve yazılım durumu (kullanıcı kararları 13 Kasım 2026)

- Kararlar istoc.com’da henüz uygulanmadı. Sayfalar bunu açıkça yazar.
- Gelir modelleri sayfasında bugünkü üç paketin altında “Paketler için alınan kararlar” listesi durur (`paketKararlari`).
  Her karar işi kimin yapacağını söyler: “Yönetici ayarı yeter”, “Yazılım işi gerekir” ya da “Değişiklik yok”.
- Kararlar şunlardır:
  - Ücretsiz paket gelecek. Sınırları `UCRETSIZ_SINIRLAR` içindedir. Paket bugün yazılımda açılamaz.
  - Platinium paket teklif isteğine yanıt verecek.
  - Basic pakete CRM eki ayda 99 € ile satılır (`CRM_EKI_AYLIK_EUR`). Bu tutarı kullanıcı ajana bıraktı.
  - Basic pakette beden ve renk seçeneği yoktur.
  - Buybox önceliği yalnız onaylı markaya satılır ve marka sahibine verilir (9.1, 9.2). Model adı “Marka sahibi önceliği”dir.
    Bu karar ilk “Yetkili satıcı önceliği” kararının yerini aldı. “Buybox” adı sitede kullanılmaz.
  - Marka kendi vitrininde ürün seçebilir. Bu ayrı ve ücretli bir haktır (9.3, model `marka-vitrini`).
  - “Öne çıkan” kutusunu yalnız İstoç çalışanı işaretler. Satıcı önce ücreti öder.
  - Alıcı paketi ileri tarihli bir gelir modelidir (9.4, model `alici-paketi`). Paket ek özellik verir. Yazılım işi otomatik
    test ve yayın düzeni bitince başlar.
  - Satıştan komisyon alınmaz (9.7). İşlem komisyonu modeli sayfadan çıktı. Emanet ödeme ileri tarihli bir özelliktir.
  - Değer önerisi bu kararlarla çelişen söz taşımaz: aylık ücret 399 €, kurulum bir kez 150 €, komisyon yok (5.1, 5.2).
- Ek hizmetlerin ilk fiyatları onaylandı (`ILK_FIYAT_EUR`). Fiyat kartta “İlk fiyat” olarak örnek hesaptan önce görünür.
- Hizmetler sayfasındaki karşılaştırma tablosu kod incelemesinin bulduğu satırları işaretler (`YAZILIM_DURUMU`). Kod
  incelemesi 22 madde buldu, bunlar canlı tabloda 25 satırdır. Kullanıcı bu satırların silinmesini değil işaretlenmesini istedi.
  - Çalışmayan özellik “Yakında” işareti taşır.
  - İhracat, ödeme, sipariş akışı, reklam sistemi ve alan adı satırları “Hazır değil” işareti taşır. Bunlar için esnafa söz verilmez.
  - Pakete bağlı olmayan ya da alıcıya ait satırda işaret yoktur, yalnız not vardır.
- `canliPaketler.ts` elle değiştirilmez. İşaretler ayrı listede tutulur. Paket kartları yalnız çalışan özelliği sayar.
- Küresel pazaryerleri sayfası aynı paket verisini `bas()` ile kullanır ve bu işaretleri henüz göstermez.

### Sayfa iskeleti sözleşmesi (kullanıcı isteği 13 Kasım 2026)

Kullanıcı bütün sayfaların iskeletinin ve düzeninin standartlaşmasını istedi. Her sayfa aynı üç parçadan kurulur.
Testi `tests/iskelet.spec.ts` dosyasıdır. Bu test her sayfayı 1280 px ve 375 px genişlikte denetler.

1. **Sayfa başı.** `PageHeader` kırıntı satırında tek h1 gösterir. Altında tek cümlelik amaç durur. Giderler sayfasında
   amaç satırı yoktur (2026-10-21 kararı). Üst kutular sayfa başının parçasıdır ve `data-ust-kutu` taşır. Beş üst kutu
   vardır:
   - sonuç kutusu (`ResultSummary`),
   - senaryo kurucu (`SenaryoKurucu`),
   - Parametreler’deki değişiklik özeti,
   - Giderler’deki bağlantı formu,
   - Hizmetler ve Küresel pazaryerleri sayfalarındaki giriş kartı.
   Üst kutunun h2 başlığı bölüm dışında durabilir. Bu başlık panel başlığıdır (`h2.panel-baslik`).
2. **Gövde.** Metin düzenindeki sayfanın gövdesi ortak `Section` bölümlerinden oluşur. Her bölümün h2 başlığı ve kısa
   açıklaması (`desc`) vardır. Bölüm dışında h2 yoktur. Bölüm başlıkları her sayfada aynı boydadır (1280 px’te 32 px).
   Numara yalnız sırası anlamlı sayfada kullanılır (ux.md §3, P6.1). Bir sayfada ya bütün bölümler numaralıdır ya da
   hiçbiri. Numaralı sayfada sıra 01’den başlar ve atlamaz. Örneğin Kararlar sayfasında “Karar seçimleri” 01’dir.
   Bölümün içindeki alt başlık h3 olur. Örneğin Onboarding’deki aşama başlıkları ve Değer önerisi’ndeki kategoriler h3’tür.
3. **Sayfa sonu.** Sunum sırasındaki (`SEQUENCE`) sayfa “Önceki” ve “Sonraki” bağlantılarını gösterir. Öteki her sayfa “İlgili sayfalar”
   gösterir. Bu liste `AppFrame` içindedir ve içerik kaydının `iliskili` alanından gelir. Yayımlanmamış kayıt listede
   görünmez. Her bağlantıda sayfanın adı ve kayıttaki okur sorusu (`kullaniciSorusu`) yazar. Okur sorusu artık ekranda
   göründüğü için her cümlesi en çok 15 kelimedir (`tests/icerik.spec.ts`). Sayfa içinde ayrı “İlgili sayfalar” listesi
   yazılmaz. Hizmetler ve Küresel pazaryerleri sayfalarındaki eski listeler bu yüzden kaldırıldı.

İç bağlantıları `tests/baglantilar.spec.ts` denetler. Her iç bağlantının hedef sayfası ve `#bölüm` adresi var olmalıdır.
Applet adresindeki `#…` bir hesap aracının kimliğidir (`APPLETLER`). Hiçbir sayfa e-posta sayfasına bağlantı vermez.
Bu test ilk çalışmada Arşiv’de eski `/karar-bekleyenler/` adresine giden kırık bağlantıyı buldu. Bağlantı `/karar/#bekleyen` oldu.

İki düzen vardır. Metin düzeni varsayılandır ve 1280 px’te sol kenar 80 px’tir. Uygulama düzeni (`data-wide`) yalnız
organizasyon şeması, Applet ve satış ortaklığı sayfalarındadır. Uygulama sayfalarında (bu üç sayfa, çalışma rehberleri
ve Notlar) gövde kendi aracıdır. Bu sayfalarda bölüm kuralı aranmaz. Sayfa başı ve sayfa sonu yine aynıdır. 375 px’te
sayfa başı, bölümler, sekme panelleri ve sayfa sonu 16 px sol kenarda başlar. Sayfa yana taşmaz. Giderler’deki yıl
sekmesinin içindeki bölümler panelin yüzeyine göre içeride durur.

**Ortak parçalar.** Aynı testin ikinci bölümü ortak parçaları denetler. Bu bölüm her sayfayı 375, 768 ve 1280 px
genişlikte açar. Chromium ve WebKit’te çalışır. Token değerleri sayfada ölçülür, testte elle yazılmaz.

- **Kabuk.** Sayfada tek `main` ve onun içinde tek `.wrap` vardır. Sayfa başının iki kutusu `.wrap` öğesinin doğrudan
  çocuğudur. Sayfaya özel sarmalayıcı başlıktan sonra başlar. Örnekler `.dg`, `.tk`, `.so2` ve `.applet-sayfa`dır.
- **Başlıklar.** Görünen her h2 ya bölüm başlığıdır ya da panel başlığıdır.
  - Bölüm başlığı `.section-head > h2.section-title` yapısıdır. Sekme panelinde aynı başlık `BolumBasligi` ile kurulur.
    Örneğin satış ortaklığı rol panelinin başlığı böyledir.
  - Panel başlığı `h2.panel-baslik` sınıfını taşır. `data-ust-kutu` kutularında ve araç sayfasının panellerinde
    kullanılır. Örnekler satış ortaklığı v2’deki “Standart ayarlar” ve “Özet” panelleridir.
  - Bölüm başlığı `--text-2xl`, panel başlığı `--text-lg` boyutundadır. h3 ve h4 ya `--text-lg` ya da `--text-xl`
    boyutundadır. Bütün başlıklar yarı kalındır. Bu kalınlık `global.css` içindeki ortak başlık kuralından gelir.
  - Kayıt listesinin başlığı (`.kayit-h`) kendi biçimini korur.
- **Ritim.** Ardışık iki bölüm arasında tam `--section-gap` boşluk vardır. Numaralı başlıkta numara sütunu
  `--section-index-w` genişliğindedir.
- **Sıra.** `main > .wrap` içindeki parçalar şu sırayla gelir. Sayfaya özel sarmalayıcı açılır, içindekiler de aynı
  sırayla denetlenir.
  1. Önce sayfa başı gelir. Sayfa başında kırıntı satırı ve amaç satırı durur. Bütün bölümlere uygulanan süzgeç de
     `PageHeader` içindedir. Örneği Oyunlaştırma süzgecidir.
  2. Sonra sayfa önü gelir. Sayfa önünde üst kutu (`data-ust-kutu`), yapışık özet ve sürüm seçici durabilir. Özet
     sayıları (`Stats`), bölüm dizini, sayfa notu ve sayfa girişi de burada durur. Sayfa başı sıkışık kalsın diye
     İstihdam takviminin sayıları sayfa önündedir.
  3. Sonra gövde gelir. Gövdede yalnız bölümler durur. Sekmeli bölüm kümesi de gövdenin parçasıdır. Örneği Giderler’in
     yıl kümesidir.
  4. En sonda sayfa sonu gelir. Sayfa sonunda sayfa kaynağı (`SayfaKaynagi`) ve sayfa sonu gezinmesi durur.
  Uygulama sayfasında gövde aracın kendisidir. Hizmetler ve Küresel pazaryerleri sayfalarındaki giriş kartı üst kutudur.
- **Sayfa notu ve sayfa girişi.** Sayfa başındaki uyarı ve açıklama kutusu `SayfaNotu` bileşenidir (`.sayfa-notu`).
  Adlı kutu `baslik` alır ve adıyla bulunur. Örneği rol sayfalarındaki “Kavramlar” kutusudur. Amaç satırından sonraki
  açıklama paragrafları `SayfaGirisi` bileşenidir (`.sayfa-giris`). Sayfaya özel uyarı (`*-uyari`) ya da giriş
  (`*-giris`) sınıfı yazılmaz.
- **Okuma sütunu.** Kart listesi olan metin sayfasında bölüm başlığı tam genişliktedir. Bölüm içeriği `--okuma-max`
  genişliğinde kalır. Örnekler Değer önerisi, Gelir modelleri ve Oyunlaştırma sayfalarıdır.
- **Bölüm dizini.** Sayfa düzeyindeki içindekiler listesi `BolumDizini` bileşenidir. Bölümün içindeki bağlantı listesi
  o bölümün aracıdır. Örnekler hazırlık grupları ve aşama haritasıdır.
- **Kart iç boşluğu.** Zemini ya da gölgesi olan başlıklı kart dört kademeden birini kullanır:
  - Küçük bilgi kutusu `--inset-sm` kullanır. Dikeyde 12, yatayda 16 px boşluk kalır.
  - Not, uyarı ve küçük kart `--inset-md` kullanır. Dikeyde 16, yatayda 20 px boşluk kalır.
  - Başlıklı içerik kartı `--inset-lg` kullanır. Boşluk telefonda 16, 48em’den itibaren 24 px olur.
  - Sayfanın öne çıkan kartı `--inset-xl` kullanır. Boşluk telefonda 20, 48em’den itibaren 32 px olur.
- **Onay.** Veri silen ya da sıfırlayan her düğme `OnayDugmesi` bileşenini kullanır. Tarayıcının onay penceresi
  açılmaz. Test `tests/onay.spec.ts` dosyasıdır.
  1. İlk basış hiçbir şeyi değiştirmez. Düğme onay cümlesini gösterir ve hemen yanında “Vazgeç” çıkar.
  2. İki düğme tek kümede yan yana durur (`.onay-kume`). “Vazgeç” her sayfada aynı görünüştedir (`.onay-vazgec`).
  3. Onay süreye bağlı değildir. İkinci basış işi yapar.
  4. “Vazgeç” ya da Escape onayı kapatır. Odak ana düğmeye döner.
  5. Onay bekleyen düğme her sayfada aynı uyarı tonundadır. Onay cümlesi ekran okuyucuya duyurulur.

Yalnız adresle açılan kişisel sayfanın içerik kaydı `gizli: true` taşır. Bu kayıt hiçbir menüde ve ilgili sayfa
listesinde görünmez (`tests/icerik.spec.ts`).

Yeni sayfa bu iskeletle kurulur. Yeni bir başlık, not ya da kart biçimi gerekirse önce ortak bileşen genişletilir.
Sayfaya özel kopya yazılmaz.

## Gizlilik ve yayın

- Repo herkese açıktır. Kaynak PDF’ler ve fotoğraflar repoya girmez (`.gitignore`). Üçüncü kişi adları, maaş ve bütçe
  tutarları yazılmaz. Kullanıcının açıkça siteye eklettiği değerler: İsmail Karaca adı, haftalık 5.000 ₺ Meta reklam
  bütçesi, 90 gün ≥ 3.000.000 ₺ ciro hedefi, aktif satıcı aboneliği 399 € / ay.
  19 Ekim 2026 kararlarıyla ayrıca: işveren maliyeti = maaş × 2, satış başına prim 2.500 ₺, sponsor payı 500 ₺, ekip
  lideri liderlik farkı 10.000 ₺ ve ekip payı 250 ₺, yapay zekâ araç bütçesi aylık en çok 7.500 ₺. Maaşlar (net,
  kullanıcı kararı 2026-10-27; 19 Ekim’deki 60.000 ₺ ve çarpanların yerine): saha satış 50.000 ₺ (kota = maaş × 2 =
  100.000 ₺), organizatör 50.000 ₺, masa başı (CRM iStoç) 35.000 ₺, Segika masa başı 35.000 ₺; asgari ücret (net,
  2026: 28.075,50 ₺) çarpanı yalnız dijital 1,25 ve asistan 1,5 için sürer. Yatırımcının adı yazılmaz (rol: “Yatırımcı”). Tahtadaki
  “Pazarlama çözümleri 30K / 90K / 500K” notu yalnız değerlendirmeydi; kullanıcı kararıyla yok sayılır, sitede yer almaz.
  Kur yalnız oran olarak (≈ 55,31 ₺/€) tutulur; kaynağındaki toplam tutarlar yazılmaz.
  Kullanıcı kararı 2026-11-05: İstihdam takvimi v2'deki 2027 pozisyon maaşları ve maliyetleri siteye yazılır. Bu tutarlar
  gerçek kişilerin ücreti değildir. Piyasa araştırmasından türetilmiş tahmini pozisyon maaşlarıdır (`src/data/istihdamV2.json`).
  Haberde adı geçen uzman, analist gibi üçüncü kişilerin adları bu veride de yazılmaz.
- Asistan kararı netleşmemiştir; asistansız senaryoda dijital pazarlama 1 Ocak 2027’de başlar. Bu koşul kişi adı
  verilmeden yazılır.
- Mesai modeli 4857 sayılı İş Kanunu tavanlarına göre (`workPeriods`, `LEGAL_LIMITS`): Dönem 1 (2 Kasım–30 Ocak)
  haftada 60 sa, Dönem 2 (1 Şubat’tan) haftada 45 sa; yıllık fazla çalışma ≤ 270 sa, günlük ≤ 11 sa. Rol saatleri
  değişirse `tests/data.spec.ts` tavanları denetler.
- Giderler (OPEX): kişi adları, ücretler, hesap e-postaları ve gider tutarları yalnız Google Sheets’tedir; sayfa onları
  çalışma anında okur ve hiçbir yere yazmaz. Kullanıcı kararı 2026-10-20: sayfa **herkese açık, anahtarsız** ve bilgiler
  eksiksiz (Sheets → Parametreler → “Sayfa erişimi: Herkese açık”; “Anahtarla” seçilirse anahtar istenir). Yayındaki
  veri ucu `src/data/opex.ts → OPEX_ENDPOINT`. Veriler yine repoya yazılmaz (kullanıcı “repoya da yazılsın”ı seçmedi). Anahtar Apps Script
  Komut dosyası özelliklerinde (`OPEX_ERISIM_ANAHTARI`); koda, repoya ve adrese yazılmaz. İlk kurulum verisi repo
  dışındaki `../opex-google/Tohum.js`; tohumlu paket `../opex-google/OPEX.gs` (`build.mjs` repo içine yazmayı reddeder,
  `.gitignore`: `Tohum.js`, `*.gs`). Testler yalnız kurgusal `apps-script/ornek/tohum.ornek.js` ile çalışır; testlerde
  gerçek tohumdaki tutarlar kullanılmaz. Anahtar varsayılan sessionStorage’da (“Bu cihazda hatırla” localStorage;
  `karacaismail.github.io` kökü paylaşıldığı için önerilmez). Sheets’ten gelen metin ECharts HTML ipucunda kaçışlanır
  (`esc`); yeni grafik biçimlendiricileri de kaçışlamalıdır (`tests/giderler.spec.ts` enjeksiyonu reddeder).
- Giriş kapısı (kullanıcı kararı 2026-10-21; `src/lib/giris.ts`, `src/components/Giris.tsx`): sunucusuz, çok basit;
  yalnız robotlara ve rastgele ziyaretçilere karşı. Giriş yoksa `AppFrame` gezinme, sayfa içeriği ve alt bilgiyi çizmez;
  statik HTML’de yalnız marka, tema düğmesi ve giriş formu vardır; sayfa açıklaması tüm sayfalarda geneldir (veri
  taşımaz), `noindex, nofollow`. Kullanıcı adı büyük/küçük harf ve Türkçe karakterden bağımsız (`kullaniciAdiNormal`:
  “turksab”, “TURKSAB”, “Türksab”, “TürksAB” …). **Parola repoya, koda, belgeye yazılmaz**; yalnız SHA-256 özeti
  (`GIRIS_OZETI`) karşılaştırılır; parola değişirse özet `19ekim:turksab:<parola>` metninden yeniden hesaplanır. Giriş
  localStorage’da (`turksab-giris`) kalır, başka sekmeye yansır; alt bilgide “Çıkış yap”. Girişliyken ilk boyamada
  formu head betiği gizler (`html[data-giris]`). Form alanlarının `name`’i yok ve düğme hidrasyona kadar kapalı (parola
  adres çubuğuna düşmez); JavaScript yoksa form yerine not. **Sınır:** tarayıcı paketleri (`/_astro/*.js`), herkese açık
  repo ve Giderler’in Sheets/Apps Script ucu veriyi kapıdan bağımsız taşır; kapı gerçek erişim denetimi değildir. Kısa
  sayısal parola özetten saniyeler içinde bulunabilir ve kayıtlı özet aynı zamanda giriş işaretidir; parola başka yerde
  kullanılmamalı. Giriş süresizdir (çıkışa kadar). `GIRIS_PAROLA` CI sırrı yapılırsa hata izleri/HTML raporu yazılan
  parolayı içerebilir.
- Giriş istemeyen sayfalar (`AppFrame herkeseAcik`): Çalışma rehberleri (`/politikalar/`), Değer önerisi
  (`/deger-onerisi/`) ve üç fiyat sayfası. Üç fiyat sayfası şunlardır: Fiyatlandırma (`/pricing/`), Paket ayrıntıları
  (`/paket-ayrintilari/`) ve Fiyatlandırma gerekçesi (`/gerekce/`). Fiyat sayfaları kullanıcı kararıyla açıldı
  (23 Aralık 2026 Çarşamba). Bu sayfalarda içerik ve gezinme girişsiz çizilir. Menüden açılan öteki sayfalar yine
  giriş ister. Sayfalar `noindex, nofollow` kalır. Liste değişirse `tests/giris.spec.ts → ACIK_SAYFALAR` da değişir.
- Lisans henüz seçilmedi; kullanıcının onayı olmadan lisans eklenmez.
- **Commit kimliği (kullanıcı yönergesi 2026-10-28, docs/missings.md MS-23):** yazar ve committer
  `karacaismail <35493655+karacaismail@users.noreply.github.com>` (depo yerel `git config`); AI ortak yazar satırı
  (`Co-Authored-By`) ya da üretim imzası eklenmez; geçmiş yeniden yazılmaz (eski commit’ler olduğu gibi kalır). `3d10eff`’ten itibaren.

### İstihdam takvimi v1 ve v2 (kullanıcı kararı 2026-11-05)

- `/istihdam/` sayfasında sürüm seçici vardır (`src/views/IstihdamSurumleri.tsx`, ortak kanca `src/lib/surum.ts`, anahtar
  `turksab-istihdam-surum`, adres `?surum=v2`). v1 bugünkü takvimdir (`OtherPages.tsx → HiringContent`) ve varsayılandır.
- v2 (`src/views/IstihdamV2.tsx`) istoc.com için 2027 kadro planıdır: 11 küme, 49 pozisyon (7 eski, 2 mevcut kadro, 40 yeni), üç seçenek (ekonomik, medyan,
  güçlü). Her seçenek gelir planının bir senaryosuna (kötümser, medyan, iyimser) göre kurulmuştur. Mevcut takvimdeki 7 rol
  değiştirilmeden üç seçenekte de bulunur ve “Eski” hapıyla görünür. Kurucu ve yazılım ekibi “Mevcut kadro” hapı taşır.
- Veri `src/data/istihdamV2.json` (araştırma çıktısı, kaynaklar dosyada), tipler ve hesap `src/data/istihdamV2.ts`
  (`aylikGider`, `takvim2027`). Maaşlar 2027 tahminidir. 2027 asgari ücreti açıklanmadı. Plan, Sheets gider tablosundaki 2027 artışını (yıllık TÜFE yüzde 29,73, net asgari 36.422,35 ₺) kullanır (kullanıcı kararı 2026-11-05). Mevcut rollerin tutarları Sheets'tekiyle aynıdır.
  Asgari ücret açıklanınca veri yeniden üretilmelidir. İşveren maliyeti net maaş × 2, yarı zamanlı yarım maliyet, dış
  hizmet ve serbest çalışan bedeli fatura tutarıdır. DevOps hizmetinin bedeli ekonomik ve medyan seçenekte bilinmiyor
  ve toplama eklenmedi.
- Stil `src/styles/istihdamV2.css`, önek `iv2-` (`tests/css-mimari.spec.ts`). Testler: `tests/istihdam-v2.spec.ts`
  (sürüm geçişi, seçenek, “Eski” hapı, ayrıntı penceresi, 320/390/768 px denetimi) ve `tests/istihdam-v2-veri.spec.ts`
  (eski rollerin korunması, aylık ve yıllık giderin tutarlılığı, metin kuralı; yalnız Chromium).

### 2027 bütçesi: OPEX ve CAPEX (kullanıcı kararı 2026-11-05)

- Adres `/butce-2027/`, Finans menüsünde “2027 bütçesi” (`src/views/Butce2027Page.tsx`, hesap `src/data/butce2027.ts`,
  birim fiyatlar `src/data/butce2027.json`, stil `src/styles/butce2027.css`, önek `b27-`).
- Kullanıcı kararı: taban, Google Sheets gider tablosundaki 2027 planıdır. Sayfa açılırken bir kez okunur (`useOpexOnce`)
  ve tutarlar repoya yazılmaz. Üstüne İstihdam takvimi v2'nin seçili seçeneğindeki yeni kadro ve hizmetler, kişi başı
  giderler (lisans, hat, ulaşım, eğitim, ilan), pazarlama ve etkinlik, ofis büyümesi, diğer kalemler ve yüzde 5
  öngörülemeyen pay eklenir. CAPEX: yeni kişiye işe alım ayında ekipman, etkinlik ve video ekipmanı, ek ofis tadilatı,
  marka tescili.
- Sheets'te olan roller (`SHEETSTE_OLAN`: kurucu, yazılım ekibi, Kasım 2026 dalgası) eklenmez. Aralık 2026 dalgası
  (organizatör, 3. saha) eklenir. Sheets'teki kişi sayısı 11 bordrolu ve 4 faturalıdan farklıysa sayfa çift sayım
  uyarısı verir. 2027 öncesi başlayan kişiye 2027'de ekipman alınmaz.
- Asgari ücret ve fiyat artışı Sheets'teki gibi yüzde 29,73'tür (net asgari 36.422,35 ₺). Yatırım kalemleri KDV hariç
  yazılır. Dolar fiyatlı lisans Sheets'teki gibi sabit kurla çevrilir. Ofis kapasitesi bugünkü kira ÷ bölge m² kirası ÷
  kişi başı 10 m² ile tahmin edilir ve doğrulanmalıdır. Yemek kartı ve sağlık sigortası politika anahtarıdır, varsayılan kapalı.
- Testler: `tests/butce-2027-veri.spec.ts` (model, yalnız Chromium) ve `tests/butce-2027.spec.ts` (sayfa, sahte Sheets yanıtıyla).
- Nakit akış tablosu bu eklemeleri henüz içermez.
- Gelir ve Meta reklam kalemi “Parametreler” sayfasında kaydedilen ayarlarla hesaplanır (`butce(…, model)`). Ayrıntı
  “2027 sayfalarının gelir kaynağı” bölümündedir.

### 2027 gelir öngörüsü (kullanıcı kararı 2026-11-05)

- Adres `/gelir-ongorusu-2027/`, Finans menüsünde (`src/views/GelirOngorusuPage.tsx`, model `src/data/gelir2027.ts`,
  kaynaklı veriler `src/data/gelir2027Kaynak.json`, ChatGPT karşılaştırması `src/data/gelir2027ChatGPT.ts`, stil
  `src/styles/gelirOngorusu.css`, önek `go27-`). Raporlar ve ham veri `docs/gelir-ongorusu-2027/`.
- Saat: 2027'de 249 iş günü. Yasal üst sınır haftada 45 saat, plan 40 saat, aradaki 5 saat çavuş payı. Yıllık izin
  14 gün, hastalık 6 gün, grip (atak yüzde 8, vaka 3,5 gün), regl politikası, mazeret 1 gün düşülür. 40 saatin yüzde
  75'i verimli sayılır. Kapasite çarpanı = aylık verimli saat ÷ 125 (projenin tam kapasite tanımı).
- Regl: kadın oranı yüzde 50 planlama varsayımıdır, kişi bazında değerlendirme yapılmaz. Kaynak Schoep 2019. Politika
  (yok, evden çalışma, ücretli izin, ikisi) maaştan düşmez, yalnız kapasiteye girer. Varsayılan “ikisi”.
- Satış: doğrudan katkı parametrelerden (saha 8, masa başı 4, organizatör 6), kurumsal satış, SEO, performans
  pazarlama ve ekip lideri katkısı varsayımdır. Destek rolleri aylık elde tutmaya en çok 8 puan katar (varsayım).
  Segika masa başı istoc.com gelirine sayılmaz. Gelir motoru gelir planıyla aynıdır. Ciro (tahsilat) ve kazanılmış
  gelir (yıllık peşin bedel 12 aya yayılır) ayrı gösterilir.
- Öngörüler: medyan = beklenen değerle plan hesabı. Kötümser, ortanca, iyimser = Monte Carlo (1.000 olası yıl, sabit
  tohum 2027) yüzde 10, 50, 90 noktaları. Risk payı = 1 eksi medyan ÷ risksiz plan.
- ChatGPT analizi Codex CLI ile terminalden, ortak girdi paketiyle ve Claude sonuçlarını görmeden yapıldı. Ona kişi adı
  ve gerçek ücret gönderilmez. Karşılaştırma rakamları 5 Kasım 2026 hesabıdır, model değişirse güncellenmelidir.
- Model kaydedilen ayarlarla çalışır (`gelirBaglami(model)`). Ayar değişince ChatGPT bölümü karşılaştırmanın varsayılan
  ayarlarla yapıldığını yazar.
- Testler: `tests/gelir-2027-veri.spec.ts` (yalnız Chromium) ve `tests/gelir-2027.spec.ts`.

## Sayfa ekleme ve bozulma koruması (kullanıcı kararı 2026-11-05)

Yeni bir sayfa eklendiğinde ya da mevcut sayfa güncellendiğinde diğer sayfalar ve içerikler bozulmamalıdır. Bunun
için şu kurallar ve testler geçerlidir:

- **Yeni sayfa için dokunulan yerler:** rota `src/pages/<ad>.astro`, görünüm `src/views/<Ad>Page.tsx`, kayıt
  `src/data/icerik.ts` ve menüde görünecekse `src/data/tree.ts`. Sekme başlığı kayıttaki `baslik` alanından türer
  (`BaseLayout.astro`). Rotada `title` yalnız kayıttan farklı bir ad gerekiyorsa yazılır.
- **Testler sayfa listesini elle tutmaz.** `tests/ui.spec.ts` denetlediği sayfaları `YAYIMLANAN` kaydından, menü
  bağlantı sayısını `NAV_GROUPS`'tan türetir. `tests/icerik.spec.ts` IA-01 `src/pages` klasörünü alt klasörleriyle
  birlikte okur ve her rotanın tek kaydı olmasını ister. Bu yüzden kaydedilen yeni sayfa kendiliğinden yerleşim,
  14 px, ağırlık, kenar, köşe ve "her kayıtlı sayfa" denetimlerine girer.
- **Grafik listesi iki yönden denetlenir.** Grafiksiz sayfa `tests/ui.spec.ts → GRAFIKSIZ` listesine yazılır. Listede
  olan sayfa grafik çizerse, listede olmayan sayfa grafik çizmezse test düşer.
- **Her kayıtlı sayfa:** hatasız açılır (`pageerror` yok), tek h1 taşır ve sekme başlığı kayıttaki ad, menü adı ya da
  h1 ile aynıdır.
- **Stil yalıtımı (`tests/css-mimari.spec.ts`):** yeni sayfanın stilleri tercihen kendi dosyasında
  (`src/styles/<ad>.css`, görünümden import edilir) ve kendi önekiyle yazılır. Dosya `SAYFA_ONEKI` tablosuna eklenir.
  Dosyadaki her seçici önekli bir sınıfa bağlı olmalıdır. Kayıtsız stil dosyası ya da başka sayfanın öğesini seçen
  kural testi düşürür. `global.css` yalnız ortak bileşenler ve henüz taşınmamış eski sayfalar içindir.
- **Ölü stil yok:** kaynakta hiç geçmeyen sınıf için yazılan kural testi düşürür. Sayfa ya da bileşen silinince
  stilleri de silinir.
- **Ortak bileşen değişikliği:** `src/components/ui.tsx` gibi ortak bir bileşen değişince yalnız bir sayfayı değil,
  bileşeni kullanan bütün sayfaları etkiler. Düzeltme bileşenin kendisinde yapılır ve ortak testlere (ör.
  `gorsel-algi.spec.ts` V06/V08 seçim sunumu) eklenir.
- **Derleyici:** `tsconfig.json` içinde `noUnusedLocals` ve `noUnusedParameters` açıktır. Kullanılmayan kod
  `npm run check` adımında hata verir.

## Komutlar

| Amaç | Komut |
|---|---|
| Geliştirme sunucusu | `npm run dev` (adres: `http://localhost:4321/19ekim/`. Kök adres `http://localhost:4321/` yalnız geliştirmede buraya yönlenir, `astro.config.mjs → kokuTabanaYonlendir`) |
| Tip, Astro ve UI kapısı | `npm run check` (`astro check` + `scripts/check-ui-gates.mjs`) |
| Yalnız UI kapısı | `npm run gates` |
| Üretim derlemesi | `npm run build` |
| Tarayıcı testleri | `npm test` (önce derleme; Chromium ve WebKit; `scripts/serve-dist.mjs` ile). Testler girişli başlar (`playwright.config.ts → storageState`); doğru parolayla giriş testi `GIRIS_PAROLA` ortam değişkeniyle çalışır, yoksa (CI) atlanır |
| Hepsi | `npm run verify` |
| Paralel çalışma ağacında test | `PW_PORT=4333 npm test` — aynı makinede ikinci bir worktree test koşuyorsa port çakışmasın: `reuseExistingServer` komşu ağacın 4322 sunucusunu (başka bir `dist`) kullanır ve yanlış paketi test eder (`playwright.config.ts`) |
| Apps Script paketi (OPEX) | `node apps-script/build.mjs --cikti ../opex-google/OPEX.gs --tohum ../opex-google/Tohum.js` (kurulum: `apps-script/README.md`) |

`scripts/check-ui-gates.mjs` şunları reddeder: token dışı hareket, `transition: all`, çevreleyen odak halkası,
14 px altı yazı, 300 altı yazı ağırlığı (CSS, tokenlar, JS ve satır içi HTML), zorlayıcı kelime bölme, iç gölge çubuğu veya renkli vurgu kenarı, eksik kenar
sistemi köşe sıfırlaması, JS içinde sabit easing/süre ve **köşe sözleşmesi dışı radius** (yüzeyde 0 dışı değer; `--radius-pill` yalnız hap,
`--radius-switch` yalnız anahtar, `50%` yalnız nokta seçicilerinde; `--radius-sm/md/lg` gibi tanımsız token; Mantine `radius=` yalnız `{0}`). Kenarlık rengi ve kalınlığı (kısaltma ve uzun biçimler)
yalnız nötr tokenlarla yazılır: `--rule`, `--rule-strong`, `--hairline`, `--text-primary`. Tarayıcı testi ayrıca tüm sayfalarda yuvarlak köşeye değen
tek kenarlıkları, dört kenarlı kutuda farklı renkli tek kenarı ve yuvarlak öğe kenarındaki sözde öğe çubuklarını
reddeder. 320 ve 390 px’te her grafik görünür alana getirilip SVG metinlerinde kesilme (…), taşma ve çakışma aranır.
Karar bekleyenlerde karar veren yalnız İsmail Karaca veya yatırımcıdır; hazırlayan ayrı alandır (`preparer`). CI (`.github/workflows/pages.yml`) aynı kontrolleri
Pages yayınından önce çalıştırır.

## Bilinen sınırlar

- Apps Script (Sheets kurulumu, hesap yazımı, web uygulaması) CI’da çalışmaz; motor (`tests/opex-motor.spec.ts`) ve veri
  ucu (`tests/opex-script.spec.ts`) Node’da, sayfa sahte yanıtla (`tests/giderler.spec.ts`) denetlenir. Kurulum/Sheets API çağrıları Node
  testlerinde sahte nesnelerle denetlenir (tip denetimi yok); gerçek Sheets davranışı (kurulum, basit tetikleyicide
  kilit/önbellek, kesme işaretli metin, koşullu biçim) yalnız canlı tabloda çalıştırılarak doğrulanır.
- Hesaplar düz değer olduğundan satır ekleme/silme/sıralama (basit `onEdit` tetiklenmez; `onChange` kurulu tetikleyici
  ister, kullanılmaz) hesapları hemen güncellemez: sonraki değer düzenlemesi, Sheets’in açılması, açık sayfanın veri
  isteği ya da OPEX → Hesapları yenile günceller. Elle değiştirilen kod hücresi (hesap sütunu, Toplam satırı,
  hesaplanan sayfa) o düzenlemede geri yazılır. Bir düzenlemenin hesap yazımı canlıda ≈2–4 sn sürer (Apps Script
  çağrı gecikmesi); bu sırada eski değer görünür.
- Teşvik koşulları ve birlikte uygulanabilirlik mali müşavirle doğrulanmalı; 2027 yasal değerleri (asgari ücret,
  dilimler, destek) varsayımdır ve Parametreler sayfasında (teşvikler `H:P`) güncellenir. Varsayılan modelde 2027 asgari ücreti
  şirket zam oranını izler; dilimler yeniden değerleme oranı yerine yıllık TÜFE ile artar (parametreyle değişir).
- Giderler sayfasında dokunmatik/kaba işaretçi, yatay telefon ve kısa yükseklik profilleri ayrıca test edilmedi.
- Giderler kalemleri kayıt kabuğunda (< 48em) sütun aramaları ve yeni sütun filtresi ekleme için kontrol yok (durum
  korunur; tepsi filtreleri, “Kalem ara”, sıralama ölçütü/yönü ve etkin filtre kaldırma var — GA-4b, F09).

- Playwright WebKit ok tuşlarıyla varsayılan kaydırmayı uygulamaz; tablo ve Gantt klavye kaydırması WebKit’te `not_run`.
- Forced-colors yalnız Chromium’da emüle edilir; Firefox mobil emülasyonu yoktur.
- Görsel referans (snapshot) testleri kurulmadı; gerçek Safari/iOS/Android cihaz kontrolleri yapılmadı.
- `astro preview` Astro 7’de etkileşimsiz ortamda arka plana geçer; testler bu yüzden `scripts/serve-dist.mjs` kullanır.
- Satış ortaklığı 1. sürümünde bozuk yerel önbellek uyarısı (“Bu cihazdaki kayıt okunamadı”) ekranda görünmez. `connect()`
  uyarıyı hemen siler. Önbellekte gönderilmemiş değişiklik varsa sessizce kaybolur.
- 1. sürümün girdi uyarısı “Ortak kayıt” alanındadır. Uyarı alana `aria-invalid` ya da `aria-describedby` ile bağlı değildir.
- Applet kaydında iç içe alanın türü denetlenmez (`appletStore.ts → dilimBirlestir`). Örneğin metin olan ücret “NaN” gösterir.

## Davranış testleri ve düzeltmeler (13 Kasım 2026)

Testsiz kalan davranışlar tarandı. Her sayfa için yeni test dosyası yazıldı. Beklenen değerler kaynaktaki model
işlevlerinden hesaplanır. Ekrandaki değer kopyalanmaz. Yeni dosyalar:

| Dosya | Kapsam |
|---|---|
| `tests/rehber-hesap-baglantisi.spec.ts` | Rehberden hesaplayıcıya giden bağlantılar |
| `tests/karar-kayit.spec.ts` | Karar seçimlerinin saklanması, notlar, mesai hesabı, bozuk kayıt |
| `tests/notlar-davranis.spec.ts` | Yeni liste, düzenleme tuşları, sayaçlar, bozuk kayıt, kapalı depolama |
| `tests/planlama-hesap.spec.ts` | İstihdam, hedefler, parametreler, kadro kapasitesi, rol sayfası hesapları ve tarihe bağlı durumlar |
| `tests/surum-kayit.spec.ts` | Sürüm seçiminin saklanması ve adresin önceliği |
| `tests/kabuk.spec.ts` | “İçeriğe geç” bağlantısı ve 404 sayfası |
| `tests/applet-davranis.spec.ts` | Applet sonuçları, satır ekleme ve silme, hazır kümeler, kayıt |
| `tests/bicim.spec.ts` | Sayı biçimi ve CSV dosyası (veri testi) |
| `tests/gelir-plani-davranis.spec.ts` | CSV içeriği, seçenek etkisi, başabaş, adres seçenekleri, iki sekme |
| `tests/giderler-ek.spec.ts` | Giderler süzgeçleri, sütun araması, teşvik tablosu, hata durumları |
| `tests/finans-durumlar.spec.ts` | Sheets yüklenirken ve hata verince nakit, gelir ve bütçe sayfaları |
| `tests/butce-gelir-2027-ek.spec.ts` | 2027 bütçesi ve gelir öngörüsü tabloları, risk haritası |
| `tests/persona-durum.spec.ts` | Ortak kayıt durumları: bekleyen, hata, çakışma, erişim anahtarı |
| `tests/satis-ortakligi-ek.spec.ts` | Hesaplayıcı sonuçları, girdi denetimi, Segika fiyatı, sekme tuşları |

Testlerin bulduğu hatalar düzeltildi. Geçerli kurallar şunlardır:

- Sayı biçiminde (`src/lib/format.ts`) eksi ve artı tutar aynı kuralla yuvarlanır. Yarım değer sıfırdan uzağa gider.
  Sıfıra yuvarlanan değer eksi işareti almaz. Eksi yüzde “-%5” yazılır. Sayı olmayan değerin yerine tablolardaki boş
  değer işareti yazılır (`BILINMIYOR`).
- CSV dosyasında (`src/lib/csv.ts`) sayı hücresi virgüllü ondalıkla yazılır, örneğin “26,5”. Türkçe Excel bunu sayı okur.
- Senaryo seçeneklerinde (`src/lib/scenarioOptions.ts`) adres ve kayıt aynı denetimden geçer (`gecerliDeger`). Aralık
  dışı değer okunmaz. Örneğin `?kapasite=-5` ve `?eldetutma=2` yok sayılır. Ek saha ve büyüme aralığı tam sayı olmalıdır,
  bu yüzden `?buyume=0.5` da yok sayılır. Boş değer “verilmedi” sayılır. Bozuk kayıt “kayıtlı” gösterilmez.
- Başka sekmeden gelen değişiklik depoya geri yazılmaz. Seçenekler de sekmeler arasında eşitlenir. Zaten seçili senaryoya
  tıklamak sekmeyi “kendi değişikliği var” durumunda bırakmaz.
- Büyüme kuralının işe alım ayları (`revenue.ts → growthHires`) plan dışında kalırsa atlanır. Geçmiş tarihli ikinci saha
  personeli sayfayı çökertmez.
- Sürüm seçiminde (`src/lib/surum.ts`) adres önce okunur. Depolama kapalıyken de `?surum=v2` bağlantısı 2. sürümü açar.
- Satış ortaklığı 2. sürümü rehber bağlantısındaki ürünü okur. `?surum=v2&urun=segika` ürünü bir kez seçer ve 2. sürümün
  kaydına yazar. Sayfa `proje` okumaz, çünkü 1. sürüm onu adrese yazar ve iki sürümün ayarları ayrı kalmalıdır.
- Satış ortaklığı 1. sürümünde (`src/lib/personaStore.ts`) reddedilen değerin uyarısı yaprak alana bağlıdır, örneğin
  `oran.A`. Başka alandaki ya da kardeş kutudaki geçerli değişiklik bu uyarıyı silmez.
- Kararlar ve Notlar sayfasında bozuk kayıt sayfayı çökertmez. Notlarda bozuk liste ve bozuk not atlanır, sağlam
  olanlar kalır. Gelen kutusu her zaman vardır. Listesi olmayan not gelen kutusuna geçer.
- Giderler sayfasında “2027 artışı” süzgeci adı tam eşleştirir. “Maaş zammı” seçilince “Maaş zammı yok” satırı gelmez.
- Nakit akışı sayfası Sheets verisi yüklenirken “okunamadı” demez. Sonuç kutusu “okunuyor” der.
- İstihdam 2. sürümünde Aralık 2027 aylık gideri ve oranı takvimden hesaplanır (`istihdamV2.ts → SECENEK_OZETI`).
  Bir kerelik hizmet yalnız başladığı aya yazılır.
- Hedefler sayfasında üye satıcı notundaki sayı “Üye satıcı hedefi” parametresinden gelir. Hedef 0 ise oran yazılmaz.
- Gelir planının “Seçeneklerin etkisi” tablosunda yuvarlanınca sıfır kalan fark “0 ₺” yazılır.

Birden çok çalışma ağacı aynı klasörde test koşarsa `test-results/` klasörü çakışır. Kendi çıktı klasörünüzü verin:
`PW_PORT=4341 npx playwright test --output=<klasör>`.

## 2027 sayfalarının gelir kaynağı (kullanıcı kararı 14 Kasım 2026)

Önceden üç sayfa geliri varsayılan ayarlarla hesaplıyordu. Gelir planı ise kaydedilen ayarları kullanıyordu. Bu yüzden
ayar değişince sayfalar farklı gelir gösteriyordu. Kullanıcı 14 Kasım 2026 Cumartesi günü bu farkın kapatılmasını istedi.

- Gelir öngörüsü, 2027 bütçesi ve İstihdam takvimi v2 geliri gelir planından alır (`src/data/planGeliri.ts`).
- Gelir planı “Parametreler” sayfasında kaydedilen ayarlarla hesaplanır. Böylece dört sayfa aynı geliri gösterir.
- Her kadro seçeneği bir senaryoya dayanır (`SECENEK_SENARYOSU`). Ekonomik seçenek kötümser senaryoya dayanır. Medyan
  seçenek plan senaryosuna, güçlü seçenek iyimser senaryoya dayanır.
- Plan Aralık 2027'den önce biterse hesap yalnız bitiş tarihini Aralık 2027 yapar (`plan2027`). Öteki ayarlar aynı
  kalır. Sayfa bunu sayfa notunda yazar (`PlanDurumuNotu`).
- Senaryo Aralık 2026'dan sonra başlarsa gelir öngörüsü varsayılan ayarları kullanır. Çünkü hesap Aralık 2026 sonundaki
  satıcı sayısıyla başlar. Sayfa bunu da yazar.
- Senaryo 2027'den sonra başlarsa 2027 geliri 0 ₺ sayılır. İstihdam v2 bu durumda oran yazmaz. Uyarı kutusu gelirin
  oluşmadığını yazar.
- 2027 bütçesinin Meta kalemi kaydedilen başlangıç ayından başlar. Nakit akışı sayfası da aynı kuralı kullanır. Önceki
  aylar 0 ₺ sayılır. Bütçedeki yatırım cümlesi kaydedilen yatırım tutarını yazar.
- `istihdamV2.json` içindeki gelir varsayılan ayarların sonucudur. `tests/plan-geliri.spec.ts` iki değerin aynı kaldığını
  denetler. Varsayılan ayar değişirse veri dosyası da güncellenmelidir.
- İstihdam v2 uyarı kutusu oranları yeni gelirle yazar (`dikkatOf`). Yatırım tutarı “Parametreler” sayfasından gelir.
  En düşük oran %85'in altına inerse “şirket zarar eder” cümlesi yazılmaz. Çünkü reklam, prim, ofis ve yazılım giderleri
  bu sayfada hesaplanmaz. Bu durumda kutu okuru “2027 bütçesi” sayfasına yönlendirir.

## Ortak sayı biçimi (kullanıcı kararı 14 Kasım 2026)

- Bütün sayı, para ve yüzde metinleri `src/lib/format.ts` işlevlerinden geçer. Örneğin eksi yarım tutar her sayfada
  aynı yuvarlanır ve “-0 ₺” yazılmaz.
- Başka dosyada `new Intl.NumberFormat(` ve sayının `toLocaleString(` biçimi kullanılmaz. `tests/bicim-ortak.spec.ts`
  bunu denetler. Tarih için `Intl.DateTimeFormat` ya da `src/lib/dates.ts` kullanılır.
- Metindeki sayı da bu işlevlerden geçer. Örneğin `ayda ${num(p.subscriptionEur)} €` yazılır, `ayda ${p.subscriptionEur} €`
  yazılmaz. Biçimsiz yazımda ondalıklı ayar “399.25 €” görünür. Binlik ayırıcı da kaybolur, örneğin “1000” yazılır.
- `tests/sayi-yazimi.spec.ts` iki denetim yapar. Kaynak denetimi biçimsiz ayar değerini ve birime bitişik biçimsiz sayıyı
  arar. Sayfa denetimi ayarları ondalıklı değerlerle kaydeder. Sonra sayfa metninde noktalı ondalık ve binlik ayırıcısız
  sayı arar. Bilinçli istisnanın satırına `// sayi-yazimi: atla` yazılır.
- Dışarıdan gelen zaman `tarihSaat` ile yazılır (`src/lib/dates.ts`). Değer okunamazsa işlev `null` döner. Sayfa zamanı
  yazmaz, hata da atmaz. Örneğin Sheets yanıtındaki hesap zamanı bozuk gelebilir.
- Ondalık hanesi seçilen biçim için `sayiBicimi(n)`, `yuzdeBicimi(n)` ve `sabitOndalikBicimi(n)` vardır. Bu işlevler tek
  bağımsız değişkenli bir biçimleyici döndürür. Bu yüzden `.map(...)` içinde güvenle kullanılır.
- Öteki ortak biçimler `tl`, `tlBitisik`, `tlExact`, `int`, `num`, `pct`, `times`, `milyon` ve `avro` işlevleridir.
  `tlBitisik` sayı ile ₺ arasına bölünmeyen boşluk koyar. Dar hücrede “₺” alt satıra düşmez.

## Menüde yeni öğe işareti (kullanıcı isteği 2026-11-12)

- Yeni bir menü öğesinin noktası yeşil olur ve yavaşça yanıp söner. Böylece kullanıcı öğenin yeni olduğunu anlar.
- Öğeyi yeni yapmak için `src/data/icerik.ts` kaydına `yeni: true` yazın. Öğe artık yeni sayılmayınca alanı silin.
- İşaret geniş ekran menüsünde ve dar ekran çekmecesinde aynıdır. Öğenin metni değişmez.
- Ekran okuyucu noktayı “Yeni” diye okur. Renk `--new-mark` tokenından gelir.
- Nokta hareket azaltma tercihinde yanıp sönmez, yeşil kalır.
- Nokta yalnız menü açıkken görünür. Menü kapanınca yanıp sönme de durur.
- `tests/yeni-isaret.spec.ts` bu davranışı iki temada ve 3:1 karşıtlıkla denetler.

## Değer önerisinden eklenen hizmetler (kullanıcı isteği 16 Kasım 2026 Pazartesi)

- Değer önerisindeki bazı sözler Hizmetler sayfasında yoktu. Bu sözler hizmet haritasına yedi yeni satır olarak eklendi.
- Satırlar `hizmetler.ts → hizmetHaritasi()` içindedir. Her satırda `eklendi: true` ve `sozden` listesi vardır.
- Canlı paket verisi bu hizmetleri sunmaz. Bu yüzden her söz “Planlanan” hapıyla görünür. Ücretsiz alanı boştur.
- Her söz değer önerisindeki kartına bağlanır (`/deger-onerisi/#oneri-N`). En güçlü sözden gelen söz `#en-guclu` adresine gider.
- Sözleşme (29) ve yol haritası (40) hizmet değildir. Bu iki söz eklenmedi.
- Eklenen satır “16 Kasım’da eklendi” hapını taşır. Hap ortak `YeniHap` bileşenidir (`ui.tsx`, `.chip.yeni-hap`).
- Hapın büyük noktası menüdeki yeni öğe noktasıyla aynı döngüyle yanıp söner. İkisi aynı `yeni-nokta` animasyonunu kullanır.
- Nokta boş içerikli sözde öğedir. Ekran okuyucu noktayı okumaz. Hareket azaltma tercihinde nokta durur.
- Satır artık yeni sayılmayınca `eklendi` alanını silin. Hap da kalkar.
- `tests/hizmet-ekleri.spec.ts` veriyi, hapı, noktayı ve iki temayı denetler.

## Projeye göre çalışma rehberleri

- Menüde tek “Çalışma rehberleri” bağlantısı bulunur. Ana adres `/politikalar/` olur.
- iStoc ve Segika ayrı proje sekmeleridir. Her projede mevcut beş rol bulunur.
  Toplam on içerik ayrı yazılır. Yeni kişi hikâyesi eklenmez.
- `?proje=segika&rol=cozum` gibi sorgular seçimi paylaşır.
  Proje değişince rol korunur. Geri dönüş ve yenileme aynı seçimi açar.
  Eski beş rol adresi aynı rolün iStoc sekmesine yönelir.
- Her rehber görev, koşullu iş sırası, hedef kitle, kazanç, sorun ve anlaşma bölümlerini taşır.
  Açık kararlar ve çalışma önerileri kabul edilmiş sözleşme sayılmaz.
- Hesap kaynağı `src/data/politikalar/hesap.ts` dosyasıdır.
  Hesaplar seçilen projenin ortak persona parametrelerinden türetilir.
  Birinci sürüm ana örnektir. İkinci sürüm ayrı bölümde karşılaştırılır.
  Birinci sürümdeki alan değişiklikleri rehbere yansır. İmzalanmış anlaşma kendiliğinden değişmez.
  Eski kişisel tarayıcı kaydı ortak tabloya aktarılmaz.
  Genel planın personel ve bütçe değerleri satış hesaplarıyla karıştırılmaz.
- Zaman çizelgesi geçmiş adımları, etkin adımı ve "Sonraki olası adımlar" listesini gösterir.
  Etkin adımda önce "Bu adımda yapılacaklar", sonra soru gelir. Okur önce işi okur, sonra sonucu yanıtlar.
  Sorumlu bilgisi tam cümledir: "Bu adımı finans sorumlusu yürütür." Atanmamış görev ayrıca söylenir.
  Adımı okur yapıyorsa veride `sorumlu: 'Siz'` yazılır. Birlikte yapılan işte `'Siz ve <görev>'` yazılır.
- "Açık konuları, riskleri ve fırsatları görün" bölümü tek tıkla açılır.
  Bu bölüm fırsatları, açık konuları, gözden kaçabilecek sorunları ve sorun çözme adımlarını gösterir.
  Her rehberde 3 ile 5 arası ticari fırsat (`firsatlar`) bulunur. Fırsat fiyat, indirim veya ücretsiz süre sözü içermez.
  Ana program dışındaki her programın kendi hedef kitlesi (`programKitleleri`) vardır.
  `tests/politika-icerik.spec.ts` bu kuralları ve fiyat kuralını denetler.
- `PolitikaSekmeleriPage.tsx` sekmeleri ve adresi yönetir.
  `PolitikaAkisi.tsx` mevcut işi ve önceki yanıtları gösterir.
  `politikaAkislari` içindeki on dosya koşullu adımları üretir.
  `PolitikaPage.tsx` istenince açılan kapsamlı belgeyi gösterir.
  Yalnız seçilen içerik yüklenir. Diğer içerikler seçim yapılınca yüklenir.
  Yükleme hatası ve bekleme durumu görünürdür. Eski proje içeriği yeni seçimde gösterilmez.
- Ayrıntı parçası (`PolitikaAkisAyrinti`) ve belge verisi `src/lib/parcaYukleme.ts → useParca` ile yüklenir (7 Aralık 2026).
  Bazı tarayıcılar başarısız modül yüklemesini sayfa açıkken önbellekte tutar. Chromium’da bu davranış
  `ModuleMapDoNotCacheFailedFetch` özelliğine bağlıdır. Bu özellik kapalıysa aynı adresi yeniden `import()` etmek hep başarısız olur.
  Bu yüzden “Ayrıntıları yeniden yükle” önce yerinde dener. O da başarısız olursa sunucuya `HEAD` isteği gider.
  Sunucuya ulaşılırsa açık bölüm `sessionStorage` kaydına (`turksab-rehber-acik-bolum-v1`) yazılır ve sayfa yeniden açılır.
  Yanıtlar zaten bu cihazda saklıdır. Sunucuya ulaşılamazsa sayfa olduğu gibi kalır ve hata görünür.
  Test: `politika-akis.spec.ts → ayrıntı yeniden denemede de gelmezse…`. Elle doğrulama için Chromium
  `--disable-features=ModuleMapDoNotCacheFailedFetch` ile başlatılır. Bu durumda iki ayrıntı testi de geçmelidir.
- `politikalar.css`, `pol-` önekini ve ortak semantik tokenları kullanır.
  Rol sekmeleri kendi alanında yatay kayar. Metin küçültülmez.
  Mantine sekmeleri ve açılan bölümler merkezi klavye odağını korur.
  Hareket iki yönde ortak süre ve eğri kullanır. Hareket azaltma tercihi korunur.
- İçerik ve hesap verisi Astro ada özelliklerine yazılmaz.
  Giriş öncesi HTML yalnız mevcut giriş formunu taşır.
- Kontrol: `npm run check`, `npm run build` ve `npm test`.
  Hedefli kontrol: `npx playwright test tests/politikalar.spec.ts tests/politika-sekmeler.spec.ts`.
  Bu testler hesapları, koşulları, sekmeleri, adresleri ve tek menü bağlantısını denetler.
  Ağ yüklemesi, hata durumu, klavye, yön değişimi ve dar ekranlar da kapsamdadır.
- Bu makinede Firefox açık kullanıcı isteği olmadan çalıştırılmaz.
  Varsayılan testler Chromium ve WebKit kullanır.
  WebKit sonucu gerçek Safari veya fiziksel cihaz sonucu sayılmaz.

## İş ortaklığı tanıtım dosyaları

- Rehber sayfası her projenin üç tanıtım dosyasını tek tıkla indirtir.
  Bölüm rol sekmelerinin altında, rehberin üstündedir. Bölüm dört rol sekmesinde de aynıdır.
- Dosyalar `public/indir/<proje>/` klasöründe durur. Kaynakları `brosur/<proje>/` klasöründedir.
  Adlar sabittir: `<proje>-is-ortakligi-sunum.pptx`, `<proje>-is-ortakligi-el-kitapcigi.pdf`, `<proje>-is-ortakligi-gorsel-sunum.pdf`.
- Tek liste `src/data/politikalar/indirilecekler.ts` dosyasıdır. Bölüm `src/components/TanitimDosyalari.tsx` dosyasıdır.
  Bağlantı gerçek `<a href download>` öğesidir. Adres `import.meta.env.BASE_URL` ile kurulur.
- `tests/politika-indirme.spec.ts` bağlantıları, proje değişimini, klavyeyi ve 320 px görünümü denetler.
  Aynı test listedeki her dosyanın `public/` altında olduğunu da denetler. Dosya eksikse test düşer.
- Kullanıcı 30 Kasım 2026 Pazartesi günü beşinci sekmeyi istedi. Sekmenin adı "CRM masası" olur.
  CRM masası sekmesinde rehber yoktur. Sekme yalnız indirme bölümlerini gösterir.
- Her sekmede "Onboarding eğitim dosyaları" bölümü de vardır. Bölüm iki dosya indirtir: el kitapçığı ve sunum.
  Çözüm ortağı, mevcut müşteri ve marka elçisi iş ortakları belgesini indirir.
  Kadrolu uzman satış uzmanı belgesini indirir. CRM masası kendi belgesini indirir.
  Liste `onboardingDosyalari` adıyla aynı dosyadadır. Bölüm `src/components/OnboardingDosyalari.tsx` dosyasıdır.
  `tests/politika-onboarding-indirme.spec.ts` bu bağlantıları denetler.
- 3 Aralık 2026 Perşembe günü (AJA-6956) iki bölüm persona başına oldu. Her proje ve personanın beş dosyası vardır.
  "Tanıtım dosyaları" bölümü üç dosya indirtir: tanıtım sunumu (PPTX), tanıtım kılavuzu (PDF, A4 dikey) ve tanıtım sunumu (PDF, A4 yatay).
  "Onboarding eğitim dosyaları" bölümü iki dosya indirtir: onboarding el kitapçığı (PDF, A4 dikey) ve eğitim sunumu (PPTX).
  Adlar `<proje>-<persona>-tanitim-...` ve `<proje>-<persona>-onboarding-...` biçimindedir. Liste `tanitimDosyalari` ve `onboardingDosyalari` işlevleridir.
  50 dosyayı `brosur/onboarding/` klasöründe `npm run uret:persona` üretir. Metin `persona.mjs` dosyasında kurulur.
  Eski ortak dosyalar (`INDIRILECEKLER` ve eski onboarding dosyaları) yerinde kalır. Meta reklam planı eski kılavuza bağlantı verir.
- Kullanıcı 1 Aralık 2026 Salı günü her sekmeye "Reklam planı" bağlantısını istedi. Bağlantı rol sekmelerinin hemen altındadır.
  Bağlantı Meta reklam planını yeni sekmede açar. Sağında sağ üstü gösteren ok simgesi vardır.
  Her sekme kendi kampanyasına ve reklam setine gider. Eşleme `src/data/politikalar/reklamPlani.ts` dosyasındadır.
  Plan sitede `public/meta-reklam/` klasöründedir. Kaynağı `brosur/meta-reklam/` klasörüdür.
  Kaynak değişince `node brosur/meta-reklam/siteye-kopyala.mjs` komutunu çalıştırın. Public klasörü elle düzeltmeyin.
  Plan sayfası site kabuğunu taşımaz. Bu yüzden `tests/sayfa-gezgini.ts` onu `BAGIMSIZ_SAYFALAR` listesiyle gezmez.
  Plan herkese açıktır (kullanıcı kararı 8 Aralık 2026 Salı). Giriş kapısı testi onu `BROSURLER` listesiyle istisna sayar:
  giriş formu ve “giriş yapın” açıklaması aranmaz, ama bordro, kişi adı ve plan tutarı yine aranır ve bulunmamalıdır.
  Planın testi (`tests/meta-reklam-crm.spec.ts`) öteki sayfa testleri gibi ortak test kaydını kullanır.
  `tests/politika-reklam-plani.spec.ts` bağlantıları ve hedef setleri denetler.
- Segika seti 24 Kasım 2026 Salı günü 2. revizyonla yenilendi. Üç dosyada da 12 sayfa vardır.
  İlk sayfa fotoğraflı kapaktır. Fotoğrafın kaynağı ve lisansı `brosur/segika/README.md` dosyasındadır.
- Segika örnekleri 100 çalışan üzerinden kurulur. Aylık fiyatlar 6.250 TL, 5.400 TL ve 8.900 TL'dir.
  Bu fiyatlar kullanıcının kararıdır. `src/data/satisOrtakligi.ts` içindeki 25 çalışan fiyatları değişmedi.
- `brosur/segika` içinde `npm run uret` sonunda içerik denetimi çalışır. Denetim `denetim.mjs` dosyasındadır.
  Denetim yasak ve zorunlu ifadeleri, kapağı, sayfa sınırını ve yazı tiplerini gerçek çıktıdan okur.
  Denetim tek başına `npm run denetle` komutuyla da çalışır.

## Ortak persona parametreleri

- Google Sheets, iki projenin parametrelerini ayrı tutar.
  `personaFields.ts` alanların ve seçeneklerin tek kaynağıdır.
  Apps Script şeması bu dosyadan üretilir.
- `personaSync.ts` değişen alanı hemen sıraya alır.
  Aynı anda yalnız bir istek gönderilir. Yeni girişler bekleyen sırada korunur.
  Açık sayfa son yanıttan 2,5 saniye sonra tekrar okur.
  Bu süreye ağ ve Apps Script işlem süresi eklenir.
  Gizli sekme okuma yapmaz. Sekme açılınca tekrar okur.
- Başarılı sunucu yanıtı gelmeden kayıt tamamlandı denmez.
  Okuma başarısı, başarısız yazma uyarısını kaldırmaz.
  Yeniden deneme aynı işlem kimliğini kullanır.
  Aynı alan değişmişse kullanıcı kullanılacak değeri seçer.
  Bekleyen yazılar sekmeye özel depoda tutulur. Başka sekmenin okuması bu kuyruğu silemez.
  Sayfa yenilenince bekleyen işlem aynı kimlikle geri gelir.
- `Persona Ayarları` sekmesi ortak değerleri tutar.
  `Persona İşlemleri` sekmesi tamamlanmış işlem kimliklerini tutar.
  Kimlikler silinmez. Defter dolarsa yeni yazma reddedilir.
  OPEX sekmeleri ve dağıtımı bu servisten ayrıdır.
- Kullanıcı, geliştirme sırasında bağlantıyla düzenlemeyi kabul etti.
  Bu aşamada servis `development-public` erişimini kullanır.
  Anahtar ve kişisel kurulum dosyaları Git'e girmez.
- Servis, kullanıcının hesabındaki ayrı "Persona eşitleme" Apps Script projesinde çalışır.
  Web uygulaması adresi `src/lib/personaStore.ts` içindeki `PERSONA_ENDPOINT` alanındadır.
  Adres gizli değildir. Sahip, projenin Google iznini 12 Kasım 2026'da verdi.
  Canlı ölçüm, 12 Kasım 2026: yazma onayı yaklaşık 4 ile 9 saniye sürdü.
  Başka tarayıcı aynı değeri yaklaşık 4,5 saniyede gördü.
  Tablodaki elle değişiklik açık sayfada yaklaşık 3 saniyede göründü.
  Bu süreler ağa ve Google'a bağlıdır. Sıfır gecikme sözü verilmez.
- `Persona Ayarları` sekmesinin G sütunu "Nasıl yazılır?" notlarını taşır.
  Notlar `personaFields.ts` tanımlarından üretildi. Sunucu yalnız A ile F sütunlarını kullanır.
  Yeni alan eklenirse o satırın notunu da yazın.
- Sayfa açan her test `tests/fixtures/persona.ts` dosyasından içe aktarır.
  Bu fixture isteği ağa çıkmadan karşılar. Testler gerçek tabloya yazmaz.
  `tests/persona-isolation.spec.ts` bu kuralı bütün test dosyalarında denetler.
- Hesaplayıcının ikinci sürümü (`?surum=v2`) ayrı bir modeldir.
  Bu sürümün ayarları ortak kayda bağlı değildir. Ayarlar yalnız o tarayıcıda kalır.
- Yalnız akışın yapısını değiştiren parametre adım yanıtlarını sıfırlar.
  Örneğin katkı seviyesi gösterim adımını ekler veya kaldırır. Kur ise yalnız metindeki tutarı değiştirir ve ilerlemeyi silmez.
  Bu yanıtlar müşteri kaydı, imza veya ortak operasyon kaydı değildir.
  Yanıtlar okurun kendi cihazında (`localStorage`) saklanır. Sekme kapanınca ilerleme kaybolmaz.
- Sunucu kontrolü: `node --test apps-script/test-persona-sync.mjs`.
  Bu kontrol Pages iş akışında da çalışır.
  İstemci kontrolü: `npx playwright test tests/persona-sync.spec.ts`.
  Rehber kontrolü: `npx playwright test tests/politika-akis.spec.ts tests/politika-hesap.spec.ts`.
  Gerçek Sheets yazımı ayrıca canlı serviste doğrulanır.

## Kâğıttaki kazanç planı (kullanıcı kararı 16 Kasım 2026)

- Persona fark etmez. Herkes iş ortağıdır ve aynı koşullarla kazanır.
  Yalnız kadrolu uzman SGK'lı çalışandır. Kadrolu uzman maaş ve prim alır.
- Plan iki katkı türü taşır. Oranlar ciro üzerinden yüzdedir.
  - Yalnız tanıştıranın taban oranı %7'dir. Sonraki dört yılın oranları %5, %2, %2 ve %1'dir.
  - Satışı kapatanın taban oranı %15'tir. K1 10 puan, K2 7 puan, K3 5 puan ekler.
    Sonraki dört yılın oranları %10, %7, %5 ve %2'dir.
  Satışı kapatan ürünü de gösterir ve kurulumu da yapar. Eski “Ürünü de gösterir” seçeneği kalktı.
- Kâğıtta tanıştırma için 2. yılın oranı %2,5 yazar. Kullanıcının yazdığı metin %2 der. Sitede %2 kullanılır.
- K1, K2 ve K3 ciro eşikleri belirlenmedi. Eşik kutusu boş gelir. Boş eşikten sonraki kota uygulanmaz.
  Her katkı türünün K1, K2 ve K3 eşiği ayrıdır (kullanıcı kararı 17 Kasım 2026: “Varsayılanla kalsın”).
  Eşikler kendi sekmesindedir. Eski kayıttaki tek eşik listesi iki katkı türüne de geçer.
- Kadrolu uzmanın maaşı ayda 50.000 ₺ ile 60.000 ₺ arasıdır. Kota, maaşın %250'si kadar cirodur.
  Kullanıcı “%125” yazdı, örneği ise 50.000 ₺ maaşta 125.000 ₺ ciroydu. Varsayılan örneğe uyar. Prim oranı belirlenmedi.
- Kaynak `src/data/kazancPlani.ts`, görünüm `src/components/KazancPlaniBolumu.tsx` dosyasıdır.
  Bölüm `/politikalar/` sayfasında her rol sekmesinde iş sırasının altındadır. Her oran değiştirilebilir sayı kutusudur.
  İki katkı türü sekmedir (kullanıcı kararı 17 Kasım 2026). “Yalnız tanıştırırsanız” sekmesi açık gelir.
  Bir sekme açıkken öteki sekmenin içeriği görünmez. Sekmeler sitedeki `pol-sekme` sekmeleriyle aynıdır.
  Değerler proje başına yalnız okurun tarayıcısında saklanır (`turksab-kazanc-plani-v1-<proje>`). Ortak Sheets kaydına gitmez.
  `planliAyar` planı rehberin eski hesap ayarına uygular. Ortak kayıttaki eski oranlar rehberde kullanılmaz.
- `/satis-ortakligi/` sayfası yayında kalır ama geçersizdir. En üstte “BU SAYFA ARTIK GEÇERSİZDİR” uyarısı durur.
  Sayfanın bütün yazısı gri ve üstü çizilidir (`.sayfa-gecersiz`, `global.css`).
- Bu kuralları `tests/kazanc-plani.spec.ts` ve `tests/satis-ortakligi-arsiv.spec.ts` denetler.
- Rehberde belge adımları sorulmaz (kullanıcı kararı 16 Kasım 2026: “yalnız belge adımları”).
  Çıkan adımlar yazılı anlaşma, görev tanımı ve prim eki ile yazılı ödül koşulu adımlarıdır.
  Bu adımlar her iki projede ve bütün rollerde çıkar. Satış adımları kalır.
  `motor.ts → belgeAdimlariniCikar` adımı çıkarır. Bu adıma giden yanıt, adımın sonraki adımına bağlanır.
  Adım metinleri dosyada durur. Kullanıcı isterse adımlar kolayca geri gelir.
  Bu kuralı `tests/politika-belge-adimi.spec.ts` denetler.
- Tanıştıran ile satışı kapatan farklı kişi olabilir (kullanıcı kararı 17 Kasım 2026).
  Tanıştırma varsayılan olarak 6 ay geçerlidir. Süre düğme grubuyla 1, 2, 3, 4, 5, 6, 8, 10 veya 12 ay seçilir.
  Sayfa yalnız “Tanıştırma CRM'e kaydedilir.” der. Kayıt olmazsa ne olacağını sayfa söylemez.
  Pay bölüşmesi sabit değildir. Yönetici üç soruyu ayrı seçer: ilk satış, sonraki 4 yıl ve kota artışı.
  Her soruda varsayılan “Ahmet'in payı Mehmet'in payından düşülür” seçeneğidir. Bu seçenek şirketi zarardan korur.
  Öbür seçenek “Şirket ikisine de tam öder” seçeneğidir. 100.000 ₺ satışta toplam 15.000 ₺ yerine 22.000 ₺ olur.
  Hesap `kazancPlani.ts → paylasim` işlevindedir.
- Plandaki her değişken değerin yanında “Kalıcı kural” kutusu vardır. Liste `kazancPlani.ts → kuralListesi` işlevindedir.
  “Kalıcı kuralları JSON olarak al” düğmesi işaretli değerlerden JSON üretir (`kaliciJson`). JSON sunucuya gitmez.
  Kullanıcı JSON'u verince her `id` için seçenek kaldırılır ve değer sabit metin olarak yazılır. Bu adım henüz yapılmadı.
- Rehberde her sorunun altında “Ne olduğunu seçin. Sayfa size sonraki adımı gösterir.” açıklaması vardır (kullanıcı kararı 17 Kasım 2026).
  Her cevap kutusunun altında seçimin sonucunu söyleyen satır vardır. Satır, akış verisindeki türden üretilir (`motor.ts → sonucSatiri`).
  Akışlardaki sorular ve cevaplar sadeleşti. Cevap, kişinin gördüğünü ya da duyduğunu anlatır. Zor terim, adımın ilk maddesinde açıklanır.
  Zor kelimelerin açıklaması veride ayrı alandadır (`terimler`). Ekranda “Bu adımdaki kelimeler” bölümünde görünür.
  Bu bölüm numaralı iş listesinin üstündedir. Kenarlıksızdır, yüzey tonuyla ayrılır. İş listesinde tanım cümlesi durmaz.
  Bunu `tests/politika-akis.spec.ts` denetler.
- Kadrolu uzmanın maaş kotası net maaşın 2 katıdır (kullanıcı kararı 20 Kasım 2026). 50.000 ₺ maaşta kota 100.000 ₺ olur.
- iStoc kadrolu uzmanın kotaları ayda satılan yıllık paket sayısıdır (kullanıcı kararı 20 Kasım 2026).
  4 paket ve altında prim yoktur. 5 paket ve üstü %5, 8 paket ve üstü %7, 12 paket ve üstü %10 olur.
  Ulaşılan kademenin oranı satılan bütün paketlerin tutarına uygulanır. Paket bedeli yıllık paket bedelidir.
  Bu kural eski “kota üstü prim” hesabının yerine geçer. Segika kadrolu uzman kota üstü prim almaya devam eder.
  Segika primi kotayı aşan cironun %10'udur (kullanıcı kararı 20 Kasım 2026).
  Hesap `kazancPlani.ts → paketPrimi` işlevindedir. Bunu `tests/kazanc-plani.spec.ts` denetler.
- 20 Kasım 2026 kararları. Kullanıcı kapsamı netleştirdi: bugünkü prim kuralları yalnız iStoc'un SGK'lı, maaşlı çalışanı içindir.
  İş ortaklarının kazanç planı ve rehberleri değişmedi. Segika değişmedi.
  - iStoc kadrolu uzmanın prim kuralları `kazancPlani.ts → KADROLU_PRIM_KURALLARI` listesindedir.
    Kurallar kadrolu sekmesinin “Prim kuralları” kartında ve belgenin ödeme bölümünde görünür.
    Ciro, satılan müşterilerin o ay ödediği paket bedellerinin KDV hariç toplamıdır. Kurulum ücreti ciroya girmez.
    Aylık pakette prim her ay ödenir, en çok 12 ay sürer. Yıllık pakette bedelin tamamı satış ayına yazılır, prim bir kerede ödenir.
    Yıllık yenilemede 13. ile 24. ay arası %10 prim verilir. 25. aydan sonra prim yoktur.
    Yalnız tanıştıran, ilk 3 aydaki ödemelerden prim alır. Koruma 90 gündür. Müşteri ayrılırsa prim durur, ödenmiş prim geri istenmez.
    Yalnız tanıştıranın prim oranı %7'dir (kullanıcı kararı 21 Kasım 2026 Cumartesi). Oran `KADROLU_TANISTIRMA_ORANI` sabitindedir.
    Kural metninde bir örnek vardır: ilk 3 ayda 30.000 ₺ ödeme 2.100 ₺ prim eder. Bunu `tests/politika-acik-kararlar.spec.ts` denetler.
    Paket kademesinde aylık ve yıllık paketler birlikte sayılır (kullanıcı kararı 20 Kasım 2026). Hesap `paketPrimi` işlevindedir.
    Aylık paketin bedeli o ayın bedelidir. Aylık paketin primi 12 aya kadar her ay yeniden ödenir.
    Aylık paketin oranı 12 ay boyunca satış ayındaki oranla aynı kalır (kullanıcı kararı 21 Kasım 2026 Cumartesi).
    Örneğin Ocak'ta 8 paket satılır ve oran %7 olur. Şubat'ta 2 paket satılsa da Ocak'ın aylık paketi %7 prim alır.
    Kural `kazancPlani.ts → AYLIK_PAKET_ORAN_KURALI` sabitindedir. Bunu `tests/politika-acik-kararlar.spec.ts` denetler.
  - iStoc kadrolu uzman SGK'lı saha satış uzmanıdır. Yalnız paket kademesi primini alır.
    Temsilci ağı (MLM) ayrı süreçtir. “Saha personeli” ve “Ekip lideri” programları rehberde görünmez (`REHBER_DISI_PROGRAMLAR`).
  - iStoc çözüm ortağı ve marka elçisi belgesinde ikinci hesap sürümü gösterilmez. Ağ kademesi bu sürümdedir.
  - iStoc mevcut müşterisi nakit pay almaz, ücretsiz kullanım kazanır. Bu sekmede kazanç planı görünmez.
  - Segika için iki karar alındı. Segika kadrolu uzman, kotayı aşan cironun %10'unu prim alır. Rehber bu oranı plandan alır.
    Segika “Tek seferlik tavsiye ödülü” istisna olarak kalır. Ödül nakit değildir, Segika panelinde ek kullanım hakkıdır.
    Ek kullanım hakkının değeri, eski komisyon tutarı kadar gösterilir. Bu, kullanıcının sözünden çıkarılan yorumdur.
  - iStoc'un üç iş ortaklığı programına (satıcı geliştirme, bölge temsilcisi, talep toplayıcı) dokunulmadı. Kullanıcı “Şimdilik dokunma” dedi.
  Tarayıcı kaydı anahtarı `turksab-kazanc-plani-v7-<proje>` oldu. Bunu `tests/kazanc-plani.spec.ts` denetler.
- Açık kalan kararlar (kullanıcı kararları 20 Kasım 2026 Cuma). Kullanıcı kapsamı seçti. Kararlar yalnız iStoc içindir. Segika değişmedi.
  - Ayrı çalışma programları değişmedi. iStoc'un üç iş ortaklığı programı için kullanıcı “Şimdilik dokunma” dedi.
    Segika'nın programları bu kararların kapsamı dışındadır.
  - Kurulumu satışı kapatan kişi yapar. Kurulum, işletmenin hesabını açmak ve ürünlerini yüklemektir. Satışı kapatan ilk eğitimi de verir.
    Yalnız tanıştırılan satışta satışı ve kurulumu şirket yapar. Kurulumdan sonraki desteği her durumda şirket verir.
    Bu kural iStoc çözüm ortağı ve marka elçisi akışında (`kurulumAdimi`, elçi `kurulum` adımı) ve belgesindedir.
    Kadrolu uzman kazanç planının dışındadır. Kadrolu rehberinde kurulumu yine kurulum ekibi yapar.
  - Tavsiyeyle gelen yeni müşterinin 1 ay ücretsiz kullanımı kalır. Kullanıcıya göre bu bir çelişki değildir.
    Bu, tavsiyeyi teşvik eden bir pazarlama ödülüdür. “Fiyat herkes için aynıdır” cümlesi değişmedi.
  - iStoc kadrolu uzman ve mevcut müşteri belgesinde “İkinci hesap sürümü seçilirse” bölümü kalır, geçersiz diye işaretlenir.
    Bölümün başında “Bu hesap artık geçerli değildir.” yazar. Eski hesap gri ve üstü çizilidir (`.pol-gecersiz`, `politikalar.css`).
    Karar `hesap.ts → ikinciSurumGecersiz` işlevindedir. İkinci sürümü geçerli gibi anlatan cümleler kaldırıldı.
  - iStoc'ta ilk 12 ayın her birinde aylık ciro en az K1 kotası kadar olmalıdır. K1 kotasını tek ay geçmek yetmez.
    Tek bir ay K1 kotasının altında kalırsa kişi 13. aydan sonra pay almaz. Metin `kazancPlani.ts → kotaKurali` işlevindedir.
    Örnek hesap her ay aynı ciroyu varsayar. Bu yüzden hesap değişmedi. Segika eski K1 metnini kullanır.
  - Bu kararları `tests/politika-acik-kararlar.spec.ts` denetler.
- “Öncü ortak” rolü ve bütün içeriği `/politikalar/` sayfasından kalktı (kullanıcı kararı 17 Kasım 2026).
  Karar iStoc ve Segika için geçerlidir. Sayfada dört rol sekmesi vardır. İlk rol “Kadrolu uzman” rolüdür.
  `rol=oncu` ve `/politikalar/oncu/` adresleri ilk rolü açar. Öncü akış dosyaları veride durur ama sayfa onları yüklemez.
  Başka sayfalardaki öncü ortak metinleri değişmedi. Bu kuralı `tests/politika-sekmeler.spec.ts` denetler.

## E-posta hazırlama sayfası: Thoptan ve iStoc (kullanıcı kararı 23 Aralık 2026 Çarşamba)

- Adres `/mailing/` adresidir. Sayfa Segika sitesindeki `/mailing` sayfasının kopyasıdır. Yalnız içerik değişti.
- Sayfa e-posta göndermez. Kullanıcı alanları doldurur, önizlemeye bakar ve e-postayı kopyalar.
- Dosyalar şunlardır: `src/pages/mailing.astro`, `src/scripts/mailing.ts`, `src/data/mailing.ts` ve `src/lib/mailingSablonu.ts`.
- Sayfa React adası değildir. Sayfa `AppFrame` kullanmaz ve giriş istemez. Sayfa plan verisi taşımaz.
- Sayfa menüde yer almaz. İçerik kaydında `gizli` işaretlidir. Arama motorlarına kapalıdır.
- Sabit bilgiler kullanıcının sözüdür. istoc.com küresel platformdur. thoptan.com ulusal platformdur.
  Thoptan okuru istoc.com ağına bağlar. Slogan aynen “connect to istoc.com” yazılır.
- Kart cümleleri `brosur/istoc/metin.md` dosyasından ve istoc.com kaynak cümlelerinden gelir.
  Bu sayfaya kaynağı olmayan sayı, fiyat, tarih ya da söz yazılmaz.
- E-postanın renkleri Thoptan tanıtım setinin renkleridir (`brosur/istoc/tokenlar.mjs`). Sayfanın kendisi bu sitenin tokenlarını kullanır.
- Stiller sayfanın içindeki `<style>` bloğundadır. Önek `ml__` önekidir.
- Kullanıcı bu sayfa için test istemedi. Sayfanın testi yoktur. Test dosyalarına dokunulmadı.
  Yerel testler çalışırsa yeni sayfa bazı ortak denetimlerde hata verebilir. Örneğin `tests/ui.spec.ts → GRAFIKSIZ` listesi bu sayfayı içermez.
