/**
 * Segika değer önerisi (kullanıcı kararı 14 Aralık 2026 Pazartesi): satış ekibinin işverene, İK sorumlusuna ve mali
 * müşavire söyleyeceği sözler. Her söz segika.com sayfalarındaki bir özelliğe dayanır. Kaynak sayfalar 14 Aralık 2026
 * Pazartesi günü okundu. iStoc sözlerinden farklı olarak bu özelliklerin hepsi bugün çalışır.
 *
 * Sınırlar CRM masası kurallarıyla aynıdır (`crmMasasi.ts`): kesin teşvik tutarı söylenmez, “teşviğiniz kesin kaçmaz”
 * denmez. Fiyatlar segika.com fiyat sayfasındaki 1 Aralık 2026 Salı tarihli değerlerdir.
 */
import type { GucluSoz, Kategori } from './degerOnerisi';

/** Alıcı tipleri: CRM masasının aradığı kişiler. Kodlar “Kime söylenir?” satırında kullanılır. */
export const SEGIKA_ALICI_TIPLERI: { kod: string; tanim: string }[] = [
  { kod: 'S1', tanim: 'Küçük ve orta işverendir. SGK işini kendisi ya da tek bir çalışanı yapar.' },
  { kod: 'S2', tanim: 'İnsan kaynakları sorumlusudur. Rapor, bildirim ve çizelge işiyle her gün uğraşır.' },
  { kod: 'S3', tanim: 'Mali müşavirdir. Çok sayıda müşterinin SGK işini aynı anda yürütür.' },
  { kod: 'S4', tanim: 'Çok şubeli ya da vardiyalı işletmedir. Örneğin otel, fabrika, mağaza zinciri ve güvenlik firmasıdır.' },
];

export const SEGIKA_GUCLU_SOZLER: GucluSoz[] = [
  {
    baslik: 'Hakkınız olan teşvik kasanızda kalsın',
    soz: 'Kaçan teşvik, fazladan ödenen primdir. Segika her çalışanınızı teşviklerle tek tek karşılaştırır. Kaçanı size gösterir.',
    gucluTarafi: 'Yazılım değil, işverenin cebinde kalacak para konuşulur. Segika her ay 650 milyon TL’den fazla teşviki hesaplar.',
  },
  {
    baslik: 'Yanlış teşvik cezasını SGK’dan önce siz görün',
    soz: 'Yanlış kullanılan teşviki SGK gecikme cezasıyla geri ister. Segika hatalı teşviki önceden bulur ve size gösterir.',
    gucluTarafi: 'Kazanç kadar korunma da satar. İşveren ceza gelmeden önlem alır.',
  },
  {
    baslik: 'İşe almadan önce teşviki bilin',
    soz: 'Adayı işe almadan önce sorgulayın. Segika adayın hangi teşvikten ve ne kadar süre yararlanacağını gösterir.',
    gucluTarafi: 'İşe alım kararı daha kârlı verilir. Toplu sorguda bütün adaylar tek listede görünür.',
  },
  {
    baslik: 'Sağlık raporu sabahı beklemesin',
    soz: 'Elle onayda SMS kodu yöneticinize gider. Segika raporu kod beklemeden onaylar. Onay gece de yapılır.',
    gucluTarafi: 'Her gün tekrar eden küçük bir derdi bitirir. Segika her ay 19 binden fazla raporu kendiliğinden onaylar.',
  },
  {
    baslik: 'Hiçbir iş kazası kaydı gözden kaçmasın',
    soz: 'Yeni iş kazası kaydı çıkınca Segika yetkiliye hemen e-posta gönderir. Bildirim için 3 iş gününüz boşa gitmez.',
    gucluTarafi: 'Süre kısadır ve cezası ağırdır. Segika her ay 40 binden fazla sicilde iş kazasını takip eder.',
  },
  {
    baslik: 'İşe giren her çalışan aynı gece bildirilsin',
    soz: 'Segika işe giren ve çıkan çalışanı her gece Emniyete ya da Jandarmaya bildirir. Saatleriniz size kalır.',
    gucluTarafi: 'Otelde ve fabrikada personel çok değişir. Bu iş elle yapılırsa en kolay unutulan iştir.',
  },
  {
    baslik: 'İŞKUR çizelgesi tek tuşla gitsin',
    soz: 'Segika aylık işgücü çizelgesini SGK verisinden hazırlar. Siz yalnız onay verirsiniz. İŞKUR sitesine girmezsiniz.',
    gucluTarafi: 'Aynı ilde en az 10 işçi çalıştıran işveren bu çizelgeyi her ay verir. Segika bu işi tek tuşa indirir.',
  },
  {
    baslik: 'Bordronuzdaki veri kendiliğinden gelsin',
    soz: 'Segika Luca, Logo, Mikro ve ETA ile bağlantı kurar. Aynı veriyi ikinci kez elle yazmazsınız.',
    gucluTarafi: 'Yeni program yükü korkusunu azaltır. Başka yazılımlar da Web API ile bağlanır.',
  },
  {
    baslik: '34 binden fazla firma bu işi her ay Segika’ya veriyor',
    soz: 'Segika her ay 2,4 milyondan fazla çalışanın SGK işini yürütür. Sıra sizin firmanızda.',
    gucluTarafi: 'Güven sorusunu sayıyla yanıtlar. Yeni bir programı ilk deneyen siz olmazsınız.',
  },
];

export const SEGIKA_ORTAK_NOKTA = 'İşverene yazılım değil, kasada kalan para, kaçmayan süre ve geri kazanılan saat satıyoruz.';

const SITE = 'segika.com';

export const SEGIKA_KATEGORILER: Kategori[] = [
  {
    id: 'tesvik',
    harf: 'A',
    ad: 'Teşvik ve para',
    giris: 'Bu sözler işverenin cebinde kalacak parayı anlatır. SGK teşviki, devletin işverene verdiği prim desteğidir.',
    oneriler: [
      {
        no: 1,
        soz: 'Segika yürürlükteki teşvikleri her çalışanınız için ayrı hesaplar. Bildirdiğiniz teşvikle hak ettiğiniz teşvik arasındaki farkı görürsünüz.',
        persona: ['S1', 'S2', 'S3'],
        sikinti: 'İşveren hak ettiği teşviki kaçırdığını bilmez. Kaçan teşvik fazladan ödenen primdir.',
        platform: 'Segika her çalışanı yedi teşvikle karşılaştırır. Örneğin 5 puanlık prim indirimi, genç ve kadın istihdamı ve engelli istihdamı teşviki bunlardandır.',
        ilkGun: 'evet',
        risk: 'Kesin tutar söylemeyin. Tutar çalışana ve döneme göre değişir.',
        dayanak: `${SITE} SGK Teşvik Programı sayfası`,
      },
      {
        no: 2,
        soz: 'Segika hatalı kullanılan teşviki önceden bulur. Ceza gelmeden düzeltme fırsatı bulursunuz.',
        persona: ['S1', 'S3'],
        sikinti: 'Yanlış kullanılan teşviki SGK gecikme cezasıyla geri ister. İşveren bunu yıllar sonra öğrenebilir.',
        platform: 'Segika hatalı teşvik sorgulaması yapar. SGK’nın tespit ettiği hatalı teşvikleri de listeler.',
        ilkGun: 'evet',
        risk: '“Ceza hiç gelmez” demeyin. Segika hatayı gösterir, düzeltmeyi işveren yapar.',
        dayanak: `${SITE} ana sayfası ve fiyat sayfası`,
      },
      {
        no: 3,
        soz: 'Adayı işe almadan önce teşvik kazancını öğrenin. Segika teşvikin türünü, süresini ve tutarını gösterir.',
        persona: ['S1', 'S2', 'S4'],
        sikinti: 'İşveren işe alım kararını teşviki bilmeden verir. Aynı işe teşvikli bir aday daha kârlı olabilir.',
        platform: 'Segika potansiyel teşvik sorgusu yapar. Toplu sorguda bütün adaylar tek listede görünür.',
        ilkGun: 'evet',
        risk: 'Teşvik işe alım kararının tek ölçüsü değildir. Ayrımcı bir dil kullanmayın.',
        dayanak: `${SITE} SGK Teşvik Programı sayfası`,
      },
      {
        no: 4,
        soz: 'İşe giriş ve çıkışın teşvike etkisini önceden görün. Bir çıkışın size kaça mal olacağını önceden bilirsiniz.',
        persona: ['S1', 'S4'],
        sikinti: 'Bir çıkış, personel ortalamasını düşürür. Ortalama düşünce bazı teşvikler kaybedilebilir.',
        platform: 'Segika teşvik simülasyonu yapar. Simülasyon personel ortalamasını ve kaybı hesaplar.',
        ilkGun: 'evet',
        risk: 'Simülasyon bir hesaptır. Sonuç girilen veriye bağlıdır.',
        dayanak: `${SITE} SGK Teşvik Programı sayfası`,
      },
      {
        no: 5,
        soz: 'Teşvikli her çalışanın teşvik bitiş tarihini görün. Süre bitmeden plan yaparsınız.',
        persona: ['S2', 'S3'],
        sikinti: 'Teşvikin ne zaman biteceği unutulur. Bütçe ani prim artışıyla bozulur.',
        platform: 'Teşvikli personel raporu bitiş tarihini gösterir. Firma ve firma grubu için dönemler arası rapor alınır.',
        ilkGun: 'evet',
        risk: 'Düşük risk. Rapor SGK verisinden hazırlanır.',
        dayanak: `${SITE} SGK Teşvik Programı sayfası`,
      },
    ],
  },
  {
    id: 'sure',
    harf: 'B',
    ad: 'Süre ve ceza',
    giris: 'Bu sözler kaçırılan bildirimin cezasını anlatır. Segika süreyi takip eder ve işi zamanında yapar.',
    oneriler: [
      {
        no: 6,
        soz: 'Yeni iş kazası kaydı çıkınca Segika yetkiliye hemen e-posta gönderir. Bildirim için 3 iş gününüz boşa gitmez.',
        persona: ['S2', 'S4'],
        sikinti: 'İş kazası SGK’ya en geç 3 iş günü içinde bildirilir. Geç bildirimin cezası ağırdır.',
        platform: 'Segika sicilleri düzenli tarar. Uyarı İK, iş güvenliği ya da hukuk birimine gider.',
        ilkGun: 'evet',
        risk: '“Segika iş kazasını onaylar” demeyin. SGK buna izin vermez. Onayı yetkili kişi verir.',
        dayanak: `${SITE} SGK Vizite Programı sayfası`,
      },
      {
        no: 7,
        soz: 'Segika işe giren ve çıkan her çalışanı her gece bildirir. Bildirim Emniyete ya da Jandarmaya gider.',
        persona: ['S4'],
        sikinti: 'Otelde ve fabrikada personel sık değişir. Kimlik bildirimi elle yapılınca unutulur.',
        platform: 'Segika SGK verisinden giriş ve çıkışları izler. İşyerinin bölgesine göre doğru kuruma bildirir.',
        ilkGun: 'evet',
        risk: 'Düşük risk. Segika her ay 13 binden fazla çalışan için bu bildirimi yapar.',
        dayanak: `${SITE} Kimlik Bildirimi Programı sayfası`,
      },
      {
        no: 8,
        soz: 'Aylık İŞKUR çizelgesi tek tuşla gitsin. Siz yalnız onay verirsiniz. İŞKUR şifresi yazmazsınız.',
        persona: ['S1', 'S2', 'S3'],
        sikinti: 'Aynı ilde en az 10 işçi çalıştıran işveren çizelgeyi her ay verir. Bu iş her ay zaman alır.',
        platform: 'Segika çizelgeyi cinsiyet ve meslek koduna göre SGK verisinden hazırlar. Sonra İŞKUR’a gönderir.',
        ilkGun: 'evet',
        risk: 'Düşük risk. Onayı işveren verir.',
        dayanak: `${SITE} İŞKUR Bildirimi Programı sayfası`,
      },
      {
        no: 9,
        soz: 'Çalışanlarınızın MYK belgesini tek ekranda görün. Süresi biten ve hiç olmayan belgeyi önceden bilirsiniz.',
        persona: ['S2', 'S4'],
        sikinti: 'Bazı işlerde mesleki yeterlilik belgesi zorunludur. Belgesi olmayan çalışan denetimde ceza getirir.',
        platform: 'Segika son aylık bildirgeyi SGK’dan indirir. Bütün çalışanlar için MYK kaydını sorgular ve raporlar.',
        ilkGun: 'evet',
        risk: 'Düşük risk. MYK, Mesleki Yeterlilik Kurumu demektir.',
        dayanak: `${SITE} MYK Analizi ve Takibi sayfası`,
      },
    ],
  },
  {
    id: 'zaman',
    harf: 'C',
    ad: 'Zaman ve iş yükü',
    giris: 'Bu sözler her ay tekrar eden işleri anlatır. Segika bu işleri kendiliğinden yapar.',
    oneriler: [
      {
        no: 10,
        soz: 'Sağlık raporları SMS kodu beklemeden onaylansın. Onay gece de kendiliğinden yapılır.',
        persona: ['S2', 'S4'],
        sikinti: 'Elle onayda SMS kodu yetkilinin telefonuna gider. Çalışan ve İK bu kodu bekler.',
        platform: 'Segika SGK web servisleriyle çalışır. Yeni raporu fark eder ve sizin kuralınıza göre onaylar.',
        ilkGun: 'evet',
        risk: 'Düşük risk. İsterseniz raporları tek tek elle de onaylarsınız.',
        dayanak: `${SITE} SGK Vizite Programı sayfası`,
      },
      {
        no: 11,
        soz: 'Bordro programınızdaki veri Segika’ya kendiliğinden gelsin. Aynı veriyi ikinci kez yazmazsınız.',
        persona: ['S2', 'S3'],
        sikinti: 'Veriyi iki programa elle girmek hem zaman alır hem hata doğurur.',
        platform: 'Segika Luca, Logo, Mikro ve ETA ile bağlantı kurar. Başka yazılımlar Web API ile bağlanır.',
        ilkGun: 'evet',
        risk: 'Hazır bağlantılar yalnız “SGK Teşvik ve Otomasyon” paketinde vardır.',
        dayanak: `${SITE} SGK Entegrasyonu sayfası ve fiyat sayfası`,
      },
      {
        no: 12,
        soz: 'Tahakkuk raporu, hizmet listesi ve borç sorgusu saniyede hazır olsun.',
        persona: ['S2', 'S3'],
        sikinti: 'Bu belgeler için SGK ekranlarında tek tek dolaşmak gerekir.',
        platform: 'Segika tek ya da çok işyeri için raporları tek tuşla alır. E-borcu yoktur yazısı da bu araçlardadır.',
        ilkGun: 'evet',
        risk: 'Düşük risk.',
        dayanak: `${SITE} SGK Araçları ve Raporlar sayfası`,
      },
      {
        no: 13,
        soz: 'Bütün şubelerinizi tek panelden izleyin. Her işyeri için ayrı ekran açmazsınız.',
        persona: ['S4'],
        sikinti: 'Çok şubeli işletmede her işyerinin SGK işi ayrı yürür. Bir şube gözden kaçar.',
        platform: 'Segika bütün işyerlerini ve sicilleri tek panelde toplar.',
        ilkGun: 'evet',
        risk: 'Düşük risk. 500’den fazla çalışan için Segika yazılı teklif verir.',
        dayanak: `${SITE} sektörel faydalar sayfası`,
      },
    ],
  },
  {
    id: 'musavir',
    harf: 'D',
    ad: 'Mali müşavire özel',
    giris: 'Mali müşavir birçok işverenin kapısıdır. Bu sözler büronun iş yükünü anlatır.',
    oneriler: [
      {
        no: 14,
        soz: 'Bütün müşterilerinizin teşvikini toplu sorgulayın. Hangi müşteride fark olduğunu tek listede görürsünüz.',
        persona: ['S3'],
        sikinti: 'Büroda her müşterinin teşvikini tek tek kontrol etmek günler sürer.',
        platform: 'Toplu SGK teşvik sorgulaması “SGK Teşvik ve Otomasyon” paketinde vardır.',
        ilkGun: 'evet',
        risk: 'Kesin tutar söylemeyin. Müşteriye sonucu müşavir kendisi anlatır.',
        dayanak: `${SITE} fiyat sayfası`,
      },
      {
        no: 15,
        soz: 'Müşterinize yeni bir hizmet sunun. Kaçan teşviki bulmak, büronuzun değerini müşterinin gözünde artırır.',
        persona: ['S3'],
        sikinti: 'Müşteri müşavirden yalnız bildirim bekler. Ek değer göstermek zordur.',
        platform: 'Segika teşvik farkını personel bazında raporlar. Müşavir bu raporu müşteriyle paylaşabilir.',
        ilkGun: 'evet',
        risk: 'Müşavir verisini başkasıyla paylaşmayın. Rapor yalnız ilgili müşteriye gider.',
        dayanak: `${SITE} SGK Teşvik Programı sayfası`,
      },
    ],
  },
  {
    id: 'guven',
    harf: 'E',
    ad: 'Güven ve başlangıç',
    giris: 'Bu sözler “Neden size güveneyim?” sorusunu yanıtlar.',
    oneriler: [
      {
        no: 16,
        soz: '34 binden fazla firma SGK işini her ay Segika’ya veriyor. Segika her ay 2,4 milyondan fazla çalışan için işlem yapar.',
        persona: ['Hepsi'],
        sikinti: 'İşveren yeni bir programa veri vermekten çekinir. İlk deneyen olmak istemez.',
        platform: 'Bu sayılar segika.com ana sayfasında yazar. Sayılar Segika’nın her ay yaptığı işlerdir.',
        ilkGun: 'evet',
        risk: 'Sayıları sitedeki hâliyle söyleyin. Sayıları büyütmeyin.',
        dayanak: `${SITE} ana sayfası`,
      },
      {
        no: 17,
        soz: 'Her onay kayıt altına alınır. Yalnız izin verdiğiniz kişiler sisteme girer.',
        persona: ['S1', 'S2'],
        sikinti: 'İşveren çalışan verisinin güvenliğinden endişe eder.',
        platform: 'Segika onay işlemlerini arşivler. Kullanıcı yetkileri işveren tarafından verilir. İşlemler KVKK’ya göre yapılır.',
        ilkGun: 'evet',
        risk: '“Hiçbir risk yoktur” demeyin. Ayrıntılı soruyu uzmana yönlendirin.',
        dayanak: `${SITE} sağlık raporu otomatik onay sayfası`,
      },
      {
        no: 18,
        soz: 'Hesabınızı ücretsiz açın. Ekibimiz kurulumda size yardım eder.',
        persona: ['Hepsi'],
        sikinti: 'İşveren kurulumun zor olacağını düşünür. Para vermeden denemek ister.',
        platform: 'Segika ücretsiz deneme sunar. Deneme süresi dolmadan kullanıcıya haber verilir.',
        ilkGun: 'evet',
        risk: 'Deneme süresini kendiniz söylemeyin. Güncel süreyi Segika ekibinden öğrenin.',
        dayanak: `${SITE} ürün sayfaları`,
      },
      {
        no: 19,
        soz: 'Ceza gelmeden uzmanla konuşun. Segika iş hukuku ve insan kaynaklarında da destek verir.',
        persona: ['S1', 'S4'],
        sikinti: 'İşverenin sorusu yalnız programla bitmez. Fesih, ihtar ve denetimde yardım ister.',
        platform: 'Segika iş ve sosyal güvenlik hukuku, insan kaynakları ve işe alım danışmanlığı verir.',
        ilkGun: 'evet',
        risk: 'Danışmanlık ayrı bir hizmettir. Fiyatını Segika ekibi verir.',
        dayanak: `${SITE} danışmanlık hizmetleri sayfası`,
      },
    ],
  },
];

/** Fiyat kartı: segika.com fiyat sayfası, 100 çalışana kadar, aylık. */
export const SEGIKA_PAKETLER: { ad: string; fiyat: string; icerik: string }[] = [
  { ad: 'SGK Otomasyon', fiyat: '4.150 TL', icerik: 'Sağlık raporu, kimlik bildirimi, İŞKUR çizelgesi, MYK ve İK araçları.' },
  { ad: 'SGK Teşvik', fiyat: '4.800 TL', icerik: 'Teşvik hesabı, raporlar, hatalı ve potansiyel teşvik sorgusu, simülasyon.' },
  { ad: 'SGK Teşvik ve Otomasyon', fiyat: '6.850 TL', icerik: 'İki paketin hepsi. Toplu teşvik sorgusu ve bordro bağlantıları da vardır.' },
];
export const SEGIKA_FIYAT_NOTU =
  'Fiyatlar 100 çalışana kadar ve aylıktır. Kaynak segika.com fiyat sayfasıdır. Sayfa 1 Aralık 2026 Salı günü okundu. KDV durumunu ve güncel fiyatı Segika’dan yazılı isteyin.';

export const SEGIKA_ILK_30_SANIYE: { ad: string; oneriler: number[]; soz: string }[] = [
  { ad: 'Derdi sorun', oneriler: [1], soz: 'Teşviklerinizi şu an kim kontrol ediyor?' },
  { ad: 'Parayı söyleyin', oneriler: [1, 2], soz: 'Kaçan teşvik, fazladan ödenen primdir. Segika her çalışanınızı teşviklerle tek tek karşılaştırır.' },
  { ad: 'Günlük derdi ekleyin', oneriler: [10, 6], soz: 'Sağlık raporlarını kim onaylıyor? Segika bunu SMS kodu beklemeden, gece de yapar.' },
  { ad: 'Güven verin', oneriler: [16], soz: '34 binden fazla firma bu işi her ay Segika’ya veriyor.' },
  { ad: 'Randevu isteyin', oneriler: [18], soz: 'Uzmanımız bunu ekranda canlı göstersin. Yarın 11.00 mi uygun, perşembe 15.00 mi?' },
];

export const SEGIKA_BASLANGIC_NOTU =
  'İşveren ve mali müşavirle teşvikle başlayın. İK sorumlusuyla sağlık raporu ve iş kazasıyla başlayın. Otel ve fabrikada kimlik bildirimiyle başlayın.';

export const SEGIKA_ESKI_SOZLER: { eski: string; yeni: string; neden: string; not?: string }[] = [
  {
    eski: 'Tek kuruşunuz boşa gitmez.',
    yeni: 'Segika her çalışanınızı teşviklerle tek tek karşılaştırır. Kaçan teşviki size gösterir.',
    neden: 'Kesin sonuç sözü verilmez. Yeni söz Segika’nın gerçekten yaptığı işi anlatır.',
  },
  {
    eski: 'Yasal uyumu garanti altına alır.',
    yeni: 'Bildirim süresi gelmeden Segika işi yapar ya da yetkiliye haber verir.',
    neden: 'Garanti sözü tutulamayabilir. Yeni söz somut bir işi ve süreyi anlatır.',
  },
];

export const SEGIKA_KISALTMALAR: { kisa: string; acik: string }[] = [
  { kisa: 'SGK', acik: 'Sosyal Güvenlik Kurumu' },
  { kisa: 'İŞKUR', acik: 'Türkiye İş Kurumu' },
  { kisa: 'MYK', acik: 'Mesleki Yeterlilik Kurumu' },
  { kisa: 'İK', acik: 'İnsan kaynakları' },
  { kisa: 'KVKK', acik: 'Kişisel Verilerin Korunması Kanunu' },
  { kisa: 'API', acik: 'Programların birbirine veri göndermesini sağlayan bağlantı' },
];
