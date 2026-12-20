import { expect, test } from './fixtures/persona';
import { CANLI_PAKETLER } from '../src/data/canliPaketler';
import {
  DEGISIMLER,
  EK_MODULLER,
  ELESTIRILER,
  FIYAT_TABLOSU_NOTU,
  KAPSAM,
  KARARLAR,
  KOTA_NOTU,
  ONERI_SAYILARI,
  ONERI_PAKETLERI,
  SAYFA_NOTU,
  aciklamaCeliskileriBul,
  iyelik,
} from '../src/data/fiyatlandirma';
import { BASIC, ENTERPRISE, HAZIRLIK_ADI, MODELLER, PLATINIUM, UCRETSIZ_URUN, paketler } from '../src/data/gelirModelleri';
import { DEFAULT_PARAMS } from '../src/data/params';
import { BASLANGIC, DEGER_GRUPLARI, DEGER_HAZIRLIK_ADI, SUNUM_ILKELERI, UCRETLI_PAKETLER, ekModulPaketleri } from '../src/data/paketDegeri';

/**
 * Fiyatlandırma önerisi (kullanıcı isteği 2026-11-12, adres `/pricing/`): bugünkü fiyat tablosu canlı veriden gelir,
 * eleştiri dokuz sorunu kaynağıyla yazar, önerilen paketlerin Basic ve Platinium fiyatı fiyat tablosuyla aynıdır, kapsam
 * altı başlıkta aynı hizadadır, ek modüllerin hazırlığı gelir modellerinden gelir. Sayfa öneridir: fiyat tablosu değişmez.
 * Paketler bölümünde fiyat tablosunda olmayan bir euro tutarı yazılmaz (indirim yasağı, 2026-11-10).
 * Yeniden tasarım (7 Aralık 2026 Pazartesi, `docs/fiyat-tablosu-sozlesmesi.md`): Ücretsiz paket karşılaştırmaya girmez,
 * kartların önünde bir şerittir. Üç ücretli paket kartı ve paket değer tablosu (`#deger`) gelir. Değer tablosunun ayrıntılı
 * testleri `tests/paket-degeri.spec.ts` içindedir.
 * Sayfa bölünmesi (8 Aralık 2026 Salı): fiyatlandırma sayfasında yalnız fiyat tablosu durur (karar soruları, paketler,
 * değer tablosu ve ek modüller). Bugünkü planlar, eleştiri, deneme, ek modüllerin ayrıntısı, ilkeler ve kaynaklar
 * `/gerekce/` sayfasındadır.
 */

const GENISLIKLER: [number, number][] = [
  [320, 900],
  [360, 900],
  [375, 900],
  [390, 900],
  [767, 900],
  [768, 1024],
  [1023, 900],
  [1024, 900],
  [1280, 900],
  [844, 390],
];

/** İki sayfada ortak ölçüm: taşma yok, metin ≥ 14 px ve ağırlık ≥ 300, noktalı virgül ve uzun çizgi yok. */
const OLC = () => ({
  tasma: document.documentElement.scrollWidth - innerWidth,
  kucuk: [...document.querySelectorAll<HTMLElement>('.pz-sayfa *')]
    .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && e.getClientRects().length)
    .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14 || Number(getComputedStyle(e).fontWeight) < 300)
    .map((e) => e.className || e.tagName),
  // Tablo 48em’den geniş kapsayıcıda kendi kutusunda kayar (ui.tsx useKabuk). Kutunun içi sayılmaz.
  disari: [...document.querySelectorAll<HTMLElement>('.pz-sayfa *')]
    .filter((e) => !e.parentElement?.closest('.table-scroll') && e.getClientRects().length && e.getBoundingClientRect().right > innerWidth + 1)
    .map((e) => e.className || e.tagName),
  metin: document.querySelector<HTMLElement>('.pz-sayfa')!.textContent ?? '',
});

for (const [genislik, yukseklik] of GENISLIKLER) {
  test(`fiyatlandırma ${genislik}×${yukseklik}: yalnız fiyat tablosu (sorular, paketler, değer tablosu, ek modüller), taşma yok, metin ≥ 14 px`, async ({ page }) => {
    await page.setViewportSize({ width: genislik, height: yukseklik });
    await page.goto('pricing/');
    await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fiyatlandırma');
    // Sayfada yalnız paket kartları durur. Değer tablosu Paket ayrıntıları sayfasındadır (18 Aralık 2026 Cuma toplantı notu).
    expect(await page.evaluate(() => [...document.querySelectorAll('.pz-sayfa > section')].map((e) => e.id))).toEqual(['paketler']);
    await expect(page.locator('.pz-giris, .pz-degisim, .pz-elestiri, #bugun, #deneme, #kaynaklar, .pz-modul, .pz-ilkeler, .pz-ilgili, nav.bolum-dizini, #kapsam, .pz-kapsam')).toHaveCount(0);
    // Kullanıcı isteği 8 Aralık 2026 Salı: karar soruları cevaplandı ve sayfadan kalktı.
    await expect(page.locator('#kararlar')).toHaveCount(0);

    // Üç ücretli paket kartı. Ücretsiz paket kartların önündeki şerittir ve karşılaştırmaya girmez.
    const paketlerListesi = page.locator('#paketler .pz-paket');
    await expect(paketlerListesi).toHaveCount(UCRETLI_PAKETLER.length);
    await expect(paketlerListesi.locator('.pz-paket-ad')).toHaveText([BASIC, PLATINIUM, ENTERPRISE]);
    const ucretsiz = page.locator('#paketler #oneri-ucretsiz.pz-baslangic');
    await expect(ucretsiz.locator('.pz-paket-ad')).toHaveText('Ücretsiz');
    await expect(ucretsiz.locator('.pz-paket-tutar')).toHaveText('0 €');
    await expect(page.locator('#deger')).toHaveCount(0);

    const olcum = await page.evaluate(OLC);
    expect(olcum.tasma).toBeLessThanOrEqual(0);
    expect(olcum.disari).toEqual([]);
    expect(olcum.kucuk).toEqual([]);
    expect(olcum.metin).not.toMatch(/[;—]/);
    expect(olcum.metin).not.toMatch(/\d{1,2}\.\d{1,2}\.\d{4}/);
  });

  test(`paket ayrıntıları ${genislik}×${yukseklik}: değer tablosu ve ek modüller, taşma yok, metin ≥ 14 px`, async ({ page }) => {
    await page.setViewportSize({ width: genislik, height: yukseklik });
    await page.goto('paket-ayrintilari/');
    await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Paket ayrıntıları');
    expect(await page.evaluate(() => [...document.querySelectorAll('.pz-sayfa > section')].map((e) => e.id))).toEqual(['deger']);
    // Paket değer tablosu: her değer grubu bir tablodur. Ek modüller tablonun son parçasıdır.
    await expect(page.locator('#deger .pz-deger-grup')).toHaveCount(DEGER_GRUPLARI.length);
    await expect(page.locator('#deger .pz-notlar')).toHaveCount(0);
    await expect(page.locator('#deger-ek-moduller')).toHaveCount(1);
    await expect(page.locator('#paketler')).toHaveCount(0);

    const olcum = await page.evaluate(OLC);
    expect(olcum.tasma).toBeLessThanOrEqual(0);
    expect(olcum.disari).toEqual([]);
    expect(olcum.kucuk).toEqual([]);
    expect(olcum.metin).not.toMatch(/[;—]/);
    expect(olcum.metin).not.toMatch(/\d{1,2}\.\d{1,2}\.\d{4}/);
  });

  test(`gerekçe ${genislik}×${yukseklik}: öz, bugünkü planlar, eleştiri, deneme, ek modüller, ilkeler, kaynaklar, taşma yok, metin ≥ 14 px`, async ({ page }) => {
    await page.setViewportSize({ width: genislik, height: yukseklik });
    await page.goto('gerekce/');
    await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Fiyatlandırma gerekçesi');
    expect(await page.evaluate(() => [...document.querySelectorAll('.pz-sayfa > section')].map((e) => e.id))).toEqual(['bugun', 'elestiri', 'deneme', 'ek-moduller', 'ilkeler', 'kararlar', 'denetim', 'kaynaklar']);
    await expect(page.locator('.pz-giris')).toContainText(SAYFA_NOTU);
    await expect(page.locator('.pz-degisim')).toHaveCount(DEGISIMLER.length);
    await expect(page.locator('#bugun .pz-notlar')).toContainText(KOTA_NOTU);
    await expect(page.locator('.pz-elestiri')).toHaveCount(ELESTIRILER.length);
    // Her eleştiride üç alan var: bugün, neden önemli ve öneri.
    await expect(page.locator('.pz-elestiri .pz-alan')).toHaveCount(ELESTIRILER.length * 3);
    await expect(page.locator('.pz-modul')).toHaveCount(EK_MODULLER.length);
    await expect(page.locator('#ilkeler ul.pz-ilkeler li.pz-ilke')).toHaveCount(SUNUM_ILKELERI.length);
    await expect(page.locator('#kararlar .pz-kural')).toHaveCount(KARARLAR.length);
    for (const k of KARARLAR) await expect(page.locator(`#karar-${k.id}`)).toContainText(k.cevap);
    await expect(page.locator('.pz-paket, .pz-deger-grup')).toHaveCount(0);
    // Dar ekranda bugünkü planlar kayıt listesidir. Kayıt başlıkları paket adlarıdır.
    if (genislik < 768) for (const p of CANLI_PAKETLER) await expect(page.locator('#bugun .table-block[data-kabuk="kayit"]')).toContainText(p.ad);

    const olcum = await page.evaluate(OLC);
    expect(olcum.tasma).toBeLessThanOrEqual(0);
    expect(olcum.disari).toEqual([]);
    expect(olcum.kucuk).toEqual([]);
    expect(olcum.metin).not.toMatch(/[;—]/);
    expect(olcum.metin).toContain('12 Kasım 2026');
    expect(olcum.metin).not.toMatch(/\d{1,2}\.\d{1,2}\.\d{4}/);
  });
}

test('fiyatlandırma: bugünkü tablo canlı veriden, önerilen fiyat fiyat tablosundan gelir', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('gerekce/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  const bugun = page.locator('#bugun table');
  await expect(bugun.locator('tbody tr')).toHaveCount(CANLI_PAKETLER.length);
  for (const p of CANLI_PAKETLER) await expect(bugun).toContainText(p.ad);
  await page.goto('pricing/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  // Önerilen Basic ve Platinium fiyatı fiyat tablosundaki fiyattır (fiyat kuralı, 2026-11-10).
  const tablo = paketler(DEFAULT_PARAMS);
  const fiyat = (id: string) => `${tablo.find((p) => p.id === id)!.aylikEur!.toLocaleString('tr-TR')} €`;
  await expect(page.locator('#oneri-standart .pz-paket-tutar')).toHaveText(fiyat('standart'));
  await expect(page.locator('#oneri-pro .pz-paket-tutar')).toHaveText(fiyat('pro'));
  await expect(page.locator('#oneri-ucretsiz .pz-paket-tutar')).toHaveText('0 €');
  await expect(page.locator('#oneri-ucretsiz')).toContainText(BASLANGIC.metin);
  await expect(page.locator('#oneri-kurumsal .pz-paket-tutar')).toHaveText('Teklif');
  // Yıllık peşin fiyat da fiyat tablosundan gelir ve indirim oranı yazılır (kullanıcı kararı 20 Aralık 2026 Pazar: “2 ay”
  // değil %15 indirim).
  for (const id of ['standart', 'pro'] as const) {
    const p = tablo.find((x) => x.id === id)!;
    expect(p.yillikEur).toBeCloseTo(p.aylikEur! * 12 * (1 - DEFAULT_PARAMS.annualDiscountPct / 100), 2);
    await expect(page.locator(`#oneri-${id} .pz-paket-yillik`)).toHaveText(
      `Yıllık peşin ${p.yillikEur!.toLocaleString('tr-TR')} €. Yıllık peşin ödemede %${DEFAULT_PARAMS.annualDiscountPct} indirim vardır.`,
    );
  }
  // İndirim yasağı: paketler bölümündeki her euro tutarı fiyat tablosunda vardır ya da 0 €’dur.
  const izinli = new Set(['0', ...tablo.flatMap((p) => [p.aylikEur, p.yillikEur]).filter((n): n is number => n !== null).map((n) => n.toLocaleString('tr-TR'))]);
  const tutarlar = ((await page.locator('#paketler').textContent()) ?? '').match(/\d[\d.,]*(?=\s?€)/g) ?? [];
  expect(tutarlar.length).toBeGreaterThan(3);
  for (const t of tutarlar) expect(izinli.has(t), `${t} €`).toBe(true);
  await expect(page.locator('#paketler')).toContainText(FIYAT_TABLOSU_NOTU);
  // Teklif yanıt kotası fiyat tablosunun satırındadır: Basic ayda 20, Platinium ayda 40 yanıt verir.
  await page.goto('paket-ayrintilari/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  const yanit = page.locator('#deger-grup-talep table tbody tr', { hasText: 'Teklif isteğine yanıt' });
  await expect(yanit).toContainText(`ayda ${ONERI_SAYILARI.standartYanit}`);
  await expect(yanit).toContainText(`ayda ${ONERI_SAYILARI.proYanit}`);
});

/**
 * Kullanıcı kararları 13 Kasım 2026: sayfalar istoc.com’daki paket adlarını yazar (5.3). Ücretsiz paketin sınırları
 * kararlaştırıldı (`UCRETSIZ_SINIRLAR`): ürün sınırı aynıdır ve Ücretsiz paket teklif isteğine yanıt vermez.
 * Kararlaştırılan konu “Karar bekleyen sorular” listesinde yer almaz.
 */
test('fiyatlandırma: 13 Kasım 2026 kararlarına uyar', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  let metin = '';
  for (const yol of ['pricing/', 'paket-ayrintilari/', 'gerekce/']) {
    await page.goto(yol);
    await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
    // Sayfa başı da denetlenir: amaç cümlesi yeni ad önermez.
    metin += (await page.locator('main').textContent()) ?? '';
  }
  expect(metin).not.toMatch(/[Yy]eni paket adlar|Bugünkü adı/);
  // Başka platformların ürün adları (Maximiser Pro, Advertising Pro, Airtable’ın Pro paketi) bu kuralın dışındadır.
  expect(metin).not.toMatch(/\b(Standart|Kurumsal) paket|(?<!(Maximiser|Advertising|gün) )\bPro paket|Standart ve Pro|Standart, Pro|Ücretsiz, Standart/);
  expect(metin).not.toMatch(/Platinum|Platin\b/);
  const ucretsiz = ONERI_PAKETLERI.find((p) => p.id === 'ucretsiz')!;
  expect(ucretsiz.maddeler.join(' ')).toContain(`${UCRETSIZ_URUN} kayıtlı ürün`);
  expect(ucretsiz.maddeler.join(' ')).not.toMatch(/teklif isteğine yanıt/i);
  const satir = (id: string) => KAPSAM.flatMap((g) => g.satirlar).find((x) => x.id === id)!;
  // Karardaki sınır kayıtlı ürün sayısıdır, aynı anda yayındaki ürün sayısı değildir.
  expect(satir('kayitli').hucre.ucretsiz.deger).toBe(String(UCRETSIZ_URUN));
  expect(satir('urun').hucre.ucretsiz.deger).not.toBe(String(UCRETSIZ_URUN));
  expect(satir('yanit').hucre.ucretsiz.deger).toBe('Yok');
  expect(KARARLAR.map((k) => k.id)).not.toContain('adlar');
  expect(KARARLAR.map((k) => k.id)).not.toContain('ucretsiz');
  expect(DEGISIMLER.map((d) => d.id)).not.toContain('ad');
});

test('fiyatlandırma: ek modüller fiyat tablosunda, paket ve hazırlık veriden gelir, ayrıntı gerekçe sayfasında', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('paket-ayrintilari/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  const satirlar = page.locator('#deger-ek-moduller tbody tr');
  await expect(satirlar).toHaveCount(EK_MODULLER.length);
  for (const [i, m] of EK_MODULLER.entries()) {
    const satir = satirlar.nth(i);
    await expect(satir.getByRole('button', { name: `${m.ad}: ne verir`, exact: true })).toHaveCount(1);
    const hucreler = await satir.locator('td').allInnerTexts();
    // Sütunlar: Basic, Platinium, Enterprise ve Durum.
    expect(hucreler.slice(0, 3).map((t) => t.trim()), m.id).toEqual(UCRETLI_PAKETLER.map((p) => (ekModulPaketleri(m).includes(p) ? 'Eklenebilir' : 'Yok')));
    await expect(satir.locator('.chip.pz-cip[data-hazirlik]')).toHaveText(DEGER_HAZIRLIK_ADI[m.model.hazirlik]);
  }
  await expect(page.locator('#deger-ek-moduller a.pz-gerekce-bag')).toHaveAttribute('href', '/19ekim/gerekce/#ek-moduller');
  await expect(page.locator('#deger a.pz-gerekce-bag[href="/19ekim/gerekce/"]')).toHaveCount(1);
  // İpucu modülün ne verdiğini ve fiyat birimini yazar.
  const m0 = EK_MODULLER[0];
  await satirlar.first().getByRole('button', { name: `${m0.ad}: ne verir`, exact: true }).click();
  const panel = page.locator('.pz-ipucu-panel:visible');
  await expect(panel).toContainText(m0.verir);
  await expect(panel).toContainText(m0.birim);
});

test('gerekçe: ek modüllerin hazırlığı gelir modelleriyle aynı, kaynak bağlantıları dış adrese yeni sekmede', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('gerekce/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  for (const m of EK_MODULLER) {
    // Hazırlık gelir modellerindeki kayıttan gelir: sayfanın kendi verisiyle değil, kaynak kayıtla karşılaştırılır.
    const kayit = MODELLER.find((x) => x.id === m.id);
    expect(kayit, m.id).toBeTruthy();
    const kart = page.locator(`#modul-${m.id}`);
    await expect(kart.locator('.pz-modul-ust .chip')).toHaveText(HAZIRLIK_ADI[kayit!.hazirlik]);
    await expect(kart.locator('.pz-modul-bag')).toHaveAttribute('href', `/19ekim/gelir-modelleri/#model-${kayit!.id}`);
  }
  const dis = await page.locator('.pz-sayfa a[href^="http"]').evaluateAll((els) => els.map((a) => ({ hedef: a.getAttribute('target'), rel: a.getAttribute('rel') ?? '' })));
  expect(dis.length).toBeGreaterThan(30);
  for (const b of dis) {
    expect(b.hedef).toBe('_blank');
    expect(b.rel).toContain('noopener');
  }
  // Eleştirinin her “Neden önemli” alanı ya kaynak gösterir ya da sitenin kendi kuralına dayanır.
  const kaynakli = await page.locator('.pz-elestiri').evaluateAll((els) => els.map((e) => e.querySelectorAll('a[href^="http"]').length));
  expect(kaynakli.filter((n) => n > 0).length).toBeGreaterThanOrEqual(ELESTIRILER.length - 1);
});

test('fiyatlandırma: menüde Pazarlama grubunda, hizmetlerden sonra ve yeni işaretli', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto('pricing/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  await page.getByRole('button', { name: 'Pazarlama', exact: true }).click();
  const menu = page.getByRole('menu', { name: 'Pazarlama' });
  await expect(menu).toBeVisible();
  const ogeler = await menu.getByRole('menuitem').allInnerTexts();
  expect(ogeler.indexOf('Fiyatlandırma')).toBe(ogeler.indexOf('Hizmetler') + 1);
  const oge = menu.getByRole('menuitem').and(menu.locator('a[href="/19ekim/pricing/"]'));
  await expect(oge).toHaveAttribute('aria-current', 'page');
  await expect(oge).toHaveAttribute('href', '/19ekim/pricing/');
  await expect(oge.getByRole('img', { name: 'Yeni', exact: true })).toHaveCount(1);
  // Paket ayrıntıları Fiyatlandırma’dan hemen sonra, gerekçe ondan sonra gelir (18 Aralık 2026 Cuma toplantı notu).
  const ayrinti = ogeler.findIndex((t) => t.startsWith('Paket ayrıntıları'));
  expect(ayrinti).toBe(ogeler.indexOf('Fiyatlandırma') + 1);
  expect(ogeler.findIndex((t) => t.startsWith('Fiyatlandırma gerekçesi'))).toBe(ayrinti + 1);
  await expect(menu.getByRole('menuitem', { name: /Paket ayrıntıları/ })).toHaveAttribute('href', '/19ekim/paket-ayrintilari/');
  await expect(menu.getByRole('menuitem', { name: /Fiyatlandırma gerekçesi/ })).toHaveAttribute('href', '/19ekim/gerekce/');
});

test('fiyatlandırma veri: ek modülün eklenebildiği paketler metinden doğru çıkar', () => {
  const bul = (metin: string) => EK_MODULLER.find((m) => m.paketler === metin)!;
  expect(ekModulPaketleri(bul('Bütün paketler'))).toEqual(['standart', 'pro', 'kurumsal']);
  expect(ekModulPaketleri(bul('Yalnız Enterprise'))).toEqual(['kurumsal']);
  expect(ekModulPaketleri(bul('Basic ve Platinium'))).toEqual(['standart', 'pro']);
  for (const m of EK_MODULLER) expect(ekModulPaketleri(m).length, m.id).toBeGreaterThan(0);
});

test('fiyatlandırma: sayıdan sonraki ek ve açıklama çelişkisi örnek veriyle doğru çalışır', () => {
  // “%79’u”, “%80’i”, “%6’sı”, “%40’ı”, “%2’si”, “%100’ü”
  expect([79, 80, 6, 40, 2, 100, 30, 15].map((n) => `%${n}’${iyelik(n)}`)).toEqual(['%79’u', '%80’i', '%6’sı', '%40’ı', '%2’si', '%100’ü', '%30’u', '%15’i']);
  const girdi = {
    basic: { ad: 'Basic', aciklama: 'Ücretsiz başlangıç planı.', aylikEur: 399, kod: 'free' },
    orta: { ad: 'Platinium', aciklama: 'CRM, API, gelişmiş analitik.' },
    son: { ad: 'Enterprise', aciklama: 'Sınırsız çalışan.' },
    gelismisOrtada: false,
    gelismisYeri: 'yalnız Enterprise paketinde vardır',
    sonKullanici: '10' as const,
  };
  expect(aciklamaCeliskileriBul(girdi)).toHaveLength(3);
  // Açıklama tabloyla uyumlu olunca cümle yazılmaz.
  expect(aciklamaCeliskileriBul({ ...girdi, basic: { ...girdi.basic, aylikEur: 0 }, gelismisOrtada: true, sonKullanici: 'Sınırsız' })).toEqual([]);
  expect(aciklamaCeliskileriBul({ ...girdi, basic: { ...girdi.basic, aciklama: 'Tek kişilik satıcı için.' } })).toHaveLength(2);
});
