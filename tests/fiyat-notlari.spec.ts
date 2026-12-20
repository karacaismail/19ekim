import { expect, test } from './fixtures/persona';
import { EK_MODULLER } from '../src/data/fiyatlandirma';
import { DEFAULT_PARAMS } from '../src/data/params';
import { DEGER_GRUPLARI, DEGER_SATIRLARI, PAKET_KARTLARI, UCRETLI_PAKETLER, type DegerSatiri } from '../src/data/paketDegeri';

/**
 * Fiyat tablosu toplantı notları (18 Aralık 2026 Cuma) ve kullanıcı kararları (20 Aralık 2026 Pazar). Notlar
 * `/Users/w6x/Desktop/notlar/` klasöründeki 36 ekran görüntüsünde ve toplantı sohbetindedir. Her test bir notu denetler.
 */

const satir = (id: string): DegerSatiri => {
  const s = DEGER_SATIRLARI.find((x) => x.id === id);
  if (!s) throw new Error(`Satır yok: ${id}`);
  return s;
};
const grupSatirlari = (gid: string) => DEGER_GRUPLARI.find((g) => g.id === gid)!.satirlar.map((s) => s.id);
const seviyeler = (s: DegerSatiri) => UCRETLI_PAKETLER.map((p) => s.hucre[p].seviye);
const metinler = (s: DegerSatiri) => UCRETLI_PAKETLER.map((p) => s.hucre[p].metin);

test.describe('fiyat tablosu notları: veri', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Veri testi tarayıcı gerektirmez.');

  test('kaldırılan satırlar tabloda yok, ödül satırlarının yerine yeni satır gelmez', () => {
    const silinen = [
      'hizli-baslangic', // şimdilik kaldırıldı, sonraya not düşüldü
      'doviz', // döviz bütün paketlerde var
      'parti-mal', // kampanya yönetiminin içine girdi
      'cari',
      'finansman',
      'vadeli-satis', // fatura finansmanının tekrarıydı
      'denetim',
      'satis-sozlesmesi',
      'ortaklik',
      'tavsiye-odulu',
      'alici-odulu',
      'kurucu',
      'ihracat', // ek hizmet modülüne taşındı
      'yillik-bedava', // yıllık ödeme artık %15 indirim olarak anlatılır
      'basic-varyant', // Basic pakette de varyant var
      'istoc-adresi', // adı değişti
      'sonuc-guvencesi', // adı değişti
      'toplu-tedarik', // ortak toplu alım talebi oldu
    ];
    expect(DEGER_SATIRLARI.map((s) => s.id).filter((id) => silinen.includes(id))).toEqual([]);
    // 20 Aralık 2026 kararı: %7 tavsiye satırı eklenmez.
    expect(DEGER_SATIRLARI.filter((s) => /%7/.test([s.ad, s.neden, ...metinler(s)].join(' '))).map((s) => s.id)).toEqual([]);
  });

  test('Basic pakette de olur: reklam, varyant, Excel CSV XML aktarımı, buluşma, oda iş birliği', () => {
    expect(satir('reklam').hucre.standart.seviye).toBeGreaterThan(0);
    expect(seviyeler(satir('varyant'))).toEqual([3, 3, 3]);
    const aktarim = satir('toplu-aktarim');
    expect(seviyeler(aktarim)).toEqual([3, 3, 3]);
    expect(aktarim.hucre.standart.metin).toMatch(/Excel, CSV ve XML/);
    // Yazılım bağlantısı (API) yalnız Platinium ve Enterprise ayrıcalığıdır.
    expect(aktarim.hucre.standart.metin).not.toMatch(/API/);
    expect(aktarim.hucre.pro.metin).toMatch(/API/);
    expect(aktarim.hucre.kurumsal.metin).toMatch(/API/);
    const bulusma = satir('bulusma');
    expect(bulusma.hucre.standart.seviye).toBe(bulusma.hucre.pro.seviye);
    expect(bulusma.hucre.kurumsal.metin).toMatch(/öncelikli/i);
    // Basic pakette “Yok” değil “Temel” yazar.
    expect(satir('oda-protokol').hucre.standart.seviye).toBe(1);
  });

  test('satış bölgesi Platinium ve Enterprise pakette tam', () => {
    const b = satir('satis-bolgesi');
    expect(b.hucre.pro.seviye).toBe(3);
    expect(b.hucre.kurumsal.seviye).toBe(3);
    expect(b.hucre.pro.metin).toBe(b.hucre.kurumsal.metin);
  });

  test('kalite belgesi bütün paketlerde tam, sahte belge denetimi ayrı ve planlanan', () => {
    const belge = satir('sertifika');
    expect(seviyeler(belge)).toEqual([3, 3, 3]);
    expect(new Set(metinler(belge)).size).toBe(1);
    const sahte = satir('sahte-belge');
    expect(seviyeler(sahte)).toEqual([3, 3, 3]);
    expect(sahte.hazirlik).toBe('planlanan');
    expect(sahte.neden).toMatch(/arka planda/);
    expect(sahte.neden).toMatch(/rapor/);
    // Belge satırlarıyla sahte belge satırı alt alta durur.
    const guven = grupSatirlari('guven');
    expect(guven.indexOf('sahte-belge')).toBe(guven.indexOf('sertifika') + 1);
  });

  test('Platinium ve Enterprise ayrıcalıkları: randevu, ödeme koşulu kuralı, sohbet robotu, resmi marka', () => {
    const mesaj = satir('mesaj');
    expect(mesaj.hucre.standart.metin).not.toMatch(/randevu/i);
    expect(mesaj.hucre.pro.metin).toMatch(/randevu/i);
    const odeme = satir('odeme');
    expect(odeme.hucre.standart.metin).not.toMatch(/koşul kuralı/);
    expect(odeme.hucre.pro.metin).toMatch(/koşul kuralı/);
    expect(odeme.hucre.kurumsal.metin).toMatch(/koşul kuralı/);
    const robot = satir('sohbet-robotu');
    expect(robot.hucre.standart.seviye).toBe(0);
    expect(robot.hucre.pro.seviye).toBeGreaterThan(0);
    expect(robot.hucre.kurumsal.seviye).toBeGreaterThan(0);
    expect(robot.hazirlik).toBe('planlanan');
    expect(robot.neden).toMatch(/kontör/);
    const marka = satir('marka');
    expect(marka.hucre.standart.metin).not.toMatch(/resmi marka/i);
    expect(marka.hucre.pro.metin).not.toMatch(/resmi marka/i);
    expect(marka.hucre.kurumsal.metin).toMatch(/resmi marka/i);
    // Marka sayfası şablonla kurulur.
    for (const m of metinler(marka)) expect(m).toMatch(/şablon/i);
  });

  test('yerleşim: mesajlaşma CRM altında, aktarım satırları alt alta', () => {
    const buyume = grupSatirlari('buyume');
    expect(buyume.indexOf('mesaj')).toBe(buyume.indexOf('crm') + 1);
    expect(buyume.indexOf('sohbet-robotu')).toBe(buyume.indexOf('mesaj') + 1);
    expect(grupSatirlari('talep')).not.toContain('mesaj');
    const vitrin = grupSatirlari('vitrin');
    const i = vitrin.indexOf('toplu-aktarim');
    expect(vitrin.slice(i, i + 4)).toEqual(['toplu-aktarim', 'eslestirme-hafizasi', 'yz-katalog', 'disa-aktarim']);
    // İçe ve dışa aktarım bütün paketlerde vardır.
    expect(seviyeler(satir('disa-aktarim'))).toEqual([3, 3, 3]);
    expect(satir('disa-aktarim').kapsam).toContain('disa-aktarim');
    expect(satir('rapor').kapsam ?? []).not.toContain('disa-aktarim');
  });

  test('yapay zekâ kontörü kendi satırında, her ay sıfırlanır ve devretmez', () => {
    const kontor = satir('yz-kontor');
    expect(kontor.neden).toMatch(/her ay/);
    expect(kontor.neden).toMatch(/sonraki aya geçmez/);
    for (const m of metinler(kontor)) expect(m).toMatch(/kontör/);
    for (const m of metinler(satir('medya-kotasi'))) expect(m).not.toMatch(/yapay zekâ/);
  });

  test('adlar ve anlatım: dükkân adresi, satış güvencesi, tahkim, kurumlara satış, toplu alım talebi', () => {
    const adres = satir('dukkan-adresi');
    expect(adres.ad).toBe('Dükkân adresiyle mağaza');
    expect(adres.neden).toMatch(/Ankara/);
    expect(satir('satis-guvencesi').ad).toBe('Satış güvencesi');
    const uyusmazlik = satir('uyusmazlik');
    expect(uyusmazlik.ad).toMatch(/tahkim/);
    expect([uyusmazlik.ad, ...metinler(uyusmazlik)].join(' ')).not.toMatch(/hakem/i);
    expect(uyusmazlik.neden).toMatch(/yasal sorumluluk/);
    const kurum = satir('kurumsal-alici');
    expect(kurum.ad).toBe('Otel, okul ve şirketlere satış');
    expect(kurum.neden).toMatch(/onay/);
    const talep = grupSatirlari('talep');
    expect(talep.indexOf('toplu-talep')).toBe(talep.indexOf('teklif-yaniti') + 1);
    expect(satir('toplu-talep').neden).toMatch(/200/);
    expect(satir('toplu-talep').neden).toMatch(/300/);
  });

  test('dijital satışa hazırlık: fotoğraf Media11 ek modülüdür, ihracat danışmanlığı ek modüldür', () => {
    const kurulum = satir('kurulum');
    for (const m of metinler(kurulum)) expect(m).not.toMatch(/fotoğraf/i);
    expect(kurulum.neden).toMatch(/Media11/);
    const foto = EK_MODULLER.find((m) => m.id === 'urun-fotografi');
    expect(foto?.ad).toMatch(/Media11/);
    const ihracat = EK_MODULLER.find((m) => m.id === 'ihracat');
    expect(ihracat?.ad).toBe('İhracat danışmanlığı');
  });

  test('kampanya yönetimi platform kampanyasını ve parti mal satışını içerir', () => {
    const k = satir('kampanya');
    expect(k.neden).toMatch(/oyuncak/);
    expect(metinler(k).join(' ')).toMatch(/parti mal/);
  });

  test(`yıllık peşin ödeme %${DEFAULT_PARAMS.annualDiscountPct} indirimdir`, () => {
    const y = satir('yillik-odeme');
    expect(y.hucre.standart.metin).toContain(`%${DEFAULT_PARAMS.annualDiscountPct} indirim`);
    expect(y.hucre.pro.metin).toContain(`%${DEFAULT_PARAMS.annualDiscountPct} indirim`);
    expect(metinler(y).join(' ')).not.toMatch(/aylık ücret kadar kazanç/);
  });

  test('kartlar: Platinium öne çıkanlarında randevu var, Enterprise öne çıkanlarında resmi marka var', () => {
    expect(PAKET_KARTLARI.pro.oneCikanlar).not.toContain('varyant');
    expect(PAKET_KARTLARI.pro.oneCikanlar).toContain('mesaj');
    expect(PAKET_KARTLARI.kurumsal.oneCikanlar).toContain('marka');
    const kartMetni = JSON.stringify(PAKET_KARTLARI);
    expect(kartMetni).not.toMatch(/fotoğraf çeker/);
    expect(kartMetni).not.toMatch(/Beden ve renk seçeneği yalnız/);
  });
});

/* ---------- Sayfa: sade fiyat sayfası ve ayrıntı sayfası ---------- */

test('fiyatlandırma sayfası sadedir: yalnız paketler ve ayrıntı bağlantısı', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('pricing/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  expect(await page.evaluate(() => [...document.querySelectorAll('.pz-sayfa > section')].map((e) => e.id))).toEqual(['paketler']);
  await expect(page.locator('#deger')).toHaveCount(0);
  const bag = page.locator('#paketler a.pz-ayrinti-bag');
  await expect(bag).toHaveAttribute('href', '/19ekim/paket-ayrintilari/');
  await expect(bag).toHaveText('Bütün paket ayrıntıları');
});

test('paket ayrıntıları sayfası: değer tablosu ve ek modüller burada', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('paket-ayrintilari/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paket ayrıntıları');
  expect(await page.evaluate(() => [...document.querySelectorAll('.pz-sayfa > section')].map((e) => e.id))).toEqual(['deger']);
  await expect(page.locator('#deger .pz-deger-grup')).toHaveCount(DEGER_GRUPLARI.length);
  await expect(page.locator('#deger-ek-moduller')).toHaveCount(1);
  await expect(page.locator('#deger a.pz-fiyat-bag')).toHaveAttribute('href', '/19ekim/pricing/');
});
