// /mailing/ sayfasının hazır metinleri: Thoptan ve iStoc bilgilendirme e-postası.
// Altyapı Segika sitesindeki /mailing sayfasının kopyasıdır. Yalnız içerik değişti (kullanıcı kararı 23 Aralık 2026 Çarşamba).
// Kullanıcının verdiği sabit bilgiler: istoc.com küresel platformdur. thoptan.com ulusal platformdur.
// Thoptan okuru istoc.com ağına bağlar. Slogan aynen "connect to istoc.com" yazılır.
// Kart cümlelerinin kaynağı iki yerdir:
// - "brosur": brosur/istoc/metin.md (Thoptan iş ortaklığı kılavuzunun onaylı metni).
// - "istoc": istoc.com ana sayfa önerisindeki kaynak cümleleri. Bu cümleler canlı sitede doğrulanmıştı.
// Bu dosyaya kaynağı olmayan sayı, fiyat, tarih ya da söz yazılmaz.
export const THOPTAN_ADRESI = 'https://thoptan.com';
export const ISTOC_ADRESI = 'https://istoc.com';
/** Kullanıcının verdiği slogan. Harfi harfine böyle yazılır. */
export const SLOGAN = 'connect to istoc.com';
export const EN_COK_KART = 3;

export type Kart = { kod: string; baslik: string; metin: string; kaynak: 'brosur' | 'istoc' };
export type PlatformTanitimi = { kod: string; ad: string; ozet: string; href: string };
export type KitleKodu = 'satici' | 'alici';
export type Kitle = { ad: string; konu: string; giris: string; kapanis: string; kartlar: string[]; platformlar: string[] };

// Değer kartları. Gönderen en çok EN_COK_KART kart seçer.
export const kartlar: Kart[] = [
  { kod: 'toptan-alici', baslik: 'Toptan alıcıyla doğrudan buluşun.', metin: 'iStoc sizi toptan alıcıyla doğrudan buluşturur.', kaynak: 'istoc' },
  { kod: 'katalog', baslik: 'Kataloğunuzu bir bağlantıyla paylaşın.', metin: 'Thoptan kataloğu bir bağlantıyla paylaşır. Alıcı sepetini kendisi doldurur.', kaynak: 'brosur' },
  { kod: 'komisyon', baslik: 'Satışınızdan komisyon alınmaz.', metin: 'Thoptan satıcının satışından komisyon almaz.', kaynak: 'brosur' },
  { kod: 'siparis', baslik: 'Siparişleri tek ekranda toplayın.', metin: 'WhatsApp’tan gelen siparişler tek ekranda toplanır.', kaynak: 'brosur' },
  { kod: 'urun-bilgisi', baslik: 'Ürün bilginiz alıcı için hazır olsun.', metin: 'Ürün bilgisi eksiksiz tutulur. Ölçü, ağırlık, malzeme ve üretildiği ülke yazılır.', kaynak: 'brosur' },
  { kod: 'deneme', baslik: 'Önce ücretsiz deneyin.', metin: 'Satıcı paketini 14 gün ücretsiz denersiniz.', kaynak: 'brosur' },
  { kod: 'uretici', baslik: 'Üreticiyle aracısız buluşun.', metin: 'iStoc üreticiyi alıcıyla aracısız buluşturur.', kaynak: 'istoc' },
  { kod: 'dogrulama', baslik: 'Doğrulanmış mağazadan alın.', metin: 'Rozetli mağazanın kimlik ve işletme doğrulamasını iStoc yapar.', kaynak: 'istoc' },
  { kod: 'siparis-izleme', baslik: 'Siparişiniz teslimata kadar izlenir.', metin: 'iStoc sipariş koşullarınızı saklar. Siparişinizi teslimata kadar izler.', kaynak: 'istoc' },
  { kod: 'odeme', baslik: 'Ödemeyi doğrudan satıcıya yapın.', metin: 'Ödemeyi satıcının sunduğu yöntemle doğrudan satıcıya yaparsınız. iStoc ödemeyi tutmaz.', kaynak: 'istoc' },
];

// İki platformun kısa tanıtımı. Seçilen platform e-postada bağlantısıyla görünür.
export const platformTanitimlari: PlatformTanitimi[] = [
  { kod: 'thoptan', ad: 'thoptan.com', ozet: 'Türkiye içindeki platformumuzdur. Sizi istoc.com ağına bağlar.', href: `${THOPTAN_ADRESI}/` },
  { kod: 'istoc', ad: 'istoc.com', ozet: 'Küresel platformumuzdur. Toptan satış ve ticaret için kurulmuş bir pazaryeridir.', href: `${ISTOC_ADRESI}/` },
];

// Alıcı önce bilgi istediyse bu cümle giriş metninden önce gelir.
export const talepTesekkuru = 'Thoptan ve iStoc hakkında bilgi istediğiniz için teşekkür ederiz.';

const giris =
  'Size iki platformumuzu kısaca tanıtmak istiyoruz.\nthoptan.com Türkiye içindeki platformumuzdur. istoc.com küresel platformumuzdur.\nThoptan sizi istoc.com ağına bağlar. Sloganımız da budur: connect to istoc.com.';
const kapanis = 'İki siteye aşağıdaki bağlantılardan bakabilirsiniz.\nSorunuz olursa bu e-postayı yanıtlayın.';

// Kitleye göre hazır metinler. Gönderen bu metinleri sayfada değiştirebilir.
export const kitleler: Record<KitleKodu, Kitle> = {
  satici: {
    ad: 'Satıcı firma',
    konu: 'Thoptan sizi istoc.com ağına bağlar',
    giris,
    kapanis,
    kartlar: ['toptan-alici', 'katalog', 'komisyon'],
    platformlar: ['thoptan', 'istoc'],
  },
  alici: {
    ad: 'Alıcı firma',
    konu: 'thoptan.com ve istoc.com ile tanışın',
    giris,
    kapanis,
    kartlar: ['uretici', 'dogrulama', 'siparis-izleme'],
    platformlar: ['thoptan', 'istoc'],
  },
};

export const gorusmeTurleri = ['Telefon görüşmesi', 'Çevrim içi görüşme', 'Yüz yüze görüşme'] as const;
