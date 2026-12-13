// Pazarlama CRM masasının onboarding içeriği (kullanıcı kararı 13 Aralık 2026 Pazar: "yeni verilerle güncelle").
// Bütün sayı ve metin sitedeki CRM masası rehberinin veri dosyasından gelir: src/data/crmMasasi.ts.
// Bu dosya metni yeniden yazmaz. Yalnız sitedeki bölümleri belge bloklarına çevirir.
// Görsel bloklar (hedef kartları, 100 nokta, hafta grafiği, gün şeridi, seviye merdiveni) kitapçıkta ve sunumda çizilir.
import { yukle, p } from './kaynak.mjs';
import { ton } from './gorsel.mjs';

const num = (n) => n.toLocaleString('tr-TR');

/* Gün planının satırları türüne göre renklenir. Tür, sitedeki gün şeridiyle aynı kuralla bulunur. */
const DILIM = {
  hazirlik: { ad: 'Hazırlık ve kayıt', ton: 'gok', ikon: 'liste' },
  arama: { ad: 'Arama bloğu', ton: 'seftali', ikon: 'telefon' },
  mola: { ad: 'Öğle arası', ton: 'limon', ikon: 'gulus' },
  mesaj: { ad: 'Mesaj ve e-posta', ton: 'lavanta', ikon: 'mesaj' },
  destek: { ad: 'Destek araması', ton: 'pembe', ikon: 'kulaklik' },
  aday: { ad: 'Yeni aday bulma', ton: 'nane', ikon: 'kisi-ekle' },
};
function turu(metin) {
  if (/Öğle/.test(metin)) return 'mola';
  if (/Destek bloğu/.test(metin)) return 'destek';
  if (/bloğu/.test(metin)) return 'arama';
  if (/yeni aday/.test(metin)) return 'aday';
  if (/mesaj|e-posta/.test(metin)) return 'mesaj';
  return 'hazirlik';
}
const dakika = (s) => { const [h, m] = s.split('.').map(Number); return h * 60 + m; };
function serit(plan, bitis) {
  return {
    t: 'serit', bitis,
    satirlar: plan.map(([s, x], i) => ({ s, x, ...DILIM[turu(x)], sure: dakika(plan[i + 1]?.[0] ?? bitis) - dakika(s) })),
  };
}

const ADIM_IKON = ['gulus', 'kisi', 'kulak', 'ampul', 'takvim', 'liste'];
const ALICI_IKON = { segika: ['kisi', 'hesap', 'kisiler', 'fabrika'], istoc: ['roket', 'kamyon', 'bayrak', 'magaza'] };
const ANLAT_IKON = { segika: ['para', 'kalkan', 'yenile', 'hesap', 'kisiler', 'liste'], istoc: ['kisiler', 'magaza', 'para', 'bayrak'] };
const DURUM_IKON = ['alet', 'yenile', 'takvim', 'para'];
const DESTEK_GUNLERI = [
  { gun: 0, ad: 'İlk arama', ton: 'seftali' }, { gun: 2, ad: 'Kurulum', ton: 'nane' }, { gun: 3, ad: 'Vitrin', ton: 'lavanta' },
  { gun: 7, ad: 'Kontrol', ton: 'gok' }, { gun: 11, ad: 'Özet', ton: 'limon' }, { gun: 14, ad: 'Karar', ton: 'pembe' },
];

/** 100 aramanın sonuç grupları. iStoc’ta aramaların bir kısmı destek aramasıdır. */
function yuzNokta(v, destekVar) {
  const [arama, acan, gorusme, randevu] = v.huni.map((h) => Math.round(h.sayi));
  const gruplar = [
    { ad: `${v.huni[3].ad} alındı`, sayi: randevu, ton: 'nane' },
    { ad: 'Gerçek görüşme oldu, randevu çıkmadı', sayi: gorusme - randevu, ton: 'gok' },
    { ad: 'Telefonu açtı, yetkili değildi ya da ilgilenmedi', sayi: acan - gorusme, ton: 'lavanta' },
    { ad: 'Telefonu açmadı', sayi: arama - acan, ton: null },
  ];
  if (destekVar) gruplar.push({ ad: 'Destek araması (kayıtlı satıcı)', sayi: 100 - arama, ton: 'pembe' });
  return { t: 'yuzNokta', gruplar };
}

/**
 * CRM masası onboarding belgesinin kısımları. `isiniz` mevcut "İşiniz" kısmıdır (rol kartı, bağlılık, çalışma düzeni).
 * `ekKisim` iStoc’ta yeni kayıt adımlarının ayrıntılı kısmıdır. Segika’da yoktur.
 */
export async function crmKisimlari(proje, isiniz, ekKisim) {
  const V = await yukle('crmMasasi.ts');
  const v = V.CRM_VERI[proje];
  const istoc = proje === 'istoc';
  const plan = v.gunPlani ?? V.GUN_PLANI;

  const isBolumleri = [
    { baslik: 'Bu iş nedir?', bloklar: [p(v.gorev, v.gorevAlt, v.kimiAradiniz), ...isiniz.bolumler[0].bloklar] },
    ...(istoc ? [{
      baslik: 'İki işiniz var',
      bloklar: [
        { t: 'ikonKartlar', items: v.surecler.map((x, i) => ({ ikon: i ? 'el' : 'telefon', ton: i ? 'pembe' : 'seftali', baslik: `${i + 1}. ${x.ad}`, metin: [x.ne] })) },
        { t: 'pay', parcalar: [{ sayi: 80, ad: 'Pazarlama araması', ton: 'seftali' }, { sayi: 20, ad: 'Destek araması', ton: 'pembe' }], metin: 'Günlük 100 aramanın yaklaşık 80’i pazarlama araması, 20’si destek aramasıdır.' },
      ],
    }] : []),
    ...isiniz.bolumler.slice(1, 3),
    { ...isiniz.bolumler[3], bloklar: [...isiniz.bolumler[3].bloklar, p('Aşağıdaki şerit hafta içi bir günü gösterir. Her renk bir iştir.'), serit(plan, '18.30')] },
    { baslik: 'Cumartesi nasıl geçer?', bloklar: [serit(V.CUMARTESI, '13.30')] },
  ];

  const hedefKisim = {
    baslik: 'Hedefleriniz',
    bolumler: [
      { baslik: 'Bugün ne yapacağım?', bloklar: [
        p('Her gün bu altı işi yaparsınız. Büyük sayı hedeftir. Altındaki aralık kabul edilen sınırdır.'),
        { t: 'hedefler', items: v.gunluk },
        { t: 'gorevKarti', baslik: 'Günlük görev kartı', not: 'Her işi bitirince kutuyu işaretleyin. Kartı her sabah yeniden kullanın.', gorevler: v.ne.map((x) => ({ baslik: x })) },
      ] },
      { baslik: 'Bu hafta neyi tutturacağım?', bloklar: [
        p('Haftalık hedef esastır. Bir gün eksik kalırsa ertesi gün tamamlayabilirsiniz.'),
        { t: 'hedefler', items: v.haftalik, kayma: 1 },
        { t: 'hafta', gunler: V.HAFTA_GUNLERI, not: 'Hafta içi her gün 100 arama, cumartesi 50 arama. Toplam 550 arama ve 12 randevu.' },
      ] },
      { baslik: v.huniBaslik, bloklar: [
        p('Bu sayılar orta değerdir. Her gün aynı çıkmaz. Ortalamada böyle olur. Her nokta bir aramadır.'),
        yuzNokta(v, istoc),
        { t: 'denklem', items: v.huni.slice(0, 4).map((h, i) => ({ ikon: ['telefon', 'kulaklik', 'not', 'takvim'][i], sayi: num(h.sayi), ad: h.ad })) },
        p('Yani her gün yaklaşık 2 randevu, her hafta yaklaşık 12 randevu çıkar.'),
      ] },
      { baslik: 'İşe yeni başlarsanız', bloklar: [{ t: 'rampa', items: V.ISE_BASLAMA.map((x, i) => ({ donem: x.donem, sayi: V.ISE_BASLAMA_SAYI[i], ne: x.ne })) }] },
      { baslik: 'Sayılar nasıl sayılır?', bloklar: [{ t: 'madde', metin: V.SAYMA_KURALLARI }] },
      { baslik: 'Sayı düşerse ne yaparım?', bloklar: [{ t: 'ikonKartlar', items: V.SAYI_DUSERSE.map((x, i) => ({ ikon: 'alet', ton: ton(i + 2), baslik: x.durum, metin: [x.yap] })) }] },
    ],
  };

  const konusmaKisim = {
    baslik: 'Müşteriyle konuşma',
    bolumler: [
      { baslik: 'Aramadan önce neye bakarım?', bloklar: [
        p('Her aramadan önce bu dört soruya bakın. Bir dakikadan kısa sürer.'),
        { t: 'ikonKartlar', items: V.ARAMA_ONCESI.map((x, i) => ({ ikon: x.ikon, ton: ton(i + 2), baslik: `${i + 1}. ${x.baslik}`, metin: [x.metin] })) },
      ] },
      { baslik: 'Müşteriyi arayınca ne diyeceğim?', bloklar: [
        p('Konuşma altı adımdır. Her adımda örnek cümle var. Kendi sözlerinizle söyleyebilirsiniz.'),
        { t: 'konusma', items: v.adimlar.map((a, i) => ({ ...a, ikon: ADIM_IKON[i] })) },
      ] },
      { baslik: 'İyi arama nasıl olur?', bloklar: [{ t: 'yapYapma', yap: V.YAP_YAPMA.yap, yapma: V.YAP_YAPMA.yapma }] },
      { baslik: 'Kime ne sorarım?', bloklar: [{ t: 'ikonKartlar', items: v.alicilar.map((a, i) => ({ ikon: ALICI_IKON[proje][i] ?? 'kisi', ton: ton(i + 1), baslik: a.alici, metin: [`Derdi: ${a.dert}`, `Siz sorun: ${a.soru}`, `Siz söyleyin: ${a.fayda}`] })) }] },
      { baslik: 'Müşteri şunu derse ne derim?', bloklar: [p('Sakin kalın. Kısa cevap verin. Sonra randevu sorusuna dönün.'), { t: 'itiraz', items: v.itirazlar }] },
      { baslik: `${v.urun} hakkında ne anlatacağım?`, bloklar: [
        p('Hepsini birden anlatmayın. Müşterinin derdine uyan tek maddeyi seçin.'),
        { t: 'ikonKartlar', items: v.anlatilacaklar.map((x, i) => ({ ikon: ANLAT_IKON[proje][i] ?? 'parilti', ton: ton(i + 2), baslik: x.baslik, metin: [x.metin] })) },
        p(v.kanitNotu),
      ] },
      { baslik: v.fiyat.baslik, bloklar: [{ t: 'tablo', satirlar: v.fiyat.satirlar }, p(v.fiyat.not)] },
      { baslik: 'CRM’e ne yazarım?', bloklar: [{ t: 'madde', metin: v.crmKaydi }] },
    ],
  };

  const destekKisim = istoc ? {
    baslik: 'Satış sonrası müşteri desteği',
    bolumler: [
      { baslik: 'Destekte ne yapacağım?', bloklar: [p(v.destek.ozet), { t: 'hedefler', items: v.destek.hedefler, kayma: 5 }] },
      { baslik: 'Kayıttan sonraki 14 gün nasıl geçer?', bloklar: [
        p('Her kare bir gündür. 0, kayıt günüdür. Renkli günlerde iş vardır.'),
        { t: 'ondort', gunler: DESTEK_GUNLERI },
        { t: 'ikonKartlar', items: v.destek.yol.map((y, i) => ({ ikon: 'takvim', ton: ton(i), etiket: y.gun, baslik: y.ad, metin: [y.ne, `Kayıt kartındaki durum: “${y.durum}”.`] })) },
      ] },
      { baslik: 'Satıcı şunu yaşarsa ne yaparım?', bloklar: [{ t: 'ikonKartlar', items: v.destek.durumlar.map((x, i) => ({ ikon: DURUM_IKON[i] ?? 'soru', ton: ton(i + 3), baslik: x.durum, liste: x.yap })) }] },
      { baslik: 'Destekte nelere dikkat ederim?', bloklar: [{ t: 'yasak', metin: v.destek.sinirlar }] },
    ],
  } : null;

  const ilerlemeKisim = {
    baslik: 'Sınırlar ve ilerleme',
    bolumler: [
      { baslik: 'Sınırlarım neler?', bloklar: [p('Bu kurallar herkes içindir. Kurala uymak sizi ve müşteriyi korur.'), { t: 'yasak', metin: [...v.sinirlar, ...V.ORTAK_SINIRLAR] }] },
      { baslik: 'Nasıl ilerlerim?', bloklar: [
        p('Beş seviye var. Her seviye bir önceki seviyenin üstüne kurulur. Bir seviyeyi geçince kutusunu işaretleyin.'),
        { t: 'seviyeler', items: V.SEVIYELER, kural: V.OYUN_KURALLARI },
        ...(proje === 'segika' ? [
          p(`Bu bir senaryodur, gerçek sonuç değildir. Demodan satışa dönüş yüzde ${V.SEGIKA_SENARYO.donusum} varsayıldı.`),
          { t: 'denklem', items: [
            { ikon: 'ekran', sayi: String(V.SEGIKA_SENARYO.demo), ad: 'demo her hafta' },
            { ikon: 'el', sayi: String(V.SEGIKA_SENARYO.aylikSatis), ad: 'satış her ay' },
            { ikon: 'para', sayi: `${num(V.SEGIKA_SENARYO.aylikGelir)} TL`, ad: 'yeni gelir her ay' },
          ] },
        ] : []),
      ] },
      { baslik: 'İş koşulları', bloklar: [{ t: 'madde', metin: V.IS_KOSULLARI }] },
    ],
  };

  return [
    { baslik: isiniz.baslik, bolumler: isBolumleri },
    hedefKisim,
    konusmaKisim,
    ...(destekKisim ? [destekKisim] : []),
    ...(ekKisim ? [{ ...ekKisim, baslik: `Ek: ${ekKisim.baslik}` }] : []),
    ilerlemeKisim,
  ];
}

/** İş ortağı ve kadrolu uzman rehberinin oyunlaştırılmış görev kartı. Görevler rehberin iş adımlarıdır. */
export function gorevKartiBolumu(pol) {
  const n = pol.adimlar.length;
  const yari = Math.ceil(n / 2);
  return {
    baslik: 'Başlangıç görev kartı',
    bloklar: [
      p('İş adımlarınız burada görevdir. Bir görevi bitirince kutusunu işaretleyin. Kartı haftalık kontrolde kullanın.'),
      {
        t: 'gorevKarti', baslik: 'Görevleriniz',
        gorevler: pol.adimlar.map((a) => ({ baslik: a.baslik })),
        rozetler: [
          { ad: 'İlk adım', kosul: '1. görevi bitirince kazanırsınız.', ikon: 'yildiz' },
          { ad: 'Yarı yol', kosul: `${yari} görevi bitirince kazanırsınız.`, ikon: 'madalya' },
          { ad: 'Hazır', kosul: `${n} görevin hepsini bitirince kazanırsınız.`, ikon: 'kupa' },
        ],
        not: 'Rozetler yalnız ilerlemenizi gösterir. Rozet para ya da ödül değildir.',
      },
    ],
  };
}
