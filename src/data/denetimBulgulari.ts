/**
 * Fiyat tablosu denetim bulguları (kullanıcı isteği 8 Aralık 2026 Salı). Gemini (Antigravity) fiyat tablosunu
 * tradehub_core sürüm 15 koduyla ve proje verisiyle karşılaştırdı. Kullanıcı “önerilmeyenler dahil, tüm bulguları ekle”
 * dedi. Yeni özellikler fiyat tablosuna satır olarak girdi (`paketDegeri.ts`). Kararla çelişen maddeler tablonun
 * “Bilerek vermediğimiz sözler” grubundadır. Tablonun kendi tutarsızlıkları ve yapılan iş burada, Fiyatlandırma gerekçesi
 * sayfasındadır. Her bulgu kodla ya da proje verisiyle yeniden doğrulandı.
 */
import { CRM_EKI_AYLIK_EUR, eur, paketler } from './gelirModelleri';
import { DEFAULT_PARAMS } from './params';

export type BulguDurumu = 'duzeltildi' | 'acik' | 'yanlis';
export const BULGU_DURUMU_ADI: Record<BulguDurumu, string> = {
  duzeltildi: 'Düzeltildi',
  acik: 'Açık, karar ya da yazılım işi',
  yanlis: 'Bulgu doğru değil',
};

export interface DenetimBulgusu {
  id: string;
  ad: string;
  durum: BulguDurumu;
  metin: string;
}

const TABLO = paketler(DEFAULT_PARAMS);
const fiyat = (id: 'standart' | 'pro') => TABLO.find((p) => p.id === id)?.aylikEur ?? 0;
const basicCrm = fiyat('standart') + CRM_EKI_AYLIK_EUR;
const fark = fiyat('pro') - basicCrm;

export const DENETIM_NOTU =
  'Gemini 8 Aralık 2026 Salı günü fiyat tablosunu yazılım koduyla karşılaştırdı. Yeni özellikler tabloya satır olarak girdi. Kararla çelişen maddeler “Bilerek vermediğimiz sözler” grubundadır. Tablonun kendi tutarsızlıkları ve yapılan iş aşağıdadır.';

export const DENETIM_BULGULARI: DenetimBulgusu[] = [
  {
    id: 'kadro',
    ad: 'Ekip hizmeti ile kadro takvimi',
    durum: 'duzeltildi',
    metin:
      'Talep toplayan ekip, hesap yöneticisi, büyüme görüşmesi ve kurulum artık “Planlanan” yazar. Rolün kadroya giriş ayı satırın nedeninde durur. Paket kartlarındaki ekip sözleri kadrodaki rollere indirildi.',
  },
  {
    id: 'kurulum',
    ad: 'Kurulum kartta kesin söz gibiydi',
    durum: 'duzeltildi',
    metin: 'Kurulum satırı “karar bekliyor” ve “Planlanan” yazar. Platinium kartının öne çıkanlarından çıkarıldı.',
  },
  {
    id: 'alt-kullanici',
    ad: 'Alt kullanıcı sayısı',
    durum: 'acik',
    metin:
      'Tablo canlı paket verisini yazar, yani 1, 3 ve 10 alt kullanıcı. Yazılımın başlangıç verisi 1, 10 ve sınırsız der. Canlı ayar ile başlangıç verisi eşitlenmeli.',
  },
  {
    id: 'yanit-sayaci',
    ad: 'Aylık teklif yanıtı sınırı',
    durum: 'acik',
    metin:
      'Yanıt hakkı yazılımda çalışır. Aylık 20 ve 40 yanıt sınırı ise henüz sayılmaz. Satıcı söz verilenden az almaz. Sayaç yazılımcının işidir.',
  },
  {
    id: 'depolama',
    ad: 'Ücretli paketlerde depolama satırı yoktu',
    durum: 'duzeltildi',
    metin: 'Depolama satırı 500 MB (megabayt), 5 GB ve sınırsız olarak eklendi. Aylık görsel trafiği ve yapay zekâ işlemi de ayrı satırdır.',
  },
  {
    id: 'ucretsiz',
    ad: 'Ücretsiz şerit bugün çalışıyor gibi görünüyordu',
    durum: 'duzeltildi',
    metin: 'Şeride “Hazır değil” etiketi eklendi. Ücretsiz paket bugün istoc.com’da açılamaz.',
  },
  {
    id: 'deneme',
    ad: 'Deneme önerisi ile ücretsiz süre kuralı',
    durum: 'acik',
    metin:
      'Karar sorusu 14 günlük deneme önerir. Onboarding kuralı ise ücretsiz süreyi kapatır. Karar sorusuna bu çelişkinin notu eklendi. Deneme bitince beden ve renkli ürünün durumu da karar ister.',
  },
  {
    id: 'crm',
    ad: 'CRM karşılaştırma hesabı',
    durum: 'duzeltildi',
    metin: `Basic paket ve CRM eki birlikte ayda ${eur(basicCrm)} tutar. Platinium paket ayda ${eur(fiyat('pro'))} tutar. Fark ayda ${eur(fark)} olduğu için metin “biraz ucuzdur” diye düzeltildi.`,
  },
  {
    id: 'ek-modul',
    ad: 'Üç ek modül eksik denildi',
    durum: 'yanlis',
    metin: 'Ek teklif yanıt hakkı, veri raporları ve eşleştirme etkinlikleri zaten ek modül tablosundadır.',
  },
  {
    id: 'hazirlik',
    ad: 'Bugün çalışan özellik “Yakında” görünüyordu',
    durum: 'duzeltildi',
    metin:
      'Koli ve palet sevkiyatı ayrı satır oldu ve bugün çalışır. Alıcının haftalık güvenilirlik notu “Ayarla açılır” yazar. Stok paneli ve düşük stok uyarısı “Bugün çalışır” yazar.',
  },
  {
    id: 'vitrin-guvencesi',
    ad: '14 günlük vitrin güvencesi ile ek süre kuralı',
    durum: 'acik',
    metin:
      'Yazılım yenileme ödemesi gecikince vitrini 14 gün açık tutar. Bu ücretsiz süre değildir, ödeme borcu sürer. Onboarding kuralı ise ek süre önermez. Güvencenin satışta anlatılması karar ister.',
  },
];
