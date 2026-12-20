/**
 * CRM masası rehberi: Segika ve iStoc (Thoptan). Kullanıcı kararı 13 Aralık 2026 Pazar:
 * - Günlük arama hedefi 100’dür. Artı eksi yüzde 10 kabul edilir: 90 ile 110 arası.
 * - Diğer hedefler bu sayıdan medyan (orta değer) yaklaşımıyla türetilir. Gerçekçi olmalıdır.
 * - Sayfa CRM masasına oturan kişinin sorularına cevap verir: hedeflerim, sınırlarım, ne yapacağım, ne diyeceğim.
 *
 * Hedef zinciri (100 arama):
 * - Telefonu açan: yaklaşık 25 (20 ile 30 arası). B2B soğuk aramada açılma oranı çoğu listede yüzde 20 ile 30 arasıdır.
 * - Nitelikli görüşme: 10 (8 ile 12 arası). Açanların yaklaşık yüzde 40’ı yetkili kişidir ve konuşmayı sürdürür.
 * - Randevu: 2 (1 ile 3 arası). Aramadan randevuya oran orta değerde yüzde 2 ile 3 arasıdır.
 * - Haftalık randevu 12: 5 gün × 2 + cumartesi 1 ile 2. Bu sayı rol tanımındaki ilk basamakla (12) aynıdır.
 * - Gerçekleşen görüşme en az yüzde 70: 12 randevunun 9’u.
 * Oranlar başlangıç tahminidir. İlk ayın gerçek kayıtlarıyla yönetim düzeltir.
 * Kaynaklar: src/data/roles.ts (CRM rolleri), src/data/onboarding.ts (iStoc arama kuralları), src/data/canliPaketler.ts,
 * src/data/degerOnerisi.ts, cronbi-segika src/data (site, fiyat, ürünler) ve Segika blogu. Ücret ve saat: cronbi-ik ilanı.
 * Sayfadaki kişisel sonuçlar örnek veridir.
 */
import { CANLI_DENEME_GUN, CANLI_PAKETLER } from './canliPaketler';
import { ILK_FIYAT_EUR, eur } from './gelirModelleri';
import { DEFAULT_PARAMS } from './params';
import { num } from '../lib/format';

export type CrmProje = 'segika' | 'istoc';

export interface Hedef { ad: string; hedef: string; aralik: string; ne: string; ikon: IkonAdi }
export type IkonAdi = 'telefon' | 'kulaklik' | 'not' | 'takvim' | 'mesaj' | 'kisi-ekle' | 'ekran' | 'yuzde' | 'gazete' | 'magaza';
export interface Konusma { kim: 'Siz' | 'Müşteri'; soz: string }
export interface Adim { baslik: string; ne: string; ornek: Konusma[] }
export interface Itiraz { der: string; soyle: string }
export interface Alici { alici: string; dert: string; soru: string; fayda: string }

/** Satış sonrası müşteri desteği (yalnız iStoc). Kaynak: src/data/onboarding.ts (yeni kayıt adımları, 14 gün). */
export interface DestekSureci {
  ozet: string;
  hedefler: Hedef[];
  yol: { gun: string; ad: string; ne: string; durum: string }[];
  durumlar: { durum: string; yap: string[] }[];
  sinirlar: string[];
}

export interface CrmVeri {
  urun: string;
  /** İki süreç sorumluluğu olan masada süreçlerin adı ve kısa tanımı. */
  surecler?: { ad: string; ne: string }[];
  destek?: DestekSureci;
  gunPlani?: [string, string][];
  huniBaslik: string;
  gorev: string;
  gorevAlt: string;
  kimiAradiniz: string;
  randevuAdi: string;
  sonucAdi: string;
  gunluk: Hedef[];
  haftalik: Hedef[];
  /** Huni: 100 aramadan ne çıkar? */
  huni: { ad: string; sayi: number; not: string }[];
  ne: string[];
  sinirlar: string[];
  adimlar: Adim[];
  alicilar: Alici[];
  anlatilacaklar: { baslik: string; metin: string }[];
  kanitNotu: string;
  fiyat: { baslik: string; satirlar: [string, string][]; not: string };
  itirazlar: Itiraz[];
  crmKaydi: string[];
}

/* Ortak sayılar. Değiştirmek için yalnız burayı değiştirin. */
const GUNLUK = (randevuAdi: string): Hedef[] => [
  { ad: 'Arama', hedef: '100', aralik: '90 ile 110 arası', ne: 'Numarayı çevirdiğiniz her arama sayılır. Aynı kişiyi aynı gün bir kez sayın.', ikon: 'telefon' },
  { ad: 'Telefonu açan kişi', hedef: 'Yaklaşık 25', aralik: '20 ile 30 arası', ne: 'Bu sayı listenin kalitesine bağlıdır. Sizin hedefiniz değildir, yol göstericidir.', ikon: 'kulaklik' },
  { ad: 'Gerçek görüşme', hedef: '10', aralik: '8 ile 12 arası', ne: 'Yetkili kişiyle konuştunuz. Derdini CRM’e yazdınız.', ikon: 'not' },
  { ad: randevuAdi, hedef: '2', aralik: '1 ile 3 arası', ne: 'Gün, saat ve katılacak kişi belli. Müşteri “evet” dedi.', ikon: 'takvim' },
  { ad: 'Mesaj ve e-posta', hedef: '20', aralik: '18 ile 22 arası', ne: 'Yalnız izin veren kişilere kişisel mesaj gönderin.', ikon: 'mesaj' },
  { ad: 'Yeni aday kaydı', hedef: '40', aralik: '36 ile 44 arası', ne: 'Yarın arayacağınız yeni kişileri CRM’e ekleyin.', ikon: 'kisi-ekle' },
];
const HAFTALIK = (randevuAdi: string, sonucAdi: string): Hedef[] => [
  { ad: 'Arama', hedef: '550', aralik: '495 ile 605 arası', ne: 'Hafta içi her gün 100, cumartesi 50 arama.', ikon: 'telefon' },
  { ad: randevuAdi, hedef: '12', aralik: '10 ile 14 arası', ne: 'Hafta içi günde 2, cumartesi 1 ile 2 randevu.', ikon: 'takvim' },
  { ad: sonucAdi, hedef: '9', aralik: 'En az 8', ne: 'Randevu saatinde müşteri geldi ve görüşme yapıldı.', ikon: 'ekran' },
  { ad: 'Gerçekleşme oranı', hedef: 'Yüzde 75', aralik: 'En az yüzde 70', ne: 'Saati gelen randevuların kaçta kaçı yapıldı?', ikon: 'yuzde' },
  { ad: 'Bülten', hedef: '1', aralik: 'Haftada 1', ne: 'İzinli listeye haftada bir kez gider.', ikon: 'gazete' },
];
const HUNI = (randevuAdi: string, sonucAdi: string) => [
  { ad: 'Arama', sayi: 100, not: 'Siz ararsınız.' },
  { ad: 'Telefonu açan', sayi: 25, not: 'Dört kişiden biri açar.' },
  { ad: 'Gerçek görüşme', sayi: 10, not: 'Açanların yarısına yakını yetkilidir.' },
  { ad: randevuAdi, sayi: 2, not: 'Beş görüşmeden biri randevuya döner.' },
  { ad: sonucAdi, sayi: 1.5, not: 'Dört randevudan üçü yapılır.' },
];

/** Herkes için aynı sınırlar. Projeye özel sınır, proje verisine eklenir. */
export const ORTAK_SINIRLAR = [
  'Sabah 10.00 ile 12.30 arasında arayın.',
  'Öğleden sonra 14.00 ile 17.30 arasında arayın.',
  'Müşteri başka bir saat söylerse o saatte arayın.',
  'Aynı kişiyi aynı gün bir kereden fazla aramayın.',
  'Telefonu açmayan kişiyi en çok 3 gün arayın. Sonra bir e-posta gönderin ve bırakın.',
  '“Beni aramayın” diyen kişiyi bir daha aramayın. Bunu CRM’e yazın.',
  'İzin vermeyen kişiye WhatsApp ya da e-posta göndermeyin.',
  'Günde 110 aramadan fazlası hedef değildir. Hızlanırsanız görüşmeler kötüleşir.',
  'Bilmediğiniz bir konuda tahmin etmeyin. “Uzmanımız size bilgi verecek” deyin.',
];

export const GUN_PLANI: [string, string][] = [
  ['08.30', 'CRM’i açın. Bugün arayacağınız listeyi hazırlayın. Dünden kalan geri aramaları en üste koyun.'],
  ['09.00', 'Bugün ve yarın randevusu olan müşterilere hatırlatma mesajı gönderin.'],
  ['09.30', 'Konuşma rehberini bir kez sesli okuyun. Yöneticinizle kısa toplantı yapın.'],
  ['10.00', 'Birinci arama bloğu: yaklaşık 45 arama.'],
  ['12.30', 'Öğle arası.'],
  ['13.30', 'İzin veren 20 kişiye mesaj ve e-posta gönderin.'],
  ['14.00', 'İkinci arama bloğu: yaklaşık 55 arama.'],
  ['17.30', 'Yarın için 40 yeni aday bulun ve CRM’e ekleyin.'],
  ['18.15', 'Bütün görüşmeleri CRM’e yazdığınızı kontrol edin. Gün biter 18.30’da.'],
];
export const CUMARTESI: [string, string][] = [
  ['08.30', 'Haftanın randevularını müşterilerle teyit edin.'],
  ['09.30', 'Geri arama bloğu: yaklaşık 50 arama.'],
  ['12.00', 'Bülteni gönderin. CRM’deki eksik ve tekrar eden kayıtları düzeltin.'],
  ['13.00', 'Yöneticinizle haftayı kapatın. Gün biter 13.30’da.'],
];

export const ISE_BASLAMA = [
  { donem: '1. hafta', ne: 'Eğitim haftası. Ürünü öğrenirsiniz ve deneyimli aramaları dinlersiniz. Günde 30 deneme araması yaparsınız. Randevu hedefi yoktur.' },
  { donem: '2. hafta', ne: 'Günde 60 arama yaparsınız. Haftalık randevu hedefiniz 6’dır.' },
  { donem: '3. haftadan sonra', ne: 'Tam hedef başlar: günde 100 arama, haftada 12 randevu.' },
];

export const SAYMA_KURALLARI = [
  'Aynı kişiye aynı gün yapılan aramayı bir kez sayın.',
  'Görüşmeyi, yetkili kişiyle konuşup derdini yazınca sayın.',
  'Randevuyu, gün, saat ve katılacak kişi belli olunca sayın.',
  'Ertelenen randevuyu yeniden saymayın.',
  'Gerçekleşme oranı, yapılan görüşmelerin saati gelen randevulara bölünmesidir.',
];

export const SAYI_DUSERSE = [
  { durum: 'Telefonu açan az.', yap: 'Liste eski olabilir. Yöneticinizle listeyi yenileyin.' },
  { durum: 'Görüşme var, randevu yok.', yap: 'Randevu cümlenizi yöneticinizle deneyin. İki saat seçeneği sunun.' },
  { durum: 'Randevu var, müşteri gelmiyor.', yap: 'Bir gün önce ve aynı sabah hatırlatma gönderin.' },
  { durum: '90 aramaya yetişemiyorsunuz.', yap: 'Görüşmeleri kısa tutun. Uzun soruları uzmana bırakın.' },
];

export const SEVIYELER = [
  { no: 1, ad: 'Hazırım', kosul: 'Eğitim haftasını bitirirsiniz. Yönetici ürün anlatımınızı onaylar.', mesaj: 'Sahaya hazırsınız.' },
  { no: 2, ad: 'Dinleyen', kosul: 'Bir hafta boyunca her gün 8 ile 12 gerçek görüşme yaparsınız.', mesaj: 'Müşteriyi dinlemeyi biliyorsunuz.' },
  { no: 3, ad: 'Kapı açan', kosul: 'Bir haftada 12 randevu alırsınız.', mesaj: 'Kapıları siz açıyorsunuz.' },
  { no: 4, ad: 'Güvenilir', kosul: '4 hafta üst üste en az yüzde 70 gerçekleşme tutturursunuz.', mesaj: 'Sözünüz değerli.' },
  { no: 5, ad: 'Usta', kosul: '4 hafta üst üste haftada en az 9 görüşme yaptırırsınız.', mesaj: 'Ekibe yol gösteriyorsunuz.' },
];
export const ORNEK_SEVIYE = 2;
export const OYUN_KURALLARI = 'Puan biriktirme ve sıralama tablosu yoktur. Seviye düşmez. Seviyenizi yöneticiniz onaylar. Seviye maaşı ve primi değiştirmez.';

export const IS_KOSULLARI = [
  'Maaşınız asgari ücrettir. Yol ücreti ve harçlık da ödenir.',
  'Performansınıza göre prim alırsınız. Primin koşulunu yönetim size yazılı açıklar.',
  'Hafta içi 08.30 ile 18.30 arası çalışırsınız. Cumartesi 08.30 ile 13.30 arasıdır.',
];

/* ---------- Segika ---------- */
const segika: CrmVeri = {
  urun: 'Segika',
  gorev: 'Her randevu, bir işverenin hakkı olan teşvike açılan kapıdır.',
  gorevAlt: 'Siz kapıyı açarsınız. Uzman demoyu yapar ve satışı kapatır.',
  kimiAradiniz: 'İşverenleri, insan kaynakları sorumlularını ve mali müşavirleri ararsınız.',
  randevuAdi: 'Demo randevusu',
  sonucAdi: 'Yapılan demo',
  gunluk: GUNLUK('Demo randevusu'),
  haftalik: HAFTALIK('Demo randevusu', 'Yapılan demo'),
  huni: HUNI('Demo randevusu', 'Yapılan demo'),
  huniBaslik: '100 aramadan ne çıkar?',
  ne: [
    'Listeden kişileri ararsınız.',
    'Kişinin SGK ve personel işlerindeki derdini öğrenirsiniz.',
    'İlgilenen kişiye uzmanla demo randevusu verirsiniz. Demo, Segika’nın ekranda canlı gösterilmesidir.',
    'Randevudan bir gün önce müşteriye hatırlatma gönderirsiniz.',
    'Her görüşmeyi aynı gün CRM’e yazarsınız.',
  ],
  sinirlar: [
    'Satış yapmazsınız ve teklif vermezsiniz. Teklifi uzman verir.',
    'Kesin teşvik tutarı söylemeyin. “Teşviğiniz kesin kaçmaz” demeyin.',
    'Telefonda kurum şifresi ya da çalışan listesi istemeyin.',
  ],
  adimlar: [
    { baslik: 'Kendinizi tanıtın', ne: 'Adınızı ve neden aradığınızı söyleyin. İzin isteyin.', ornek: [
      { kim: 'Siz', soz: 'Merhaba, ben Segika’dan Ayşe. SGK teşvikleri için arıyorum. İki dakikanız var mı?' },
      { kim: 'Müşteri', soz: 'Buyurun.' },
    ] },
    { baslik: 'Doğru kişiyi bulun', ne: 'Teşvik ve bordro işini kimin yaptığını sorun.', ornek: [
      { kim: 'Siz', soz: 'Firmanızda SGK ve bordro işlerine kim bakıyor?' },
      { kim: 'Müşteri', soz: 'Ben bakıyorum.' },
    ] },
    { baslik: 'Bir soru sorun ve dinleyin', ne: 'Alıcıya uygun soruyu sorun. Cevabı not alın.', ornek: [
      { kim: 'Siz', soz: 'Teşviklerinizi şu an kim kontrol ediyor? Hepsinden yararlandığınızdan emin misiniz?' },
      { kim: 'Müşteri', soz: 'Müşavirimiz bakıyor ama emin değilim.' },
    ] },
    { baslik: 'Tek bir fayda söyleyin', ne: 'Duyduğunuz derde uyan tek faydayı söyleyin. Uzun anlatmayın.', ornek: [
      { kim: 'Siz', soz: 'Kaçan teşvik, fazladan ödenen primdir. Segika her çalışanınızı teşviklerle tek tek karşılaştırır. Kaçanı ve yanlış kullanılanı gösterir.' },
    ] },
    { baslik: 'Randevu isteyin', ne: 'İki gün ve saat seçeneği verin. Müşteri birini seçsin.', ornek: [
      { kim: 'Siz', soz: 'Uzmanımız bunu ekranda canlı göstersin. Yarın 11.00 mi uygun, perşembe 15.00 mi?' },
      { kim: 'Müşteri', soz: 'Perşembe olur.' },
    ] },
    { baslik: 'Kapatın ve yazın', ne: 'Randevuyu tekrarlayın. Özet gönderin. CRM’e yazın.', ornek: [
      { kim: 'Siz', soz: 'Perşembe 15.00’te uzmanımız sizi arayacak. Size şimdi e-postayla özet gönderiyorum. Bir gün önce de hatırlatacağım.' },
    ] },
  ],
  alicilar: [
    { alici: 'İşveren', dert: 'Hak ettiği teşviki kaçırmaktan korkar.', soru: '“Teşviklerinizi şu an kim kontrol ediyor?”', fayda: 'Segika her çalışan için uygun teşviki hesaplar.' },
    { alici: 'Mali müşavir', dert: 'Çok müşterisi var, vakti az.', soru: '“Kaç firmanın SGK işini takip ediyorsunuz?”', fayda: 'Bütün firmaları tek ekrandan izler. Teşvik kontrolü ofise yeni bir hizmet olur.' },
    { alici: 'İnsan kaynakları sorumlusu', dert: 'Rapor onayı ve İŞKUR işleri vakit alır.', soru: '“Sağlık raporlarını nasıl onaylıyorsunuz?”', fayda: 'Rapor onayını SMS koduna gerek kalmadan otomatik yapar.' },
    { alici: 'Otel ve fabrika', dert: 'Personel sık değişir. Kimlik bildirimi kaçabilir.', soru: '“Kimlik bildirimlerini kim yapıyor?”', fayda: 'Emniyet ve Jandarmaya kimlik bildirimini her gece otomatik yapar.' },
  ],
  anlatilacaklar: [
    { baslik: 'Kaçan teşvik, fazladan ödenen primdir', metin: 'Segika her çalışanı yürürlükteki teşviklerle karşılaştırır. Bildirilen teşvikle hak edilen teşvik arasındaki farkı gösterir. Geçmiş dönemde kaçanı da bulur. SGK teşviki, devletin işverene verdiği prim desteğidir.' },
    { baslik: 'Yanlış teşvik cezası', metin: 'Yanlış kullanılan teşviki SGK gecikme cezasıyla geri ister. Segika yanlış teşviki önceden yakalar.' },
    { baslik: 'Rapor onayı kendiliğinden', metin: 'Sağlık raporlarını gece de otomatik onaylar. Yöneticinin telefonuna gelen SMS kodunu beklemek gerekmez. Müşterilerin en çok kullandığı özellik budur.' },
    { baslik: 'İşe almadan önce hesap', metin: 'İşe alım ya da işten çıkarma teşviki etkiler. Segika bu etkiyi önceden gösterir.' },
    { baslik: 'Kimlik bildirimi ve İŞKUR', metin: 'Emniyet ve Jandarmaya kimlik bildirimini her gece kendiliğinden yapar. İŞKUR çizelgesini tek tıkla gönderir. Otel ve fabrikalar için güçlü bir faydadır.' },
    { baslik: 'Bordro programıyla çalışır', metin: 'Luca, Logo, Mikro ve ETA ile bağlantısı vardır.' },
  ],
  kanitNotu: 'Segika her ay 1,7 milyondan fazla çalışan için işlem yapar. Her ay 360 milyon TL’den fazla teşvik hesaplar. Bu tutar yalnız 6111, 3294 ve 2828 kodlu teşvikleri kapsar. Sayılar Segika’nın Temmuz 2025 tarihli kendi beyanıdır.',
  fiyat: {
    baslik: '“Teşvik + Otomasyon” paketinin aylık fiyatı',
    satirlar: [['100 çalışan', '6.850 TL'], ['200 çalışan', '10.400 TL'], ['300 çalışan', '13.650 TL'], ['400 çalışan', '15.300 TL'], ['500 çalışan', '16.900 TL']],
    not: 'Fiyatı yalnız bilgi olarak söyleyin. 500 çalışandan büyük firmaya ayrı teklif verilir. Teklifi uzman verir.',
  },
  itirazlar: [
    { der: '“Müşavirim bakıyor.”', soyle: '“Segika müşavirlerle birlikte çalışır. Müşavirinizin işi kolaylaşır.”' },
    { der: '“Ne kadar teşvik kazanırım?”', soyle: '“Tutar firmanıza bağlı. Kesin tutar söyleyemem. Uzmanımız demoda sizin firmanız için hesap yöntemini gösterir.”' },
    { der: '“Bordro programımız var.”', soyle: '“Segika Luca, Logo, Mikro ve ETA ile çalışır. Programın adını alayım. Uzmanımız demoda gösterir.”' },
    { der: '“SGK ekranında zaten görünüyor.”', soyle: '“SGK ekranı her koşulu kontrol etmez. Segika her çalışanı tek tek kontrol eder.”' },
    { der: '“Pahalı.”', soyle: '“Fiyat çalışan sayısına göre değişir. Uzmanımız size uyan paketi gösterir.”' },
    { der: '“Vaktim yok.”', soyle: '“Size uyan bir gün söyleyin. Uzmanımız o gün sizi arar.”' },
    { der: '“Bir daha aramayın.”', soyle: '“Talebinizi kaydettim. Sizi bir daha aramayacağız.”' },
  ],
  crmKaydi: [
    'Firma adı, yetkili kişi ve telefon.',
    'Çalışan sayısı.',
    'Müşterinin derdi, kendi sözleriyle.',
    'Sonraki iş ve tarihi. Örneğin “Perşembe 15.00 demo”.',
  ],
};

/* ---------- iStoc (Thoptan) ---------- */
const basic = CANLI_PAKETLER.find((p) => p.id === 'basic')!;
const platinium = CANLI_PAKETLER.find((p) => p.id === 'platinium')!;
const istoc: CrmVeri = {
  urun: 'iStoc',
  gorev: 'Her randevu, bir toptancının yeni müşterilere açılan vitrinidir.',
  gorevAlt: 'Siz kapıyı açarsınız. Saha ekibi kurulumu yapar ve satıcıyı aboneliğe geçirir.',
  kimiAradiniz: 'İstoç’taki ve Türkiye’deki toptancıları ve üreticileri ararsınız.',
  randevuAdi: 'Kurulum randevusu',
  sonucAdi: 'Yapılan kurulum görüşmesi',
  /* Kullanıcı kararı 13 Aralık 2026 Pazar: iStoc CRM masasının iki süreç sorumluluğu vardır. Günlük 100 aramanın
     yaklaşık 80’i satış öncesi pazarlama, yaklaşık 20’si satış sonrası destek aramasıdır. Pazarlama hunisi 80’den kurulur. */
  surecler: [
    { ad: 'Satış öncesi: pazarlama', ne: 'Yeni toptancıları ve üreticileri ararsınız. İlgilenene kurulum randevusu verirsiniz.' },
    { ad: 'Satış sonrası: müşteri desteği', ne: 'Kayıt olan satıcıya ilk 14 gün yardım edersiniz. Ücretli satıcıyı ayda bir ararsınız.' },
  ],
  gunluk: [
    { ad: 'Arama (toplam)', hedef: '100', aralik: '90 ile 110 arası', ne: 'Yaklaşık 80’i yeni satıcı adayıdır. Yaklaşık 20’si destek aramasıdır.', ikon: 'telefon' },
    { ad: 'Telefonu açan aday', hedef: 'Yaklaşık 20', aralik: '16 ile 24 arası', ne: 'Bu sayı listenin kalitesine bağlıdır. Yol göstericidir.', ikon: 'kulaklik' },
    { ad: 'Gerçek görüşme', hedef: '8', aralik: '6 ile 10 arası', ne: 'Yetkili kişiyle konuştunuz. Derdini CRM’e yazdınız.', ikon: 'not' },
    { ad: 'Kurulum randevusu', hedef: '2', aralik: '1 ile 3 arası', ne: 'Gün, saat ve katılacak kişi belli. Satıcı “evet” dedi.', ikon: 'takvim' },
    { ad: 'Mesaj ve e-posta', hedef: '20', aralik: '18 ile 22 arası', ne: 'Yalnız izin veren kişilere kişisel mesaj gönderin.', ikon: 'mesaj' },
    { ad: 'Yeni aday kaydı', hedef: '40', aralik: '36 ile 44 arası', ne: 'Yarın arayacağınız yeni satıcıları CRM’e ekleyin.', ikon: 'kisi-ekle' },
  ],
  haftalik: HAFTALIK('Kurulum randevusu', 'Yapılan kurulum görüşmesi'),
  huni: [
    { ad: 'Pazarlama araması', sayi: 80, not: 'Günün 100 aramasının 80’i.' },
    { ad: 'Telefonu açan', sayi: 20, not: 'Dört kişiden biri açar.' },
    { ad: 'Gerçek görüşme', sayi: 8, not: 'Açanların yarısına yakını yetkilidir.' },
    { ad: 'Kurulum randevusu', sayi: 2, not: 'Dört görüşmeden biri randevuya döner.' },
    { ad: 'Yapılan kurulum', sayi: 1.5, not: 'Dört randevudan üçü yapılır.' },
  ],
  huniBaslik: '80 pazarlama aramasından ne çıkar?',
  destek: {
    ozet: 'Satıcı istoc.com’a kaydolunca destek başlar. İlk 14 gün satıcının vitrinini açmasına yardım edersiniz. Satıcı ücretli pakete geçince onu ayda bir ararsınız.',
    hedefler: [
      { ad: 'Yeni kayda ilk arama', hedef: 'Aynı gün', aralik: 'Kayıttan 1 ile 2 saat sonra', ne: 'Yeni kayıt gelince satıcıyı aynı gün arayın.', ikon: 'telefon' },
      { ad: 'Destek araması', hedef: 'Yaklaşık 20', aralik: '15 ile 25 arası', ne: 'Takvimde günü gelen satıcıları ararsınız.', ikon: 'kulaklik' },
      { ad: 'Zamanında yapılan destek işi', hedef: 'Yüzde 100', aralik: 'En az yüzde 90', ne: 'Takvimdeki aramayı ve mesajı o gün yapın.', ikon: 'takvim' },
      { ad: 'Vitrinin yayına girmesi', hedef: '3. gün', aralik: 'En geç 4. gün', ne: 'Profil tamamdır ve en az 10 ürün yayındadır.', ikon: 'magaza' },
      { ad: 'Teknik soruna dönüş', hedef: 'Söylenen saatte', aralik: 'Her seferinde', ne: 'Sorun çözülmese bile söylediğiniz saatte satıcıya dönün.', ikon: 'mesaj' },
      { ad: 'Ücretli satıcı araması', hedef: 'Ayda 1', aralik: 'Her ücretli satıcı', ne: 'Nasıl gittiğini sorun. Sorun varsa CRM’e yazın.', ikon: 'not' },
    ],
    yol: [
      { gun: 'Kayıt günü', ad: 'İlk temas', ne: 'Hoş geldin e-postası gönderin. 1 ile 2 saat sonra satıcıyı arayın. Kurulum günü belirleyin.', durum: 'Yeni' },
      { gun: '1. günden 3. güne kadar', ad: 'Kurulum', ne: 'Profili satıcıyla birlikte doldurun. En az 10 ürünü birlikte yükleyin.', durum: 'Kurulumda' },
      { gun: '3. ya da 4. gün', ad: 'Vitrin yayında', ne: 'Vitrin bağlantısını satıcıya gönderin. Eksik ürün grubunu eklemeyi önerin.', durum: 'Etkin' },
      { gun: '7. gün', ad: 'Kontrol araması', ne: 'Neyin iyi gittiğini ve neyin eksik kaldığını sorun. Görüşme 10 dakikayı geçmesin.', durum: 'Etkin' },
      { gun: '10. günden 12. güne kadar', ad: 'İlk günlerin özeti', ne: 'Yayındaki ürün sayısını e-postayla gönderin. Karar görüşmesi için gün önerin.', durum: 'Karar bekliyor' },
      { gun: '14. gün', ad: 'Karar görüşmesi', ne: 'Paketi ve fiyatı söyleyin. “Bu paketle devam etmek ister misiniz?” diye sorun.', durum: 'Karar bekliyor' },
      { gun: 'Her ay', ad: 'Ücretli satıcı', ne: 'Ödeme gelince satıcıyı ayda bir arayın. Memnun olup olmadığını sorun.', durum: 'Ücretli' },
    ],
    durumlar: [
      { durum: 'Satıcı teknik sorun bildirdi', yap: ['Ekran görüntüsü isteyin.', 'Çözebiliyorsanız hemen çözün.', 'Çözemiyorsanız yazılım ekibine iletin.', 'Satıcıya ne zaman döneceğinizi söyleyin.', 'Sorun sürse bile o saatte satıcıya dönün.'] },
      { durum: 'Kurulumdan sonra ürün yüklemiyor', yap: ['Kurulumdan iki gün sonra arayın.', 'Yüklemeyi neyin engellediğini sorun.', 'Zamanı yoksa ürün listesini göndermesini isteyin.', 'Ürünleri siz yükleyin ya da yükleyecek kişiye iletin.'] },
      { durum: 'Kurulum görüşmesine gelmedi', yap: ['Aynı gün arayın.', 'Yeni bir gün ve saat isteyin.', 'İkinci kez de gelmezse ürün listesini isteyin.'] },
      { durum: 'Fiyat ya da indirim sordu', yap: ['Fiyatı tablodan söyleyin.', '“İndirim yapmıyoruz. Fiyatımız herkes için aynıdır” deyin.', 'Ücretsiz ay ya da ek süre önermeyin.'] },
    ],
    sinirlar: [
      'Yeni kayıt gelince aramanızı bölün. Satıcıyı 1 ile 2 saat içinde arayın.',
      'Ölçülmeyen bir rakamı satıcıya yazmayın.',
      'Satıcıya satış ya da sipariş sözü vermeyin.',
    ],
  },
  gunPlani: [
    ['08.30', 'CRM’i açın. Bugünün destek takvimine ve arama listesine bakın.'],
    ['09.00', 'Yeni kayıtlara hoş geldin e-postası gönderin. Randevusu olanlara hatırlatma gönderin.'],
    ['09.30', 'Yöneticinizle kısa toplantı yapın.'],
    ['10.00', 'Pazarlama bloğu: yaklaşık 45 arama.'],
    ['12.30', 'Öğle arası.'],
    ['13.30', 'İzin veren 20 kişiye mesaj ve e-posta gönderin.'],
    ['14.00', 'Destek bloğu: günü gelen satıcıları arayın. Yaklaşık 20 arama.'],
    ['15.00', 'Pazarlama bloğu: yaklaşık 35 arama.'],
    ['17.30', 'Yarın için 40 yeni aday bulun ve CRM’e ekleyin.'],
    ['18.15', 'Bütün görüşmeleri CRM’e yazdığınızı kontrol edin. Gün biter 18.30’da.'],
  ],
  ne: [
    'Listeden toptancıları ve üreticileri ararsınız.',
    'Satıcının ne sattığını ve yeni müşteriyi nasıl bulduğunu öğrenirsiniz.',
    'İlgilenen satıcıya saha ekibiyle kurulum randevusu verirsiniz. Kurulumda satıcının mağazası istoc.com’da açılır.',
    'Randevudan bir gün önce satıcıya hatırlatma gönderirsiniz.',
    'Her görüşmeyi aynı gün CRM’e yazarsınız.',
  ],
  sinirlar: [
    'İndirim, ücretsiz ay ya da özel fiyat önermeyin. Fiyat herkes için aynıdır.',
    'Satıcıya “satış yaparsınız” ya da “sipariş alırsınız” diye söz vermeyin.',
    'iStoc ödemeyi tutmaz. “Paranızı biz güvenceye alırız” demeyin.',
  ],
  adimlar: [
    { baslik: 'Kendinizi tanıtın', ne: 'Adınızı ve neden aradığınızı söyleyin. İzin isteyin.', ornek: [
      { kim: 'Siz', soz: 'Merhaba, ben iStoc’tan Ayşe. Toptancıların ürünlerini internette yeni alıcılara açıyoruz. İki dakikanız var mı?' },
      { kim: 'Müşteri', soz: 'Buyurun.' },
    ] },
    { baslik: 'Ne sattığını sorun', ne: 'Ürününü ve müşterisini öğrenin.', ornek: [
      { kim: 'Siz', soz: 'Hangi ürünleri satıyorsunuz? Müşterileriniz hangi şehirlerden geliyor?' },
      { kim: 'Müşteri', soz: 'Ev tekstili satıyoruz. Çoğu İstanbul’dan.' },
    ] },
    { baslik: 'Derdini sorun ve dinleyin', ne: 'Yeni müşteriyi nasıl bulduğunu sorun. Cevabı not alın.', ornek: [
      { kim: 'Siz', soz: 'Yeni toptan müşterileri şu an nasıl buluyorsunuz?' },
      { kim: 'Müşteri', soz: 'Çoğu dükkâna gelen müşteri. İnternette yokuz.' },
    ] },
    { baslik: 'Tek bir fayda söyleyin', ne: 'Duyduğunuz derde uyan tek faydayı söyleyin.', ornek: [
      { kim: 'Siz', soz: 'istoc.com’da ürünleriniz Türkiye’nin her yerindeki alıcılara açılır. Ürün listenizi verirseniz vitrini biz hazırlarız.' },
    ] },
    { baslik: 'Randevu isteyin', ne: 'İki gün ve saat seçeneği verin. Satıcı birini seçsin.', ornek: [
      { kim: 'Siz', soz: 'Ekibimiz mağazanızı sizinle birlikte kursun. Yarın 11.00 mi uygun, perşembe 15.00 mi?' },
      { kim: 'Müşteri', soz: 'Yarın olur.' },
    ] },
    { baslik: 'Kapatın ve yazın', ne: 'Randevuyu tekrarlayın. Ürün listesini ve fotoğrafları hazırlamasını isteyin.', ornek: [
      { kim: 'Siz', soz: 'Yarın 11.00’de ekibimiz sizinle. Ürün listenizi ve fotoğraflarınızı hazırlarsanız iş hızlanır. WhatsApp’tan yazabilir miyim?' },
    ] },
  ],
  alicilar: [
    { alici: 'İnternete yeni açılan toptancı', dert: 'Google’da görünmek ve hızlı teklif vermek ister.', soru: '“İnternetten sipariş alıyor musunuz?”', fayda: 'Mağazası istoc.com’da açılır. Alıcı teklif isteyebilir.' },
    { alici: 'Anadolu’ya satan toptancı', dert: 'İstanbul dışındaki perakendeciye ulaşmak ister.', soru: '“İstanbul dışından hangi şehirlere satıyorsunuz?”', fayda: 'Türkiye’nin her yerindeki alıcı ürünlerini görür.' },
    { alici: 'İhracata hazırlanan toptancı', dert: 'Yabancı alıcı ve çok dilli katalog ister.', soru: '“Yurt dışından müşteri geliyor mu?”', fayda: 'Vitrin Türkçe, İngilizce, Arapça ve Rusça görünür.' },
    { alici: 'Elinde stok kalan satıcı', dert: 'Satılmayan mal depoda bekler.', soru: '“Depoda bekleyen parti malınız var mı?”', fayda: 'Toplu alım yapan işletmelere ürününü gösterir.' },
  ],
  anlatilacaklar: [
    { baslik: 'Yeni alıcı', metin: 'istoc.com toptan alıcıların ürün aradığı bir pazaryeridir. Satıcının ürünleri Türkiye’nin her yerinden görünür.' },
    { baslik: 'Vitrini biz hazırlarız', metin: `Satıcı ürün listesini verir. Fotoğraf, açıklama ve fiyat düzenini ekip hazırlar. Kurulum bir kez ${eur(ILK_FIYAT_EUR.kurulum)} tutar.` },
    { baslik: 'Komisyon yok', metin: 'Satıştan komisyon alınmaz. Satıcı yalnız aylık paket ücreti öder.' },
    { baslik: 'Dört dil', metin: 'Vitrin Türkçe, İngilizce, Arapça ve Rusça görünür.' },
  ],
  kanitNotu: `Yeni satıcı ${CANLI_DENEME_GUN} gün deneme süresiyle başlar. Bu bilgi istoc.com satıcı paketleri sayfasındandır.`,
  fiyat: {
    baslik: 'Satıcı paketlerinin aylık fiyatı',
    satirlar: [[basic.ad, eur(basic.aylikEur ?? 0)], [platinium.ad, eur(platinium.aylikEur ?? 0)], ['Enterprise', 'Teklifle belirlenir']],
    // Kullanıcı kararı 20 Aralık 2026 Pazar: yıllık peşin ödemede %15 indirim vardır.
    not: `Türk lirası karşılığı ödeme günündeki kurla hesaplanır. Yıllık peşin ödemede %${num(DEFAULT_PARAMS.annualDiscountPct)} indirim vardır.`,
  },
  itirazlar: [
    { der: '“İnternete ihtiyacım yok, müşterim dükkâna geliyor.”', soyle: '“Dükkâna gelen müşteriniz kalsın. istoc.com ürünlerinizi İstanbul dışındaki alıcılara da gösterir.”' },
    { der: '“Vaktim yok, ürün yükleyemem.”', soyle: '“Ürün listenizi verin. Vitrini ekibimiz hazırlar.”' },
    { der: '“Pahalı.”', soyle: '“Düzenli bir müşteri size ayda ne kadar kâr bırakıyor? Paketin ücretini bu kârla karşılaştıralım.”' },
    { der: '“İndirim yapın.”', soyle: '“Fiyatımız herkes için aynıdır. Pazarlıkla değişmez.”' },
    { der: '“Başka sitede de varım.”', soyle: '“Diğer siteyi bırakmanıza gerek yok. istoc.com yalnız toptan alıcılara açılır.”' },
    { der: '“Bir daha aramayın.”', soyle: '“Talebinizi kaydettim. Sizi bir daha aramayacağız.”' },
  ],
  crmKaydi: [
    'Firma adı, yetkili kişi, telefon ve şehir.',
    'Ne sattığı ve kime sattığı.',
    'Hangi kanaldan yazmaya izin verdiği.',
    'Sonraki iş ve tarihi. Örneğin “Yarın 11.00 kurulum”.',
  ],
};

export const CRM_VERI: Record<CrmProje, CrmVeri> = { segika, istoc };

/** Örnek gün: sayfadaki “Bugün” kartı bu sayıları gösterir. Gerçek veri değildir. */
export const ORNEK_BUGUN = { arama: 96, gorusme: 9, randevu: 2 };
export const ORNEK_HAFTA = { randevu: 12, yapilan: 9 };

/** Segika senaryosu: demodan satışa dönüş kaynakta yok, yüzde 20 varsayımdır. 9 × 0,2 × 4,33 ≈ 8 satış. */
export const SEGIKA_SENARYO = { demo: 9, donusum: 20, aylikSatis: 8, paket: 6850, aylikGelir: 54800 };

/* Görsel zenginleştirme (kullanıcı kararı 13 Aralık 2026 Pazar): pastel tonlar, piktogramlar ve bilgi grafikleri.
   Tonlar sırayla dağıtılır. Grafikteki her sayı metinde de yazılıdır, renk tek başına bilgi taşımaz. */
export type Ton = 'seftali' | 'nane' | 'lavanta' | 'gok' | 'limon' | 'pembe';
export const TONLAR: Ton[] = ['seftali', 'nane', 'lavanta', 'gok', 'limon', 'pembe'];
export const ton = (i: number): Ton => TONLAR[i % TONLAR.length];

/** Her aramadan önce yapılan dört kontrol. */
export const ARAMA_ONCESI: { ikon: string; baslik: string; metin: string }[] = [
  { ikon: 'kisi', baslik: 'Kimi arıyorum?', metin: 'Kişinin adını ve firmasını CRM’den okuyun.' },
  { ikon: 'not', baslik: 'Daha önce konuştuk mu?', metin: 'Eski notu okuyun. Aynı soruyu ikinci kez sormayın.' },
  { ikon: 'saat', baslik: 'Saat uygun mu?', metin: 'Arama saatleri 10.00 ile 12.30 ve 14.00 ile 17.30 arasıdır.' },
  { ikon: 'kalkan', baslik: 'İzni var mı?', metin: 'Mesaj ve e-posta için izin gerekir. İzni CRM’de görün.' },
];

/** İyi arama: yapın ve yapmayın. Sınırlarla aynı kuralları gösterir. */
export const YAP_YAPMA = {
  yap: [
    'İlk cümlede adınızı ve firmanızı söyleyin.',
    'Kısa bir soru sorun ve cevabı dinleyin.',
    'Müşterinin derdine uyan tek faydayı söyleyin.',
    'Randevu için iki gün ve saat seçeneği verin.',
    'Telefonu kapatınca görüşmeyi hemen CRM’e yazın.',
  ],
  yapma: [
    'Ürünün bütün özelliklerini tek tek anlatmayın.',
    'Müşterinin sözünü kesmeyin.',
    'Bilmediğiniz konuda tahmin etmeyin.',
    'Fiyatta pazarlık yapmayın ve söz vermeyin.',
    '“Hayır” diyen müşteriye ısrar etmeyin.',
  ],
};

/** Örnek hafta: hafta içi günde 100, cumartesi 50 arama. Randevu toplamı 12. */
export const HAFTA_GUNLERI: { gun: string; kisa: string; arama: number; randevu: number }[] = [
  { gun: 'Pazartesi', kisa: 'Pzt', arama: 100, randevu: 2 },
  { gun: 'Salı', kisa: 'Sal', arama: 100, randevu: 2 },
  { gun: 'Çarşamba', kisa: 'Çar', arama: 100, randevu: 2 },
  { gun: 'Perşembe', kisa: 'Per', arama: 100, randevu: 2 },
  { gun: 'Cuma', kisa: 'Cum', arama: 100, randevu: 2 },
  { gun: 'Cumartesi', kisa: 'Cmt', arama: 50, randevu: 2 },
];

/** İşe başlama merdiveni: günlük arama sayısı. */
export const ISE_BASLAMA_SAYI = [30, 60, 100];
