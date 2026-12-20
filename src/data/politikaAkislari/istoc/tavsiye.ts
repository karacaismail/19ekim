import { belgeAdimlariniCikar } from '../motor';
import type { AkisAdimi, AkisOlustur, AkisSecenegi } from '../types';
import { aylikFiyat, rolMetinleri, yillikFiyat, yillikIndirimMetni, type Ayar } from '../../satisOrtakligi';
import { num, tlBitisik } from '../../../lib/format';

const sayi = num;
/** Tutar ile birim arasında bölünmez boşluk bulunur. */
const tl = tlBitisik;
const avro = (n: number) => `${sayi(n)} €`;

/** iStoc fiyatı avroyla belirlenir. TL karşılığı örnek kura bağlıdır. */
const yillikPaket = (a: Ayar) =>
  `${yillikIndirimMetni(a)} Yıllık paket ${avro(a.istocAyEur * a.istocYilAy)} tutar. Bu örnekte kur ${sayi(a.kur)} ₺ olduğu için ${tl(yillikFiyat(a))} eder.`;

const devam = (id: string, metin: string, sonraki: string): AkisSecenegi => ({ id, metin, tur: 'devam', sonraki });
const sonlu = (tur: 'bekle' | 'bitir' | 'tamamla', id: string, metin: string, baslik: string, ...aciklama: string[]): AkisSecenegi =>
  ({ id, metin, tur, sonuc: { baslik, metin: aciklama } });

/** iStoc mevcut müşteri tavsiyesi. Bu projede yalnız ana program vardır. */
const akisOlusturTam: AkisOlustur = (a) => {
  const kredi = aylikFiyat(a) * a.krediAy;
  const odulVar = a.krediAy > 0 && a.tavsiyeSinir > 0;
  // Kullanım süresi satış ortaklığı hesabındaki tavsiye kuralından gelir. Sayı bu dosyada yazılmaz.
  const kullanimGunu = rolMetinleri('istoc').find((r) => r.id === 'tavsiye')!.kurallar[1].match(/\d+/)?.[0];
  const kullanimKurali = kullanimGunu
    ? `Yeni müşteri iStoc’u ${kullanimGunu} gün kullanmaya devam ederse şirket ödülü hesabınıza yazar.`
    : 'Yeni müşteri iStoc’u belirlenen süre boyunca kullanırsa şirket ödülü hesabınıza yazar.';

  const kosulAdimi: AkisAdimi = odulVar
    ? {
        id: 'kosul', ad: 'Yazılı koşulu alın', sorumlu: 'Müşteri sorumlusu (önerilen görev)', ek: 'kazanc',
        terimler: ['Sürüm, koşulların belli bir dönemdeki hâlidir.'],
        yap: [
          `Her uygun tavsiye için ${sayi(a.krediAy)} ay ücretsiz kullanım alırsınız.`,
          `Şirket yılda en çok ${sayi(a.tavsiyeSinir)} tavsiyeyi ödüle çevirir.`,
          'Müşteri sorumlusu bu koşulu size yazılı gönderir.',
        ],
        dikkat: 'Ödül ücretsiz iStoc kullanımıdır. Nakit ödeme değildir. Ödülü fiyat avantajı gibi anlatmayın.',
        soru: 'Ödül koşulu size yazılı olarak geldi mi?',
        secenekler: [
          devam('yazili', 'Koşulu yazılı olarak aldım', 'isletme'),
          sonlu('bekle', 'sozlu', 'Koşulu çarşıda yalnız sözle duydum', 'Yazılı koşulu bekleyin',
            'Sözlü duyduğunuz koşulu esas almayın.', 'Müşteri sorumlusundan yazılı koşulu isteyin.', 'Yazı gelince bu adımı yeniden açın.'),
          // Kullanıcı kararı 20 Kasım 2026 Cuma: iStoc'ta ikinci hesap sürümü geçersizdir.
          sonlu('bekle', 'surum', 'Bana başka bir sürümün koşulu söylendi', 'Birinci sürümün koşulu geçerlidir',
            'İkinci sürüm artık geçerli değildir.', 'Bu rehber birinci sürüm koşulunu izler.', 'Müşteri sorumlusundan yazılı koşulu isteyin.', 'Yazı gelince bu adımı yeniden açın.'),
        ],
      }
    : {
        id: 'kosul', ad: 'Yazılı koşulu alın', sorumlu: 'Müşteri sorumlusu (önerilen görev)', ek: 'kazanc',
        yap: [
          'Şu anki koşullarda şirket tavsiye edene ödül vermez.',
          'Müşteri sorumlusu bu durumu size yazılı bildirir.',
        ],
        soru: 'Ödül olmadan tanıştırma yapmak ister misiniz?',
        secenekler: [
          devam('odulsuz', 'Ödülsüz tanıştırma yapacağım', 'isletme'),
          sonlu('bitir', 'vazgec', 'Ödül olmadan tanıştırma yapmayacağım', 'Tavsiye yapılmadı',
            'Ödül koşulu olmadığı için tanıştırma yapmadınız.', 'Mevcut hizmetiniz bundan etkilenmez.'),
        ],
      };

  const adimlar: AkisAdimi[] = [
    {
      id: 'deneyim', ad: 'Deneyiminizi değerlendirin', sorumlu: 'Siz', ek: 'sinir',
      terimler: ['Katalog, ürünlerinizin listesidir.', 'Tavsiye, başka bir işletmeyi şirkete tanıtmaktır.'],
      yap: [
        'Ürünlerinizi iStoc ile nasıl sunduğunuzu düşünün.',
        'Yalnız yaşadığınız deneyimi anlatmaya hazırlanın.',
        'Alıcı veya sipariş artışı vaat etmeyin.',
      ],
      soru: 'Ürünlerinizi iStoc ile düzenli gösterebiliyor musunuz?',
      secenekler: [
        devam('duzenli', 'Ürünlerimi düzenli gösterebiliyorum', 'kosul'),
        sonlu('bekle', 'sorun', 'Katalogumdaki sorun henüz çözülmedi', 'Önce sorununuzu çözün',
          'Müşteri sorumlusuna sorununuzu bildirin.', 'Sorun çözülünce bu adıma dönün.'),
        sonlu('bitir', 'istemiyor', 'Tavsiye yapmak istemiyorum', 'Tavsiye yapılmadı',
          'Tavsiye yapmak zorunlu değildir.', 'Mevcut hizmetiniz bundan etkilenmez.'),
      ],
    },
    kosulAdimi,
    {
      id: 'isletme', ad: 'Uygun işletmeyi seçin', sorumlu: 'Siz', ek: 'kitle',
      terimler: ['İşletme, dükkân ya da firma demektir.'],
      yap: [
        'Komşu dükkâna ürünlerini nasıl sunduğunu sorun.',
        'Ödül alabileceğinizi açıkça söyleyin.',
        'Kendi alıcı listenizi ve fiyatlarınızı paylaşmayın.',
      ],
      soru: 'Komşu işletme şirketle tanışmak istiyor mu?',
      secenekler: [
        devam('istiyor', 'İşletme tanışmak istediğini söyledi', 'basvuru'),
        sonlu('bekle', 'dusunuyor', 'İşletme düşünmek istediğini söyledi', 'İşletmenin kararını bekleyin',
          'Israr etmeyin.', 'İşletme kendisi dönerse bu adımı yeniden açın.'),
        sonlu('bitir', 'red', 'İşletme tanışmak istemediğini söyledi', 'Tanıştırma kapandı',
          'İşletmenin bilgisini kimseye vermeyin.', 'Konuyu yeniden açmayın.'),
      ],
    },
    {
      id: 'basvuru', ad: 'Başvuruyu kaydettirin', sorumlu: 'Siz ve müşteri sorumlusu (önerilen görev)', ek: 'sinir',
      terimler: ['Başvuru, işletmenin şirkete yaptığı kayıt isteğidir.'],
      yap: [
        'Şirketin başvuru yolunu işletmeye verin.',
        'İşletme başvuruda sizin dükkânınızın adını yazar.',
        'Müşteri sorumlusu tavsiyenin size bağlandığını yazılı bildirir.',
      ],
      soru: 'Tavsiyenin dükkânınız adına kaydedildiğini bildiren yazı geldi mi?',
      secenekler: [
        devam('bagli', 'Bu yazı bana geldi', 'satis'),
        sonlu('bekle', 'yazi-yok', 'Henüz yazı gelmedi', 'Bağlantıyı bekleyin',
          'Müşteri sorumlusuna dükkân adını ve tarihi iletin.', 'Yazı gelince bu adımı yeniden açın.'),
        sonlu('bekle', 'cakisma', 'İşletme zaten kayıtlı ya da başkası tavsiye etmiş', 'Şirketin kontrolünü bekleyin',
          'Müşteri sorumlusu kayıtların tarihini karşılaştırır.', 'Müşteri sorumlusu sonucu size yazılı açıklar.', 'İnceleme bitmeden şirket ödül sözü vermez.'),
      ],
    },
    {
      id: 'satis', ad: 'Satışı şirkete bırakın', sorumlu: 'Satış uzmanı (önerilen görev)',
      terimler: ['Yıllık paket, bir yıllık kullanım için alınan pakettir.'],
      yap: [
        'Satış uzmanı işletmeye fiyat tablosundaki fiyatla teklif verir.',
        'Satış uzmanı ürün bilgisinin nasıl yükleneceğini anlatır.',
        'Siz işletme adına karar vermezsiniz.',
      ],
      dikkat: `Birinci sürümde ödül için yeni müşterinin yıllık paket alması gerekir. ${yillikPaket(a)}`,
      soru: 'İşletme hangi ödeme şeklini seçti?',
      secenekler: [
        devam('yillik', 'İşletmenin yıllık paket aldığını öğrendim', 'kullanim'),
        sonlu('bitir', 'aylik', 'İşletmenin aylık ödemeyi seçtiğini öğrendim', 'Ödül koşulu oluşmadı',
          'Birinci sürüm koşulu yıllık pakettir.', 'Müşteri sorumlusu durumu size yazılı açıklar.'),
        sonlu('bekle', 'gorusme', 'Görüşme hâlâ sürüyor', 'Satış kararını bekleyin',
          'Görüşmeyi satış uzmanı yürütür.', 'Karar çıkınca bu adımı yeniden açın.'),
        sonlu('bitir', 'vazgecti', 'İşletmenin almaktan vazgeçtiğini öğrendim', 'Tavsiye sonuçlanmadı',
          'Satış olmadığı için ödül koşulu oluşmadı.', 'İşletmeye yeniden baskı yapmayın.'),
      ],
    },
    {
      id: 'kullanim', ad: 'Kullanım süresini izleyin', sorumlu: 'Müşteri sorumlusu (önerilen görev)',
      yap: [
        kullanimKurali,
        'Müşteri sorumlusu sürenin başladığı tarihi size yazılı bildirir.',
      ],
      soru: 'Yeni müşterinin kullanım süresi ne durumda?',
      secenekler: [
        devam('doldu', 'Süre doldu ve işletme hâlâ kullanıyor', 'sinir'),
        sonlu('bekle', 'dolmadi', 'Süre henüz dolmadı', 'Süre dolana kadar bekleyin',
          'Müşteri sorumlusu bitiş tarihini size bildirir.', 'Bitiş tarihinde bu adımı yeniden açın.'),
        sonlu('bekle', 'birakti', 'İşletme süre dolmadan kullanmayı bıraktı', 'Finans sorumlusunun kararını bekleyin',
          'Şirket bu durum için henüz kural koymadı.', 'Finans sorumlusu kararını size yazılı açıklar.'),
      ],
    },
    {
      id: 'sinir', ad: 'Yıllık sınırı kontrol edin', sorumlu: 'Müşteri sorumlusu (önerilen görev)',
      yap: [
        `Şirket yılda en çok ${sayi(a.tavsiyeSinir)} tavsiyeyi ödüle çevirir.`,
        'Müşteri sorumlusu bu yılki sayınızı size bildirir.',
      ],
      soru: 'Bu yıl ödül alan tavsiye sayınız sınıra ulaştı mı?',
      secenekler: [
        devam('altinda', 'Sınır henüz dolmadı', 'odul'),
        sonlu('bitir', 'doldu', 'Bu yılki sınır doldu', 'Bu tavsiye ödüle çevrilmez',
          'Şirket yalnız sınır kadar tavsiyeyi ödüle çevirir.', 'Müşteri sorumlusu sonucu size yazılı açıklar.'),
        sonlu('bekle', 'bilmiyor', 'Bu yılki sayımı bilmiyorum', 'Sayımı öğrenin',
          'Müşteri sorumlusundan bu yılki sayınızı isteyin.', 'Cevap gelince bu adımı yeniden açın.'),
      ],
    },
    {
      id: 'odul', ad: 'Ücretsiz kullanımı görün', sorumlu: 'Finans sorumlusu (önerilen görev)', ek: 'kazanc',
      yap: odulVar
        ? [
            `Ödülünüz ${sayi(a.krediAy)} aylık iStoc kullanımıdır: ${avro(a.istocAyEur * a.krediAy)}. Bu örnekte kur ${sayi(a.kur)} ₺ olduğu için ${tl(kredi)} eder.`,
            `Yeni müşteri ${sayi(a.yeniKrediAy)} ay ücretsiz kullanım alır.`,
            'Finans sorumlusu ödülün yansıdığı faturayı size bildirir.',
          ]
        : [
            'Şu anki koşullarda şirket tavsiye edene ödül vermez.',
            `Yeni müşteri ${sayi(a.yeniKrediAy)} ay ücretsiz kullanım alır.`,
          ],
      dikkat: 'Finans sorumlusu bu ödülün vergi ve fatura işlemini henüz belirlemedi.',
      soru: 'Dükkân faturanızda ne görüyorsunuz?',
      secenekler: [
        sonlu('tamamla', 'gorunuyor', 'Ücretsiz süre faturamda görünüyor', 'Tavsiye işi bitti',
          'Bu tavsiye için rehberin işi tamamlandı.', 'Yeni tavsiye için rehberi baştan başlatın.'),
        sonlu('bekle', 'gorunmuyor', 'Ücretsiz süre faturamda görünmüyor', 'Fatura düzeltmesini bekleyin',
          'Müşteri sorumlusuna dükkân adını ve tarihi iletin.', 'Finans sorumlusu sonucu size yazılı bildirir.'),
        sonlu('bekle', 'vergi', 'Ödülün vergi durumunu soruyorum', 'Vergi kararını bekleyin',
          'Finans sorumlusu bu konuda henüz karar vermedi.', 'Finans sorumlusu kararı mali müşavirle yazacak.', 'Karar gelince bu adımı yeniden açın.'),
      ],
    },
  ];

  return {
    baslik: 'iStoc tavsiyesi',
    ozet: 'Komşu işletmeyi şirketle tanıştırırsınız. Satışı ve desteği şirket yürütür.',
    hedef: odulVar
      ? 'Yeni müşteri koşulları sağlarsa ücretsiz iStoc kullanımı alırsınız.'
      : 'Şu anki koşullarda ödülsüz bir tanıştırma yaparsınız.',
    ilk: 'deneyim',
    adimlar,
  };
};

/** Rehberde belge adımları sorulmaz (motor.ts → belgeAdimlariniCikar). */
export const akisOlustur: AkisOlustur = (a) => belgeAdimlariniCikar(akisOlusturTam(a));
