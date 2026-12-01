/* Her reklama görsel yönergesi ve görsel üretme metni (prompt) ekler.
   Kampanya dosyalarına ortak kuralları da yazar. Betik her çalışmada aynı sonucu verir.
   Çalıştırma: node brosur/meta-reklam/gorsel-veri.mjs
   Sonra siteyi güncelleyin: node brosur/meta-reklam/siteye-kopyala.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url));

/* Bütün görsellerde aynı kalan kurallar. Proje adı kampanyaya göre eklenir. */
const ortak = (urun) => ({
  baslik: 'Bütün reklam görselleri için kurallar',
  aciklama: 'Görsel, reklamı gören kişinin kendi işini tanıdığı bir an olmalı. Görsel ilgi çekmeli ama gerçeği abartmamalı.',
  kurallar: [
    'Görselde bir kişi ve bir iş anı gösterin. Telefon ekranında görsel küçük görünür. Kalabalık sahne okunmaz.',
    'Kişi, reklamın kitlesine benzesin. Örneğin mali müşavir reklamında bir müşavir bürosu görünsün.',
    'Reklamlarda farklı yaştan ve cinsiyetten kişiler kullanın. İş ilanında tek bir yaşı veya cinsiyeti öne çıkarmayın.',
    'Gerçek mekân gösterin. Örneğin İstoç çarşısını veya gerçek ofisi gösterin.',
    'Doğal ışık ve sade renk kullanın. Abartılı gülümseme ve poz verilmiş el sıkışma kullanmayın.',
    'Para, banknot, lüks araba ve “zengin olun” görüntüsü kullanmayın. Meta gerçek dışı sonuç vaadini reddeder.',
    `${urun} ekranını yapay zekâya çizdirmeyin. Yapay zekâ ekranı yanlış çizer. Gerçek ekran görüntüsünü sonra ekleyin.`,
    'Görsele yazıyı yapay zekâ ile yazdırmayın. Yazıyı sonra tasarım programında ekleyin. Görseldeki yazı en çok 8 kelime olsun.',
    'Görselin üst ve alt kenarına önemli öğe koymayın. Reels’te bu alanları profil adı ve düğmeler kapatır.',
    'Gerçek fotoğraf çekebiliyorsanız gerçek fotoğrafı kullanın. Görselde görünen kişiden yazılı izin alın.',
    'Gerçek çekim yapılamazsa aşağıdaki promptları kullanın. Üretilen görseli “çalışanımız” diye tanıtmayın.',
  ],
  promptNotu: 'Prompt, görsel üreten yapay zekâya verilen metindir. Promptlar İngilizcedir. Bu araçlar İngilizce metni daha doğru anlar. Promptu kopyalayın ve görsel aracına yapıştırın.',
  negatif: 'text, letters, words, captions, watermark, logo, brand name, readable screen content, user interface, money, banknotes, coins, luxury car, gold, exaggerated smile, thumbs up, posed stock photo, studio backdrop, plastic skin, extra fingers, distorted hands, deformed face, cartoon, illustration, 3d render, oversaturated colors, heavy filter',
  negatifNotu: 'Negatif prompt, görselde istemediğiniz şeylerin listesidir. Aracınızda “Negative prompt” alanı varsa bu metni oraya yapıştırın.',
});

/* Bütün promptların sonuna eklenen gerçekçilik ve yazısızlık koşulları. */
const SON = 'photorealistic candid documentary photo, natural daylight, realistic skin texture, true-to-life colors, no text, no logos, any screen is blank or blurred and not readable';
const p = (sahne, oran, bosluk) => `${sahne}. ${bosluk}. ${SON}, ${oran}.`;
const DIKEY = 'vertical 4:5 aspect ratio';
const KARE = 'square 1:1 aspect ratio';
const REELS = 'vertical 9:16 aspect ratio';
const UST_BOS = 'Keep the top quarter of the frame calm and empty for a headline added later';
const ORTA = 'Keep the main subject in the middle of the frame, leave the top and bottom fifth of the frame free of faces and hands';
const YAZI_KARTI = 'Keep the center of the frame calm and empty for text added later';

const G = {
  /* iStoc istihdam */
  'emlak-gorsel': {
    kitle: 'Emlak danışmanlığı yapmış, sahada müşteriyle konuşmaya alışık kişiler görür.',
    cekim: 'Kişi kendi becerisini tanır. Müşteriyle yüz yüze konuşma, yeni bir sektörde de işe yarar.',
    maddeler: ['Satış uzmanı ve toptancı aynı karede konuşsun.', 'Tablet ekranı okunmasın. iStoc ekranını sonra ekleyin.'],
    istemler: [{ ad: 'Görsel', prompt: p('Istanbul wholesale market arcade, a Turkish field sales representative in his late 30s in a smart casual navy jacket stands at a textile wholesaler counter and shows a tablet to the shop owner in his 50s, both in real conversation, folded fabric rolls on shelves behind them, eye level, 35mm lens, shallow depth of field', DIKEY, UST_BOS) }],
  },
  'emlak-reels': {
    kitle: 'Emlak danışmanlığı yapmış ve saha işini seven kişiler görür.',
    cekim: 'Kişi bir iş gününü baştan sona görür. Ulaşımın kolay olduğunu da görür.',
    maddeler: ['Videoyu gerçek bir çalışan telefonla çeksin. Prompt yalnız kapak görseli içindir.', 'Sahneler şunlardır: metro durağı, ofis, toptancı ziyareti ve akşam kaydı.'],
    istemler: [{ ad: 'Video kapağı', prompt: p('A Turkish woman in her early 30s working as a field sales representative walks out of a metro station exit toward large wholesale market buildings in the morning, holding a phone and a small shoulder bag, confident relaxed walk, no readable signs', REELS, ORTA) }],
  },
  'plasiyer-gorsel': {
    kitle: 'Plasiyerlik, POS, telekom veya sigorta satışı yapmış kişiler görür.',
    cekim: 'Kişi esnafı tanır. Bu tanışıklık yeni üründe de işe yarar.',
    maddeler: ['El sıkışma poz gibi durmasın. Konuşmanın içinden bir an olsun.', 'Arkada gerçek raflar ve ürünler görünsün.'],
    istemler: [{ ad: 'Görsel', prompt: p('In front of a wholesale shop in an Istanbul trade center, a Turkish field salesman in his 40s with a sales bag on his shoulder shakes hands with the shop owner in a work apron in the middle of a friendly conversation, shelves full of boxed goods behind them, slight side angle, 35mm lens', DIKEY, UST_BOS) }],
  },
  'plasiyer-karusel': {
    kitle: 'Saha satışı deneyimi olan kişiler görür. Bu kişiler işi adım adım görmek ister.',
    cekim: 'Kişi kartları kaydırarak işin bir gününü tanır. Belirsizlik azalır.',
    maddeler: ['Dört kart aynı kişiyi ve aynı ışığı kullansın.', '4. kart fotoğraf değildir. Maaş, prim ve SGK yazısını tasarım programında düz zemine yazın.'],
    istemler: [
      { ad: 'Kart 1: Sabah ofiste', prompt: p('A Turkish field sales representative in his 40s sits at a simple office desk in the morning and marks a printed visit list with a pen, a glass of tea next to him, window light', KARE, YAZI_KARTI) },
      { ad: 'Kart 2: Toptancı ziyareti', prompt: p('The same salesman enters a wholesale clothing shop and greets the owner at the doorway, racks of garments inside, Istanbul trade center corridor behind him', KARE, YAZI_KARTI) },
      { ad: 'Kart 3: Kataloğu gösterme', prompt: p('Close-up of a shop counter, the salesman holds a smartphone toward the shop owner, the phone screen is plain and blank so a real screenshot can be placed later, hands look natural', KARE, YAZI_KARTI) },
    ],
  },
  'toptan-gorsel': {
    kitle: 'Toptan ticarette çalışmış ve toptancının dilini bilen kişiler görür.',
    cekim: 'Kişi tanıdığı ortamı görür. Kendi deneyiminin değerli olduğunu hisseder.',
    maddeler: ['Dükkân içi gerçek bir toptancı dükkânı olsun.', 'Telefon ekranı boş kalsın. iStoc kataloğunu sonra ekleyin.'],
    istemler: [{ ad: 'Görsel', prompt: p('Inside a wholesale clothing shop in Istanbul, a Turkish woman in her 30s who works in wholesale trade stands between racks of hanging garments and checks her smartphone, focused expression, cardboard boxes stacked on the side', DIKEY, UST_BOS) }],
  },
  'crm-gorsel': {
    kitle: 'Çağrı merkezi veya telefonla satış deneyimi olan kişiler görür.',
    cekim: 'Kişi masa başı ve düzenli bir işi görür. Sakin bir ofis güven verir.',
    maddeler: ['Kulaklık, masa ve takvim görünsün.', 'Ekrandaki takvim okunmasın.'],
    istemler: [{ ad: 'Görsel', prompt: p('A Turkish office worker in her late 20s wearing a headset sits at a tidy desk in a small modern office and looks at an appointment calendar on a monitor, a paper notebook and pen on the desk, window light from the side', DIKEY, UST_BOS) }],
  },

  /* iStoc iş ortaklığı */
  'cozum-gorsel': {
    kitle: 'Toptancıya hizmet veren firmalar görür. Örneğin katalog stüdyoları ve yazılım firmaları görür.',
    cekim: 'Firma kendi işini görür. Müşterisine bir hizmet daha sunabileceğini düşünür.',
    maddeler: ['Ürün çekimi yapılan gerçek bir stüdyo gösterin.', 'Tablet ekranı boş kalsın.'],
    istemler: [{ ad: 'Görsel', prompt: p('A small product photography studio in Istanbul, a Turkish photographer in his 30s arranges a pair of shoes on a white table under a softbox, a tablet on a stand next to the table with a blank screen, cables and light stands visible, behind-the-scenes feeling', DIKEY, UST_BOS) }],
  },
  'elci-reels': null, // Kampanyaya göre aşağıda ayrılır.
  'tavsiye-gorsel': null, // Kampanyaya göre aşağıda ayrılır.

  /* Segika istihdam */
  'cagri-gorsel': {
    kitle: 'Çağrı merkezi veya telefonla satış deneyimi olan kişiler görür.',
    cekim: 'Kişi bildiği işin daha anlamlı bir hâlini görür. Arama, işverene fayda sağlar.',
    maddeler: ['Kişi kâğıt takvime randevu yazsın.', 'Ekrandaki liste bulanık olsun.'],
    istemler: [{ ad: 'Görsel', prompt: p('A Turkish man in his early 30s wearing a headset sits at an office desk and writes an appointment into a paper planner while on a call, a monitor with a blurred list behind the planner, calm focused expression, side window light', DIKEY, UST_BOS) }],
  },
  'cagri-reels': {
    kitle: 'Telefonla satış deneyimi olan kişiler görür. Bu kişiler masa başı iş arar.',
    cekim: 'Kişi bir iş gününü gerçek sahnelerle görür. İşin ne olduğunu net anlar.',
    maddeler: ['Videoyu gerçek bir çalışan çeksin. Prompt yalnız kapak görseli içindir.', 'Sahneler şunlardır: arama listesi, telefon görüşmesi ve takvime yazılan randevu.'],
    istemler: [{ ad: 'Video kapağı', prompt: p('Over-the-shoulder view of a Turkish woman in her 30s at an office desk talking on a headset, a notebook with handwritten notes and a coffee cup on the desk, a blurred monitor in the background, warm morning light', REELS, ORTA) }],
  },
  'bordro-gorsel': {
    kitle: 'Bordro, muhasebe veya insan kaynakları deneyimi olan kişiler görür.',
    cekim: 'Kişi kendi bilgisinin satışta değer kazandığını görür.',
    maddeler: ['Masada bordro dosyaları görünsün.', 'Dosyalarda ve ekranda okunur yazı olmasın.'],
    istemler: [{ ad: 'Görsel', prompt: p('An accounting office desk with stacked payroll folders and a calculator, a Turkish woman in her 40s talks on the phone while looking at a spreadsheet on a monitor, the screen is blurred, professional and calm atmosphere', DIKEY, UST_BOS) }],
  },
  'mezun-gorsel': {
    kitle: 'İşletme, çalışma ekonomisi veya insan kaynakları bölümünden yeni mezunlar görür.',
    cekim: 'Kişi ilk işte yalnız kalmayacağını görür. Eğitim ve destek güven verir.',
    maddeler: ['Ekip lideri yeni çalışana ekranda bir şey göstersin.', 'Görsel bir eğitim anı olsun, kutlama olmasın.'],
    istemler: [{ ad: 'Görsel', prompt: p('A recent university graduate starts a new office job, a team leader in her 40s sits next to him and points at a monitor while explaining, the young man takes notes, open plan office, friendly but focused mood', DIKEY, UST_BOS) }],
  },
  'satis-gorsel': {
    kitle: 'Kurumsal satış deneyimi olan kişiler görür.',
    cekim: 'Kişi işverenle masada çözüm konuşan bir satışçıyı görür. İş ciddi ve saygın görünür.',
    maddeler: ['Görüşme bir fabrika ofisinde geçsin.', 'Dizüstü bilgisayar ekranı boş kalsın. Segika ekranını sonra ekleyin.'],
    istemler: [{ ad: 'Görsel', prompt: p('In a factory office with a glass wall overlooking a production floor, a Turkish sales specialist in her 30s shows a laptop to an HR manager in his 50s across a meeting table, both looking at the laptop, the laptop screen is blank', DIKEY, UST_BOS) }],
  },

  /* Segika iş ortaklığı */
  'musavir-gorsel': {
    kitle: 'Mali müşavirler ve bordro büroları görür.',
    cekim: 'Müşavir kendi bürosunu görür. Müşterisine teşvik takibi sunabileceğini düşünür.',
    maddeler: ['Gerçek bir mali müşavir bürosu gösterin.', 'Ekranda teşvik listesi okunmasın. Rakam görünmesin.'],
    istemler: [{ ad: 'Görsel', prompt: p('A Turkish certified public accountant in his 50s sits in his office with shelves of labeled binders and talks to a client on the phone, a monitor with a blurred table in front of him, reading glasses, calm and experienced look', DIKEY, UST_BOS) }],
  },
  'musavir-karusel': {
    kitle: 'Mali müşavirler ve bordro büroları görür.',
    cekim: 'Müşavir 2026 değişikliklerini kısa kartlarda görür. Bilgi işine yarar.',
    maddeler: ['1. ve 2. kart bilgi kartıdır. Fotoğrafı yalnız zemin olarak kullanın.', 'Kartlardaki tarih ve oranları tasarım programında yazın. Yapay zekâya yazdırmayın.'],
    istemler: [
      { ad: 'Kart 1 ve 2: Zemin', prompt: p('Top-down flat lay of a tidy accounting desk, a closed payroll folder, a calculator and a pen on a light wooden surface, soft even daylight, lots of empty space', KARE, YAZI_KARTI) },
      { ad: 'Kart 3: Ortaklık', prompt: p('A Turkish accountant in her 40s and a business owner in his 50s review a printed document together at an office table, the document is not readable, respectful working conversation', KARE, YAZI_KARTI) },
    ],
  },
  'ik-gorsel': {
    kitle: 'İnsan kaynakları danışmanları ve iş güvenliği firmaları görür.',
    cekim: 'Danışman işverenle yaptığı gerçek toplantıyı görür. Yeni hizmet bu toplantıya uyar.',
    maddeler: ['Toplantı bir fabrikanın toplantı odasında geçsin.', 'Masadaki çalışan listesi okunmasın.'],
    istemler: [{ ad: 'Görsel', prompt: p('A meeting room in a factory, a Turkish HR consultant in her 40s talks with the employer in his 50s across the table, a printed staff list lies face down on the table, a safety helmet on a shelf in the background', DIKEY, UST_BOS) }],
  },
};

/* Aynı reklam kimliği iki kampanyada farklı reklamdır. */
const KAMPANYAYA_GORE = {
  'istoc-ortaklik': {
    'elci-reels': {
      kitle: 'Ticaret ve e-ihracat üzerine içerik üreten kişiler görür.',
      cekim: 'İçerik üreticisi kendi çekim tarzını görür. Kitlesine yararlı bir araç anlatabileceğini düşünür.',
      maddeler: ['Videoyu içerik üreticisi kendi çeksin. Prompt yalnız kapak görseli içindir.', 'Videoda “Reklam” veya “Tanıtım” etiketi görünsün. Bu etiket 1 Ağustos 2026’dan beri zorunludur.'],
      istemler: [{ ad: 'Video kapağı', prompt: p('A Turkish content creator in his late 20s films himself with a smartphone in a busy wholesale market corridor, he holds the phone at arm length and talks to the camera, shop fronts with goods behind him', REELS, ORTA) }],
    },
    'tavsiye-gorsel': {
      kitle: 'iStoc kullanan satıcılar görür.',
      cekim: 'Satıcı komşusuyla sohbetini görür. Tavsiye doğal bir konuşma gibi görünür.',
      maddeler: ['İki dükkân sahibi çay içerken konuşsun.', 'Telefon ekranı boş kalsın.'],
      istemler: [{ ad: 'Görsel', prompt: p('Two Turkish shop owners in their 40s and 50s chat in front of neighboring wholesale shops with glasses of Turkish tea, one shows the other something on his smartphone, the phone screen is blank, warm everyday moment', KARE, UST_BOS) }],
    },
  },
  'segika-ortaklik': {
    'elci-reels': {
      kitle: 'Bordro, SGK veya insan kaynakları üzerine içerik üreten kişiler görür.',
      cekim: 'İçerik üreticisi bilgi veren bir video görür. Kitlesine güncel teşvik bilgisini anlatabileceğini düşünür.',
      maddeler: ['Videoyu içerik üreticisi kendi çeksin. Prompt yalnız kapak görseli içindir.', 'Videonun üstünde “Reklam” yazısı görünsün. Bu etiket 1 Ağustos 2026’dan beri zorunludur.'],
      istemler: [{ ad: 'Video kapağı', prompt: p('A Turkish woman in her 30s who creates content about payroll and HR talks to a smartphone on a small tripod in her home office, a bookshelf with binders behind her, explaining with one hand, soft window light', REELS, ORTA) }],
    },
    'tavsiye-gorsel': {
      kitle: 'Segika kullanan firmaların yöneticileri görür.',
      cekim: 'Yönetici bir sektör toplantısındaki sohbeti görür. Tavsiye meslektaşlar arasında doğal görünür.',
      maddeler: ['İki yönetici kahve arasında konuşsun.', 'Yaka kartlarında okunur yazı olmasın.'],
      istemler: [{ ad: 'Görsel', prompt: p('Two Turkish HR managers, a woman in her 40s and a man in his 50s, talk during a coffee break at an industry meeting, holding coffee cups, blank name badges, a conference hall foyer behind them', KARE, UST_BOS) }],
    },
  },
};

const DOSYALAR = { 'istoc-istihdam.json': 'iStoc', 'istoc-is-ortakligi.json': 'iStoc', 'segika-istihdam.json': 'Segika', 'segika-is-ortakligi.json': 'Segika' };
let sayi = 0;
for (const [ad, urun] of Object.entries(DOSYALAR)) {
  const yol = resolve(burasi, 'veri', ad);
  const v = JSON.parse(readFileSync(yol, 'utf8'));
  v.gorselYonergesi = ortak(urun);
  for (const s of v.reklamSetleri) for (const r of s.reklamlar) {
    const g = KAMPANYAYA_GORE[v.kampanya.id]?.[r.id] ?? G[r.id];
    if (!g) throw new Error(`Görsel yönergesi yok: ${v.kampanya.id} ${r.id}`);
    r.gorsel = g;
    sayi++;
  }
  writeFileSync(yol, `${JSON.stringify(v, null, 2)}\n`);
}
console.log(`${sayi} reklama görsel yönergesi eklendi.`);
