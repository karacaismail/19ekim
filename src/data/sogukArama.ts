/**
 * Soğuk arama metinleri (kullanıcı kararı 14 Aralık 2026 Pazartesi): CRM masası rehberinde ayrı bir sekmede durur.
 * Kaynak: reports/soguk-arama/soguk-arama-metinleri.md (Opus seti, Codex seti, karşılaştırma ve birleşik metin).
 * Sınırlar `crmMasasi.ts` ile aynıdır: uydurma süre, kontenjan, indirim ve fiyat yok. Segika için kesin teşvik tutarı
 * yok. iStoc için indirim, ücretsiz ay, satış sözü yok. “Hayır” diyen kişiye baskı yok.
 */
import type { CrmProje } from './crmMasasi';
import { DEFAULT_PARAMS } from './params';
import { num } from '../lib/format';

export interface SecenekDurum { ad: string; ideal: string; alt: [string, string]; not?: string }
export interface Olgu { olgu: string; soz: string; not?: string }
export interface Yaklasim { ad: string; ne: string; soz: string }

export interface SogukArama {
  akis: { ad: string; soz: string; musteri?: string }[];
  akisNotu?: string;
  olgular: Olgu[];
  soylemeyin: string[];
  retSoru: string;
  retCevap: string;
  retKapanis: string;
  yaklasimlar: Yaklasim[];
  durumlar: SecenekDurum[];
  eklenecekler: { ad: string; ne: string }[];
  acikNoktalar: string[];
}

const ORTAK_KIYAS: { konu: string; opus: string; codex: string; karar: string }[] = [
  { konu: 'Aramaya eklenecekler', opus: 'Yedi somut ek verdi. Örneğin ret nedeni kaydı ve Google bakışı.', codex: 'Mesaj iznini ayrı bir soruyla istedi.', karar: 'Opus daha iyi. Codex’in izin sorusu birleşik metne alındı.' },
  { konu: 'Kaçırma korkusu', opus: 'Gerçek olguları adıyla söyledi. Örneğin iş kazasının 3 iş günü içinde bildirilmesi.', codex: 'Kaybı koşula bağladı. “Çalışanınız bir teşvike uygunsa” dedi.', karar: 'Opus daha güçlü. Codex’in koşulu birleşik metinde korundu.' },
  { konu: '“İlgilenmiyorum” diyen kişi', opus: 'Önce tek soru sordu. İkinci “hayır” gelince kapattı.', codex: 'Bu sözü açık ret saydı. Görüşmeyi hemen kapattı.', karar: 'Karar ortada. Tek soru için önce izin istenir. “Hayır” gelirse görüşme kapanır.' },
  { konu: 'Merak soruları', opus: 'Kanıt için sayı yerine gerçek örnek önerdi.', codex: 'Soruları daha açık uçlu. Örneğin “Bordro kapanmadan önce yanlış teşvikleri nasıl buluyorsunuz?”', karar: 'Codex daha iyi. Soruları müşteriyi konuşturur.' },
  { konu: 'Durum metinleri', opus: 'On bir durum yazdı. Fiyat ve “Bir daha aramayın” da var.', codex: 'Randevu cümlesinde müşterinin sözünü tekrar etti.', karar: 'Kapsamda Opus, randevu cümlesinde Codex daha iyi.' },
];
export const KIYAS = ORTAK_KIYAS;
export const KIYAS_NOTU = 'Codex seti “gpt-6.2-astra” modeliyle yazıldı. “astra 3” adlı bir model yoktu. Bu sayfadaki metin iki setin birleşimidir. Metin gerçek okurla denenmedi.';

const segika: SogukArama = {
  akis: [
    { ad: 'Açılış', soz: 'Merhaba, ben Segika’dan Ayşe. SGK teşvikleri için arıyorum. İki dakikanız var mı?' },
    { ad: 'Doğru kişi', soz: 'Firmanızda SGK ve bordro işlerine kim bakıyor?' },
    { ad: 'Soru', soz: 'Teşviklerinizi şu an kim kontrol ediyor?', musteri: 'Müşavirimiz bakıyor ama emin değilim.' },
    { ad: 'Tekrar edin', soz: 'Yani teşvikleri müşaviriniz kontrol ediyor ama emin değilsiniz. Doğru anladım mı?' },
    { ad: 'Tek fayda', soz: 'Kaçan teşvik, fazladan ödenen primdir. Segika her çalışanınızı teşviklerle tek tek karşılaştırır. Kaçanı size gösterir.' },
    { ad: 'Randevu', soz: 'Uzmanımız bunu ekranda canlı göstersin. Yarın 11.00 mi uygun, perşembe 15.00 mi?' },
    { ad: 'Mesaj izni', soz: 'Randevunun gününü ve saatini size mesajla gönderebilir miyim?' },
  ],
  olgular: [
    { olgu: 'Kaçan teşvik her ay tekrar eder.', soz: 'Teşvik her ay bildirimle kullanılır. Bir ay kaçarsa o ayın primi fazladan ödenir.' },
    { olgu: 'Teşvikin bitiş tarihi vardır.', soz: 'Teşvikli çalışanlarınızın teşviki ne zaman bitiyor? Bitiş unutulursa prim birden artar.' },
    { olgu: 'Yanlış teşvik cezayla geri istenir.', soz: 'SGK yanlış kullanılan teşviki gecikme cezasıyla geri ister. Segika hatayı önceden gösterir.' },
    { olgu: 'İş kazası 3 iş günü içinde bildirilir.', soz: 'İş kazası 3 iş günü içinde bildirilir. Segika kayıt çıkınca yetkiliye hemen e-posta gönderir.' },
  ],
  soylemeyin: ['“Bu hafta kontenjan doluyor.” Böyle bir kontenjan yoktur.', '“Teşviğiniz kesin kaçıyor.” Bunu bilemeyiz.', '“Yüz binlerce lira kaybediyorsunuz.” Kesin tutar söylenmez.'],
  retSoru: 'Teşviklerinizi şu an kim kontrol ediyor?',
  retCevap: '34 binden fazla firma SGK işini her ay Segika’ya veriyor. Uzmanımız size bir örnek göstersin mi?',
  retKapanis: 'Anladım. Vakit ayırdığınız için teşekkür ederim. İyi günler dilerim.',
  yaklasimlar: [
    { ad: 'Merak sorusu', ne: 'Müşterinin cevabını bilmediği bir soru sorun. Merak eden kişi dinler.', soz: 'Geçen yıl hak ettiğiniz bütün teşvikleri kullandığınızdan emin misiniz?' },
    { ad: 'Kayıp önleme', ne: 'Kazanmayı değil, kaybetmemeyi anlatın.', soz: 'Kaçan teşvik, fazladan ödenen primdir. Segika kaçanı size gösterir.' },
    { ad: 'Sosyal kanıt', ne: 'Başka firmaların aynı işi yaptığını söyleyin. Sayıyı büyütmeyin.', soz: '34 binden fazla firma SGK işini her ay Segika’ya veriyor.' },
    { ad: 'Küçük evet', ne: 'Büyük karar yerine küçük bir “evet” isteyin.', soz: 'Uzmanımız size tek bir teşvik örneği göstersin mi?' },
    { ad: 'Danışman tavrı', ne: 'Satmaya değil, anlamaya çalışın. Müşterinin sözünü tekrar edin.', soz: 'Yani raporları siz onaylıyorsunuz ve SMS kodu bazen gece geliyor. Doğru anladım mı?' },
    { ad: 'İzin isteme', ne: 'Her yeni adımdan önce izin isteyin.', soz: 'Size bir örnek anlatabilir miyim?' },
    { ad: 'Tetikleyici olay', ne: 'Firmadaki yeni bir olayı sorun. Örneğin yeni işe alımı sorun.', soz: 'Bu ay yeni çalışan alacak mısınız? Segika adayın teşvikini işe almadan önce gösterir.' },
    { ad: 'Açık uçlu soru', ne: 'Müşteriyi konuşturan bir soru sorun.', soz: 'Bordro kapanmadan önce yanlış teşvikleri nasıl buluyorsunuz?' },
  ],
  durumlar: [
    { ad: 'Açılış', ideal: 'Merhaba, ben Segika’dan Ayşe. SGK teşvikleri için arıyorum. İki dakikanız var mı?', alt: ['Merhaba, ben Segika’dan Ayşe. Firmanızın SGK teşvikleriyle ilgili tek bir sorum var. Şimdi uygun musunuz?', 'Merhaba, ben Segika’dan Ayşe. 34 binden fazla firmanın SGK işini yapıyoruz. İki dakika konuşabilir miyiz?'] },
    { ad: 'Telefonu açan kişi yetkili değil', ideal: 'Firmanızda SGK ve bordro işlerine kim bakıyor? Kendisine nasıl ulaşabilirim?', alt: ['Teşvik ve bordro konusunda kiminle konuşmam doğru olur? Adını alabilir miyim?', 'Bu işi müşaviriniz mi yapıyor, yoksa içeride biri mi? Doğru kişiyi bulmak istiyorum.'] },
    { ad: '“Müşavirim bakıyor.”', ideal: 'Çok iyi. Segika müşavirlerle birlikte çalışır. Müşavirinizin işi kolaylaşır.', alt: ['Güzel. Müşaviriniz de demoya katılabilir. Uzmanımız ikinize birlikte gösterir.', 'Müşaviriniz çok firmaya bakar. Segika her çalışanı tek tek kontrol eder. Bu kontrol müşavirinize de yardım eder.'] },
    { ad: '“İlgilenmiyorum.”', ideal: 'Anlıyorum. Kapatmadan önce tek bir soru sorabilir miyim?', alt: ['Peki. Çoğu işveren kaçan teşviği bilmez. Bir kez kontrol ettirmek ister misiniz?', 'Anlıyorum. Size kısa bir e-posta göndermeme izin verir misiniz? Uygun olursa siz dönersiniz.'], not: 'Kişi ikinci kez “hayır” derse görüşmeyi kapatın.' },
    { ad: '“Vaktim yok.”', ideal: 'Anlıyorum. Size uyan bir gün söyleyin. Uzmanımız o gün sizi arar.', alt: ['Peki. Yarın mı sizi arayayım, perşembe mi?', 'Tek soru sorayım, sonra kapatacağım. Teşviklerinizi kim kontrol ediyor?'] },
    { ad: '“Ne kadar teşvik kazanırım?”', ideal: 'Tutar firmanıza bağlı. Kesin tutar söyleyemem. Uzmanımız demoda hesap yöntemini gösterir.', alt: ['Bunu çalışan sayınız ve teşvik türü belirler. Uzmanımız demoda sizin verinizle gösterir.', 'Kesin rakamı ancak hesapla görebiliriz. Bu hesabı demoda birlikte yaparız.'], not: 'Kesin teşvik tutarı söylemeyin.' },
    { ad: '“Pahalı.” ya da “Fiyat ne?”', ideal: 'Fiyat çalışan sayısına göre değişir. Uzmanımız size uyan paketi gösterir.', alt: ['100 çalışana kadar “SGK Teşvik ve Otomasyon” paketi ayda 6.850 TL’dir. Size uyan paketi uzmanımız söyler.', 'Kaçan teşvik fazladan ödenen primdir. Uzmanımız bunu paketin fiyatıyla karşılaştırmanıza yardım eder.'], not: 'Fiyatı yalnız bilgi olarak söyleyin. Teklifi uzman verir.' },
    { ad: '“E-posta gönderin, bakarım.”', ideal: 'Hemen gönderiyorum. E-postayı okuduktan sonra perşembe sizi arayabilir miyim?', alt: ['Tabii. E-postada demo için iki saat seçeneği de olsun mu?', 'Gönderiyorum. Sizin için hangisi daha önemli? Teşvik mi, sağlık raporu mu?'] },
    { ad: 'Randevu isteme', ideal: 'Teşvik kontrolünü görmek istediğinizi söylediniz. Uzmanımız bunu ekranda canlı göstersin. Yarın 11.00 mi uygun, perşembe 15.00 mi?', alt: ['Bunu kendi firmanızda görmek ister misiniz? Uzmanımız yarın 11.00’de uygun.', 'Müşaviriniz de katılsın mı? Perşembe 15.00 ikiniz için uygun mu?'] },
    { ad: '“Bir daha aramayın.”', ideal: 'Talebinizi kaydettim. Sizi bir daha aramayacağız. İyi günler dilerim.', alt: ['Anladım. Numaranızı listeden çıkarıyorum. İyi çalışmalar.', 'Tamam, sizi bir daha aramayacağız. Vakit ayırdığınız için teşekkür ederim.'], not: 'İkna denemesi yapmayın. Talebi CRM’e yazın.' },
    { ad: 'Takip mesajı', ideal: 'Merhaba, ben Segika’dan Ayşe. Bugün konuştuk. Perşembe 15.00’te uzmanımız sizi arayacak. Sorunuz olursa bu numaraya yazabilirsiniz.', alt: ['Merhaba, ben Segika’dan Ayşe. Söz verdiğim bilgiyi gönderiyorum: segika.com. Uygun bir günü yazarsanız uzmanımız sizi arar.', 'Merhaba, yarın 11.00’de demo randevunuz var. Saat uymazsa bu mesaja yazın. Yeni saat bulalım.'], not: 'Mesajı yalnız izin veren kişiye gönderin.' },
  ],
  eklenecekler: [
    { ad: '30 saniyelik bakış', ne: 'Aramadan önce firmanın sektörünü CRM’e yazın. Otel ve fabrikada kimlik bildirimiyle başlayın.' },
    { ad: 'Teşvik kontrol sorusu', ne: 'Her görüşmede aynı soruyu sorun. Cevabı müşterinin sözüyle yazın.' },
    { ad: 'Kanıt kartı', ne: 'Masada tek bir güven cümlesi dursun. Sayıyı sitedeki hâliyle söyleyin.' },
    { ad: 'Demo hazırlığı', ne: 'Çalışan sayısını ve bordro programının adını isteyin. Kurum şifresi istemeyin.' },
    { ad: 'İzinli özet e-postası', ne: 'Randevu saatini, uzmanın adını ve segika.com bağlantısını gönderin.' },
    { ad: 'Ret nedeni kaydı', ne: 'Nedeni tek kelimeyle yazın. Örneğin “müşavir”, “vakit” ya da “fiyat” yazın.' },
    { ad: 'Haftalık deneme', ne: 'Her hafta iki açılış cümlesini deneyin. Hangisinin daha çok randevu getirdiğini sayın.' },
  ],
  acikNoktalar: [
    'Segika sayıları iki dosyada farklı. Bu sekme 34 bin firma ve 2,4 milyon çalışan sayısını kullanır.',
    'Demo süresi kaynakta yok. Süreyi Segika uzmanından öğrenin.',
  ],
};

const istoc: SogukArama = {
  akis: [
    { ad: 'Açılış', soz: 'Merhaba, ben iStoc’tan Ayşe. Toptancıların ürünlerini internette yeni alıcılara açıyoruz. İki dakikanız var mı?' },
    { ad: 'Doğru kişi', soz: 'Dükkânın sahibiyle ya da satıştan sorumlu kişiyle konuşabilir miyim?' },
    { ad: 'Soru', soz: 'Hangi ürünleri satıyorsunuz? Müşterileriniz hangi şehirlerden geliyor?', musteri: 'Ev tekstili satıyoruz. Çoğu İstanbul’dan.' },
    { ad: 'Derdi sorun', soz: 'Bir işletme ürünlerinizi görmek istediğinde ona ne gönderiyorsunuz?' },
    { ad: 'Tek fayda', soz: 'istoc.com’da ürünleriniz Türkiye’nin her yerindeki alıcılara açılır. Ürün listenizi verirseniz vitrini ekibimiz hazırlar.' },
    { ad: 'Randevu', soz: 'Ekibimiz mağazanızı sizinle birlikte kursun. Yarın 11.00 mi uygun, perşembe 15.00 mi?' },
    { ad: 'Mesaj izni', soz: 'Hazırlık bilgisini size WhatsApp’tan gönderebilir miyim?' },
  ],
  akisNotu: 'Randevu kesinleşmeden önce ücreti söyleyin. Kurulum bir kez 150 avrodur. Basic paket ayda 399 avrodur.',
  olgular: [
    { olgu: 'Google’da görünmek zaman alır.', soz: 'Google’da görünmek birkaç ay sürer. Erken açılan vitrin erken görünür.' },
    { olgu: 'Sezon takvimi değişmez.', soz: 'Okul sezonu her yıl aynı ayda gelir. Vitrininiz sezondan önce hazır olsun.' },
    { olgu: 'Alıcı bulduğu satıcıya yazar.', soz: 'Az önce ürününüzü Google’da aradım. Sizin adınız çıkmadı.', not: 'Bu cümleyi yalnız gerçekten aradıysanız söyleyin.' },
  ],
  soylemeyin: ['“Bu ay kurulum ücretsiz.” Böyle bir kampanya yoktur.', '“Yüzlerce alıcı sizi bekliyor.” Bu sayıyı bilmiyoruz.', '“İlk siparişinizi biz getiririz.” Satış sözü verilmez.'],
  retSoru: 'İstanbul dışından hangi şehirlere satıyorsunuz?',
  retCevap: 'Dükkâna gelen müşteriniz kalsın. istoc.com ürünlerinizi İstanbul dışındaki alıcılara da gösterir.',
  retKapanis: 'Anladım. Vakit ayırdığınız için teşekkür ederim. İyi satışlar dilerim.',
  yaklasimlar: [
    { ad: 'Merak sorusu', ne: 'Müşterinin cevabını bilmediği bir soru sorun. Merak eden kişi dinler.', soz: 'Ürününüzü Google’da arayan bir alıcı kimi buluyor, biliyor musunuz?' },
    { ad: 'Kayıp önleme', ne: 'Kazanmayı değil, kaybetmemeyi anlatın.', soz: 'Sizi bulamayan alıcı başka bir satıcıya yazar.' },
    { ad: 'Sosyal kanıt', ne: 'iStoc için doğrulanmış sayı yok. Sayı yerine gerçek bir vitrin gösterin.', soz: 'Yayındaki bir vitrini size göndereyim mi? Kendi gözünüzle görün.' },
    { ad: 'Küçük evet', ne: 'Büyük karar yerine küçük bir “evet” isteyin.', soz: 'Ürün listenizi bir kez görsek olur mu? Sonra karar sizin.' },
    { ad: 'Danışman tavrı', ne: 'Satmaya değil, anlamaya çalışın. Müşterinin sözünü tekrar edin.', soz: 'Yani müşterilerinizin çoğu İstanbul’dan geliyor. Anadolu’ya da satmak istiyorsunuz. Doğru mu?' },
    { ad: 'İzin isteme', ne: 'Her yeni adımdan önce izin isteyin.', soz: 'WhatsApp’tan size bir örnek vitrin gönderebilir miyim?' },
    { ad: 'İş yükünü alma', ne: 'Toptancının en büyük derdi vakittir. İşi ekibin yapacağını söyleyin.', soz: 'Siz yalnız ürün listesini verin. Fotoğraf, açıklama ve fiyat düzenini ekibimiz hazırlar.' },
    { ad: 'Açık uçlu soru', ne: 'Müşteriyi konuşturan bir soru sorun.', soz: 'Aynı ürünün fotoğrafını farklı alıcılara tek tek mi gönderiyorsunuz?' },
  ],
  durumlar: [
    { ad: 'Açılış', ideal: 'Merhaba, ben iStoc’tan Ayşe. Toptancıların ürünlerini internette yeni alıcılara açıyoruz. İki dakikanız var mı?', alt: ['Merhaba, ben iStoc’tan Ayşe. Ürünlerinizi İstanbul dışındaki alıcılara göstermekle ilgili arıyorum. Uygun musunuz?', 'Merhaba, ben iStoc’tan Ayşe. Az önce ürününüzü Google’da aradım ve sizi bulamadım. İki dakika konuşabilir miyiz?'], not: 'İkinci alternatifi yalnız gerçekten aradıysanız söyleyin.' },
    { ad: 'Telefonu açan kişi yetkili değil', ideal: 'Dükkânın sahibiyle ya da satıştan sorumlu kişiyle konuşabilir miyim?', alt: ['Yeni müşteri işlerine kim bakıyor? Adını alabilir miyim?', 'Hangi saatte arasam sahibine ulaşırım?'] },
    { ad: '“Müşterim dükkâna geliyor.”', ideal: 'Dükkâna gelen müşteriniz kalsın. istoc.com ürünlerinizi İstanbul dışındaki alıcılara da gösterir.', alt: ['Çok iyi. İstanbul dışından size kaç müşteri geliyor? Oradaki alıcı sizi internette arar.', 'Anlıyorum. Vitrin dükkânınızın yerine geçmez. Dükkânınızın internetteki adresi olur.'] },
    { ad: '“İlgilenmiyorum.”', ideal: 'Anlıyorum. Kapatmadan önce tek bir soru sorabilir miyim?', alt: ['Peki. Vaktiniz yoksa ürün listenizi verin. Vitrini ekibimiz hazırlar.', 'Anlıyorum. WhatsApp’tan bir örnek vitrin göndermeme izin verir misiniz? Bakmak size kalır.'], not: 'Kişi ikinci kez “hayır” derse görüşmeyi kapatın.' },
    { ad: '“Vaktim yok, ürün yükleyemem.”', ideal: 'Ürün listenizi verin. Vitrini ekibimiz hazırlar.', alt: ['Fotoğraf, açıklama ve fiyat düzenini ekibimiz yapar. Size yalnız onay kalır.', 'Size uyan bir gün söyleyin. Ekibimiz o gün dükkânınıza gelsin mi?'], not: 'İkinci alternatiften önce saha ekibinin takvimine bakın.' },
    { ad: '“Pahalı.” ya da “Fiyat ne?”', ideal: 'Düzenli bir müşteri size ayda ne kadar kâr bırakıyor? Paketin ücretini bu kârla karşılaştıralım.', alt: ['Basic paket ayda 399 avrodur. Satıştan komisyon almıyoruz.', 'Kurulum bir kez 150 avrodur. Sonra yalnız aylık paket ücreti ödersiniz. Satıştan komisyon yoktur.'] },
    { ad: '“İndirim yapın.”', ideal: 'Fiyatımız herkes için aynıdır. Pazarlıkla değişmez.', alt: ['İndirim yapmıyoruz. Komşunuz da aynı fiyatı öder.', 'Fiyatımız herkes için aynıdır. Ama işi siz yapmazsınız. Vitrini ekibimiz hazırlar.'], not: 'Ücretsiz ay ya da ek süre önermeyin.' },
    { ad: '“Başka sitede de varım.”', ideal: 'Diğer siteyi bırakmanıza gerek yok. istoc.com yalnız toptan alıcılara açılır.', alt: ['Çok iyi. Diğer sitede hangi alıcılar size geliyor? istoc.com toptan alıcıya odaklanır.', 'İkisi birlikte çalışır. istoc.com satıştan komisyon almaz.'] },
    { ad: 'Randevu isteme', ideal: 'Ekibimiz mağazanızı sizinle birlikte kursun. Yarın 11.00 mi uygun, perşembe 15.00 mi?', alt: ['Ürün listenizi birlikte yükleyelim. Yarın 11.00 size uyar mı?', 'Sezondan önce vitrin hazır olsun. Perşembe 15.00 uygun mu?'] },
    { ad: '“Bir daha aramayın.”', ideal: 'Talebinizi kaydettim. Sizi bir daha aramayacağız.', alt: ['Anladım. Numaranızı listeden çıkarıyorum. İyi satışlar.', 'Tamam. Vakit ayırdığınız için teşekkür ederim.'], not: 'İkna denemesi yapmayın. Talebi CRM’e yazın.' },
    { ad: 'Takip mesajı', ideal: 'Merhaba, ben iStoc’tan Ayşe. Yarın 11.00’de ekibimiz sizinle. Ürün listenizi ve fotoğraflarınızı hazırlarsanız iş hızlanır.', alt: ['Merhaba, ben iStoc’tan Ayşe. Söz verdiğim örnek vitrin bağlantısı budur. Uygun bir gün yazarsanız kurulum saatini ayarlarız.', 'Merhaba, yarın 11.00’de kurulum randevunuz var. Saat uymazsa bu mesaja yazın.'], not: 'Mesajı yalnız izin veren kişiye gönderin.' },
  ],
  eklenecekler: [
    { ad: 'Google bakışı', ne: 'Aramadan önce satıcının ürününü Google’da arayın. Sonucu CRM’e yazın.' },
    { ad: 'Ürün ve şehir sorusu', ne: 'Ne sattığını ve müşterinin hangi şehirden geldiğini sorun.' },
    { ad: 'Örnek vitrin', ne: 'Yayındaki gerçek bir vitrinin bağlantısını hazır tutun. Yalnız izin veren kişiye gönderin.' },
    { ad: 'Kurulum hazırlığı', ne: 'Randevu alınca ürün listesini ve fotoğrafları isteyin.' },
    { ad: 'Hatırlatma', ne: 'Kurulumdan bir gün önce ve aynı sabah hatırlatma gönderin.' },
    { ad: 'Ret nedeni kaydı', ne: 'Nedeni tek kelimeyle yazın. Örneğin “dükkân yeter” ya da “başka site” yazın.' },
    { ad: 'Blok sırası', ne: 'Aynı bloktaki dükkânları art arda arayın.' },
  ],
  acikNoktalar: [
    'iStoc için doğrulanmış alıcı sayısı yok. Sayı yerine gerçek vitrin gösterin.',
    'Saha ekibinin dükkâna gelmesi takvime bağlıdır. Söz vermeden önce saha ekibine sorun.',
    // Kullanıcı kararı 20 Aralık 2026 Pazar: yıllık peşin ödemede %15 indirim vardır. Bu indirim tablodaki fiyattır.
    `Yıllık peşin ödemede %${num(DEFAULT_PARAMS.annualDiscountPct)} indirim vardır. Başka indirim sözü vermeyin.`,
  ],
};

export const SOGUK_ARAMA: Record<CrmProje, SogukArama> = { segika, istoc };
