/**
 * Segika CRM masası: yol haritası, KPI ve konuşma rehberi.
 * Kaynak: reports/segika-crm-istihdam/son-plan.md (13 Aralık 2026 Pazar). Son kararı Claude verdi; kullanıcı onayladı.
 * Sayıların kaynağı:
 * - Arama, görüşme, randevu, yüzde 70: src/data/roles.ts (Segika CRM) ve src/data/istihdamPlani.ts (ilk 60 gün 40 arama).
 * - Demo hedefi: alınan randevunun yüzde 70'i, yukarı yuvarlanır (12→9, 15→11, 18→13).
 * - Fiyat ve kanıt sayıları: cronbi-segika src/data/fiyat.ts ve src/data/site.ts (Temmuz 2025 firma beyanı).
 * - Ücret ve saat: cronbi-ik src/data/ilanlar.ts (2 Aralık 2026 ilanı).
 * Sayfadaki çalışan sonuçları örnek veridir. Gerçek kişisel veri bu dosyaya girmez.
 */

export const GOREV_CUMLESI = 'Her randevu, bir işverenin hakkı olan teşvike açılan kapıdır.';
export const GOREV_ALT = 'Kapıyı siz açarsınız. Uzman çözümü gösterir. Ekip birlikte kazanır.';

export const ROLLER_DAGILIMI = [
  { kim: 'Siz (CRM masası)', is: 'Arar, mesaj gönderir, ihtiyacı bulur, randevu alır ve CRM’e yazar.', siz: true },
  { kim: 'Kadrolu uzman', is: 'Demoyu yapar, teklif verir ve satışı kapatır.', siz: false },
  { kim: 'Satış yöneticisi', is: 'Hedefi izler, kaydı denetler ve seviyenizi onaylar.', siz: false },
] as const;

/** Örnek hafta: sayfadaki KPI ekranı bu sayıları gösterir. Gerçek veri değildir. */
export const ORNEK_HAFTA = {
  demo: 9,
  demoHedef: 9,
  randevu: 12,
  randevuHedef: 12,
  saatiGelen: 12,
  yapilan: 9,
  gerceklesmeEsik: 70,
};

export const ORNEK_BUGUN = [
  { id: 'arama', ad: 'Arama', deger: 34, hedef: 40, ikon: 'telefon' },
  { id: 'gorusme', ad: 'Nitelikli görüşme', deger: 11, hedef: 13, ikon: 'not' },
  { id: 'randevu', ad: 'Alınan randevu', deger: 2, hedef: 3, ikon: 'takvim' },
] as const;

export const BUGUNKU_ADIM = 'Yarınki demoda kimin olacağını müşteriyle doğrulayın.';

export const AKIS = [
  { ikon: 'telefon', kim: 'Siz', baslik: 'Arama', metin: 'Bir İK sorumlusunu ararsınız. “Sağlık raporlarını nasıl onaylıyorsunuz?” diye sorarsınız.' },
  { ikon: 'not', kim: 'Siz', baslik: 'İhtiyaç', metin: 'Derdi CRM’e yazarsınız: “Rapor onayı çok vakit alıyor.”' },
  { ikon: 'takvim', kim: 'Siz', baslik: 'Randevu', metin: 'Gün ve saati belirlersiniz. Bir gün önce hatırlatma gönderirsiniz.' },
  { ikon: 'ekran', kim: 'Uzman', baslik: 'Demo', metin: 'Uzman, SMS kodu olmadan rapor onayını canlı gösterir.' },
  { ikon: 'onay', kim: 'Ekip', baslik: 'Sonraki iş', metin: 'Ekip teklifi ve takibi kaydeder. Kapıyı siz açtınız.' },
] as const;

export const DONEMLER = [
  { donem: '1. hafta', arama: 'Eğitim', gorusme: 'Eğitim', randevu: 'Hedef yok', demo: 'Hedef yok' },
  { donem: '2. haftadan 60. güne kadar', arama: '40', gorusme: '13', randevu: '12', demo: '9' },
  { donem: '61. günden 90. güne kadar', arama: '60', gorusme: '20', randevu: '15', demo: '11' },
  { donem: '91. günden sonra', arama: '60', gorusme: '20', randevu: '18', demo: '13' },
] as const;

export const HEDEF_KAYNAKLARI = [
  'Arama sayıları istihdam takviminden gelir. İlk 60 gün günde 40, sonra 60 arama yapılır.',
  '60 aramada 20 görüşme görev tanımındaki orandır. 40 aramada aynı oran 13 görüşme eder.',
  'Randevu basamakları 12, 15 ve 18 görev tanımından gelir.',
  'Demo hedefi, alınan randevunun yüzde 70’idir. Sonuç yukarı yuvarlanır.',
  'Haftalık hedef esastır. Günlük sayılar yol gösterir.',
] as const;

export const GUNLUK_ISLER = [
  'Her gün 20 izinli kişiye kişisel mesaj gönderin.',
  'Her gün 40 yeni aday kaydı açın.',
  'Her görüşmeyi aynı gün CRM’e yazın.',
] as const;

export const SAYMA_KURALLARI = [
  'Aynı kişiye aynı gün yapılan arama bir kez sayılır.',
  'Ulaşılan ve cevapsız aramalar ayrı sayılır.',
  'Görüşme, yetkili kişi ve ihtiyaç yazılınca nitelikli sayılır.',
  'Randevu, gün, saat ve katılımcı doğrulanınca bir kez sayılır.',
  'Ertelenen randevu yeniden sayılmaz.',
  'Demo, uzman doğrulayınca yapıldığı haftaya yazılır.',
  'Gerçekleşme oranı, yapılan demoların saati gelen randevulara bölünmesidir.',
  'İptal ve gelmeme oranın içinde kalır. Uzman kaynaklı iptal ayrı not edilir.',
] as const;

export const SAYI_DUSERSE = [
  { durum: 'Az kişiye ulaşıldı.', yap: 'Yönetici ve siz arama listesini incelersiniz.' },
  { durum: 'Görüşme var, randevu az.', yap: 'Teklif cümlenizi yöneticiyle denersiniz.' },
  { durum: 'Randevu var, demo az.', yap: 'Hatırlatma ve teyit kayıtlarına bakarsınız.' },
  { durum: 'Uzman kaynaklı iptal arttı.', yap: 'Satış yöneticisi uzman takvimini düzeltir.' },
  { durum: 'Kayıt eksik.', yap: 'Sonraki işi yazarsınız. Yönetici kayıt yükünü inceler.' },
] as const;

export const SEVIYELER = [
  { no: 1, ad: 'Hazırım', sayi: 'Eğitim haftası biter.', beceri: 'Yönetici ürün anlatımınızı onaylar.', mesaj: 'Sahaya hazırsınız.' },
  { no: 2, ad: 'İhtiyacı bulan', sayi: 'Bir hafta boyunca günde ortalama 13 nitelikli görüşme yaparsınız.', beceri: 'Yönetici iki kaydınızı “ihtiyaç doğru yazılmış” diye onaylar.', mesaj: 'Müşteriyi dinlemeyi biliyorsunuz.' },
  { no: 3, ad: 'Kapı açan', sayi: 'Bir haftada 12 randevu alırsınız.', beceri: 'Uzman bir teslimi “hazır geldi” diye onaylar.', mesaj: 'Kapıları siz açıyorsunuz.' },
  { no: 4, ad: 'Güvenilir', sayi: '4 hafta üst üste yüzde 70 gerçekleşmeyi tutturursunuz.', beceri: 'Hatırlatmalarınız eksiksiz gider.', mesaj: 'Sözünüz değerli.' },
  { no: 5, ad: 'Usta', sayi: '4 hafta üst üste 13 demo yaptırırsınız.', beceri: 'Bir konuşma örneğiniz ekip rehberine girer.', mesaj: 'Ekibe yol gösteriyorsunuz.' },
] as const;

/** Örnek: çalışan 3. seviyede. */
export const ORNEK_SEVIYE = 3;

export const ROZETLER = [
  { id: 'ilk-demo', ad: 'İlk demo', kosul: 'Aldığınız ilk randevu demoya döner.', ikon: 'roket', kazanildi: true },
  { id: 'temiz-crm', ad: 'Temiz CRM', kosul: 'Bütün kayıtlar 10 iş günü aynı gün yazılır.', ikon: 'kalkan', kazanildi: true },
  { id: 'hazir-teslim', ad: 'Hazır teslim', kosul: 'Uzman 5 teslimi “hazır geldi” diye onaylar.', ikon: 'el', kazanildi: false },
  { id: 'seri', ad: 'Seri', kosul: 'Haftalık hedef 4 hafta üst üste tutar.', ikon: 'alev', kazanildi: false },
  { id: 'ekip-rehberi', ad: 'Ekip rehberi', kosul: 'Konuşma örneğiniz rehbere girer.', ikon: 'kitap', kazanildi: false },
  { id: 'takim-haftasi', ad: 'Takım haftası', kosul: 'Takımın haftalık demo hedefi tutar.', ikon: 'takim', kazanildi: true },
] as const;

export const ORNEK_REKOR = { enIyiHafta: 11, buHafta: 9 };
export const ORNEK_TAKIM = { toplam: 31, hedef: 36 };

export const OYUN_KURALLARI = [
  'Puan biriktirilmez.',
  'Genel sıralama tablosu kurulmaz.',
  'Şansa dayalı ödül verilmez.',
  'Rozet maaşı ve primi değiştirmez.',
  'Seviye düşmez. Seri bozulunca ceza yoktur.',
  'Seviyenizi satış yöneticisi onaylar.',
] as const;

/** Senaryo: dönüşüm oranı kaynakta yok, yüzde 20 varsayımdır. */
export const SENARYO = {
  haftalikDemo: 13,
  donusumYuzde: 20,
  haftalikSatis: 2.6,
  aylikSatis: 11,
  paketFiyati: 6850,
  aylikGelir: 75350,
};

export const DEGER_CUMLESI = 'Segika, işverenin SGK teşviklerini çalışan bazında hesaplar. Rapor onayı ve bildirim gibi rutin işleri otomatik yapar.';
export const TESVIK_TANIMI = 'SGK teşviki, devletin şartları karşılayan işverene verdiği prim desteğidir.';

export const ALICILAR = [
  { alici: 'İşveren', dert: 'Teşvik gözden kaçabilir.', soru: '“Teşviklerinizi şu an kim kontrol ediyor?”', uzman: 'Çalışan bazında teşvik hesabı.', ikon: 'bina' },
  { alici: 'Mali müşavir', dert: 'Müşterisi çok, vakti az.', soru: '“Kaç işyerinin SGK işini takip ediyorsunuz?”', uzman: 'Birden çok işyerini tek ekranda izleme.', ikon: 'hesap' },
  { alici: 'İK sorumlusu', dert: 'Rapor onayı ve İŞKUR işi vakit alır.', soru: '“Sağlık raporlarını nasıl onaylıyorsunuz?”', uzman: 'SMS kodu olmadan rapor onayı ve İŞKUR çizelgesi.', ikon: 'kisiler' },
  { alici: 'Çok şubeli işletme', dert: 'Giriş ve çıkış bildirimi kaçabilir.', soru: '“Kimlik bildirimlerini kim yapıyor?”', uzman: 'Emniyet ve Jandarmaya otomatik kimlik bildirimi.', ikon: 'harita' },
] as const;

export const KANITLAR = [
  { deger: '20 bin+', ad: 'firma için her ay işlem' },
  { deger: '1,7 milyon+', ad: 'çalışan için her ay işlem' },
  { deger: '360 milyon TL+', ad: 'teşvik her ay hesaplanır' },
] as const;
export const KANIT_NOTU = 'Bu sayılar Segika’nın Temmuz 2025 tarihli kendi beyanıdır. Bunu müşteriye söyleyin. 360 milyon TL yalnız 6111, 3294 ve 2828 kodlu teşvikleri kapsar.';

export const FIYATLAR = [
  { calisan: 100, fiyat: 6850 },
  { calisan: 200, fiyat: 10400 },
  { calisan: 300, fiyat: 13650 },
  { calisan: 400, fiyat: 15300 },
  { calisan: 500, fiyat: 16900 },
] as const;
export const FIYAT_NOTU = 'Fiyatlar “Teşvik + Otomasyon” paketinin aylık fiyatıdır. 500 çalışandan büyük firmaya ayrı teklif verilir. Fiyatı yalnız bilgi olarak söyleyin. Teklifi uzman verir.';

export const KIRMIZI_CIZGILER = [
  'Kesin teşvik tutarı söylemeyin.',
  '“Teşviğiniz kesin kaçmaz” demeyin.',
  'İlk görüşmede kurum şifresi ya da çalışan dosyası istemeyin.',
] as const;

export const SOGUK_ARAMA = [
  'Kendinizi tanıtın: “Merhaba, ben Segika’dan Ayşe.”',
  'Alıcıya uygun soruyu sorun.',
  'Duyduğunuz derde uyan tek faydayı söyleyin.',
  'Müşteri ilgi gösterirse demo önerin. Gün ve saati o anda belirleyin.',
] as const;

export const ITIRAZLAR = [
  { der: '“Müşavirim bakıyor.”', soyle: '“Segika müşavirlerle birlikte çalışır. Müşavirinizin işi kolaylaşır.”' },
  { der: '“Ne kadar teşvik kazanırım?”', soyle: '“Tutar firmanıza bağlı. Uzmanımız demoda hesap yöntemini gösterir.”' },
  { der: '“Bordro programımız var.”', soyle: '“Programın adını alayım. Uzmanımız uyumu demoda gösterir.”' },
  { der: '“Pahalı.”', soyle: '“Fiyat çalışan sayısına göre değişir. Uzmanımız size uyan paketi gösterir.”' },
  { der: '“Vaktim yok.”', soyle: '“Size uyan bir gün söyleyin. Uzmanımız o gün sizi arar.”' },
  { der: '“Bir daha aramayın.”', soyle: '“Talebinizi kaydettim. Sizi bir daha aramayacağız.”' },
] as const;

export const MESAJ_KURALLARI = [
  'Göndermeden önce kişinin izin durumuna bakın.',
  'Mesajda tek bir istek olsun. Örneğin demo için gün sorun.',
  'Bülten haftada bir kez yalnız izinli listeye gider.',
  'Kişi mesaj istemezse bunu CRM’e yazın. Mesajlar durur.',
  'Demo gününden bir gün önce müşteriye hatırlatma gönderin.',
] as const;

export const CRM_KAYDI = [
  'Her görüşmeyi aynı gün yazın.',
  'Kayıtta firma, yetkili, çalışan sayısı, ihtiyaç ve sonraki iş bulunsun.',
  'Aynı firmayı açmadan önce eski kaydı arayın.',
] as const;

export const IS_KOSULLARI = [
  'Maaşınız asgari ücrettir. Yol ücreti ve harçlık da ödenir.',
  'Performansınıza göre prim alırsınız. Primin koşulunu yönetim size yazılı açıklar.',
  'Hafta içi 08:30 ile 18:30 arası çalışırsınız. Cumartesi 08:30 ile 13:30 arasıdır.',
  'Ofis Öksüzoğulları Plaza’dadır, İSTOÇ’un yanındadır.',
] as const;
