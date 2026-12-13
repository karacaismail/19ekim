// Persona başına çalışma dosyaları (AJA-6956). Her proje ve persona için iki belge kurulur:
//   1. Tanıtım belgesi: işi, kazancı ve şartları anlatır. Bu belgeden üç dosya çıkar:
//      tanıtım sunumu (PPTX), tanıtım kılavuzu (PDF, A4 dikey) ve tanıtım sunumu (PDF, A4 yatay).
//   2. Onboarding belgesi: iş adımlarını, hedef kitleleri ve sorunları anlatır. Bu belgeden iki dosya çıkar:
//      onboarding el kitapçığı (PDF, A4 dikey) ve onboarding eğitim sunumu (PPTX).
// İki proje × beş persona × beş dosya = 50 dosya.
//
// Metin yalnız şu kaynaklardan gelir:
//   src/data/politikalar/<proje>/<rol>.ts → iş ortağı ve kadrolu uzman metni (kaynak.mjs düzeltmeleriyle)
//   src/data/kazancPlani.ts               → kazanç planı, maaş, kota ve prim kuralları
//   src/data/roles.ts ve src/data/model.ts → CRM masasının görevleri ve maaşı
//   src/data/onboarding.ts                → iStoc CRM masasının kuralları ve kayıt adımları
// Kaynak eşlemesi AJA-6955 işinin "kaynak" belgesindedir. `oncu` rolü kullanılmaz (17 Kasım 2026 kararı).
// Kaynakta olmayan bilgi yazılmaz. Örneğin CRM masasının prim kuralı yazılı değildir. Belge bunu "henüz belirlenmedi" diye söyler.
import {
  MARKA, CALISMA_DUZENI, ONBOARDING_ACIKLAMA, BAGLI, SEGIKA_ISTOC_ATFI,
  yukle, politika, p, rehberBolumleri, crmBelgesi,
} from './kaynak.mjs';
import { crmKisimlari, gorevKartiBolumu } from './crmEgitim.mjs';

/** Sitedeki sekme kimliği, dosya adındaki kısa ad, belge adı ve kapakta "kime" satırı. */
export const PERSONALAR = [
  { id: 'cozum', slug: 'cozum-ortagi', ad: 'Çözüm ortağı', kime: 'Çözüm ortakları için' },
  { id: 'kadrolu', slug: 'kadrolu-uzman', ad: 'Kadrolu satış uzmanı', kime: 'Şirkette kadrolu çalışacak satış uzmanları için' },
  { id: 'tavsiye', slug: 'mevcut-musteri', ad: 'Mevcut müşteri', kime: 'Ürünü kullanan ve tavsiye eden müşteriler için' },
  { id: 'elci', slug: 'marka-elcisi', ad: 'Marka elçisi', kime: 'Marka elçileri için' },
  { id: 'crm', slug: 'crm-masasi', ad: 'Pazarlama CRM masası', kime: 'Pazarlama CRM masasında kadrolu çalışacak personel için' },
];

const kucukHarf = (s) => `${s.charAt(0).toLocaleLowerCase('tr')}${s.slice(1)}`;
const sayi = (n) => n.toLocaleString('tr-TR');
const yuzde = (n) => `%${sayi(Math.round(n * 1000) / 10)}`;
const tl = (n) => `${sayi(n)} ₺`;
const TANITIM_NOTU = 'Bu belge işinizi, kazancınızı ve şartlarınızı anlatır.';
/** Bu dosyaların üretim tarihi. Onboarding setinin tarihi `kaynak.mjs` içindedir. */
const TARIH = '13 Aralık 2026 Pazar';

/** İş ortaklarının ortak kazanç planı. Değerler `projeVarsayilani(proje)` sonucundan okunur. */
function ortakKazanci(km, proje) {
  const plan = km.projeVarsayilani(proje);
  const para = km.paraMetni(proje);
  const katki = (tur) => {
    const k = plan[tur];
    const ilk = km.katkiOrani(plan, tur, 0).oran;
    const metin = [ilk
      ? `Aylık ciro ${para(k.kotaEsik[0])} altındaysa oranınız ${yuzde(ilk)} olur.`
      : `Aylık ciro ${para(k.kotaEsik[0])} altındaysa bu katkıdan pay almazsınız.`];
    k.kotaEsik.forEach((esik, i) => {
      if (esik === null) return;
      metin.push(`Aylık ciro ${para(esik)} ve üstündeyse oranınız ${yuzde(km.katkiOrani(plan, tur, esik).oran)} olur. Bu seviyeye K${i + 1} denir.`);
    });
    const yillar = k.gecmis.map((oran, i) => ({ yil: i + 2, oran })).filter((y) => y.oran > 0);
    if (yillar.length) metin.push(`Sonraki yıllarda da müşterinin cirosundan pay alırsınız. ${yillar.map((y) => `${y.yil}. yılda oran ${yuzde(y.oran)} olur.`).join(' ')}`);
    return { baslik: tur === 'tanistir' ? 'Müşteriyi yalnız tanıştırırsanız' : 'Satışı kendiniz kapatırsanız', metin };
  };
  return [
    p('Bu planda bütün iş ortakları aynı koşullarla kazanır. Kazancınızı satıştaki katkınız belirler.',
      'İki katkı türü vardır. Müşteriyi yalnız tanıştırabilirsiniz. Ya da satışı kendiniz kapatabilirsiniz. Satışı kapatan kişi ürünü gösterir ve onboarding de yapar.'),
    { t: 'adimlar', numarasiz: true, items: [katki('tanistir'), katki('kapatir')] },
    p('Oranlar ciro üzerinden yüzdedir. K1, K2 ve K3 aylık ciro kotalarıdır.', km.kumulatifKurali(proje), km.kotaKurali(proje)),
    p(`Tanıştırmanın geçerlilik süresi ${plan.paylasim.sureAy} aydır.`,
      ...(plan.paylasim.ilkSatis === 'dus' ? ['Tanıştıran ile satışı kapatan farklı kişi olabilir. Bu durumda tanıştıranın payı, kapatanın payından düşülür.'] : [])),
    p('Bu değerler kazanç planının başlangıç değerleridir.'),
  ];
}

/** Kadrolu satış uzmanının maaşı, kotası ve primi. iStoc'ta prim paket kademesine göredir. */
function kadroluKazanci(km, proje) {
  const plan = km.projeVarsayilani(proje);
  const k = plan.kadrolu;
  const [alt, ust] = km.MAAS_ARALIGI;
  const bloklar = [p(`Aylık net maaşınız ${tl(alt)} ile ${tl(ust)} arasındadır.`,
    `Maaş kotanız, net maaşınızın ${k.kotaOrani} katı kadar cirodur. Örneğin ${tl(k.maas)} maaşta kota ${tl(km.kadroluKota(plan))} olur.`)];
  if (proje === 'segika') {
    bloklar.push(p(k.primOrani === null ? 'Prim oranı henüz belirlenmedi.' : `Kotayı geçen cironun ${yuzde(k.primOrani)} kadarını prim olarak alırsınız.`));
    return bloklar;
  }
  bloklar.push(
    p(`Ayda ${k.paketEsik[0] - 1} paket ve altında prim yoktur. Paket sayısı her ay yeniden sayılır.`),
    { t: 'madde', metin: k.paketEsik.map((e, i) => `Ayda ${e} paket ve üstünde prim oranı ${yuzde(k.paketOran[i])} olur.`) },
    p('Ulaştığınız kademenin oranı, o ay satılan bütün paketlerin bedeline uygulanır.'),
    { t: 'madde', metin: [...km.KADROLU_PRIM_KURALLARI] },
  );
  return bloklar;
}

/** Mevcut müşterinin ödülü. Metin rehberdeki "Ödül koşulunu kontrol edin" adımıdır (kaynak.mjs düzeltmeleriyle). */
const odulAdimi = (pol) => {
  const a = pol.adimlar.find((x) => x.baslik === 'Ödül koşulunu kontrol edin');
  if (!a) throw new Error(`Ödül adımı bulunamadı (${pol.proje}/${pol.id})`);
  return a.metin;
};

async function kazancBloklari(proje, pol) {
  const km = await yukle('kazancPlani.ts');
  if (pol.id === 'kadrolu') return kadroluKazanci(km, proje);
  if (pol.id === 'tavsiye') {
    // Kullanıcı kararı 20 Kasım 2026 Cuma: iStoc mevcut müşterisi kazanç planını görmez. Ödülü indirimdir.
    const odul = { t: 'adimlar', numarasiz: true, items: [{ baslik: 'Tavsiye ödülü', metin: odulAdimi(pol) }] };
    return proje === 'istoc' ? [odul] : [odul, ...ortakKazanci(km, proje)];
  }
  return ortakKazanci(km, proje);
}

const acikKonular = (pol) => ({
  baslik: 'Henüz karara bağlanmamış konular',
  bloklar: [
    p('Bu konularda şirketin yazılı kuralı henüz eksiktir. Kural yazılana kadar her konunun son satırındaki uyarıya uyun.'),
    { t: 'adimlar', numarasiz: true, items: pol.acikKonular.map((k) => ({ baslik: k.baslik, metin: [k.mevcut, k.eksik, k.durdur] })) },
  ],
});

const adlar = (proje, kisi, tur) => {
  const dosya = `${proje}-${kisi.slug}-${tur}`;
  return tur === 'tanitim'
    ? { dosya, pdfAdi: `${dosya}-kilavuzu.pdf`, pptxAdi: `${dosya}-sunumu.pptx`, yatayPdfAdi: `${dosya}-sunumu.pdf` }
    : { dosya, pdfAdi: `${dosya}-el-kitapcigi.pdf`, pptxAdi: `${dosya}-sunumu.pptx` };
};
const tanitimAdi = (proje, kisi) => `${MARKA[proje]} ${kucukHarf(kisi.ad)} tanıtım kılavuzu`;

async function politikaBelgeleri(proje, kisi) {
  const pol = await politika(proje, kisi.id);
  const kadrolu = kisi.id === 'kadrolu';
  const tanitim = {
    proje, tur: 'tanitim', ...adlar(proje, kisi, 'tanitim'),
    baslik: `${kisi.ad} tanıtım kılavuzu`, sunumBaslik: `${kisi.ad} tanıtım sunumu`, kime: kisi.kime, kapakNot: TANITIM_NOTU, tarih: TARIH,
    giris: [`Bu kılavuz ${MARKA[proje]} ${kucukHarf(kisi.ad)} işini tanıtır.`, TANITIM_NOTU],
    kisimlar: [{
      baslik: pol.ad,
      bolumler: [
        { baslik: 'Bu iş nedir?', bloklar: [p(pol.iliski), p(pol.amac)] },
        { baslik: 'Bu işte sizden ne bekleniyor?', bloklar: [{ t: 'madde', metin: pol.gorev }] },
        ...(kadrolu ? [{ baslik: 'Çalışma düzeniniz', bloklar: [{ t: 'madde', metin: CALISMA_DUZENI }] }] : []),
        { baslik: 'Kazancınız', bloklar: await kazancBloklari(proje, pol) },
        { baslik: 'Yetkinizin sınırı', bloklar: [{ t: 'madde', metin: pol.sinir }] },
        { baslik: 'Başlamadan neleri yazılı kabul edeceğiz?', bloklar: [{ t: 'adimlar', items: pol.anlasma, numarasiz: true }] },
        ...(pol.acikKonular.length ? [acikKonular(pol)] : []),
      ],
    }],
  };
  const onboarding = {
    proje, tur: 'onboarding', ...adlar(proje, kisi, 'onboarding'),
    baslik: `${kisi.ad} onboarding kılavuzu`, sunumBaslik: `${kisi.ad} onboarding eğitimi`, kime: kisi.kime, tarih: TARIH,
    giris: kadrolu ? [ONBOARDING_ACIKLAMA]
      : [ONBOARDING_ACIKLAMA, 'Siz şirketin kadrolu çalışanı değilsiniz. İş ortaklığı programıyla çalışırsınız.'],
    // Görev kartı iş adımlarının hemen ardından gelir (oyunlaştırma, kullanıcı kararı 13 Aralık 2026 Pazar).
    kisimlar: [{ baslik: pol.ad, bolumler: rehberBolumleri(pol, { kadrolu, marka: proje, kazancBelgesi: tanitimAdi(proje, kisi) })
      .flatMap((b) => (b.baslik === 'İş adımları nelerdir?' ? [b, gorevKartiBolumu(pol)] : [b])) }],
  };
  return [tanitim, onboarding];
}

async function crmBelgeleri(proje, kisi) {
  const { BASE_ROLES } = await yukle('roles.ts');
  const { DEFAULT_MODEL } = await yukle('model.ts');
  const slug = proje === 'istoc' ? 'pazarlamaci' : 'segika';
  const taban = BASE_ROLES.find((r) => r.slug === slug);
  const rol = DEFAULT_MODEL.role(slug);
  if (taban.reportsTo !== BAGLI[proje].kaynak) throw new Error(`Rol kartında "kime bağlı" bilgisi değişti (${proje}): ${taban.reportsTo}`);
  if (taban.pay !== 'Maaş + satış primi') throw new Error(`Rol kartında ücret türü değişti (${proje}): ${taban.pay}`);
  let gorevTanimi = taban.mission;
  if (proje === 'segika') gorevTanimi = gorevTanimi.slice(0, -SEGIKA_ISTOC_ATFI.length);
  const kurallar = [];
  if (proje === 'istoc') {
    const { HER_DURUMDA } = await yukle('onboarding.ts');
    kurallar.push({ baslik: 'Her zaman geçerli kurallar', bloklar: [p('Bu kurallar her görüşmede geçerlidir.'), { t: 'madde', metin: HER_DURUMDA }] });
  }
  const tanitim = {
    proje, tur: 'tanitim', ...adlar(proje, kisi, 'tanitim'),
    baslik: `${kisi.ad} tanıtım kılavuzu`, sunumBaslik: `${kisi.ad} tanıtım sunumu`, kime: kisi.kime, kapakNot: TANITIM_NOTU, tarih: TARIH,
    giris: [`Bu kılavuz ${MARKA[proje]} ${kucukHarf(kisi.ad)} işini tanıtır.`, TANITIM_NOTU,
      'CRM, müşteri ilişkileri yönetimi demektir. CRM masası müşteri adaylarıyla telefon, WhatsApp ve e-postayla konuşur.'],
    kisimlar: [{
      baslik: kisi.ad,
      bolumler: [
        { baslik: 'Bu iş nedir?', bloklar: [p(gorevTanimi)] },
        { baslik: 'Kime bağlısınız?', bloklar: [p(BAGLI[proje].metin)] },
        { baslik: 'Görevleriniz ve günlük hedefleriniz', bloklar: [{ t: 'gorev', items: taban.tasks }] },
        { baslik: 'Çalışma düzeniniz', bloklar: [{ t: 'madde', metin: CALISMA_DUZENI }] },
        { baslik: 'Kazancınız', bloklar: [p(rol.pay, 'Maaşa ek olarak satış primi vardır. Prim oranı ve tutarı henüz belirlenmedi.')] },
        ...kurallar,
      ],
    }],
  };
  const temel = await crmBelgesi(proje);
  // CRM masasının onboarding metni sitedeki CRM masası rehberinden gelir (src/data/crmMasasi.ts, 13 Aralık 2026).
  const kisimlar = await crmKisimlari(proje, temel.kisimlar[0], proje === 'istoc' ? temel.kisimlar[1] : null);
  const onboarding = {
    ...temel, kisimlar, tur: 'onboarding', ...adlar(proje, kisi, 'onboarding'),
    baslik: `${kisi.ad} onboarding kılavuzu`, sunumBaslik: `${kisi.ad} onboarding eğitimi`, kime: kisi.kime, tarih: TARIH,
  };
  return [tanitim, onboarding];
}

/** Bir projenin on belgesi. Her persona için önce tanıtım, sonra onboarding belgesi gelir. */
export async function personaBelgeleri(proje) {
  const sonuc = [];
  for (const kisi of PERSONALAR) sonuc.push(...(kisi.id === 'crm' ? await crmBelgeleri(proje, kisi) : await politikaBelgeleri(proje, kisi)));
  return sonuc;
}
