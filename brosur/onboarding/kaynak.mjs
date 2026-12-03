// Onboarding belgelerinin bütün metni. Metin sitedeki kaynak dosyalardan okunur, burada yeniden yazılmaz.
// Kaynaklar:
//   src/data/politikalar/<proje>/<rol>.ts  → iş ortağı ve kadrolu satış uzmanı rehberleri
//   src/data/roles.ts                      → pazarlama CRM masası görevleri (pazarlamaci ve segika rolleri)
//   src/data/onboarding.ts                 → iStoc CRM masasının yeni kayıt adımları
// Kullanıcı kararları, 30 Kasım 2026 Pazartesi:
//   - Segika belgeleri ile iStoc belgeleri ayrıdır. Bir belgede öteki projenin metni bulunmaz.
//   - Kadrolu satış uzmanı ve CRM masası çalışanı SGK'lıdır. Öteki roller iş ortaklığı programındandır.
//   - Hafta içi 08:30 ile 18:30 arası, cumartesi 08:30 ile 13:30 arası çalışılır. Resmi tatiller tatildir.
//   - İş ortağı belgeleri dört ortak türünü anlatır.
// Kaynaktan ayrılan her yer `DUZELTMELER` içinde gerekçesiyle yazılıdır. Bulunamayan düzeltme üretimi durdurur.
import { register } from 'node:module';
import { resolve } from 'node:path';

register('./ts-yukleyici.mjs', import.meta.url);

const KOK = resolve(import.meta.dirname, '../..');
const VERI = resolve(KOK, 'src/data');
export const yukle = (yol) => import(resolve(VERI, yol));

export const TARIH = '30 Kasım 2026 Pazartesi';
export const MARKA = { segika: 'Segika', istoc: 'iStoc' };
/** İş ortaklığı kazanç belgesinin sitedeki adı (src/data/politikalar/indirilecekler.ts). */
const KAZANC_BELGESI = { segika: 'Segika iş ortaklığı el kitapçığı', istoc: 'Thoptan iş ortaklığı kılavuzu' };

/** Kadrolu personelin çalışma düzeni. Kullanıcı kararı, 30 Kasım 2026 Pazartesi. */
export const CALISMA_DUZENI = [
  'Şirket sizi kadrolu ve SGK’lı çalıştırır. SGK, Sosyal Güvenlik Kurumu demektir.',
  'Hafta içi işe 08:30’da başlarsınız. İşiniz 18:30’da biter.',
  'Cumartesi 08:30’dan 13:30’a kadar çalışırsınız.',
  'Yasayla belirlenen resmi tatiller tatil olarak uygulanır.',
  'Yıllık izninizi ve yan haklarınızı iş sözleşmeniz belirler.',
];

const ORTAK_SIRASI = ['oncu', 'cozum', 'tavsiye', 'elci'];

/** Bir dizide `eski` ile başlayan tek satırı bulur. Bulamazsa üretimi durdurur. */
function satirBul(dizi, eski, yer) {
  const i = dizi.findIndex((s) => s.startsWith(eski));
  if (i < 0) throw new Error(`Düzeltilecek satır bulunamadı (${yer}): ${eski}`);
  return i;
}
const cikar = (dizi, eski, yer) => { dizi.splice(satirBul(dizi, eski, yer), 1); };
const degistir = (dizi, eski, yeni, yer) => { dizi.splice(satirBul(dizi, eski, yer), 1, ...[yeni].flat()); };
const adim = (pol, baslik) => {
  const a = [...pol.adimlar, ...pol.anlasma].find((x) => x.baslik === baslik);
  if (!a) throw new Error(`Adım bulunamadı (${pol.proje}/${pol.id}): ${baslik}`);
  return a;
};

/**
 * Sitedeki rehber metninden ayrılan yerler. Her düzeltmenin nedeni yanında yazılıdır.
 * Site metni bu görevde değişmedi.
 */
async function duzelt(pol) {
  const yer = `${pol.proje}/${pol.id}`;
  if (pol.id === 'kadrolu') {
    // Çalışma saatleri artık belgede yazılıdır (kullanıcı kararı, 30 Kasım 2026). İzin ve yan haklar `CALISMA_DUZENI` içindedir.
    cikar(pol.sinir, 'Çalışma saatleri, izinler ve yan haklar bu rehberde belirlenmez.', yer);
  }
  if (yer === 'segika/cozum') {
    // Site metni "Kazanç nasıl hesaplanır?" bölümüne atıf yapar. Bu belgede o bölüm yoktur. Saat Segika broşüründen gelir.
    const { EGITIM } = await import(resolve(KOK, 'brosur/segika/icerik.mjs'));
    const a = pol.adimlar.find((x) => x.metin.some((s) => s.includes('“Kazanç nasıl hesaplanır?” bölümünde yazar')));
    if (!a) throw new Error(`Düzeltilecek satır bulunamadı (${yer}): eğitim saati`);
    degistir(a.metin, 'Şirket size ve destek personelinize her yıl ücretsiz program eğitimi verir.', `Şirket size ve destek personelinize her yıl ${EGITIM.ucretsizSaat} saat ücretsiz program eğitimi verir.`, yer);
  }
  if (yer === 'segika/tavsiye') {
    // Atıf yapılan "İkinci hesap sürümü seçilirse" bölümü bu belgede yoktur. Atıf cümlesi çıktı.
    const a = adim(pol, 'Ödül koşulunu kontrol edin');
    degistir(a.metin, 'İkinci sürüm seçildiyse', 'İkinci sürüm seçildiyse şirket ödemeyi tavsiyeden sonraki belirli bir süre içinde almalıdır.', yer);
  }
  if (yer === 'istoc/tavsiye') {
    // Kullanıcı kararı, 25 Kasım 2026 Çarşamba: mevcut müşterinin ödülü %15 indirimdir. Eski "ücretsiz kullanım" ödülü kalktı.
    // Değerler Thoptan broşürünün veri dosyasından gelir (brosur/istoc/veri.mjs).
    const { tavsiye, fiyat } = await import(resolve(KOK, 'brosur/istoc/veri.mjs'));
    const yuzde = (x) => `%${Math.round(x * 100)}`;
    const ornek = (fiyat.basicYilEur * tavsiye.indirimOrani).toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    degistir(pol.sinir, 'Ödül ücretsiz iStoc kullanımıdır.', 'Ödül nakit değildir. Ödül iStoc bedelinden indirimdir.', yer);
    adim(pol, 'Ödül koşulunu kontrol edin').metin = [
      `Her uygun tavsiye size yıllık bedelinizden ${yuzde(tavsiye.indirimOrani)} indirim kazandırır. ${fiyat.basicYilEur.toLocaleString('tr-TR')} € yıllık bedelin ${yuzde(tavsiye.indirimOrani)}’i ${ornek} € eder.`,
      `Tavsiye ettiğiniz yeni müşteri de ilk yılında ${yuzde(tavsiye.yeniIndirimOrani)} indirim alır.`,
      `Yılda en çok ${tavsiye.sinir} uygun tavsiye sayılır.`,
      'Yeni müşteri aylık ya da yıllık paket alabilir.',
      'Yeni müşteri ödemesini yapmazsa tavsiye uygun sayılmaz.',
      'Yeni müşteri iStoc’u 60 gün kullanmaya devam etmelidir. Müşteri sorumlusu 60 günün hangi tarihten sayılacağını yazar.',
    ];
    // Bu iki anlaşma maddesi eski ücretsiz kullanım ödülünü anlatır. Yeni ödül için yazılı kural yok. Maddeler çıktı.
    for (const b of ['Ücretsiz kullanım', 'Vergi ve fatura']) {
      const i = pol.anlasma.findIndex((x) => x.baslik === b);
      if (i < 0) throw new Error(`Anlaşma maddesi bulunamadı (${yer}): ${b}`);
      pol.anlasma.splice(i, 1);
    }
  }
  return pol;
}

export const politika = async (proje, id) => duzelt(structuredClone((await yukle(`politikalar/${proje}/${id}.ts`)).politika));

// Blok türleri: p (paragraflar), madde, adimlar, kitle, sorun, gorev, harita, asama, durumlar, not.
export const p = (...metin) => ({ t: 'p', metin: metin.flat() });

/** Bir rehberin "işiniz" ve "iş akışı" bölümleri. Başlıklar sitedeki rehber sayfasıyla aynıdır. */
export function rehberBolumleri(pol, { kadrolu, marka, kazancBelgesi = KAZANC_BELGESI[marka] }) {
  const b = [
    { baslik: 'Bu iş nedir?', bloklar: [p(pol.iliski), p(pol.amac)] },
    { baslik: 'Bu işte sizden ne bekleniyor?', bloklar: [{ t: 'madde', metin: pol.gorev }] },
    { baslik: 'Yetkinizin sınırı', bloklar: [{ t: 'madde', metin: pol.sinir }] },
  ];
  if (kadrolu) b.push({ baslik: 'Çalışma düzeniniz', bloklar: [{ t: 'madde', metin: CALISMA_DUZENI }] });
  b.push({ baslik: 'İş adımları nelerdir?', bloklar: [{ t: 'adimlar', items: pol.adimlar }] });
  b.push({
    baslik: 'Kiminle görüşeceksiniz?',
    bloklar: [p('Aşağıdaki işletmeler örnek hedef kitlelerdir. Hazır müşteri veya alınmış iletişim izni değildir.'), { t: 'kitle', items: pol.kitleler }],
  });
  if (pol.ortakBulma?.length) b.push({ baslik: 'Yeni ortak adaylarını nasıl bulursunuz?', bloklar: [{ t: 'madde', metin: pol.ortakBulma }] });
  if (!kadrolu) b.push({ baslik: 'Kazancınız', bloklar: [p(`Kazanç hesabı ve ödeme koşulları “${kazancBelgesi}” belgesinde yazar.`)] });
  b.push({ baslik: 'Bir sorun çıkarsa ne yapacaksınız?', bloklar: [{ t: 'sorun', items: pol.sorunlar }] });
  b.push({ baslik: 'Başlamadan neleri yazılı kabul edeceğiz?', bloklar: [{ t: 'adimlar', items: pol.anlasma, numarasiz: true }] });
  b.push({ baslik: 'Haftalık kontrol', bloklar: [{ t: 'madde', metin: pol.haftalik }] });
  return b;
}

export const ONBOARDING_ACIKLAMA = 'Onboarding, işe başlangıç eğitimi demektir. Bu kılavuz işe başlarken bilmeniz gerekenleri anlatır.';

async function ortakBelgesi(proje) {
  const pols = await Promise.all(ORTAK_SIRASI.map((id) => politika(proje, id)));
  return {
    proje, tur: 'ortak', dosya: `${proje}-onboarding-satis-uzmanligi`,
    baslik: 'Satış uzmanlığı onboarding kılavuzu', sunumBaslik: 'Satış uzmanlığı onboarding eğitimi',
    kime: 'İş ortakları için',
    kisimlar: [
      {
        baslik: 'Bu kılavuzu kim okur?',
        bolumler: [{
          baslik: 'Dört ortak türü',
          bloklar: [
            p(ONBOARDING_ACIKLAMA, `Bu kılavuz ${MARKA[proje]} iş ortaklığı programındaki dört ortak türünü anlatır.`),
            p('Bu kılavuzdaki ortaklar şirketin kadrolu çalışanı değildir. Ortaklar iş ortaklığı programıyla çalışır.'),
            { t: 'kitle-ozet', items: pols.map((x) => ({ ad: x.ad, metin: x.amac })) },
            p('Kendi ortak türünüzün bölümünü okuyun.'),
          ],
        }],
      },
      ...pols.map((pol) => ({ baslik: pol.ad, bolumler: rehberBolumleri(pol, { kadrolu: false, marka: proje }) })),
    ],
  };
}

async function uzmanBelgesi(proje) {
  const pol = await politika(proje, 'kadrolu');
  return {
    proje, tur: 'uzman', dosya: `${proje}-onboarding-satis-uzmani`,
    baslik: 'Satış uzmanı onboarding kılavuzu', sunumBaslik: 'Satış uzmanı onboarding eğitimi',
    kime: 'Şirkette kadrolu çalışacak satış uzmanları için',
    giris: [ONBOARDING_ACIKLAMA],
    kisimlar: [{ baslik: pol.ad, bolumler: rehberBolumleri(pol, { kadrolu: true, marka: proje }) }],
  };
}

/** Rol kartındaki "kime bağlı" bilgisi kaynakta eksik cümledir. Belgede tam cümle olarak yazılır. Anlam aynıdır. */
export const BAGLI = {
  istoc: { kaynak: '1 Aralık Salı gününe kadar İsmail Karaca. 1 Aralık Salı gününden başlayarak ekip lideri.', metin: ['1 Aralık 2026 Salı gününe kadar İsmail Karaca’ya bağlısınız.', '1 Aralık 2026 Salı gününden başlayarak ekip liderine bağlısınız.'] },
  segika: { kaynak: 'İsmail Karaca', metin: ['İsmail Karaca’ya bağlısınız.'] },
};
/** Segika rol kartındaki bu cümle iStoc rolünü anlatır. Segika belgesinde iStoc metni bulunmaz (kullanıcı kararı). */
export const SEGIKA_ISTOC_ATFI = ' Bu rol, İstoç Pazarlama CRM uzmanı rolüyle aynı yöntemle çalışır.';

export async function crmBelgesi(proje) {
  const { BASE_ROLES } = await yukle('roles.ts');
  const rol = BASE_ROLES.find((r) => r.slug === (proje === 'istoc' ? 'pazarlamaci' : 'segika'));
  if (rol.reportsTo !== BAGLI[proje].kaynak) throw new Error(`Rol kartında "kime bağlı" bilgisi değişti (${proje}): ${rol.reportsTo}`);
  let gorevTanimi = rol.mission;
  if (proje === 'segika') {
    if (!gorevTanimi.endsWith(SEGIKA_ISTOC_ATFI)) throw new Error('Segika rol kartındaki iStoc atfı bulunamadı.');
    gorevTanimi = gorevTanimi.slice(0, -SEGIKA_ISTOC_ATFI.length);
  }
  const isiniz = {
    baslik: 'İşiniz',
    bolumler: [
      { baslik: 'Bu iş nedir?', bloklar: [p(gorevTanimi)] },
      { baslik: 'Kime bağlısınız?', bloklar: [p(BAGLI[proje].metin)] },
      { baslik: 'Görevleriniz ve günlük hedefleriniz', bloklar: [{ t: 'gorev', items: rol.tasks }] },
      { baslik: 'Çalışma düzeniniz', bloklar: [{ t: 'madde', metin: CALISMA_DUZENI }] },
    ],
  };
  const temel = {
    proje, tur: 'crm', dosya: `${proje}-onboarding-pazarlama-crm-masasi`,
    baslik: 'Pazarlama CRM masası onboarding kılavuzu', sunumBaslik: 'Pazarlama CRM masası onboarding eğitimi',
    kime: 'Pazarlama CRM masasında kadrolu çalışacak personel için',
    giris: [ONBOARDING_ACIKLAMA, 'CRM, müşteri ilişkileri yönetimi demektir. CRM masası müşteri adaylarıyla telefon, WhatsApp ve e-postayla konuşur.'],
  };
  if (proje === 'segika') {
    // Segika için adım adım kayıt süreci yazılı değil. Kimlerle görüşüleceği Segika kadrolu satış uzmanı rehberinden gelir.
    const pol = await politika('segika', 'kadrolu');
    return {
      ...temel,
      kisimlar: [isiniz, {
        baslik: 'Kiminle görüşeceksiniz?',
        bolumler: [{ baslik: 'Örnek hedef kitleler', bloklar: [p('Aşağıdaki işletmeler örnek hedef kitlelerdir. Hazır müşteri veya alınmış iletişim izni değildir.'), { t: 'kitle', items: pol.kitleler }] }],
      }],
    };
  }
  const ob = await yukle('onboarding.ts');
  const { DEFAULT_PARAMS } = await yukle('params.ts');
  const tum = ob.durumlar(DEFAULT_PARAMS);
  const sablonlar = ob.sablonlar(DEFAULT_PARAMS);
  // Durum numaraları: aşamadaki durumlar "aşama.sıra", her aşamada olabilen durumlar "H.sıra" olur.
  const no = {};
  for (const a of ob.ASAMALAR) tum.filter((d) => d.yer === a.no).forEach((d, i) => { no[d.id] = `${a.no}.${i + 1}`; });
  tum.filter((d) => d.yer === 'her-an').forEach((d, i) => { no[d.id] = `H.${i + 1}`; });
  const adOf = (id) => tum.find((d) => d.id === id)?.ad ?? id;
  const durum = (d) => ({ no: no[d.id], ad: d.ad, adimlar: d.adimlar.map((a) => (typeof a === 'string' ? a : { metin: a.metin, git: adOf(a.git), gitNo: no[a.git] })), kart: d.kart, sablon: d.sablon ? sablonlar[d.sablon] : undefined });
  const SAYI = { 1: 'bir', 2: 'iki', 3: 'üç', 4: 'dört' };
  const cikis = (c) => ({
    kosul: `${c.kosul} ${c.sonuc}.`,
    kart: `Kayıt kartında durumu “${c.kart}” yapın.`,
    sonra: c.git ? { metin: 'Sonra şu aşama başlar:', hedef: `Aşama ${c.git}: ${ob.ASAMALAR.find((x) => x.no === c.git).ad}` }
      : c.durum ? { metin: c.sonra ?? 'Sonra şu duruma geçin:', hedef: adOf(c.durum), hedefNo: no[c.durum] }
        : c.sonra ? { metin: c.sonra } : undefined,
  });
  return {
    ...temel,
    kisimlar: [isiniz, {
      baslik: 'Yeni kayıt gelince ne yapılır?',
      // Metin sitedeki /onboarding/ sayfasından alındı (src/views/OnboardingPage.tsx).
      bolumler: [
        {
          baslik: 'Süreç nasıl işler?',
          bloklar: [
            p('istoc.com’a yeni kaydolan satıcıyı ücretli pakete kadar siz takip edersiniz. Süreç dört aşamadan oluşur. CRM (müşteri ilişkileri yönetimi) programında her satıcının bir kayıt kartı vardır. Kayıt kartındaki durum, satıcının aşamasını gösterir. Bir aşama bitince kayıt kartındaki durumu siz değiştirirsiniz. Yeni durum, kaydın hangi aşamaya geçtiğini gösterir.'),
            { t: 'harita', items: ob.ASAMALAR.map((a) => ({ no: a.no, ad: `Aşama ${a.no}: ${a.ad}`, gun: a.gun, kart: `Bu aşama boyunca kayıt kartında durum “${a.kartDurumu}” kalır.`, cikislar: a.cikislar.map((c) => `${c.kosul} ${c.sonuc}.`) })),
              son: [`Süreç bitince kayıt kartındaki durum ${ob.ve(ob.KAPANIS_DURUMLARI.map((d) => `“${d}”`), 'ya da')} olur.`, ob.BEKLEME_NOTU] },
            p('Bazı durumlar her aşamada çıkabilir. Örneğin satıcı fiyat sorabilir. Bu durumlar bu bölümün sonundadır.'),
          ],
        },
        { baslik: 'Her zaman geçerli kurallar', bloklar: [p('Bu kurallar her aşamada geçerlidir.'), { t: 'madde', metin: ob.HER_DURUMDA }] },
        ...ob.ASAMALAR.map((a) => ({
          baslik: `Aşama ${a.no}: ${a.ad}`,
          bloklar: [{
            t: 'asama', gun: a.gun,
            baslar: [`${a.baslar} başlar.`, `Bu aşama boyunca kayıt kartında durum “${a.kartDurumu}” kalır.`],
            durumlar: tum.filter((d) => d.yer === a.no).map(durum),
            biter: `Bu aşama ${SAYI[a.cikislar.length] ?? a.cikislar.length} şekilde bitebilir.`,
            cikislar: a.cikislar.map(cikis),
          }],
        })),
        {
          baslik: 'Herhangi bir aşamada çıkabilecek durumlar',
          bloklar: [p('Bu durumlar sürecin herhangi bir yerinde çıkabilir. Adımları bitirdikten sonra kayıt kapanmadıysa kaldığınız aşamadan devam edin.'), { t: 'durumlar', items: tum.filter((d) => d.yer === 'her-an').map(durum) }],
        },
      ],
    }],
  };
}

/** Bir projenin üç belgesi. */
export async function belgeler(proje) {
  return [await ortakBelgesi(proje), await uzmanBelgesi(proje), await crmBelgesi(proje)];
}
