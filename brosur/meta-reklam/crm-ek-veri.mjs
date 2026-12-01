/* İki CRM setine ölçüm, deneme planı, yayın öncesi işler ve form kuralları ekler.
   Bu parçalar Codex'in reklam rehberinden seçildi (30 Kasım 2026 Pazartesi).
   Betik her çalışmada aynı sonucu verir.
   Çalıştırma: node brosur/meta-reklam/crm-ek-veri.mjs
   Sonra siteyi güncelleyin: node brosur/meta-reklam/siteye-kopyala.mjs */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url));
const CRM = { 'segika-istihdam.json': 'crm-cagri', 'istoc-istihdam.json': 'crm-masasi' };

const VERI_GIRISI = 'Bu iş yalnız veri girişi değildir.';
const TERIMLER = ['Call center', 'Telesales', 'Inside sales', 'Appointment setting', 'Customer service'];
const YARICAP_NOTU = 'Türkiye hesabındaki en küçük yarıçap henüz görülmedi. Meta 15 km sınırını Avrupa için yazıyor. Sınırı yayından önce hesapta doğrulayın.';

const SORMAYIN = ['T.C. kimlik numarası', 'Doğum tarihi', 'Cinsiyet', 'Medeni durum', 'Sağlık bilgisi', 'Tam ev adresi', 'Banka hesabı', 'Özgeçmiş dosyası'];
const YENI_SORULAR = (gorevler) => [
  { soru: 'Bu görevin hangi işine daha yakınsınız?', secenekler: [...gorevler, 'Görevi görüşmede öğrenmek istiyorum'] },
  { soru: 'İSTOÇ’a tek yön ulaşımınız yaklaşık kaç dakika sürer?', secenekler: ['30 dakikaya kadar', '31 ile 45 dakika', '46 ile 60 dakika', '60 dakikadan fazla', 'Henüz bilmiyorum'] },
  { soru: 'Sizi hangi saatte arayabiliriz?', secenekler: ['09:00 – 12:00', '12:00 – 15:00', '15:00 – 18:00'], istegeBagli: true },
];
const GOREVLER = {
  'crm-cagri': ['Telefonla yeni müşteri görüşmesi yapmak', 'Randevu planlamak', 'Görüşmeleri sisteme kaydetmek'],
  'crm-masasi': ['Satıcı adaylarını telefonla aramak', 'Saha ekibine randevu ayarlamak', 'Görüşmeleri CRM programına kaydetmek'],
};

const OLCUM = {
  baslik: 'Ölçüm ve deneme planı',
  anaOlcu: 'Ana ölçü uygun başvuru başına maliyettir. Formül şöyledir: harcama ÷ uygun başvuru sayısı.',
  uygunBasvuru: 'Uygun başvuru, görevi anlayan ve ilgili bir iş örneği verebilen adayın başvurusudur. Ucuz başvuru tek başına başarı sayılmaz.',
  sifirKurali: 'Uygun başvuru sayısı sıfırsa sonuca 0 yazmayın. Sonuca “Hesaplanamadı” yazın.',
  kararlar: [
    'Harcama var ama başvuru kaydı gelmiyorsa seti durdurun. Sonra formu ve kayıt aktarımını düzeltin.',
    'Adaylar işi sürekli yanlış anlıyorsa reklam metnindeki görev tanımını düzeltin.',
    'Başvurular ucuz ama uygun aday yoksa bütçeyi artırmayın.',
    'Uygun aday görüşmeye gelmiyorsa ulaşımı, saatleri ve dönüş süresini gözden geçirin.',
    'Yedi günde yeterli başvuru birikmezse kazanan seçmeyin. Süreyi veya bütçeyi artırın.',
  ],
  deneme: 'Deneme 7 gün sürer. Karşılaştırdığınız setlere eşit bütçe verin. Konum, form ve süre aynı kalsın. Hesapta A/B testi varsa karşılaştırmayı A/B testiyle yapın. A/B testi, iki seçeneğin sonuçlarını ayrı kitlelerde karşılaştırır.',
  takvim: [
    'Yayından sonraki 1. gün: Başvuruların geldiğini kontrol edin. Başvurular Başvuru Merkezine ve CRM programına gelmeli.',
    'Yayından sonraki 3. gün: Yanlış role yapılan başvuruları ayıklayın.',
    'Yayından sonraki 7. gün: Setlerin uygun başvuru başına maliyetini karşılaştırın.',
  ],
  ornekNotu: 'Her sette en az 10 başvuruyu inceleyin. Bu sayı kesin sonuç vermez. Yalnız ilk yorum için bir alt sınırdır.',
  isler: [
    { sorumlu: 'İnsan kaynakları', is: 'Başvuruları karşılayacak kişiyi atayın.' },
    { sorumlu: 'İnsan kaynakları', is: 'Maaşı, net veya brüt olduğunu ve prim modelini yazın.' },
    { sorumlu: 'İnsan kaynakları', is: 'Açık kadro sayısını ve işe başlama tarihini belirleyin. Molaları ve yan hakları yazın.' },
    { sorumlu: 'Hukuk danışmanı', is: 'Başvuru aydınlatma metnini ve veri kullanım dayanağını hazırlayın.' },
    { sorumlu: 'İşletme sahibi', is: 'Deneme bütçesini ve yayın tarihini onaylayın.' },
    { sorumlu: 'İçerik sorumlusu', is: 'Gerçek görselleri hazırlayın. Görselde görünen kişilerden yazılı izin alın.' },
    { sorumlu: 'Reklam sorumlusu', is: 'Kategoriyi, yarıçap sınırını ve alan adlarını reklam hesabında doğrulayın.' },
    { sorumlu: 'Reklam sorumlusu', is: 'Meta önizlemelerinde metni, formu ve bağlantıyı inceleyin.' },
    { sorumlu: 'Operasyon sorumlusu', is: 'Plazanın gerçek girişini, katı ve ofis numarasını doğrulayın.' },
    { sorumlu: 'Reklam sorumlusu ve mali müşavir', is: 'Konum ücretini ve vergileri gerçek fatura bilgisiyle hesaplayın.' },
  ],
};

/* Cümleyi ikinci cümlenin arkasına ekler. İlk satırdaki önemli bilgi yerinde kalır. */
function veriGirisiEkle(metin) {
  if (metin.includes(VERI_GIRISI)) return metin;
  const cumleler = metin.match(/[^.!?]+[.!?]+\s*/g) ?? [metin];
  const yer = Math.min(2, cumleler.length);
  return [...cumleler.slice(0, yer).map((c) => c.trimEnd()), VERI_GIRISI, ...cumleler.slice(yer).map((c) => c.trim())].join(' ');
}

let sayi = 0;
for (const [ad, setId] of Object.entries(CRM)) {
  const yol = resolve(burasi, 'veri', ad);
  const v = JSON.parse(readFileSync(yol, 'utf8'));
  const set = v.reklamSetleri.find((s) => s.id === setId);
  if (!set) throw new Error(`Set yok: ${ad} ${setId}`);
  set.olcum = OLCUM;

  for (const a of set.alanlar) {
    if (a.ekran === 'Ayrıntılı hedefleme önerileri') {
      a.deger = [...a.deger.filter((d) => !TERIMLER.includes(d)), ...TERIMLER];
      a.neden = 'Bu adlar ilgi alanı önerisidir. Ads Manager’da arayın. Bulunmayanı atlayın. İngilizce adlar ekran İngilizceyse aranır. Bu adlar Meta’da henüz denenmedi.';
    }
    if (a.ekran === 'Konumlar' && !a.neden.includes(YARICAP_NOTU)) a.neden = `${a.neden} ${YARICAP_NOTU}`;
  }

  for (const r of set.reklamlar) {
    r.onizleme.birincilMetin = veriGirisiEkle(r.onizleme.birincilMetin);
    for (const a of r.alanlar) if (a.ekran === 'Birincil metin') a.deger = veriGirisiEkle(a.deger);
    const f = r.form;
    if (!f) continue;
    if (!f.giris.includes(VERI_GIRISI)) f.giris = `${f.giris} ${VERI_GIRISI}`;
    const varOlan = new Set(f.sorular.map((s) => s.soru));
    f.sorular.push(...YENI_SORULAR(GOREVLER[setId]).filter((s) => !varOlan.has(s.soru)));
    for (const s of f.sorular) if (s.soru.startsWith('Çalışma saatleri') && !s.secenekler.includes('Görüşmede konuşmak istiyorum')) s.secenekler = ['Evet', 'Görüşmede konuşmak istiyorum', 'Hayır'];
    for (const s of f.sorular) if (setId === 'crm-cagri' && s.soru === 'Hangi işte deneyiminiz var?' && !s.secenekler.includes('Randevu veya satış destek')) s.secenekler.splice(2, 0, 'Randevu veya satış destek');
    f.sormayin = SORMAYIN;
    sayi++;
  }
  writeFileSync(yol, `${JSON.stringify(v, null, 2)}\n`);
}
console.log(`${Object.keys(CRM).length} CRM setine ölçüm eklendi. ${sayi} reklamın formu güncellendi.`);
