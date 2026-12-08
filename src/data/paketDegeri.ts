/**
 * Paket değer tablosu (kullanıcı isteği 7 Aralık 2026 Pazartesi, `/pricing/`). Üç ücretli paketin değerini yazılım
 * özelliğiyle sınırlı tutmaz: değer önerisi, iş akışı, ekip hizmeti ve topluluk da pakete dağıtılır.
 *
 * Kurallar:
 * - Fiyat bu dosyada yazılmaz. Fiyat ve yıllık tutar `ONERI_PAKETLERI` ile fiyat tablosundan gelir (indirim yasağı, 2026-11-10).
 *   Bu dosyadaki metinde euro tutarı yoktur. Test bunu denetler.
 * - Her satırın sol başlığında nedensellik ipucu vardır: satır neden değer üretir (`neden`) ve hangi yazarın hangi
 *   ilkesine dayanır (`dayanak`).
 * - Her hücre pakete göre seviyeyi yazar (`seviye`: 0 yok, 1 temel, 2 güçlü, 3 tam). Pakette öne çıkan hücrede ayrıca
 *   ipucu vardır (`vurgu`): bu özellik bu pakette neden önemlidir.
 * - Pakette öne çıkan hücre (`vurgu`) yalnız söz verilebilen hücrede olur (`SOZ_VERILIR`). Hazır olmayan özellik lider
 *   özellik gibi sunulmaz.
 * - Hazırlık 7 Aralık 2026 günü tradehub_core sürüm 15 kodu okunarak denetlendi (kart ödemesi, e-fatura entegratörü,
 *   kargo firması bağlantısı, Merchant Center akışı ve WhatsApp bildirimi kodda çalışmıyor).
 * - Hazırlık dürüst yazılır (`hazirlik`). Satış görüşmesinde yalnız “Bugün çalışır”, “Ayarla açılır” ve “Ekip hizmeti”
 *   satırları söz olarak verilir. Canlı özellik anahtarı yazılım incelemesinde hazır değilse satır hazır yazılamaz
 *   (`YAZILIM_DURUMU`, test denetler).
 * - Sayılar canlı paket verisinden ya da `ONERI_SAYILARI` değerinden gelir, elle kopyalanmaz.
 * - Metin tam cümledir. Noktalı virgül ve uzun çizgi yoktur. Paket adları istoc.com’daki adlardır.
 */
import type { PaketId } from './canliPaketler';
import { ONERI_SAYILARI, type EkModul, type OneriPaketId } from './fiyatlandirma';
import { BASIC, ENTERPRISE, PLATINIUM } from './gelirModelleri';
import { deger, degerMetni } from './hizmetler';
import { DEFAULT_PARAMS } from './params';

/** Değer tablosundaki üç ücretli paket. Ücretsiz paket tablonun önündeki başlangıç şeridindedir. */
export type UcretliPaketId = Exclude<OneriPaketId, 'ucretsiz'>;
export const UCRETLI_PAKETLER: UcretliPaketId[] = ['standart', 'pro', 'kurumsal'];
const CANLI_ID: Record<UcretliPaketId, PaketId> = { standart: 'basic', pro: 'platinium', kurumsal: 'enterprise' };
const AD: Record<UcretliPaketId, string> = { standart: BASIC, pro: PLATINIUM, kurumsal: ENTERPRISE };

/** Canlı paketteki değerin okunur metni. */
const c = (anahtar: string, p: UcretliPaketId) => degerMetni(deger(anahtar, CANLI_ID[p]));

/* ---------- Seviye ve hazırlık ---------- */

export type Seviye = 0 | 1 | 2 | 3;
export const SEVIYE_ADI: Record<Seviye, string> = { 0: 'Yok', 1: 'Temel', 2: 'Güçlü', 3: 'Tam' };

/**
 * Hazırlık. Proje genelindeki adlar korunur (“Yakında”, “Hazır değil”, “Planlanan”). İki yeni ad eklenir:
 * “Ayarla açılır” yazılımda olan ama pakete bağlanması yönetici ayarı isteyen özelliktir. “Ekip hizmeti” yazılım değil,
 * ekibimizin yaptığı iştir.
 */
export type DegerHazirlik = 'hazir' | 'ayar' | 'ekip' | 'yakinda' | 'hazir-degil' | 'planlanan' | 'karar-disi';
export const DEGER_HAZIRLIK_ADI: Record<DegerHazirlik, string> = {
  hazir: 'Bugün çalışır',
  ayar: 'Ayarla açılır',
  ekip: 'Ekip hizmeti',
  yakinda: 'Yakında',
  'hazir-degil': 'Hazır değil',
  planlanan: 'Planlanan',
  'karar-disi': 'Kararla kapalı',
};
export const DEGER_HAZIRLIK_TANIMI: Record<DegerHazirlik, string> = {
  hazir: 'Yazılımda çalışır. Satıcıya bugün söz verilebilir.',
  ayar: 'Yazılımda vardır. Pakete bağlamak için yönetici ayarı yeter.',
  ekip: 'Yazılım değil, ekibimizin yaptığı iştir. Rol kadroya girince başlar.',
  yakinda: 'Yazılımda bir kısmı vardır. Tamamlanmadan söz verilmez.',
  'hazir-degil': 'Yazılımda çalışmıyor. Esnafa söz verilmez.',
  planlanan: 'Gelir modelinde ya da değer önerisinde planlıdır. Henüz başlamadı.',
  'karar-disi': 'Bağlayıcı bir kararla verilmez. Satış görüşmesinde söz verilmez.',
};
/** Satış görüşmesinde söz olarak verilebilen hazırlıklar. */
export const SOZ_VERILIR: DegerHazirlik[] = ['hazir', 'ayar', 'ekip'];

/** Değerin türü: değer yalnız yazılımdan gelmez. */
export type DegerTuru = 'yazilim' | 'hizmet' | 'is-akisi' | 'guvence' | 'topluluk';
export const DEGER_TURU_ADI: Record<DegerTuru, string> = {
  yazilim: 'Yazılım',
  hizmet: 'Ekip hizmeti',
  'is-akisi': 'İş akışı',
  guvence: 'Güvence',
  topluluk: 'Topluluk',
};

/* ---------- Model ---------- */

/** Satırın dayandığı yazar ve ilke. `ilke` ilkenin bu satıra uygulanışını tek cümleyle söyler. */
export interface Dayanak {
  yazar: string;
  eser: string;
  ilke: string;
}

export interface DegerHucresi {
  seviye: Seviye;
  metin: string;
  /** Pakette öne çıkan hücrenin ipucu: bu özellik bu pakette neden önemlidir? */
  vurgu?: string;
  /** Satırdan farklı hazırlık (örneğin paketin ayırt edici parçası henüz yazılımda yoksa). */
  hazirlik?: DegerHazirlik;
}

export interface DegerSatiri {
  id: string;
  ad: string;
  tur: DegerTuru;
  hazirlik: DegerHazirlik;
  /** Nedensellik: bu satır satıcıya nasıl değer üretir? Sebep, sonuç ve kazanç sırasıyla. */
  neden: string;
  dayanak: Dayanak;
  /** Satırın dayandığı canlı paket özellikleri (`canliPaketler.ts`). Hazırlık testi bunları okur. */
  canli?: string[];
  /** Satırın dayandığı değer önerisi numaraları (`/deger-onerisi/#oneri-N`). */
  sozler?: number[];
  /** Satırın kaynağı olan geliştirme panosu başlığı. */
  pano?: string;
  /** Bu satırın içine aldığı eski kapsam tablosu satırları (`KAPSAM`). Kapsam ayrı tablo olarak gösterilmez. */
  kapsam?: string[];
  hucre: Record<UcretliPaketId, DegerHucresi>;
}

export interface DegerGrubu {
  id: string;
  ad: string;
  /** Satıcıya verilen tek cümlelik söz. */
  soz: string;
  /** Philip Kotler’in ürünün beş düzeyinden hangisi? Grubun ipucunda yazar. */
  duzey: string;
  duzeyNeden: string;
  satirlar: DegerSatiri[];
}

const h = (seviye: Seviye, metin: string, ek: Partial<Omit<DegerHucresi, 'seviye' | 'metin'>> = {}): DegerHucresi => ({ seviye, metin, ...ek });
const KOTLER = 'Philip Kotler, Marketing Management';
/** Yıllık peşin ödemenin kazancı: 12 ay kullanılır, `annualMonths` aylık ücret ödenir (8 Aralık 2026 kararı). */
const KAZANC_AY = 12 - DEFAULT_PARAMS.annualMonths;

/* ---------- Gruplar ve satırlar ---------- */

export const DEGER_GRUPLARI: DegerGrubu[] = [
  {
    id: 'talep',
    ad: 'Yeni müşteri ve talep',
    soz: 'Alıcı sizi bulur, talep size gelir.',
    duzey: 'Çekirdek fayda',
    duzeyNeden: `${KOTLER}: satıcı yazılım değil, yeni müşteri satın alır. Bu yüzden tablo çekirdek faydayla başlar.`,
    satirlar: [
      {
        id: 'teklif-yaniti',
        kapsam: ['gorme', 'yanit'],
        ad: 'Teklif isteğine yanıt',
        tur: 'yazilim',
        hazirlik: 'ayar',
        neden:
          'Teklif isteyen alıcı satın alma kararının büyük kısmını vermiştir. Yanıt veren satıcı sıcak talebe ilk dokunur. Bu yüzden yanıt hakkı paketin en doğrudan gelir kaldıracıdır.',
        dayanak: {
          yazar: 'Patrick Campbell',
          eser: 'Price Intelligently araştırmaları',
          ilke: 'Fiyat, müşterinin aldığı değerle birlikte büyüyen bir ölçüte bağlanır. Bu tabloda değer ölçütü aylık teklif yanıtıdır.',
        },
        canli: ['quota.rfq_quotes_monthly', 'feature.functional.rfq'],
        hucre: {
          standart: h(2, `Teklif isteklerini görür, ayda ${ONERI_SAYILARI.standartYanit} isteğe yanıt verir`, {
            vurgu: `${BASIC} paketin lider özelliği budur. Ücretsiz paket talebi görür ama yanıt veremez. Ayda ${ONERI_SAYILARI.standartYanit} sıcak talebe yanıt, düzenli satış için yeterli bir akış kurar.`,
          }),
          pro: h(3, `Teklif isteklerini görür, ayda ${ONERI_SAYILARI.proYanit} isteğe yanıt verir`, {
            vurgu: `Yanıt hakkı dört katına çıkar. Talep akışı büyüyen satıcı için ${PLATINIUM} paketin asıl gerekçesi budur.`,
          }),
          kurumsal: h(3, 'Teklif isteklerini görür, sınırsız yanıt verir'),
        },
      },
      {
        id: 'kendi-musterin',
        ad: 'Kendi müşterinizi getirme ve müşteri koruma',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        sozler: [6],
        pano: 'Oyunlaştırma strateji 3: müşteri koruma sözü ve kişisel davet bağlantısı',
        neden:
          'Toptancının en değerli varlığı kendi müşteri listesidir. Davet bağlantısıyla gelen alıcı size işaretlenir. Platform bu alıcıyı rakibinize yönlendirmez.',
        dayanak: {
          yazar: 'Frederick Reichheld',
          eser: 'The Ultimate Question',
          ilke: 'Müşterisini güvenle getiren satıcı platformun savunucusu olur. Savunucu yeni satıcı getirir.',
        },
        hucre: {
          standart: h(2, 'Davet bağlantısı, gelen alıcı size işaretlenir ve rakibe yönlendirilmez'),
          pro: h(2, 'Davet bağlantısı, gelen alıcı size işaretlenir ve rakibe yönlendirilmez'),
          kurumsal: h(3, 'Davet bağlantısı ve kendi bayi ağınız için toplu davet'),
        },
      },
      {
        id: 'hizli-cevap',
        ad: '“Hızlı cevap” rozeti',
        tur: 'guvence',
        hazirlik: 'planlanan',
        pano: 'Oyunlaştırma strateji 6: son 90 günde en az 5 talep, %90’ına 24 saatte yanıt',
        neden:
          'Alıcı hızlı yanıt veren satıcıyı seçer. Rozet 90 günde en az 5 talebin %90’ına 24 saatte yanıt verene verilir. Rozetli satıcı talep dağıtımında öne geçer.',
        dayanak: {
          yazar: 'Gabe Zichermann ve Christopher Cunningham',
          eser: 'Gamification by Design',
          ilke: 'Kazanılan statü satın alınan statüden daha inandırıcıdır. Rozet hizmeti ödüllendirir.',
        },
        hucre: {
          standart: h(2, 'Rozet kazanılır, satılmaz'),
          pro: h(2, 'Rozet kazanılır, satılmaz'),
          kurumsal: h(2, 'Rozet kazanılır, satılmaz'),
        },
      },
      {
        id: 'alici-gizliligi',
        ad: 'Talepte alıcı kimliğinin korunması',
        tur: 'guvence',
        hazirlik: 'planlanan',
        pano: 'Küresel pazaryerleri: Europages talep merkezi örneği',
        neden:
          'Kimliği korunan alıcı talebini daha rahat yazar. Bu yüzden platforma daha çok talep gelir. Satıcı yanıt verince alıcının bilgisi açılır.',
        dayanak: {
          yazar: 'Adam Grant',
          eser: 'Give and Take',
          ilke: 'Güven önce veren tarafla kurulur. Alıcıyı koruyan kural iki tarafa da daha çok iş getirir.',
        },
        hucre: {
          standart: h(2, 'Alıcı bilgisi yanıt verince açılır'),
          pro: h(2, 'Alıcı bilgisi yanıt verince açılır'),
          kurumsal: h(2, 'Alıcı bilgisi yanıt verince açılır'),
        },
      },
      {
        id: 'dis-satis',
        ad: 'Sizin için talep toplayan ekip',
        tur: 'hizmet',
        hazirlik: 'ekip',
        neden:
          'Anadolu’daki perakendeci ve kurumsal alıcı İstoç’a her hafta gelemez. Ekibimiz bu alıcıların talebini toplar ve uygun satıcıya iletir. Satıcı saha satış ekibi kurmadan yeni bölgeye satar.',
        dayanak: {
          yazar: 'Aaron Ross',
          eser: 'Predictable Revenue',
          ilke: 'Müşteri bulma ayrı bir uzmanlıktır. Talep toplayan ekip ile satışı kapatan satıcı ayrılınca gelir öngörülebilir olur.',
        },
        sozler: [9],
        hucre: {
          standart: h(1, 'Uygun talep en fazla 3 satıcıdan biri olarak size iletilir'),
          pro: h(2, 'Talep size iletilir, hesap yöneticiniz sonucu takip eder', {
            vurgu: 'Talep iletilmekle kalmaz. Hesap yöneticiniz teklifin dönüp dönmediğini takip eder ve kaçan talebin nedenini sizinle konuşur.',
          }),
          kurumsal: h(3, 'Hedef kurumsal alıcı listesi için özel arama (otel, okul, belediye)', {
            vurgu: `Chet Holmes’un “hayal 100” yöntemi: ekip sizin seçtiğiniz kurumsal alıcılara düzenli olarak ulaşır. ${ENTERPRISE} paket bu yüzden kurumsal satış ekibinin yerini tutar.`,
          }),
        },
      },
      {
        id: 'bulunurluk',
        ad: 'Google’da ve yapay zekâ aramalarında bulunma',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Alıcı toptancıyı önce Google’da, giderek yapay zekâ asistanlarında arar. Ürün sayfası orada çıkmazsa satıcı rafta yokmuş gibidir. Arama sayfaları satıcıyı reklam bütçesi harcamadan alıcının önüne çıkarır.',
        dayanak: {
          yazar: 'Byron Sharp',
          eser: 'How Brands Grow',
          ilke: 'Büyüme, alıcının sizi aklına getirmesine ve kolayca bulmasına bağlıdır. Arama görünürlüğü bulunurluğun dijital karşılığıdır.',
        },
        sozler: [10],
        pano: 'Programlı SEO, AEO ve GEO görünürlük, küresel SEO ve Merchant Center',
        hucre: {
          standart: h(2, 'Ürün sayfalarınız Google için hazırlanır: site haritası, zengin sonuç ve adınızla arama', {
            vurgu: `Arama görünürlüğünün teknik temeli bütün paketlerde aynıdır. ${BASIC} paketteki ürününüz de Google’da adınızla ve zengin sonuçla çıkar.`,
          }),
          pro: h(2, '4 dilde arama sayfaları ve Google Merchant Center ürün akışı', { hazirlik: 'yakinda' }),
          kurumsal: h(3, 'Marka sayfası ve yapay zekâ aramalarına özel içerik', { hazirlik: 'yakinda' }),
        },
      },
      {
        id: 'oncelik',
        kapsam: ['arama', 'one-cikan'],
        ad: 'Aramada öncelik ve öne çıkan ürün',
        tur: 'yazilim',
        hazirlik: 'yakinda',
        neden:
          'Alıcı arama sonucunda çoğunlukla ilk sıralara bakar. Üstte görünen ürün daha çok tıklanır, daha çok tıklanan ürün daha çok teklif alır.',
        dayanak: {
          yazar: 'Al Ries ve Jack Trout',
          eser: 'Positioning',
          ilke: 'Alıcının zihnindeki ilk sıra sonrakilerden çok daha değerlidir. Önce görünen satıcı kategoride akla ilk gelen olur.',
        },
        canli: ['feature.marketing.search_boost', 'quota.featured_listings_monthly'],
        hucre: {
          standart: h(1, 'Ücretsiz paketlerin önünde görünür'),
          pro: h(2, `${c('feature.marketing.search_boost', 'pro')} öncelik ve ayda ${c('quota.featured_listings_monthly', 'pro')} öne çıkan ürün`),
          kurumsal: h(3, `${c('feature.marketing.search_boost', 'kurumsal')} öncelik ve ${c('quota.featured_listings_monthly', 'kurumsal').toLocaleLowerCase('tr-TR')} öne çıkan ürün`),
        },
      },
      {
        id: 'reklam',
        ad: 'Anahtar kelime reklamı',
        tur: 'yazilim',
        hazirlik: 'hazir-degil',
        kapsam: ['reklam'],
        neden:
          'Alıcının aradığı kelimede üstte çıkmak en hızlı görünürlüktür. Satıcı yalnız tıklama için öder. Yeni ürün ya da sezon başında talep hızla toplanır.',
        dayanak: {
          yazar: 'David Ogilvy',
          eser: 'Ogilvy on Advertising',
          ilke: 'Reklam, alıcı satın almayı düşünürken karşısına çıktığında en çok satar.',
        },
        canli: ['feature.marketing.keyword_ads', 'quota.ad_credit_monthly'],
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Tıklama başı anahtar kelime reklamı'),
          kurumsal: h(3, 'Anahtar kelime reklamı ve aylık reklam kredisi'),
        },
      },
      {
        id: 'kampanya',
        ad: 'Kampanya ve Al X Öde Y',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        neden:
          'Alıcı kampanya döneminde daha çok ve daha hızlı alır. Al X Öde Y teklifi sepeti büyütür ve stoğu eritir. Pazaryeri kampanyasına katılan satıcı tek başına ulaşamayacağı trafiği alır.',
        dayanak: {
          yazar: 'Dan Ariely',
          eser: 'Predictably Irrational',
          ilke: 'Bedavanın gücü: “bir tane bedava” teklifi aynı tutardaki indirimden çok daha çekici gelir.',
        },
        sozler: [25],
        pano: 'Kampanya: satıcı kampanyası ve pazaryeri kampanyasına katılım, Al X Öde Y (BOGO) motoru',
        hucre: {
          standart: h(1, 'Pazaryeri kampanyalarına katılım'),
          pro: h(2, 'Kendi Al X Öde Y kampanyanızı kurma'),
          kurumsal: h(3, 'Kampanya takvimi ve markaya özel kampanya'),
        },
      },
      {
        id: 'ziyaretci',
        kapsam: ['ziyaretci'],
        ad: 'Profilinizi ziyaret eden şirketler',
        tur: 'yazilim',
        hazirlik: 'planlanan',
        neden:
          'Profile bakan şirket ilgisini göstermiştir ama henüz yazmamıştır. Satıcı bu şirketi görürse ilk adımı kendisi atar. İlgi gösteren alıcıya yapılan arama soğuk aramadan çok daha çok sonuç verir.',
        dayanak: {
          yazar: 'Neil Rackham',
          eser: 'SPIN Selling',
          ilke: 'Satış, alıcının ihtiyacını erken fark edip doğru soruyla açmaktır. Ziyaretçi listesi doğru soruyu doğru şirkete sormayı sağlar.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Ziyaret eden şirketlerin listesi'),
          kurumsal: h(3, 'Liste ve ilgi bildirimi'),
        },
      },
      {
        id: 'mesaj',
        ad: 'Alıcıyla canlı mesaj ve randevu',
        tur: 'yazilim',
        hazirlik: 'ayar',
        neden:
          'Alıcı soruyu sorduğu an yanıt bekler. Dükkânda yoğun satıcı yalnız açtığı saatlerde görüşme kabul eder. Ekibi olan satıcı randevusuz canlı sohbetle talebi sıcakken yakalar.',
        dayanak: {
          yazar: 'James Oldroyd',
          eser: 'The Short Life of Online Sales Leads',
          ilke: 'Bir saat içinde yanıtlanan talep çok daha sık satışa döner.',
        },
        hucre: {
          standart: h(1, 'Açtığınız saatlerde randevulu mesaj'),
          pro: h(2, 'Randevusuz canlı sohbet ve randevu takvimi', {
            vurgu: 'Alıcı sorusunu sorduğu an size ulaşır. Talep soğumadan yanıt verirsiniz.',
          }),
          kurumsal: h(3, 'Çok temsilcili canlı sohbet ve randevu yönetimi'),
        },
      },
      {
        id: 'soru-cevap',
        ad: 'Ürün sayfasında soru ve cevap',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Alıcı teknik soruyu sormadan sipariş vermez. Yalnız doğrulanmış işletmeler soru sorar. Verdiğiniz yanıt ürünün altında kalır ve aynı soru telefonla tekrar gelmez.',
        dayanak: {
          yazar: 'Marcus Sheridan',
          eser: 'They Ask, You Answer',
          ilke: 'Alıcının sorusunu açıkça yanıtlayan satıcı güven kazanır ve satışı kısaltır.',
        },
        hucre: {
          standart: h(2, 'Doğrulanmış işletmeden soru, yanıt ürünün altında kalır'),
          pro: h(2, 'Doğrulanmış işletmeden soru, yanıt ürünün altında kalır'),
          kurumsal: h(2, 'Doğrulanmış işletmeden soru, yanıt ürünün altında kalır'),
        },
      },
      {
        id: 'ortak-sepet',
        ad: 'Kardeş kanalda ortak sepet',
        tur: 'yazilim',
        hazirlik: 'yakinda',
        neden:
          'Seçili ürünleriniz kardeş kanal thoptan.com’da da satılır. Alıcı birçok satıcıdan tek sepette ve tek ödemeyle alır. Satıcı yeni bir perakendeci kitlesine ulaşır.',
        dayanak: {
          yazar: 'Geoffrey Parker, Marshall Van Alstyne ve Sangeet Paul Choudary',
          eser: 'Platform Revolution',
          ilke: 'Ağ etkisi: her yeni alıcı kanalı satıcı için değeri artırır.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Seçili ürünlerde ortak sepet kanalına katılım'),
          kurumsal: h(3, 'Bütün katalog eşitleme ve özel tedarik sözleşmesi'),
        },
      },
      {
        id: 'kurumsal-alici',
        ad: 'Kurumsal alıcının satın alma kurallarına uyum',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        canli: ['feature.functional.approval_chain', 'feature.b2b.approved_vendor_list', 'feature.b2b.cost_center'],
        neden:
          'Otel, okul ve büyük şirket satın almayı onay zinciriyle yapar. Onaylı tedarikçi listesinde olmayan satıcıdan alamaz. Bu kurallara uyan satıcı kurumsal siparişe kapı açar.',
        dayanak: {
          yazar: 'Frederick Webster ve Yoram Wind',
          eser: 'Organizational Buying Behavior',
          ilke: 'Kurumsal satın almayı tek kişi değil, bir satın alma merkezi verir.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(1, 'Onay zinciriyle uyumlu teklif ve sipariş'),
          kurumsal: h(3, 'Onaylı tedarikçi listesi, maliyet merkezi ve çok şubeli alıcı uyumu'),
        },
      },
      {
        id: 'ilk-siparis',
        ad: 'Yeni alıcıya ilk sipariş teşviki',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        sozler: [8],
        neden:
          'Yeni alıcı tanımadığı satıcıdan ilk siparişi vermekte çekinir. Teşviki platform kendi pazarlama bütçesinden öder. Sizin fiyatınız ve paket ücretiniz değişmez.',
        dayanak: {
          yazar: 'Robert Cialdini',
          eser: 'Influence',
          ilke: 'Küçük ilk adım sonraki büyük adımı kolaylaştırır. İlk sipariş ilişkinin kapısıdır.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Kampanya dönemlerinde yeni alıcıya ilk sipariş desteği'),
          kurumsal: h(3, 'Hedef bayi ve kurumsal alıcı kazanım kampanyası'),
        },
      },
      {
        id: 'sektor-acilisi',
        ad: 'Sektör açılış kampanyası ve teklif günü',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        pano: 'Oyunlaştırma: sektör doluluk eşiği, 30 gün alıcı reklamı, sektör teklif günü',
        neden:
          'Bir sektörde 30 mağaza ve 1.500 ürün dolunca platform 30 gün alıcı reklamı açar. Reklamı platform kendi bütçesinden öder. Sektöre özel teklif toplama günü yapılır.',
        dayanak: {
          yazar: 'Geoffrey Parker, Marshall Van Alstyne ve Sangeet Paul Choudary',
          eser: 'Platform Revolution',
          ilke: 'Platform önce bir kesimde yoğunluk kurar. Yoğunluk iki tarafı da çeker.',
        },
        hucre: {
          standart: h(1, 'Sektör açılış reklamının trafiğinden yararlanma'),
          pro: h(2, 'Açılış trafiği, alt kategoride ilk 10 satıcıya kurucu vitrini ve cam plaketi'),
          kurumsal: h(3, 'Sektör teklif gününde ana vitrin görünürlüğü'),
        },
      },
      {
        id: 'hizli-baslangic',
        ad: 'Katalogsuz hızlı başlangıç ve erken talep',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        neden:
          'Kataloğu bitmemiş satıcı da talebe teklif verebilmelidir. Teklifte girilen bilgiden taslak ürün kartı oluşur. Taleplere hızlı dönen satıcı yeni talebi 2 saat önce görür.',
        dayanak: {
          yazar: 'Nir Eyal',
          eser: 'Hooked',
          ilke: 'Kullanıcı küçük bir yatırım yaptıkça ürüne bağlanır. Her teklif kataloğu biraz daha doldurur.',
        },
        hucre: {
          standart: h(1, 'Tekliften kendiliğinden taslak ürün kartı'),
          pro: h(2, 'Taslak ürün kartı ve kazanılan statüyle 2 saat erken talep'),
          kurumsal: h(3, 'Öncelikli talep bildirimi ve ekibe yönlendirme'),
        },
      },
      {
        id: 'teklif-analizi',
        ad: 'Kaybedilen teklifin nedeni ve tekrar sipariş takvimi',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        neden:
          'Teklifi kaybeden satıcı nedenini bilmezse aynı hatayı tekrarlar. Alıcının seçtiği neden rakip adı açılmadan size özetlenir. Düzenli alıcının sipariş gününden önce stok uyarısı gelir.',
        dayanak: {
          yazar: 'Chris Argyris',
          eser: 'Teaching Smart People How to Learn',
          ilke: 'Hatadan öğrenmek için nedenini görmek gerekir.',
        },
        hucre: {
          standart: h(1, 'Kaybedilen teklifin nedeni (fiyat, termin, en az adet ya da vade)'),
          pro: h(2, 'Kayıp nedeni, 20 dakikalık teklif şablonu incelemesi ve tekrar sipariş stok uyarısı'),
          kurumsal: h(3, 'Kategoriye göre teklif kazanma ve kaybetme analizi'),
        },
      },
      {
        id: 'tedarik-rotasi',
        ad: 'Çarşı ziyaret rotası ve grup siparişi',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        neden:
          'Şehir dışından gelen alıcı İstoç’ta doğru dükkânı bulmakta zorlanır. Rota onu uyumlu 2 ya da 3 mağazaya götürür. Küçük alıcılar 72 saatte siparişini birleştirip toptan fiyatı yakalar.',
        dayanak: {
          yazar: 'Ronald Coase',
          eser: 'The Nature of the Firm',
          ilke: 'İşlem maliyeti düşünce ticaret artar. Rota ve birleşik sipariş arama maliyetini düşürür.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Randevulu çarşı rotasına katılım ve grup fiyat kampanyası'),
          kurumsal: h(3, 'Showroom randevu rotası ve çoklu bayi palet birleştirme'),
        },
      },
    ],
  },
  {
    id: 'vitrin',
    ad: 'Vitrin ve katalog',
    soz: 'Ürününüz dükkânınızdakinden daha iyi görünür.',
    duzey: 'Beklenen ürün',
    duzeyNeden: `${KOTLER}: alıcının pazaryerinden zaten beklediği şeylerdir. Eksik olursa satıcı kaybeder, tam olursa rakibe göre öne geçer.`,
    satirlar: [
      {
        id: 'urun-sayisi',
        kapsam: ['kayitli'],
        ad: 'Kayıtlı ürün',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Her ürün aramada ayrı bir kapıdır. Geniş katalog daha çok aramaya cevap verir ve alıcıyı mağazada tutar. Alıcı aradığı her şeyi tek satıcıda bulursa siparişi bölmez.',
        dayanak: {
          yazar: 'Chris Anderson',
          eser: 'The Long Tail',
          ilke: 'Az satan çok sayıda ürün toplamda büyük satış eder. Katalog sınırı satıcının uzun kuyruğunu belirler.',
        },
        canli: ['quota.max_products'],
        hucre: {
          standart: h(2, `${c('quota.max_products', 'standart')} kayıtlı ürün`, {
            hazirlik: 'hazir',
            vurgu: `Tek dükkânlı toptancının vitrinindeki ürün sayısı çoğunlukla bu sınırın altındadır. ${BASIC} paket dükkânın tamamını dijitale taşır.`,
          }),
          pro: h(3, `${c('quota.max_products', 'pro')} kayıtlı ürün`),
          kurumsal: h(3, `${c('quota.max_products', 'kurumsal')} kayıtlı ürün`, {
            vurgu: 'Katalog büyüdükçe sınır sorunu yaşamazsınız. Birden çok marka ve binlerce ürün tek mağazada durur.',
          }),
        },
      },
      {
        id: 'satis-bolgesi',
        ad: 'Satış bölgesi',
        tur: 'yazilim',
        hazirlik: 'hazir',
        canli: ['quota.max_regions'],
        neden:
          'Satıcı malını hangi bölgeye satacağını seçer. Daha çok bölge daha çok alıcı demektir. Basic paket Türkiye içinde satar.',
        dayanak: {
          yazar: 'Philip Kotler',
          eser: 'Marketing Management',
          ilke: 'Hedef pazar seçimi büyümenin ilk kararıdır. Bölge sınırı satıcının ulaşabileceği pazarı belirler.',
        },
        hucre: {
          standart: h(1, `${c('quota.max_regions', 'standart')} bölge, Türkiye`),
          pro: h(2, `${c('quota.max_regions', 'pro')} bölge, Türkiye, Avrupa Birliği, Orta Doğu ve Kuzey Afrika ile Azerbaycan`),
          kurumsal: h(3, `${c('quota.max_regions', 'kurumsal')} bölge, Orta Asya ülkeleri dahil bütün dünya`),
        },
      },
      {
        id: 'yayinda',
        ad: 'Aynı anda yayında ürün',
        tur: 'yazilim',
        hazirlik: 'yakinda',
        kapsam: ['urun'],
        neden:
          'Kayıtlı ürünün hepsi aynı anda vitrinde durmak zorunda değildir. Yayındaki ürün alıcının o an gördüğü seçenektir. Sezon ürününü yayına alıp eskisini kaldırmak vitrini taze tutar.',
        dayanak: {
          yazar: 'Barry Schwartz',
          eser: 'The Paradox of Choice',
          ilke: 'Fazla ve dağınık seçenek kararı zorlaştırır. Güncel ve düzenli vitrin karar vermeyi kolaylaştırır.',
        },
        canli: ['quota.max_active_listings'],
        hucre: {
          standart: h(1, `${c('quota.max_active_listings', 'standart')} ürün`),
          pro: h(2, `${c('quota.max_active_listings', 'pro')} ürün`),
          kurumsal: h(3, `${c('quota.max_active_listings', 'kurumsal')} ürün`),
        },
      },
      {
        id: 'varyant',
        ad: 'Beden ve renk seçeneği (varyant)',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Giyim ve tekstilde aynı ürün beden ve renkle satılır. Varyant yoksa her beden ayrı ürün olur, katalog dağılır ve alıcı karşılaştıramaz. Varyant tek sayfada bütün seçenekleri gösterir ve sepeti büyütür.',
        dayanak: {
          yazar: 'Madhavan Ramanujam ve Georg Tacke',
          eser: 'Monetizing Innovation',
          ilke: 'Her paket bir lider özellikle satılır. Lider özellik, belirli bir müşteri grubunun paketi seçme nedenidir.',
        },
        canli: ['feature.pim.multi_variant'],
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(3, 'Üç eksene kadar seçenek (beden, renk, malzeme), seçenek görseli, barkod ve otomatik stok kodu', {
            vurgu: `İstoç’ta giyim ve tekstil satıcısı çoktur. Bu satıcı için ${PLATINIUM} paketin lider özelliği varyanttır. ${BASIC} pakette beden ve renk seçeneği yoktur (13 Kasım 2026 kararı).`,
          }),
          kurumsal: h(3, 'Üç eksene kadar seçenek, seçenek görseli, barkod, otomatik stok kodu ve ürün ailesi şablonu', {
            hazirlik: 'ayar',
          }),
        },
      },
      {
        id: 'dil',
        kapsam: ['dil'],
        ad: 'Vitrin dili ve çeviri',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Dil, ülkeler arasındaki ticarette en büyük engellerden biridir. Alıcı kendi dilinde okuduğu ürüne daha çok güvenir. Her yeni dil yeni bir alıcı havuzu açar.',
        dayanak: {
          yazar: 'Pankaj Ghemawat',
          eser: 'Redefining Global Strategy',
          ilke: 'Ülkeler arası ticareti en çok kültürel ve dilsel mesafe azaltır. Çok dilli vitrin bu mesafeyi kısaltır.',
        },
        canli: ['feature.storefront.languages', 'feature.store.multi_language'],
        sozler: [14],
        hucre: {
          standart: h(1, c('feature.storefront.languages', 'standart')),
          pro: h(2, `${c('feature.storefront.languages', 'pro')} ve çok dilli ürün içeriği`),
          kurumsal: h(3, `${c('feature.storefront.languages', 'kurumsal')} ve yapay zekâ ile çeviri`, { hazirlik: 'yakinda' }),
        },
      },
      {
        id: 'doviz',
        ad: 'Dövizle fiyat',
        tur: 'yazilim',
        hazirlik: 'yakinda',
        sozler: [16],
        neden:
          'Toptancı malını çoğunlukla dövizle alır. Fiyatı dolar ya da avroyla girmek kur riskini azaltır. Alıcı tutarı kendi para biriminde görür.',
        dayanak: {
          yazar: 'Pankaj Ghemawat',
          eser: 'Redefining Global Strategy',
          ilke: 'Para birimi farkı ülkeler arası ticaretteki ekonomik mesafedir. Yerel para birimi bu mesafeyi kısaltır.',
        },
        hucre: {
          standart: h(1, 'Fiyatı dolar ya da avroyla girme'),
          pro: h(2, 'Dövizle fiyat, alıcı kendi para biriminde görür'),
          kurumsal: h(3, 'Dövizle fiyat ve para birimine göre fiyat listesi'),
        },
      },
      {
        id: 'vitrin-turu',
        kapsam: ['tema', 'alan-adi'],
        ad: 'Vitrin türü, tema ve video',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Alıcı ekranda gördüğü özeni ürünün kalitesine bağlar. Video ve düzenli vitrin ürünü dükkânda elle tutmaya en yakın deneyimi verir. Sonuç daha az soru ve daha hızlı karardır.',
        dayanak: {
          yazar: 'Seth Godin',
          eser: 'Purple Cow',
          ilke: 'Fark edilmeyen ürün yok sayılır. Vitrin, aynı malı satan satıcılar arasında fark edilmeyi sağlar.',
        },
        canli: ['feature.storefront.tier', 'feature.store.custom_theme', 'feature.storefront.rich_media'],
        hucre: {
          standart: h(1, `${c('feature.storefront.tier', 'standart')} vitrin`),
          pro: h(2, `${c('feature.storefront.tier', 'pro')} vitrin, özel tema ve ürün videosu`),
          kurumsal: h(3, `${c('feature.storefront.tier', 'kurumsal')} vitrin ve özel alan adı`, { hazirlik: 'hazir-degil' }),
        },
      },
      {
        id: 'qr-levha',
        ad: 'Dükkân QR levhası ve tedarikçi defteri',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        pano: 'Oyunlaştırma strateji 5: dükkân QR levhası ve alıcının tedarikçi defteri',
        neden:
          'Alıcı dükkânın önünden geçerken QR levhayı okutur. Satıcıyı tedarikçi defterine kaydeder. Fiyat ya da ürün değişince alıcıya bildirim gider.',
        dayanak: {
          yazar: 'Paco Underhill',
          eser: 'Why We Buy',
          ilke: 'Alışveriş fiziksel mekânda başlar. Dükkândaki işaret dijital mağazaya kapı olur.',
        },
        hucre: {
          standart: h(2, 'Basılı QR levha ve tedarikçi defterine kayıt'),
          pro: h(2, 'Basılı QR levha ve tedarikçi defterine kayıt'),
          kurumsal: h(2, 'Basılı QR levha ve tedarikçi defterine kayıt'),
        },
      },
      {
        id: 'toplu-aktarim',
        ad: 'Toplu ürün aktarımı',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Satıcı ürünlerini tek tek girmek zorunda kalırsa vitrin yarım kalır. Toplu aktarım bir öğleden sonrada bütün kataloğu yükler. Vitrin dolu açılır ve ilk talep daha erken gelir.',
        dayanak: {
          yazar: 'B. J. Fogg',
          eser: 'Tiny Habits',
          ilke: 'Davranış, yapılması kolaylaşınca gerçekleşir. Zor kurulum en güçlü motivasyonu bile durdurur.',
        },
        canli: ['feature.pim.bulk_import', 'feature.pim.bulk_csv_upload', 'feature.api.access'],
        hucre: {
          standart: h(2, 'Excel şablonuyla toplu aktarım', {
            vurgu: `${BASIC} paket kurulumu satıcıya bırakmaz. Şablonu doldurup yükleyen satıcının vitrini aynı gün dolar.`,
          }),
          pro: h(3, 'Excel, CSV ve XML (ürün listesi dosyası) akışını her gün seçtiğiniz saatte çekme', {
            vurgu: 'Kendi sisteminizin ya da tedarikçinizin XML akışı ürünlerinizi her gün kendiliğinden günceller. Akış 3 kez üst üste bozulursa durur ve vitrin yanlış stokla dolmaz.',
          }),
          kurumsal: h(3, 'Dosya ve yazılım bağlantısıyla (API) otomatik aktarım'),
        },
      },
      {
        id: 'yz-katalog',
        ad: 'Akıllı katalog hazırlığı',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Satıcının elindeki ürün listesi çoğunlukla dağınıktır. Sistem dosyadaki sütunları alanlarla eşleştirir ve emin olmadığını sorar. Satıcı saatlerce form doldurmadan düzgün bir katalogla açılır.',
        dayanak: {
          yazar: 'Theodore Levitt',
          eser: 'Marketing Myopia',
          ilke: 'Müşteri matkap değil, delik ister. Satıcı katalog yazılımı değil, satışa hazır bir vitrin ister.',
        },
        canli: ['feature.pim.bulk_import'],
        pano: 'Yapay zekâ ile ürün yükleme, sohbetle yükleme, güven skoru ve ürün denetimi',
        hucre: {
          standart: h(2, 'Dosyadaki sütunların alanlarla eşleşmesi ve güven puanı'),
          pro: h(2, 'Yapay zekâ ile dosya ve PDF’ten ürün çıkarma, eksik alan sorusu', { hazirlik: 'planlanan' }),
          kurumsal: h(3, 'Sohbet ederek ürün yükleme ve yapay zekâ ile ürün denetimi', { hazirlik: 'planlanan' }),
        },
      },
      {
        id: 'marka',
        ad: 'Marka sayfası ve marka vitrini',
        tur: 'yazilim',
        hazirlik: 'ayar',
        neden:
          'Alıcı tanıdığı markaya daha kolay güvenir ve daha çok öder. Marka sayfası hikâyeyi, ürünleri ve resmi marka işaretini bir arada gösterir. Satıcı fiyatla değil markayla rekabet eder.',
        dayanak: {
          yazar: 'Kevin Lane Keller',
          eser: 'Strategic Brand Management',
          ilke: 'Marka değeri, alıcının markayı tanıması ve ona anlam yüklemesiyle oluşur. Görünür marka, fiyat baskısını azaltır.',
        },
        pano: 'Marka modülü: marka dizini, detay sayfası, marka vitrini, resmi marka başvurusu, marka rozeti',
        hucre: {
          standart: h(1, 'Marka sayfası'),
          pro: h(2, 'Marka sayfası, marka vitrini ek hak olarak alınır'),
          kurumsal: h(3, 'Marka sayfası, marka vitrini ve resmi marka işareti teklife dahil edilebilir'),
        },
      },
      {
        id: 'puan',
        ad: 'Puan ve yorum',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Alıcı başka alıcıların deneyimine satıcının sözünden daha çok güvenir. Fotoğraflı yorum ve mağaza puanı yeni alıcının ilk siparişini kolaylaştırır. İyi hizmet puana, puan yeni satışa dönüşür.',
        dayanak: {
          yazar: 'Jonah Berger',
          eser: 'Contagious',
          ilke: 'İnsanlar başkalarının anlattığı deneyimi paylaşır ve ona göre karar verir. Yorum dijital ağızdan ağızadır.',
        },
        pano: 'Puanlama: mağaza ortalaması, ürün yorumu, mağaza yorumu, yorum medyası',
        hucre: {
          standart: h(2, 'Ürün yorumu, fotoğraflı yorum ve mağaza puanı', {
            vurgu: `Güven kazanmanın en kısa yolu ${BASIC} pakette de açıktır. Memnun alıcının yorumu yeni alıcıyı ikna eder.`,
          }),
          pro: h(2, 'Ürün yorumu, fotoğraflı yorum ve mağaza puanı'),
          kurumsal: h(2, 'Ürün yorumu, fotoğraflı yorum ve mağaza puanı'),
        },
      },
      {
        id: 'siralama',
        ad: 'Aynı ürünü satanlar arasında sıralama',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Aynı ürünü birkaç satıcı sattığında alıcı önce birini görür. Sıralama fiyat, teslim süresi ve satıcı başarısıyla yapılırsa iyi hizmet veren öne geçer. Satıcı reklama değil hizmete yatırım yapar.',
        dayanak: {
          yazar: 'Alvin Roth',
          eser: 'Who Gets What and Why',
          ilke: 'İyi pazar tasarımı açık ve adil kurallarla eşleştirir. Adil kurala güvenen katılımcı pazarda kalır.',
        },
        pano: 'Kazanan teklif: fiyat, stok, teslim süresi, satıcı puanı, resmi marka sahibi önceliği',
        hucre: {
          standart: h(2, 'Fiyat, teslim süresi ve satıcı başarısına göre adil sıralama'),
          pro: h(2, 'Fiyat, teslim süresi ve satıcı başarısına göre adil sıralama'),
          kurumsal: h(3, 'Adil sıralama ve onaylı marka için marka sahibi önceliği', { hazirlik: 'planlanan' }),
        },
      },
      {
        id: 'oneri',
        ad: 'Benzer ve tamamlayıcı ürün önerisi',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Alıcı bir ürüne bakarken yanında tamamlayıcısını görürse sepete ekler. Benzer ürün önerisi alıcıyı başka satıcıya göndermeden mağazada tutar. Sipariş başına tutar büyür.',
        dayanak: {
          yazar: 'Paco Underhill',
          eser: 'Why We Buy',
          ilke: 'Alışveriş edenler birbirini tamamlayan ürünler yan yana durduğunda daha çok alır.',
        },
        hucre: {
          standart: h(2, 'Ürün sayfasında benzer ve tamamlayıcı ürünleriniz'),
          pro: h(2, 'Ürün sayfasında benzer ve tamamlayıcı ürünleriniz'),
          kurumsal: h(2, 'Ürün sayfasında benzer ve tamamlayıcı ürünleriniz'),
        },
      },
      {
        id: 'parti-mal',
        ad: 'Kapalı parti mal vitrini',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        sozler: [24],
        neden:
          'Satılmayan stok depoda değer kaybeder. Açık piyasada indirimle satmak fiyatınızı düşürür. Kapalı vitrin malı yalnız doğrulanmış toptan alıcılara gösterir.',
        dayanak: {
          yazar: 'Hermann Simon',
          eser: 'Confessions of the Pricing Man',
          ilke: 'Açık indirim fiyat algısını kalıcı bozar. Kapalı kanal fiyatı korurken stoğu eritir.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Kapalı vitrinde parti mal satışı'),
          kurumsal: h(3, 'Kapalı vitrin ve seçili alıcılara özel parti'),
        },
      },
      {
        id: 'depolama',
        ad: 'Fotoğraf, video ve katalog depolama',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Toptan alıcı ürünü fotoğrafa ve teknik kataloğa bakarak seçer. Depolama alanı vitrinde kaç görsel ve belge tutacağınızı belirler. Şirket belgeleri ve ödeme dekontları bu alandan düşülmez.',
        dayanak: {
          yazar: 'Edward Tufte',
          eser: 'Envisioning Information',
          ilke: 'Ayrıntılı görsel bilgi karar vermeyi hızlandırır.',
        },
        hucre: {
          standart: h(1, '500 MB (megabayt) depolama'),
          pro: h(2, '5 GB depolama', {
            vurgu: 'Depolama on katına çıkar. Her ürüne birden çok fotoğraf, video ve teknik katalog eklersiniz.',
          }),
          kurumsal: h(3, 'Sınırsız depolama', {
            vurgu: 'Katalog büyüdükçe depolama sınırı yoktur. Bütün markalarınızın görsel ve belgesi tek yerde durur.',
          }),
        },
      },
      {
        id: 'medya-kotasi',
        ad: 'Aylık görsel trafiği, görsel işleme ve yapay zekâ işlemi',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Vitrin büyüdükçe görseller daha çok yüklenir ve işlenir. Aylık sınır baştan bellidir, sürpriz fatura çıkmaz. Yapay zekâ işlemi ürün metni ve katalog işini hızlandırır.',
        dayanak: {
          yazar: 'Patrick Campbell',
          eser: 'Price Intelligently araştırmaları',
          ilke: 'Değer ölçütü kullanımla büyür. Kullanım arttıkça paket de büyür.',
        },
        hucre: {
          standart: h(1, 'Ayda 20 GB trafik, 2.000 görsel işleme ve 100 yapay zekâ işlemi'),
          pro: h(2, 'Ayda 500 GB trafik, 50.000 görsel işleme ve 5.000 yapay zekâ işlemi'),
          kurumsal: h(3, 'Sınırsız trafik, görsel işleme ve yapay zekâ işlemi'),
        },
      },
      {
        id: 'eslestirme-hafizasi',
        ad: 'Aktarım kuralları ve eşleştirme hafızası',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Toptancının Excel dosyasındaki sütun adları her seferinde farklıdır. Sistem yaptığınız eşleştirmeyi hatırlar. Kurallar hatalı satırı ayıklar ve alanı dönüştürür. Her yükleme sıfırdan başlamaz.',
        dayanak: {
          yazar: 'Atul Gawande',
          eser: 'The Checklist Manifesto',
          ilke: 'Tekrarlanan işi kurala bağlamak hatayı azaltır.',
        },
        hucre: {
          standart: h(1, 'Sütun eşleştirme hafızası'),
          pro: h(2, 'Değer ve şablon eşleştirme hafızası, otomatik doğrulama kuralları', {
            hazirlik: 'ayar',
          }),
          kurumsal: h(3, 'Çok kaynaklı kural ve dönüştürme zinciri', {
            hazirlik: 'ayar',
          }),
        },
      },
      {
        id: 'gorsel-seo',
        ad: 'Otomatik görsel işleme ve adres koruma',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Ağır fotoğraf sayfayı yavaşlatır, yavaş sayfa alıcıyı kaçırır. Sistem fotoğrafı küçültür, konum bilgisini siler ve 4 dilde görsel açıklaması yazar. Ürün adı değişince eski adres 90 gün yeni adrese yönlenir.',
        dayanak: {
          yazar: 'Steve Souders',
          eser: 'High Performance Web Sites',
          ilke: 'Sayfanın hızı kullanıcının kalıp kalmadığını belirler.',
        },
        hucre: {
          standart: h(2, 'Fotoğraf küçültme, konum bilgisini silme, 4 dilde görsel açıklaması ve 90 gün yönlendirme'),
          pro: h(2, 'Görsel işleme, PDF katalogdan metin çıkarma ve yapay zekâ aracınızı bağlama anahtarı', {
            hazirlik: 'ayar',
          }),
          kurumsal: h(3, 'Görsel işleme ve yüksek bütçeli yapay zekâ içerik otomasyonu', {
            hazirlik: 'ayar',
          }),
        },
      },
      {
        id: 'ab-testi',
        ad: 'İlan denemesi (iki başlık ya da iki görsel)',
        tur: 'yazilim',
        hazirlik: 'ayar',
        neden:
          'Hangi başlığın daha çok sattığını tahmin etmek yerine ölçmek gerekir. İki başlık ya da kapak görseli 30 gün yarışır. Daha çok sipariş getiren kalır.',
        dayanak: {
          yazar: 'Ron Kohavi, Diane Tang ve Ya Xu',
          eser: 'Trustworthy Online Controlled Experiments',
          ilke: 'Kontrollü deneme fikirlerin çoğunun beklenen sonucu vermediğini gösterir. Ölçen kazanır.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, '30 günlük ilan denemesi', {
            vurgu: 'Başlığı ve kapak görselini tahminle değil ölçerek seçersiniz. Kazanan ilan daha çok sipariş getirir.',
          }),
          kurumsal: h(2, '30 günlük ilan denemesi'),
        },
      },
    ],
  },
  {
    id: 'para',
    ad: 'Sipariş, para ve muhasebe',
    soz: 'Siparişten faturaya, tahsilattan mutabakata tek akış.',
    duzey: 'Artırılmış ürün',
    duzeyNeden: `${KOTLER}: rakibin vermediği ek faydadır. Satıcıyı platforma çoğunlukla bu işler bağlar. Bu işler her gün tekrar eden emeği ortadan kaldırır.`,
    satirlar: [
      {
        id: 'komisyon',
        ad: 'Satıştan komisyon',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Komisyonlu pazaryerinde satıcının ödediği pay satışla birlikte büyür. Sabit üyelikte satıcı büyüdükçe birim maliyeti düşer. Satıcı müşterisini platforma getirmekten çekinmez.',
        dayanak: {
          yazar: 'W. Chan Kim ve Renée Mauborgne',
          eser: 'Blue Ocean Strategy',
          ilke: 'Sektörün kanıksadığı bir maliyeti ortadan kaldırmak yeni bir pazar açar. Komisyonu kaldırmak bu adımdır.',
        },
        canli: ['quota.commission_rate'],
        sozler: [6],
        hucre: {
          standart: h(3, 'Komisyon yok', {
            vurgu: `${BASIC} paketin bedeli sabittir. Satışınız büyüdükçe platforma ödediğiniz pay büyümez. Ay ay çok satan satıcı için bu fark her ay artar.`,
          }),
          pro: h(3, 'Komisyon yok'),
          kurumsal: h(3, 'Komisyon yok'),
        },
      },
      {
        id: 'guvence',
        ad: 'Ticaret Güvencesi',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Alıcı tanımadığı satıcının malının ve sözünün kalitesini bilemez. Bu belirsizlik ya siparişi durdurur ya da fiyatı düşürür. Güvence sipariş koşulunu kayda geçirir ve yeni alıcının ilk siparişini kolaylaştırır.',
        dayanak: {
          yazar: 'George Akerlof',
          eser: 'The Market for Lemons',
          ilke: 'Bilgi eksikliği olan pazarda iyi satıcı da düşük fiyata razı olur. Güvence bilgi eksikliğini kapatır.',
        },
        canli: ['feature.commerce.trade_assurance'],
        hucre: {
          standart: h(2, 'Sipariş koşulları kayıt altında'),
          pro: h(2, 'Sipariş koşulları kayıt altında'),
          kurumsal: h(2, 'Sipariş koşulları kayıt altında'),
        },
      },
      {
        id: 'fatura',
        kapsam: ['erp'],
        ad: 'Proforma ve e-fatura',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Faturayı elle kesen satıcı her siparişte aynı bilgiyi ikinci kez yazar. Siparişten kendiliğinden kesilen fatura zaman kazandırır ve hatayı azaltır. Muhasebe yazılımına aktarım ay sonu mutabakatını kısaltır.',
        dayanak: {
          yazar: 'Michael Porter',
          eser: 'Competitive Advantage',
          ilke: 'Rekabet üstünlüğü değer zincirindeki halkaların birbirine bağlanmasından doğar. Elle aktarılan her bilgi hem maliyet hem hatadır.',
        },
        canli: ['feature.api.erp_integration'],
        sozler: [19],
        pano: 'Muhasebe: siparişten fatura, e-fatura, e-arşiv, proforma, entegratör bağlantısı',
        hucre: {
          standart: h(1, 'Proforma ve kendi faturanızı siparişe ekleme (4 dilde)'),
          pro: h(2, 'Siparişten e-fatura ve e-arşiv, muhasebe yazılımı bağlantısı (Logo, Mikro, Paraşüt)', { hazirlik: 'hazir-degil' }),
          kurumsal: h(3, 'Çok şirketli faturalama ve entegratör bağlantısı', { hazirlik: 'hazir-degil' }),
        },
      },
      {
        id: 'whatsapp',
        ad: 'WhatsApp sipariş bağlantısı',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        sozler: [17],
        neden:
          'Esnafın siparişi bugün çoğunlukla WhatsApp’tan gelir. Katalog bağlantısını alan müşteri sepetini kendisi doldurup gönderir. Sipariş kaybolmaz, satıcı yazışmaya boğulmaz.',
        dayanak: {
          yazar: 'B. J. Fogg',
          eser: 'Tiny Habits',
          ilke: 'Yeni alışkanlık eski alışkanlığın üstüne kurulursa tutar. WhatsApp esnafın eski alışkanlığıdır.',
        },
        hucre: {
          standart: h(2, 'Katalog bağlantısı, müşteri sepetini kendisi doldurur'),
          pro: h(2, 'Katalog bağlantısı, müşteri sepetini kendisi doldurur'),
          kurumsal: h(3, 'Katalog bağlantısı ve müşteri grubuna özel katalog'),
        },
      },
      {
        id: 'teklif-pdf',
        ad: 'Teklif PDF’i',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        sozler: [22],
        neden:
          'Toptan alıcı çoğunlukla yazılı teklif ister. Teklifi elle hazırlamak saatler alır. İki dakikada hazırlanan teklif alıcıya rakipten önce ulaşır.',
        dayanak: {
          yazar: 'Neil Rackham',
          eser: 'SPIN Selling',
          ilke: 'Büyük satışta hız ve netlik güven üretir. Düzgün teklif satıcının işini ciddiye aldığını gösterir.',
        },
        hucre: {
          standart: h(2, 'İki dakikada teklif PDF’i'),
          pro: h(2, 'İki dakikada teklif PDF’i'),
          kurumsal: h(3, 'Markalı teklif şablonu'),
        },
      },
      {
        id: 'cari',
        ad: 'Cari hesap ve ödeme hatırlatması',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        neden:
          'Toptan satışta para çoğunlukla vadeyle gelir. Hatırlatılmayan alacak gecikir, geciken alacak nakit sıkışıklığı yaratır. Otomatik ekstre ve hatırlatma tahsilatı hızlandırır ve müşteriyle ilişkiyi germez.',
        dayanak: {
          yazar: 'Verne Harnish',
          eser: 'Scaling Up',
          ilke: 'Büyüyen işletmeyi en çok nakit dönüşüm süresi zorlar. Alacağın birkaç gün erken gelmesi büyümenin finansmanıdır.',
        },
        sozler: [5],
        pano: 'Muhasebe: cari, ekstre, mahsuplaşma, eşleşmeyen ödemeler',
        hucre: {
          standart: h(1, 'Cari hesap ekstresi'),
          pro: h(2, 'Ekstre ve WhatsApp ile otomatik ödeme hatırlatması'),
          kurumsal: h(3, 'Mahsuplaşma ve eşleşmeyen ödeme uyarısı'),
        },
      },
      {
        id: 'fiyat-kurali',
        ad: 'Kademeli ve koşullu fiyat',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Toptancı her müşteriye aynı fiyatı vermez. Adede, müşteri grubuna ve vadeye göre değişen fiyat elle yönetilince hata çıkar. Fiyat kuralı doğru fiyatı her alıcıya kendiliğinden gösterir.',
        dayanak: {
          yazar: 'Hermann Simon',
          eser: 'Confessions of the Pricing Man',
          ilke: 'Tek fiyat, her alıcının ödemeye razı olduğu değeri kaçırır. Fiyat farklılaştırma kârı en hızlı artıran kaldıraçtır.',
        },
        sozler: [18, 22, 26],
        pano: 'Koşullu fiyat motoru: müşteri grubu, miktar kademesi, vade farkı, fiyat açıklama kartı, simülatör, toplu fiyat',
        hucre: {
          standart: h(2, 'Adede göre kademeli fiyat', {
            vurgu: `Çok alan alıcı birim fiyatın düştüğünü sepette görür. ${BASIC} pakette de büyük sipariş kendiliğinden teşvik edilir.`,
          }),
          pro: h(2, 'Müşteri grubuna özel fiyat, kur değişince yüzdeyle toplu güncelleme', { hazirlik: 'planlanan' }),
          kurumsal: h(3, 'Vade farkı, koşullu fiyat kuralı ve fiyat açıklama kartı', { hazirlik: 'planlanan' }),
        },
      },
      {
        id: 'odeme',
        ad: 'Ödeme ve vade seçenekleri',
        tur: 'yazilim',
        hazirlik: 'yakinda',
        neden:
          'Alıcının tercih ettiği yolla ödeyememesi siparişi son adımda durdurur. Kartla taksit, havale ve parçalı ödeme her alıcıya bir yol bırakır. Vade riskini satıcı değil ödeme ortağı taşır.',
        dayanak: {
          yazar: 'Dan Ariely',
          eser: 'Predictably Irrational',
          ilke: 'Ödemenin anlık acısı satın almayı erteletir. Taksit ve vade bu acıyı zamana yayar ve kararı kolaylaştırır.',
        },
        canli: ['feature.commerce.custom_payment_terms'],
        sozler: [2],
        pano: 'Ödeme: kart, tek çekim, taksit, havale, dekont yükleme, parçalı ödeme',
        hucre: {
          standart: h(1, 'Havale ve EFT (elektronik fon transferi), dekont yükleme ve onay'),
          pro: h(2, 'Satıcının onayladığı vadeli taksit planı ve parçalı ödeme'),
          kurumsal: h(3, 'Kartla ödeme ve alıcıya özel ödeme koşulu', { hazirlik: 'hazir-degil' }),
        },
      },
      {
        id: 'finansman',
        ad: 'Fatura finansmanı',
        tur: 'is-akisi',
        hazirlik: 'planlanan',
        sozler: [2, 3],
        neden:
          'Vadeli satan toptancının parası aylarca alıcıda kalır. Vadeli fatura bir finans ortağıyla birkaç günde nakde döner. Vade riskini finans ortağı taşır.',
        dayanak: {
          yazar: 'Verne Harnish',
          eser: 'Scaling Up',
          ilke: 'Büyüyen işletmeyi en çok nakit dönüşüm süresi zorlar. Erken nakit büyümenin yakıtıdır.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Vadeli faturayı nakde çevirme'),
          kurumsal: h(3, 'Vadeli satışta peşin para, vade riski finans ortağında'),
        },
      },
      {
        id: 'kargo',
        ad: 'Kargo ve teslimat',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Toptan siparişte kargo maliyeti kârı doğrudan etkiler. Anlaşmalı tarife ve kargo bağlantısı her gönderide zaman ve para kazandırır. Takip numarası alıcının “kargom nerede” sorusunu ortadan kaldırır.',
        dayanak: {
          yazar: 'Eliyahu Goldratt',
          eser: 'The Goal',
          ilke: 'Sistemin hızını en dar boğaz belirler. Satıcının dar boğazı çoğunlukla paketleme ve sevkiyattır.',
        },
        canli: ['feature.functional.cargo_integration', 'feature.logistics.insured_shipping'],
        sozler: [21],
        pano: 'Lojistik: kargo kataloğu, etiket, takip, iade lojistiği, çok taşıyıcılı teklif',
        hucre: {
          standart: h(1, 'Gönderi kaydı, barkodlu etiket ve takip bağlantısı'),
          pro: h(2, 'Kargo firması bağlantısı ve anlaşmalı kargo tarifesi', { hazirlik: 'hazir-degil' }),
          kurumsal: h(3, 'Çok taşıyıcılı fiyat karşılaştırma', { hazirlik: 'yakinda' }),
        },
      },
      {
        id: 'yillik-odeme',
        ad: 'Yıllık peşin ödeme',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          `Yıllık peşin ödeme indirim değil, peşin ödeme seçeneğidir. Peşin ödeyen satıcı 12 ay kullanır, ${12 - KAZANC_AY} aylık ücret öder. Bu kazanç yıllık seçimin nedenidir.`,
        dayanak: {
          yazar: 'Richard Thaler',
          eser: 'Mental Accounting Matters',
          ilke: 'İnsanlar kazancı ayrı bir hesapta görür. Açıkça adı konan kazanç seçimi kolaylaştırır.',
        },
        hucre: {
          standart: h(2, `Yıllık peşin ödemede ${KAZANC_AY} aylık ücret kadar kazanç`),
          pro: h(2, `Yıllık peşin ödemede ${KAZANC_AY} aylık ücret kadar kazanç`, {
            vurgu: `12 ay kullanırsınız, ${12 - KAZANC_AY} aylık ücret ödersiniz. Kazanç ${PLATINIUM} pakette daha büyüktür.`,
          }),
          kurumsal: h(2, 'Yıllık sözleşme koşulu teklifte belirlenir'),
        },
      },
      {
        id: 'toptan-kural',
        ad: 'Toptan sipariş kuralları',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Toptancı tek adet satmak istemez. En az adet, koli katı ve üst sınır siparişi toptan düzende tutar. Miktara göre hazırlık süresi alıcıya doğru termin verir.',
        dayanak: {
          yazar: 'Taiichi Ohno',
          eser: 'Toyota Production System',
          ilke: 'Akış belli parti büyüklüğüyle düzenlenince israf azalır.',
        },
        hucre: {
          standart: h(2, 'En az adet, koli katı, üst sınır ve termin'),
          pro: h(2, 'Toptan kurallar, stoksuz ön sipariş ve ürün özelleştirme seçeneği', {
            hazirlik: 'ayar',
          }),
          kurumsal: h(3, 'Bütün miktar ve üretim kuralları', {
            hazirlik: 'ayar',
          }),
        },
      },
      {
        id: 'sevkiyat',
        ad: 'Koli ve palet sevkiyatı, kendi kargo tarifeniz',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Toptan sipariş çoğunlukla koli ve palette gider. Kendi tarifenizi bölge, il, ağırlık ve desiye göre tanımlarsınız. Teslim kanıtı yüklenince “teslim almadım” tartışması biter.',
        dayanak: {
          yazar: 'Martin Christopher',
          eser: 'Logistics and Supply Chain Management',
          ilke: 'Lojistiğin maliyeti ve hızı müşteriye sunulan değerin parçasıdır.',
        },
        hucre: {
          standart: h(2, 'Koli ve Euro palet, kendi kargo tarifeniz, depodan teslim ve teslim kanıtı'),
          pro: h(2, 'Koli ve palet, 81 il için kargo fiyat hesaplayıcı ve parçalı sevkiyat', {
            vurgu: 'Kargo ücretini sipariş öncesinde hesaplarsınız. Büyük siparişi koli ve palete bölerek gönderirsiniz.',
          }),
          kurumsal: h(3, 'Sürücü ve plaka takipli kendi aracınızla sevkiyat', {
            hazirlik: 'ayar',
          }),
        },
      },
      {
        id: 'numune',
        ad: 'Numune satışı',
        tur: 'is-akisi',
        hazirlik: 'hazir-degil',
        canli: ['feature.sales.sample_sales'],
        neden:
          'Yeni alıcı büyük siparişten önce malı görmek ister. Ücretli numune bu riski küçültür. Numune bedeli ilk toptan siparişten düşülebilir.',
        dayanak: {
          yazar: 'Everett Rogers',
          eser: 'Diffusion of Innovations',
          ilke: 'Denenebilen yenilik daha hızlı benimsenir.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Ücretli numune ilanı ve siparişi'),
          kurumsal: h(3, 'Numune satışı ve bedelin ilk toptan siparişe mahsubu'),
        },
      },
      {
        id: 'vadeli-satis',
        ad: 'Siparişte vadeli satış',
        tur: 'is-akisi',
        hazirlik: 'hazir-degil',
        sozler: [2],
        neden:
          'Alıcı vadeli almak, satıcı peşin almak ister. Finans ortağı alıcıya 30 ila 90 gün vade açar. Satıcı parasını peşin alır, vade riski finans ortağındadır.',
        dayanak: {
          yazar: 'Richard Thaler ve Cass Sunstein',
          eser: 'Nudge',
          ilke: 'Ödemeyi zamana yaymak kararı kolaylaştırır.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Finans ortağıyla siparişte vade'),
          kurumsal: h(3, 'Özel sınırlı tedarik zinciri finansmanı'),
        },
      },
      {
        id: 'toplu-tedarik',
        ad: 'Çarşı ölçeğinde toplu tedarik anlaşmaları',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        sozler: [33],
        neden:
          'Tek dükkân koli, bant ve streç filmi pahalıya alır. Çarşı topluluğu adına toplu pazarlık birim maliyeti düşürür. Bu paket indirimi değildir, girdi maliyeti avantajıdır.',
        dayanak: {
          yazar: 'Michael Porter',
          eser: 'Competitive Strategy',
          ilke: 'Alıcı gücü birleşince tedarikçiyle pazarlık gücü artar.',
        },
        hucre: {
          standart: h(1, 'Anlaşmalı ambalaj ve sarf tedarikçileri'),
          pro: h(2, 'Ambalaj, anlaşmalı kart okuyucu (POS) ve sigorta teklifleri'),
          kurumsal: h(3, 'Yüksek hacimli özel kurumsal tedarik koşulları'),
        },
      },
    ],
  },
  {
    id: 'ekip',
    ad: 'Yanınızdaki ekip',
    soz: 'Yalnız yazılım değil, sizin için çalışan bir ekip alırsınız.',
    duzey: 'Artırılmış ürün',
    duzeyNeden: `${KOTLER}: hizmet, ürünü taklit edilemez yapar. Rakip yazılımı kopyalayabilir, satıcıyla kurulan ilişkiyi kopyalayamaz.`,
    satirlar: [
      {
        id: 'karsilama',
        ad: 'Karşılama programı (ilk 14 gün)',
        tur: 'hizmet',
        hazirlik: 'ekip',
        pano: 'Yeni kayıtlar: ilk 14 gün akışı, 48 saatte kurulum',
        neden:
          'Yeni satıcının ilk iki haftası kalıp kalmayacağını belirler. Ekip kayıttan 1 ila 2 saat sonra arar ve vitrini 48 saatte açar. 7. gün kontrol, 14. gün karar görüşmesi yapılır.',
        dayanak: {
          yazar: 'Lincoln Murphy',
          eser: 'Customer Success',
          ilke: 'Müşteri istediği sonuca ilk günlerde ulaşırsa kalır. Karşılama programı ilk sonucu öne çeker.',
        },
        hucre: {
          standart: h(2, 'İlk 20 ürün ücretsiz yüklenir, vitrin 48 saatte açılır', {
            vurgu: `${BASIC} pakette de yalnız kalmazsınız. Vitrininiz 48 saatte açılır ve ekip sizinle düzenli görüşür.`,
          }),
          pro: h(2, '1 ila 2 saatte arama, 48 saatte vitrin, 14 günde 3 görüşme'),
          kurumsal: h(3, 'Karşılama programı ve kurumsal kurulum planı'),
        },
      },
      {
        id: 'destek',
        kapsam: ['destek'],
        ad: 'Destek düzeyi ve yanıt süresi',
        tur: 'hizmet',
        hazirlik: 'ayar',
        neden:
          'Satıcı sorun yaşadığında yanıt bekleyerek geçen her saat kaçan sipariştir. Destek masası ilk yanıt ve çözüm süresini her saat ölçer. Süreler mesai saatleri içindir. Güvenen satıcı kalır ve paketini büyütür.',
        dayanak: {
          yazar: 'Valarie Zeithaml, A. Parasuraman ve Leonard Berry',
          eser: 'Delivering Quality Service (SERVQUAL)',
          ilke: 'Müşteri hizmet kalitesini en çok güvenilirlik ve yanıt hızıyla ölçer.',
        },
        canli: ['feature.support.tier', 'feature.support.dedicated'],
        hucre: {
          standart: h(1, 'Yazılı destek, 8 saatte ilk yanıt ve 48 saatte çözüm'),
          pro: h(2, 'Öncelikli sıra, 2 saatte ilk yanıt ve 8 saatte çözüm', {
            vurgu: 'Sorununuz öncelikli sıraya girer. İlk yanıt 2 saatte gelir. Destek masası süreyi her saat ölçer.',
          }),
          kurumsal: h(3, 'Acil sıra, 30 dakikada ilk yanıt ve 4 saatte çözüm', {
            vurgu: 'Kurumsal alıcı beklemez. Acil talebinize 30 dakikada ilk yanıt gelir.',
          }),
        },
      },
      {
        id: 'hesap-yoneticisi',
        ad: 'Size atanmış hesap yöneticisi',
        tur: 'hizmet',
        hazirlik: 'ekip',
        neden:
          'Her sorunda aynı kişiyle konuşan satıcı derdini baştan anlatmaz. Hesap yöneticisi işinizi tanır ve fırsatı önceden görür. Satıcı büyüdükçe aynı kişi yanında kalır.',
        dayanak: {
          yazar: 'Nick Mehta, Dan Steinman ve Lincoln Murphy',
          eser: 'Customer Success',
          ilke: 'Müşteriyi tanıyan tek bir sorumlu, sorunu çıkmadan önce görür.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Size atanmış bir hesap yöneticisi', {
            vurgu: 'Her sorunda aynı kişiyle konuşursunuz. Hesap yöneticiniz işinizi tanır, sorunu baştan anlatmazsınız.',
          }),
          kurumsal: h(3, 'Size ayrılmış müşteri ekibi'),
        },
      },
      {
        id: 'buyume-gorusmesi',
        ad: 'Büyüme görüşmesi',
        tur: 'hizmet',
        hazirlik: 'ekip',
        neden:
          'Satıcının en çok satan ürünü ve en çok dönen müşterisi büyümenin en kısa yoludur. Düzenli görüşme bu güçlü yanı verilerle gösterir ve bir sonraki adımı belirler. Satıcı paketin karşılığını her ay somut olarak görür.',
        dayanak: {
          yazar: 'Marcus Buckingham',
          eser: 'Now, Discover Your Strengths',
          ilke: 'Büyüme zayıf yanı düzeltmekten çok güçlü yanı büyütmekten gelir. Görüşme en güçlü ürünü ve müşteriyi büyütür.',
        },
        hucre: {
          standart: h(1, 'Ayda bir arama ve değer raporu'),
          pro: h(2, 'Ayda bir büyüme görüşmesi ve hedef takibi', {
            vurgu: `${PLATINIUM} pakette hesap yöneticiniz her ay satış verinizi sizinle okur. En çok satan ürün ve en çok dönen müşteri için bir sonraki adım belirlenir.`,
          }),
          kurumsal: h(3, 'Ortak satış planı ve üç ayda bir yönetim sunumu'),
        },
      },
      {
        id: 'klinik',
        ad: 'Birebir destek ve açık klinik',
        tur: 'hizmet',
        hazirlik: 'ekip',
        pano: 'Organizatör rolü: 18:00 birebir destek, cumartesi 11:30 açık klinik',
        neden:
          'Satıcının sorusu çoğunlukla küçük ama acildir. Her iş günü 18:00’de birebir destek, cumartesi 11:30’da açık klinik vardır. Takılan satıcı bir gün içinde yol alır.',
        dayanak: {
          yazar: 'Valarie Zeithaml, A. Parasuraman ve Leonard Berry',
          eser: 'Delivering Quality Service (SERVQUAL)',
          ilke: 'Müşteri hizmeti en çok erişilebilirlik ve yanıt hızıyla ölçer.',
        },
        hucre: {
          standart: h(2, 'Her iş günü birebir destek, cumartesi açık klinik'),
          pro: h(2, 'Her iş günü birebir destek, cumartesi açık klinik'),
          kurumsal: h(2, 'Her iş günü birebir destek, cumartesi açık klinik'),
        },
      },
      {
        id: 'kurulum',
        ad: 'Dijital satışa hazırlık',
        tur: 'hizmet',
        hazirlik: 'ekip',
        neden:
          'Esnafın en büyük engeli zaman ve alışkanlıktır. Ekibimiz fotoğrafı çeker ve ürünü yükler. Satıcı ilk günden dolu bir vitrinle açılır. İlk talep erken gelir ve satıcı platformda kalır.',
        dayanak: {
          yazar: 'Robert Cialdini',
          eser: 'Influence',
          ilke: 'Karşılıklılık: önce emek veren taraf güven kazanır. Kurulumu birlikte yapmak ilişkinin ilk adımıdır.',
        },
        sozler: [20],
        hucre: {
          standart: h(1, 'İlk 20 ürünün fotoğrafı ve yüklenmesi ücretsiz, tam kurulum ek hizmettir'),
          pro: h(2, 'Dükkânda fotoğraf çekimi ve ürün yükleme pakete dahil', {
            vurgu: `Kurulum hizmeti ${PLATINIUM} paketin içindedir (8 Aralık 2026 kararı). Ayrıca kurulum ücreti ödenmez.`,
          }),
          kurumsal: h(3, 'Kurulum, ürün metni yazımı ve çeviri dahil'),
        },
      },
      {
        id: 'icgoru',
        ad: 'Pazar içgörü raporu',
        tur: 'hizmet',
        hazirlik: 'planlanan',
        neden:
          'Satıcı alıcıların ne aradığını ve neyi bulamadığını göremez. Platform bu talebi görür. Aranan ama bulunamayan ürün satıcıya yeni bir satış fırsatıdır.',
        dayanak: {
          yazar: 'Matthew Dixon ve Brent Adamson',
          eser: 'The Challenger Sale',
          ilke: 'Müşteriye kendi işi hakkında yeni bir şey öğreten satıcı kazanır. Rapor satıcıya pazarını öğretir.',
        },
        hucre: {
          standart: h(1, 'Haftalık bülten: en çok aranan 5 ürün grubu', { hazirlik: 'ekip' }),
          pro: h(2, 'Kategori raporu, aranan ama bulunamayan ürünler ve fiyat aralığı'),
          kurumsal: h(3, 'Size özel pazar araştırması'),
        },
      },
      {
        id: 'egitim',
        ad: 'Esnaf akademisi',
        tur: 'hizmet',
        hazirlik: 'ekip',
        neden:
          'Dijital satışı bilmeyen satıcı aracı yarım kullanır ve sonuç alamaz. Eğitim kullanımı artırır, kullanan satıcı sonuç alır, sonuç alan satıcı kalır.',
        dayanak: {
          yazar: 'Jay Conrad Levinson',
          eser: 'Guerrilla Marketing',
          ilke: 'Bilgi vermek en ucuz ve en kalıcı pazarlama silahıdır. Eğitilen müşteri sadık müşteridir.',
        },
        sozler: [34, 39],
        hucre: {
          standart: h(2, 'Her iş günü 17:00 eğitim, haftada 5 oturum'),
          pro: h(2, 'Her iş günü eğitim ve ekibinize özel eğitim'),
          kurumsal: h(3, 'Yönetici eğitimi ve ihracat atölyesi'),
        },
      },
      {
        id: 'bulusma',
        ad: 'Sektör buluşması',
        tur: 'topluluk',
        hazirlik: 'ekip',
        pano: 'Organizatör rolü: salı ve perşembe 15 kişilik buluşma',
        neden:
          'Aynı sektördeki satıcılar birbirinden en hızlı öğrenir. Haftada iki kez 15 kişilik buluşma yapılır. Satıcı yeni alıcı ve iş ortağıyla tanışır.',
        dayanak: {
          yazar: 'Jay Conrad Levinson',
          eser: 'Guerrilla Marketing',
          ilke: 'İlişki en ucuz ve en kalıcı pazarlama kanalıdır. Buluşma ilişkiyi düzenli kılar.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Haftada iki 15 kişilik sektör buluşmasına davet'),
          kurumsal: h(3, 'Buluşmaya öncelikli davet ve eşleştirme etkinliği'),
        },
      },
      {
        id: 'video',
        ad: 'Satıcı hikâyesi videosu',
        tur: 'hizmet',
        hazirlik: 'ekip',
        pano: 'Dijital pazarlama: haftada 2 satıcı hikâyesi videosu, yazılı izinle',
        neden:
          'Alıcı ürünün arkasındaki insanı görmek ister. 45 ila 60 saniyelik röportaj videosu satıcıyı tanıtır ve güven verir. Video Instagram, YouTube, TikTok, LinkedIn, Facebook ve blogda yayınlanır.',
        dayanak: {
          yazar: 'Donald Miller',
          eser: 'Building a StoryBrand',
          ilke: 'İnsanlar hikâyeyi hatırlar. Kahramanı müşteri olan hikâye satış yapar.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Yılda bir tanıtım videosu (45 ila 60 saniye), 6 kanalda paylaşım', {
            vurgu: 'Ekibimiz dükkânınızda röportaj çeker. Video vitrininizde ve 6 sosyal medya kanalında sizi tanıtır.',
          }),
          kurumsal: h(3, 'Marka videosu ve altyazılı kısa kesitler'),
        },
      },
      {
        id: 'mentor',
        ad: 'Rehberlik programı',
        tur: 'hizmet',
        hazirlik: 'planlanan',
        pano: 'Organizatör rolü: mentor programı',
        neden:
          'Deneyimli satıcı yeni satıcının yıllarını kısaltır. Rehberlik programı satıcıyı başarılı bir esnafla eşleştirir. Program 18 Ocak 2027 Pazartesi başlar.',
        dayanak: {
          yazar: 'Marcus Buckingham',
          eser: 'First, Break All the Rules',
          ilke: 'İnsanlar güçlü yanını gören bir rehberle büyür.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Deneyimli bir esnafla rehberlik eşleşmesi'),
          kurumsal: h(3, 'Yönetici rehberliği'),
        },
      },
      {
        id: 'hizmet-ortaklari',
        ad: 'Hizmet ortakları rehberi',
        tur: 'hizmet',
        hazirlik: 'planlanan',
        pano: 'Satış ortaklığı: hizmet ortakları rehberi',
        neden:
          'Satıcının ihtiyacı yalnız pazaryeri değildir. Katalog stüdyosu, e-ihracat danışmanı, muhasebe yazılımı bayisi ve gümrük müşaviri de gerekir. Rehber güvenilir ortağı bulmayı kısaltır.',
        dayanak: {
          yazar: 'Michael Porter',
          eser: 'Competitive Advantage',
          ilke: 'Değer zincirinin halkaları bağlanınca maliyet düşer. Ortak ağı zinciri tamamlar.',
        },
        hucre: {
          standart: h(1, 'Rehbere erişim'),
          pro: h(2, 'Rehber ve ortakla tanıştırma'),
          kurumsal: h(3, 'Hesap yöneticisiyle ortak seçimi'),
        },
      },
      {
        id: 'oda-protokol',
        ad: 'Oda ve dernek iş birlikleri',
        tur: 'topluluk',
        hazirlik: 'ekip',
        pano: 'Organizatör rolü: oda ve dernek iş birliği protokolleri',
        neden:
          'Oda ve dernek etkinliği esnafın güvendiği buluşma yeridir. Organizatör bu kurumlarla iş birliği protokolü yapar. Satıcı heyetlerde ve ortak etkinliklerde yer alır.',
        dayanak: {
          yazar: 'Robert Putnam',
          eser: 'Bowling Alone',
          ilke: 'Sosyal sermaye bir güven ağıdır. Ağdaki işletme daha kolay iş bulur.',
        },
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Protokollü oda ve dernek etkinliklerine davet', {
            vurgu: 'Oda ve dernek etkinliklerinde sizi tanıtırız. Esnafın güvendiği ortamda yeni iş bağlantısı kurarsınız.',
          }),
          kurumsal: h(3, 'Sektör protokollerinde öncelikli temsil ve heyet eşleşmesi'),
        },
      },
    ],
  },
  {
    id: 'guven',
    ad: 'Güven ve itibar',
    soz: 'Alıcı sizi sahte satıcıdan ayırır.',
    duzey: 'Beklenen ürün',
    duzeyNeden: `${KOTLER}: işletmeler arası ticarette güven, alıcının ilk sorduğu şeydir. Güven yoksa öteki özellikler görülmez.`,
    satirlar: [
      {
        id: 'dogrulama',
        kapsam: ['dogrulama'],
        ad: 'Şirket doğrulaması',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Alıcı ilk kez çalışacağı satıcının gerçekten var olduğunu bilmek ister. Doğrulama rozeti bu soruyu sormadan cevaplar. Rozetli satıcı ilk siparişi daha kolay alır.',
        dayanak: {
          yazar: 'Robert Cialdini',
          eser: 'Influence',
          ilke: 'Otorite ve sosyal kanıt: üçüncü tarafın onayı, satıcının kendi sözünden daha inandırıcıdır.',
        },
        canli: ['feature.storefront.manufacturer_badge_tier'],
        hucre: {
          standart: h(2, c('feature.storefront.manufacturer_badge_tier', 'standart')),
          pro: h(2, c('feature.storefront.manufacturer_badge_tier', 'pro')),
          kurumsal: h(2, c('feature.storefront.manufacturer_badge_tier', 'kurumsal')),
        },
      },
      {
        id: 'sozlesme',
        ad: 'Sözleşme ve kişisel veri güvencesi',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Alıcı her siparişte satıcının koşullarını onaylar ve onay kayda geçer. Anlaşmazlıkta kimin neyi kabul ettiği bellidir. Kişisel veriler KVKK’ya göre saklanır, dışa aktarılır ve silinir.',
        dayanak: {
          yazar: 'Stephen M. R. Covey',
          eser: 'The Speed of Trust',
          ilke: 'Güven arttıkça iş hızlanır ve maliyet düşer. Kayıtlı koşul, pazarlığı ve anlaşmazlığı kısaltır.',
        },
        hucre: {
          standart: h(3, 'Siparişte koşul onayı, KVKK (kişisel verileri koruma kanunu) araçları ve 30 gün önceden fiyat bildirimi', {
            vurgu: `Hukuki güvence ${BASIC} pakette de eksiksizdir. Satış koşullarınız her siparişte alıcıya onaylatılır ve kayıt altında kalır.`,
          }),
          pro: h(3, 'Siparişte koşul onayı, KVKK araçları ve 30 gün önceden fiyat bildirimi'),
          kurumsal: h(3, 'Siparişte koşul onayı, KVKK araçları ve 30 gün önceden fiyat bildirimi'),
        },
      },
      {
        id: 'istoc-adresi',
        ad: 'İstoç adresiyle mağaza',
        tur: 'guvence',
        hazirlik: 'planlanan',
        neden:
          'İstoç adı alıcının zihninde toptan ticaretle zaten eşleşmiştir. Dükkânın blok ve numarasıyla görünmesi dijital mağazayı gerçek bir dükkâna bağlar. Alıcı gelip görebileceği satıcıya daha çok güvenir.',
        dayanak: {
          yazar: 'Al Ries ve Jack Trout',
          eser: 'Positioning',
          ilke: 'Zihinde var olan bir konumu kullanmak yeni bir konum kurmaktan çok daha ucuzdur.',
        },
        sozler: [30],
        hucre: {
          standart: h(2, 'Çarşı ve blok adresiyle görünür'),
          pro: h(2, 'Çarşı ve blok adresiyle görünür'),
          kurumsal: h(3, 'Adres, marka sayfası ve showroom bilgisi'),
        },
      },
      {
        id: 'alici-dogrulama',
        ad: 'Alıcı doğrulaması ve ödeme geçmişi',
        tur: 'guvence',
        hazirlik: 'planlanan',
        neden:
          'Toptan satışta en pahalı hata tahsil edilemeyen faturadır. Alıcının kimliği ve ödeme geçmişi önceden görülürse risk sipariş gelmeden ölçülür. Satıcı vadeyi bilerek verir.',
        dayanak: {
          yazar: 'Daniel Kahneman ve Amos Tversky',
          eser: 'Prospect Theory',
          ilke: 'Kaybın acısı aynı büyüklükteki kazancın sevincinden büyüktür. Kaybı önleyen özellik satıcıya kazançtan daha değerli gelir.',
        },
        sozler: [4, 11],
        hucre: {
          standart: h(1, 'Alıcının vergi numarası biçim denetimi', { hazirlik: 'hazir' }),
          pro: h(2, 'Alıcının haftalık güvenilirlik notu (A ile F arası)', {
            hazirlik: 'ayar',
            vurgu: 'Vade vermeden önce alıcının platformdaki geçmişini görürsünüz. Not her hafta sipariş, ödeme ve iptal kaydından hesaplanır.',
          }),
          kurumsal: h(3, 'Güvenilirlik notu ve alıcı için vade sınırı önerisi'),
        },
      },
      {
        id: 'iade',
        ad: 'İptal ve iade yönetimi',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Toptan siparişte iade ve iptal kaçınılmazdır. Nedeni kayıtlı, kargosu düzenli bir iade alıcıyı küstürmez. Kolay iade gören alıcı ilk siparişi daha rahat verir.',
        dayanak: {
          yazar: 'Tony Hsieh',
          eser: 'Delivering Happiness',
          ilke: 'Zahmetsiz iade, satın alma kararındaki riski alır. Riski alınan müşteri daha çok ve daha sık alır.',
        },
        pano: 'İade: talep türleri, kargo ücreti kuralları, iade faturası ve irsaliye, şikayetten destek talebine',
        hucre: {
          standart: h(2, 'İptal, iade nedeni ve iade gönderisi'),
          pro: h(2, 'İptal, iade nedeni ve iade gönderisi'),
          kurumsal: h(2, 'İptal, iade nedeni ve iade gönderisi'),
        },
      },
      {
        id: 'denetim',
        kapsam: ['rozet'],
        ad: 'Yerinde denetim rozeti',
        tur: 'guvence',
        hazirlik: 'planlanan',
        neden:
          'Yerinde denetlenmiş satıcı, aynı malı satan rakiplerinden kanıtla ayrılır. Yabancı ve kurumsal alıcı denetimi çoğunlukla şart koşar. Rozet bu kapıyı açar.',
        dayanak: {
          yazar: 'Michael Spence',
          eser: 'Job Market Signaling',
          ilke: 'Maliyetli bir işaret, iddiadan daha inandırıcıdır. Denetimden geçmek satıcının kalitesini kanıtlar.',
        },
        sozler: [27],
        hucre: {
          standart: h(1, 'İlk sektörde ücretsiz, sonra ek modülle yılda bir'),
          pro: h(1, 'İlk sektörde ücretsiz, sonra ek modülle yılda bir'),
          kurumsal: h(2, 'Teklife dahil edilebilir'),
        },
      },
      {
        id: 'sonuc-guvencesi',
        ad: 'Sonuç güvencesi',
        tur: 'guvence',
        hazirlik: 'planlanan',
        neden:
          'Satıcının en büyük çekincesi para verip sonuç alamamaktır. Ölçülebilir sonuç sözü bu riski platforma taşır. Riski alınan satıcı kararı daha kolay verir.',
        dayanak: {
          yazar: 'Jay Abraham',
          eser: 'Getting Everything You Can Out of All You’ve Got',
          ilke: 'Riski tersine çevirmek: riski satıcı değil hizmeti veren üstlenirse karar kolaylaşır.',
        },
        sozler: [9],
        pano: '%100 satış garantisi',
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Belirlenen sürede ölçülebilir sonuç yoksa ücret iadesi'),
          kurumsal: h(3, 'Sözleşmeye bağlı satış hedefi güvencesi'),
        },
      },
      {
        id: 'satis-sozlesmesi',
        ad: 'Toptan satış sözleşmesi',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Toptan satışta vade, teslim şekli ve iade koşulu yazılı olmazsa anlaşmazlık çıkar. Seçimlerinizden 3 resmi sözleşme metni üretilir. Her sipariş değiştirilemez bir izle ve banka hesabı sürümüyle kayda geçer.',
        dayanak: {
          yazar: 'Oliver Williamson',
          eser: 'The Economic Institutions of Capitalism',
          ilke: 'Açık sözleşme fırsatçılığı ve pazarlık maliyetini azaltır.',
        },
        hucre: {
          standart: h(3, 'Vade, çek, akreditif, teslim şekli, muayene süresi ve yetkili mahkeme seçimli sözleşme'),
          pro: h(3, 'Vade, çek, akreditif, teslim şekli, muayene süresi ve yetkili mahkeme seçimli sözleşme'),
          kurumsal: h(3, 'Vade, çek, akreditif, teslim şekli, muayene süresi ve yetkili mahkeme seçimli sözleşme'),
        },
      },
      {
        id: 'sertifika',
        ad: 'Kalite belgesi ve süre uyarısı',
        tur: 'guvence',
        hazirlik: 'ayar',
        neden:
          'Kurumsal ve yabancı alıcı kalite belgesi sorar. ISO (uluslararası standart), CE (Avrupa uygunluk işareti) ve TSE (Türk Standartları Enstitüsü) belgesi bunlardandır. Doğrulanmış belge ürünü sertifika filtresinde öne çıkarır. Süre dolmadan 30 ve 7 gün önce uyarı gelir.',
        dayanak: {
          yazar: 'Joseph Juran',
          eser: 'Juran’s Quality Handbook',
          ilke: 'Kalite belgelenince alıcı aynı denetimi tekrar yapmaz.',
        },
        hucre: {
          standart: h(1, 'Mağaza belgesi yükleme ve süre takibi'),
          pro: h(2, 'Mağaza ve ürün belgesi, sertifika filtresinde görünürlük'),
          kurumsal: h(3, 'Çok markalı belge havuzu ve uyumluluk takibi'),
        },
      },
      {
        id: 'yenileme-guvencesi',
        ad: 'Yenileme gecikmesinde vitrin güvencesi',
        tur: 'guvence',
        hazirlik: 'hazir',
        neden:
          'Ödemesi gecikebilen esnaf vitrininin bir gecede kapanmasından korkar. Yenileme ödemesi beklenirken vitrin ve ilanlar 14 gün açık kalır. Bu ücretsiz süre değildir, ödeme borcu sürer. Katalog ve müşteri verisi silinmez.',
        dayanak: {
          yazar: 'Leonard Berry',
          eser: 'Discovering the Soul of Service',
          ilke: 'Müşteri en çok zor anında gördüğü adalete bağlanır.',
        },
        hucre: {
          standart: h(3, 'Ödeme beklenirken 14 gün vitrin açık, bitişten 7 ve 1 gün önce uyarı, veri silinmez'),
          pro: h(3, 'Ödeme beklenirken 14 gün vitrin açık, bitişten 7 ve 1 gün önce uyarı, veri silinmez'),
          kurumsal: h(3, 'Ödeme beklenirken 14 gün vitrin açık, bitişten 7 ve 1 gün önce uyarı, veri silinmez'),
        },
      },
      {
        id: 'uyusmazlik',
        ad: 'Kayıtlı uyuşmazlık ve hakemlik',
        tur: 'guvence',
        hazirlik: 'planlanan',
        sozler: [28],
        neden:
          'Eksik ya da ayıplı mal iddiası kanıtsız kalırsa iki taraf da kaybeder. Kanıt dosyası ve karar akışı anlaşmazlığı kısaltır. Haklı iadede taşıma yükü platform anlaşmasıyla çözülür.',
        dayanak: {
          yazar: 'Roger Fisher ve William Ury',
          eser: 'Getting to Yes',
          ilke: 'Nesnel ölçüte dayanan çözüm iki tarafın ilişkisini korur.',
        },
        hucre: {
          standart: h(1, 'Kanıtlı uyuşmazlık dosyası'),
          pro: h(2, 'Platform hakemliği ve anlaşmalı iade taşıması'),
          kurumsal: h(3, 'Öncelikli uyuşmazlık masası'),
        },
      },
    ],
  },
  {
    id: 'buyume',
    ad: 'Ekip, veri ve büyüme',
    soz: 'Bugün satın, yarın büyüyün.',
    duzey: 'Potansiyel ürün',
    duzeyNeden: `${KOTLER}: ürünün gelecekte dönüşebileceği her şeydir. Satıcı bugün aldığı paketin yarın büyüyen işine yeteceğini görmek ister.`,
    satirlar: [
      {
        id: 'kullanici',
        kapsam: ['kullanici'],
        ad: 'Ekip hesabı ve yetki',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'İşletme sahibi bütün işi kendisi yaparsa satışa zaman kalmaz. Ekip hesabı sipariş ve kayıt işini çalışana devreder. Sahip satışa ve müşteriye odaklanır.',
        dayanak: {
          yazar: 'Peter Drucker',
          eser: 'The Effective Executive',
          ilke: 'Yönetici zamanını en çok katkı sağladığı işe ayırır. Gerisini devretmek etkinliğin şartıdır.',
        },
        canli: ['quota.max_sub_users', 'quota.max_co_owners', 'feature.role.custom_creation'],
        hucre: {
          standart: h(1, `${c('quota.max_sub_users', 'standart')} alt kullanıcı, hazır rol ve kâr ile banka bilgisini gizleme`),
          pro: h(2, `${c('quota.max_sub_users', 'pro')} alt kullanıcı, ${c('quota.max_co_owners', 'pro')} ortak sahip, ayrı ödeme yetkisi ve süreli yetki devri`, {
            vurgu: 'Sipariş, ürün ve müşteri işini çalışanlarınız kendi hesabıyla yürütür. Siz satışa ve büyümeye zaman ayırırsınız.',
          }),
          kurumsal: h(3, `${c('quota.max_sub_users', 'kurumsal')} alt kullanıcı, sınırsız ortak sahip, rol profilleri ve günlük onay sınırı`, {
            vurgu: 'Satış, depo ve muhasebe çalışanınız kendi rolüyle çalışır. Büyük tutarlı işlem onay sınırına takılır ve yöneticiye gider.',
          }),
        },
      },
      {
        id: 'crm',
        ad: 'Müşteri kayıtları (CRM)',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Toptancının asıl serveti tekrar sipariş veren müşterisidir. Kayıt tutulmazsa müşteri unutulur ve rakibe gider. CRM her müşterinin ne zaman, ne aldığını gösterir ve tekrar siparişi hatırlatır.',
        dayanak: {
          yazar: 'Frederick Reichheld',
          eser: 'The Loyalty Effect',
          ilke: 'Müşteriyi elde tutmadaki küçük bir artış kârı büyük ölçüde artırır. Elde tutmanın aracı müşteriyi tanımaktır.',
        },
        canli: ['feature.crm.module'],
        hucre: {
          standart: h(0, 'Ek olarak alınır'),
          pro: h(3, 'CRM modülü pakete dahil', {
            vurgu: `${BASIC} paket ve CRM eki birlikte ${PLATINIUM} paketten biraz ucuzdur. ${PLATINIUM} aradaki küçük farkla ${c('quota.max_sub_users', 'pro')} kullanıcı, varyant ve yazılım bağlantısı da verir. Müşteri kaydı tutan satıcı için daha kârlı seçim ${PLATINIUM} pakettir.`,
          }),
          kurumsal: h(3, 'CRM modülü pakete dahil'),
        },
      },
      {
        id: 'baglanti',
        ad: 'Yazılım bağlantısı (API ve olay bildirimi)',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Kendi yazılımı olan satıcı bilgiyi iki yerde tutmak istemez. Bağlantı stok, fiyat ve siparişi kendiliğinden eşitler. Elle aktarım biter, stok hatası azalır.',
        dayanak: {
          yazar: 'Michael Porter',
          eser: 'Competitive Advantage',
          ilke: 'Değer zincirinin halkaları bağlanınca maliyet düşer. Bağlantı, satıcının iç işini platforma bağlar.',
        },
        canli: ['feature.api.access', 'quota.api_rate_limit', 'feature.api.webhook'],
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, `${c('feature.api.access', 'pro')} bağlantı, dakikada ${c('quota.api_rate_limit', 'pro')} istek ve olay bildirimi`, {
            vurgu: `Stok ve fiyatınız kendi yazılımınızla eşitlenir. Bu bağlantı ${BASIC} pakette yoktur.`,
          }),
          kurumsal: h(3, `${c('feature.api.access', 'kurumsal')} bağlantı, dakikada ${c('quota.api_rate_limit', 'kurumsal')} istek ve olay bildirimi`, {
            vurgu: 'Kendi yazılımınız stok, fiyat ve siparişi platformla kendiliğinden eşitler. Bağlantı yoğun saatte de yavaşlamaz.',
          }),
        },
      },
      {
        id: 'rapor',
        kapsam: ['analitik', 'disa-aktarim', 'gelismis'],
        ad: 'Satış ve veri raporları',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Hangi ürünün sattığını bilmeyen satıcı stoğu sezgiyle yönetir. Rapor neyin sattığını ve neyin durduğunu gösterir. Satıcı parasını satan ürüne bağlar.',
        dayanak: {
          yazar: 'Eric Ries',
          eser: 'The Lean Startup',
          ilke: 'Kurmak, ölçmek ve öğrenmek bir döngüdür. Ölçmeyen işletme öğrenemez.',
        },
        canli: ['feature.analytics.basic', 'feature.functional.commission_report', 'feature.analytics.export', 'feature.analytics.advanced'],
        hucre: {
          standart: h(2, 'Ürün ve ilan istatistikleri, yanıt hızı ve tekrar sipariş karnesi', {
            vurgu: `${BASIC} pakette de ilgi gören ve duran ürünlerinizi görürsünüz.`,
          }),
          pro: h(2, 'İlan istatistikleri, müşteri göstergeleri ve veri dışa aktarımı', { hazirlik: 'yakinda' }),
          kurumsal: h(3, 'Gelişmiş raporlar ve veri dışa aktarımı', { hazirlik: 'yakinda' }),
        },
      },
      {
        id: 'stok-paneli',
        ad: 'Stok paneli',
        tur: 'yazilim',
        hazirlik: 'hazir',
        sozler: [23],
        neden:
          'Stoğu bilmeyen satıcı ya biten malı satar ya da duran mala para bağlar. Telefondaki stok paneli neyin bittiğini ve neyin sattığını gösterir.',
        dayanak: {
          yazar: 'Eliyahu Goldratt',
          eser: 'The Goal',
          ilke: 'Darboğaz görünmezse yönetilemez. Stok, satıcının en sık darboğazıdır.',
        },
        hucre: {
          standart: h(2, 'Stok, en çok satan ürün ve düşük stok uyarısı'),
          pro: h(2, 'Stok, en çok satan ürün ve düşük stok uyarısı'),
          kurumsal: h(3, 'Çok depolu stok görünümü', { hazirlik: 'yakinda' }),
        },
      },
      {
        id: 'bildirim',
        ad: 'Müşteriye otomatik bildirim',
        tur: 'is-akisi',
        hazirlik: 'hazir',
        neden:
          'Siparişi hakkında haber alamayan alıcı arar, sorar ve güvenini kaybeder. Kendiliğinden giden bildirim bu soruları ortadan kaldırır. Hatırlatma da yarım kalan alışverişi geri getirir.',
        dayanak: {
          yazar: 'Seth Godin',
          eser: 'Permission Marketing',
          ilke: 'İzin veren müşteriye giden beklenen, kişisel ve ilgili mesaj en etkili pazarlamadır.',
        },
        pano: 'Bildirim sistemi ve e-posta senaryoları: teklif, sipariş, kargo, sepeti terk, fiyat ve stok',
        hucre: {
          standart: h(2, 'Sipariş, kargo ve teklif e-postası, tarayıcı bildirimi'),
          pro: h(2, 'Sepeti terk eden ve fiyatı düşen ürün hatırlatması', { hazirlik: 'planlanan' }),
          kurumsal: h(3, 'Kendi şablonunuz ve toplu gönderim', { hazirlik: 'planlanan' }),
        },
      },
      {
        id: 'ortaklik',
        ad: 'Kendi satış ortaklarınız',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        neden:
          'Memnun müşteri ve iş ortağı en inandırıcı satış elemanıdır. Takip bağlantısıyla gelen siparişi ortağa yazmak bu gücü düzenli bir kanala çevirir. Satıcı yalnız sonuç için öder.',
        dayanak: {
          yazar: 'Philip Kotler',
          eser: 'Marketing 4.0',
          ilke: 'Müşteri yolculuğunun son adımı savunuculuktur. Markayı savunan müşteri yeni müşteri getirir.',
        },
        pano: 'Satış ortaklığı: başvuru, takip bağlantısı, atıf süresi, komisyon kuralı, hakediş onayı, ortak paneli',
        hucre: {
          standart: h(0, 'Yok'),
          pro: h(2, 'Takip bağlantısı ve ortak komisyonu'),
          kurumsal: h(3, 'Ortak paneli, hakediş onayı ve ödeme talebi'),
        },
      },
      {
        id: 'tavsiye-odulu',
        ad: 'Tavsiye ve davet ödülü',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        sozler: [32],
        neden:
          'Esnaf en çok komşusunun tavsiyesine güvenir. Tavsiye eden satıcı 2 ay, gelen yeni satıcı 1 ay ücretsiz kullanır. Ödül kullanım ayıdır, paket indirimi değildir.',
        dayanak: {
          yazar: 'Jonah Berger',
          eser: 'Contagious',
          ilke: 'Ağızdan ağıza yayılan tavsiye en inandırıcı reklamdır.',
        },
        hucre: {
          standart: h(2, 'Tavsiye eden 2 ay, yeni satıcı 1 ay ücretsiz kullanır'),
          pro: h(2, 'Tavsiye eden 2 ay, yeni satıcı 1 ay ücretsiz kullanır'),
          kurumsal: h(2, 'Tavsiye eden 2 ay, yeni satıcı 1 ay ücretsiz kullanır'),
        },
      },
      {
        id: 'alici-odulu',
        ad: 'Alıcı getirme ödülü',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        pano: 'Oyunlaştırma: her 5 aktif alıcıya 1 ay',
        neden:
          'Kendi alıcısını platforma getiren satıcı iki tarafı da büyütür. Her 5 aktif alıcıya 1 ay ücretsiz kullanım kazanılır. Ödül çalışmayla kazanılır, satın alınmaz.',
        dayanak: {
          yazar: 'Gabe Zichermann ve Christopher Cunningham',
          eser: 'Gamification by Design',
          ilke: 'Kazanılan ödül davranışı tekrarlatır.',
        },
        hucre: {
          standart: h(2, 'Her 5 aktif alıcıya 1 ay ücretsiz kullanım'),
          pro: h(2, 'Her 5 aktif alıcıya 1 ay ücretsiz kullanım'),
          kurumsal: h(2, 'Her 5 aktif alıcıya 1 ay ücretsiz kullanım'),
        },
      },
      {
        id: 'kurucu',
        ad: 'Kurucu satıcı ve çarşı topluluğu',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        neden:
          'İlk katılan satıcılar platformun kurallarını birlikte belirlerse platform onların ihtiyacına göre büyür. Komşu dükkânlarla birlikte açılmak alıcıya tek sepette daha çok ürün sunar. Topluluk satıcıyı tek başına bırakmaz.',
        dayanak: {
          yazar: 'Geoffrey Moore',
          eser: 'Crossing the Chasm',
          ilke: 'Yeni bir pazar önce küçük ve birbirine bağlı bir öncü grupla kazanılır. Öncüler sonra gelenlere kanıt olur.',
        },
        sozler: [31, 35],
        hucre: {
          standart: h(2, 'Kurucu satıcı kuruluna katılım (ilk 100 esnaf), kesintisiz abonelikte bugünkü fiyat korunur'),
          pro: h(2, 'Kurucu satıcı kurulu, komşu dükkânlarla tek sepet ve fiyat koruma'),
          kurumsal: h(3, 'Çarşı kampanyalarına ortak marka katılımı ve sözleşmeli çok yıllık fiyat'),
        },
      },
      {
        id: 'ihracat',
        ad: 'İhracata hazırlık',
        tur: 'topluluk',
        hazirlik: 'planlanan',
        neden:
          'İhracat altyapısı hazır olduğunda önce hazırlıklı satıcılar kazanır. Ürün bilgisi bugünden eksiksiz tutulursa yurt dışına açılmak haftalar değil günler sürer.',
        dayanak: {
          yazar: 'Theodore Levitt',
          eser: 'The Globalization of Markets',
          ilke: 'Teknoloji pazarları birbirine yaklaştırır. Standart ve eksiksiz ürün bilgisi her pazarda satar.',
        },
        canli: ['feature.support.vat_refund_advisory'],
        sozler: [36, 37],
        hucre: {
          standart: h(1, 'İhracat bekleme listesinde ilk sıra'),
          pro: h(2, 'Ürün bilgisinin ihracata hazırlık denetimi, küçük gönderiyle ihracat evrakı ve devlet desteği rehberi'),
          kurumsal: h(3, 'Vergi ve ihracat danışmanlığı', { hazirlik: 'hazir-degil' }),
        },
      },
      {
        id: 'panel',
        ad: 'Satıcı paneli, hazır grafikler ve geri alma',
        tur: 'yazilim',
        hazirlik: 'hazir',
        neden:
          'Satıcı işin durumunu tek bakışta görmek ister. Panelde ciro, sipariş ve sevkiyat için 11 hazır grafik vardır. Vergi ve fatura alanının yanında sade açıklama durur. Silinen görsel 30 gün geri gelir.',
        dayanak: {
          yazar: 'Stephen Few',
          eser: 'Information Dashboard Design',
          ilke: 'İyi gösterge paneli önemli olanı tek bakışta gösterir.',
        },
        hucre: {
          standart: h(2, '11 hazır grafik, alan açıklamaları ve 30 gün geri alma'),
          pro: h(2, '11 hazır grafik, alan açıklamaları ve 30 gün geri alma'),
          kurumsal: h(2, '11 hazır grafik, alan açıklamaları ve 30 gün geri alma'),
        },
      },
    ],
  },
  {
    id: 'karar-disi',
    ad: 'Bilerek vermediğimiz sözler',
    soz: 'Bu maddeleri vermiyoruz. Nedenini açıkça yazıyoruz.',
    duzey: 'Ürünün sınırı',
    duzeyNeden: `${KOTLER}: ürünün düzeyleri kadar sınırı da tanımlanır. Sınırı açık yazılan paket, söz vermediği şeyle karıştırılmaz.`,
    satirlar: [
      {
        id: 'yillik-bedava',
        ad: 'Yıllık ödemeyi indirim diye anlatmak',
        tur: 'guvence',
        hazirlik: 'karar-disi',
        neden:
          'Yıllık peşin ödeme indirim değil, peşin ödeme seçeneğidir. Peşin ödemenin kazancı “Yıllık peşin ödeme” satırında değer olarak yazar. Fiyat herkes için aynıdır.',
        dayanak: {
          yazar: 'Rafi Mohammed',
          eser: 'The Art of Pricing',
          ilke: 'Tutarlı fiyat alıcının güvenini korur.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'tavsiye-indirimi',
        ad: 'Tavsiyeye %15 paket indirimi',
        tur: 'topluluk',
        hazirlik: 'karar-disi',
        neden:
          'Tavsiye ödülü ücretsiz kullanım ayıdır (8 Aralık 2026 kararı). Paket indirimi verilmez. Fiyat herkes için aynıdır.',
        dayanak: {
          yazar: 'Jonah Berger',
          eser: 'Contagious',
          ilke: 'İnsanlar ödül için değil, iyi görünmek için tavsiye eder.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'ortak-indirimi',
        ad: 'Mali müşavir ya da iş ortağı indirimi',
        tur: 'topluluk',
        hazirlik: 'karar-disi',
        neden:
          'Referansla gelen satıcıya %20 indirim verilmez. Fiyat herkes için aynıdır. Ortak indirimi kararla kapalıdır.',
        dayanak: {
          yazar: 'Robert Cialdini',
          eser: 'Influence',
          ilke: 'Tutarlılık güven üretir. Herkese aynı fiyat tutarlı bir sözdür.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'kademeli-komisyon',
        ad: 'Satıştan kademeli komisyon',
        tur: 'guvence',
        hazirlik: 'karar-disi',
        neden:
          'Satıştan komisyon alınmaz (13 Kasım 2026 kararı). Yazılımda komisyon anahtarı kapalıdır. Satıcı büyüdükçe platforma ödediği pay büyümez.',
        dayanak: {
          yazar: 'W. Chan Kim ve Renée Mauborgne',
          eser: 'Blue Ocean Strategy',
          ilke: 'Sektörün kanıksadığı maliyeti kaldırmak yeni bir pazar açar.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'basic-varyant',
        ad: `${BASIC} pakette beden ve renk seçeneği`,
        tur: 'yazilim',
        hazirlik: 'karar-disi',
        neden:
          `${BASIC} pakette beden ve renk seçeneği yoktur (13 Kasım 2026 kararı). Varyant ${PLATINIUM} paketin lider özelliğidir. Yazılımda ürün formu kilidi tamamlanmalıdır.`,
        dayanak: {
          yazar: 'Madhavan Ramanujam ve Georg Tacke',
          eser: 'Monetizing Innovation',
          ilke: 'Her paket bir lider özellikle satılır.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'emanet',
        ad: 'Emanet ödeme (parayı platformda tutma)',
        tur: 'guvence',
        hazirlik: 'karar-disi',
        neden:
          'Bugün istoc.com alıcının parasını tutmaz. Emanet ödeme ileri tarihli bir karardır. Hazır olana kadar söz verilmez.',
        dayanak: {
          yazar: 'George Akerlof',
          eser: 'The Market for Lemons',
          ilke: 'Güvence sözü ancak gerçekten verilebiliyorsa güven üretir.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
      {
        id: 'yabanci-ad',
        ad: 'Yabancı adla kazanan teklif kutusu',
        tur: 'yazilim',
        hazirlik: 'karar-disi',
        neden:
          'Aynı ürünü satanlar arasındaki kutu sitede İngilizce adıyla anılmaz. Bu iş “Aynı ürünü satanlar arasında sıralama” satırında Türkçe adla anlatılır. Kapalı olan özellik değil, addır.',
        dayanak: {
          yazar: 'Al Ries ve Jack Trout',
          eser: 'Positioning',
          ilke: 'Ad, alıcının zihnindeki ilk bilgidir.',
        },
        hucre: {
          standart: h(0, 'Verilmez'),
          pro: h(0, 'Verilmez'),
          kurumsal: h(0, 'Verilmez'),
        },
      },
    ],
  },
];

export const DEGER_SATIRLARI: DegerSatiri[] = DEGER_GRUPLARI.flatMap((g) => g.satirlar);

/**
 * Ek modülün eklenebildiği ücretli paketler (8 Aralık 2026 Salı: ek modüller fiyat tablosunun parçasıdır). Kaynak
 * `EK_MODULLER[].paketler` metnidir: “Bütün paketler” üç ücretli paketin hepsidir, aksi hâlde metinde geçen paket adları.
 */
export const ekModulPaketleri = (m: Pick<EkModul, 'paketler'>): UcretliPaketId[] =>
  /^Bütün/.test(m.paketler) ? [...UCRETLI_PAKETLER] : UCRETLI_PAKETLER.filter((p) => m.paketler.includes(AD[p]));

/** Hücrenin geçerli hazırlığı: hücrede ayrıca yazılmadıysa satırın hazırlığı. */
export const hucreHazirligi = (s: DegerSatiri, p: UcretliPaketId): DegerHazirlik => s.hucre[p].hazirlik ?? s.hazirlik;

/* ---------- Paket kartları ---------- */

export interface PaketKarti {
  /** Pakete göre seviye: tablo sütun başlığında ve kartta yazar. */
  seviye: 1 | 2 | 3;
  seviyeAdi: string;
  /** Sonucu anlatan tek cümle: satıcı kahramandır, paket rehberdir. */
  baslik: string;
  /** Yapılacak iş: paket satıcının hangi işini görür? */
  is: string;
  /** Kartta öne çıkan satırlar (değer tablosundaki satır kimlikleri). Sıra önem sırasıdır. */
  oneCikanlar: string[];
  /** Ekibin bu pakette satıcı için yaptığı işler. */
  ekip: string[];
  /** Yalnız öne çıkan pakette: neden bu paket? */
  nedenler?: string[];
  /** Bir üst pakete geçiş cümlesi. Yalnız söz verilebilen özelliğe dayanır (hazır olmayan özellik geçiş nedeni yazılmaz). */
  gecis?: string;
}

export const PAKET_KARTLARI: Record<UcretliPaketId, PaketKarti> = {
  standart: {
    seviye: 1,
    seviyeAdi: 'Düzenli satış',
    baslik: 'Dükkânınız her gün ve her saat açık. Talep size gelir, siz yanıtlarsınız.',
    is: 'Tek dükkânlı satıcının vitrinini dijitale taşır ve düzenli talep akışı kurar.',
    oneCikanlar: ['teklif-yaniti', 'komisyon', 'karsilama', 'urun-sayisi', 'fiyat-kurali', 'klinik', 'egitim', 'sozlesme'],
    ekip: ['İlk 20 ürününüzü ücretsiz yükler ve vitrininizi açar.', 'İlk 14 günde vitrininizi açar ve sizinle 3 kez görüşür.', 'Her ay arar ve değer raporu gönderir.', 'Her iş günü eğitim ve birebir destek verir.'],
    gecis: `Beden ve renk seçeneği, müşteri kayıtları ya da ekip hesabı gerekince ${PLATINIUM} paket gerekir.`,
  },
  pro: {
    seviye: 2,
    seviyeAdi: 'Büyüme',
    baslik: 'Ekibiniz, vitrininiz, müşterileriniz ve muhasebeniz tek yerde.',
    is: 'Büyüyen işletmenin satışını, müşteri takibini ve faturasını tek akışta toplar.',
    oneCikanlar: ['teklif-yaniti', 'varyant', 'crm', 'kurulum', 'buyume-gorusmesi', 'depolama', 'destek', 'baglanti'],
    ekip: [
      'Dükkânınızda fotoğraf çeker ve ürünlerinizi yükler.',
      'Hesap yöneticiniz her ay satış verinizi sizinle okur.',
      'Destek talebinize 2 saatte ilk yanıt verir.',
      'Yılda bir tanıtım videonuzu çeker ve 6 kanalda paylaşır.',
      'Haftada iki sektör buluşmasına sizi davet eder.',
      'Oda ve dernek etkinliklerine sizi davet eder.',
    ],
    nedenler: [
      `Beden ve renk seçeneği yalnız ${PLATINIUM} ve ${ENTERPRISE} paketlerinde vardır.`,
      `CRM pakete dahildir. ${BASIC} paket ve CRM eki birlikte ${PLATINIUM} paketten yalnız biraz ucuzdur.`,
      'Teklif yanıtı dört katına, depolama on katına çıkar. Kurulum pakete dahildir.',
    ],
    gecis: `Sınırsız teklif yanıtı, sınırsız depolama ve acil destek gerekince ${ENTERPRISE} paket gerekir.`,
  },
  kurumsal: {
    seviye: 3,
    seviyeAdi: 'Ölçek',
    baslik: 'Kurumsal alıcıya kurumsal altyapıyla satın.',
    is: 'Çok kullanıcılı işletmeye sınırsız katalog, sınırsız depolama ve acil destek verir.',
    oneCikanlar: ['teklif-yaniti', 'urun-sayisi', 'depolama', 'kullanici', 'destek', 'baglanti', 'satis-bolgesi', 'sozlesme'],
    ekip: [
      'Hedef kurumsal alıcılarınıza ulaşır.',
      'Acil destek talebinize 30 dakikada ilk yanıt verir.',
      'Sektör buluşmasına sizi öncelikle davet eder.',
      'Oda ve dernek protokollerinde sizi öncelikle temsil eder.',
      'Yönetici eğitimi ve ihracat atölyesi verir.',
    ],
  },
};

/** Ücretsiz paket şeridi: paket karşılaştırmaya girmez, giriş kapısıdır. */
export const BASLANGIC: { baslik: string; metin: string; hazirlik: DegerHazirlik } = {
  hazirlik: 'hazir-degil',
  baslik: 'Ücretsiz başlayın',
  metin: `Vitrininizi açın ve gelen teklif isteklerini görün. Yanıt vermek için ${BASIC} pakete geçin.`,
};

/* ---------- Sunum ilkeleri ---------- */

/** Tablonun kuruluşunda kullanılan sunum ve fiyat psikolojisi ilkeleri. Sayfa bunları okura açıkça yazar. */
export interface SunumIlkesi {
  id: string;
  ad: string;
  yazar: string;
  uygulama: string;
}

export const SUNUM_ILKELERI: SunumIlkesi[] = [
  {
    id: 'bes-duzey',
    ad: 'Ürünün beş düzeyi',
    yazar: 'Philip Kotler',
    uygulama: 'Tablo çekirdek faydayla (yeni müşteri) başlar, beklenen ve artırılmış ürünle sürer, potansiyel ürünle (büyüme) biter.',
  },
  {
    id: 'iyi-daha-iyi',
    ad: 'İyi, daha iyi, en iyi',
    yazar: 'Hermann Simon',
    uygulama: `Üç basamak her satıcıya bir yer bırakır. ${BASIC} giriş, ${PLATINIUM} hedef, ${ENTERPRISE} tavandır.`,
  },
  {
    id: 'merkez',
    ad: 'Merkez sahne etkisi',
    yazar: 'Ana Valenzuela ve Priya Raghubir',
    uygulama: `İnsanlar ortadaki seçeneği daha çok seçer. ${PLATINIUM} ortadadır, yükseltilmiş yüzeyde ve vurgu kenarıyla durur.`,
  },
  {
    id: 'cipa',
    ad: 'Çapa etkisi',
    yazar: 'Daniel Kahneman ve Amos Tversky',
    uygulama: `${ENTERPRISE} paketin sınırsız değerleri ve teklif fiyatı çapadır. Çapanın yanında ${PLATINIUM} ölçülü görünür.`,
  },
  {
    id: 'tuzak',
    ad: 'Karşılaştırma ve tuzak seçeneği',
    yazar: 'Dan Ariely',
    uygulama: `${BASIC} paket ve CRM eki birlikte ${PLATINIUM} paketten yalnız biraz ucuzdur. Okur aradaki küçük farkla gelen varyantı ve kullanıcıları görür. Hiçbir pakette değer gizlenmez.`,
  },
  {
    id: 'lider',
    ad: 'Lider özellik',
    yazar: 'Madhavan Ramanujam ve Georg Tacke',
    uygulama: 'Her paketin seçilme nedeni ipuçlu hücrelerde yazar. Kimsenin istemediği zorunlu özellik pakete konmaz.',
  },
  {
    id: 'kayip',
    ad: 'Kayıptan kaçınma',
    yazar: 'Daniel Kahneman ve Amos Tversky',
    uygulama: 'Ücretsiz pakette teklif istekleri görünür ama yanıtlanamaz. Satıcı kaçan talebi görür ve ücretli pakete geçer.',
  },
  {
    id: 'is',
    ad: 'Yapılacak iş',
    yazar: 'Clayton Christensen',
    uygulama: 'Her kart paketin satıcı için gördüğü işi tek cümleyle yazar. Özellik listesi bu cümleden sonra gelir.',
  },
  {
    id: 'kahraman',
    ad: 'Kahraman müşteridir',
    yazar: 'Donald Miller',
    uygulama: 'Metinler “siz” diye konuşur ve sonucu anlatır. Platform rehberdir, satıcı kahramandır.',
  },
  {
    id: 'durustluk',
    ad: 'Önce zayıf yanı söylemek',
    yazar: 'Robert Cialdini',
    uygulama: 'Hazır olmayan özellik açıkça işaretlenir. Eksiğini söyleyen satıcının öteki sözlerine daha çok güvenilir.',
  },
  {
    id: 'gerilla',
    ad: 'Gerilla pazarlama',
    yazar: 'Jay Conrad Levinson',
    uygulama: 'Pahalı reklam yerine eğitim, topluluk ve komşu dükkân gücü pakete değer olarak girer.',
  },
];

export const DEGER_TABLOSU_NOTU = `Bu tablo bir öneridir. istoc.com’daki bugünkü sınırlar Fiyatlandırma gerekçesi sayfasındaki bugünkü planlar tablosundadır. Satış görüşmesinde yalnız ${SOZ_VERILIR.map((d) => `“${DEGER_HAZIRLIK_ADI[d]}”`).join(', ').replace(/, (?=[^,]*$)/, ' ve ')} işaretli satırlar söz olarak verilir.`;

export const paketAdi = (p: UcretliPaketId) => AD[p];
