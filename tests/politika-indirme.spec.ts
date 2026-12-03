import { createHash } from 'node:crypto';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { expect, test, type Page } from './fixtures/persona';
import { INDIRILECEKLER, PERSONA_SEKMELERI, baglantiMetni, onboardingDosyalari, tanitimDosyalari } from '../src/data/politikalar/indirilecekler';

/*
 * Rehber sayfasında her proje ve persona kendi tanıtım dosyalarını indirtir (AJA-6956).
 * Her set beş dosyadır: üç tanıtım dosyası ve iki onboarding dosyası. İki projede toplam 50 dosya vardır.
 */
const PROJELER = ['istoc', 'segika'] as const;
const KISA = { cozum: 'cozum-ortagi', kadrolu: 'kadrolu-uzman', tavsiye: 'mevcut-musteri', elci: 'marka-elcisi', crm: 'crm-masasi' } as const;
const beklenen = (proje: (typeof PROJELER)[number], sekme: keyof typeof KISA) => [
  `indir/${proje}/${proje}-${KISA[sekme]}-tanitim-sunumu.pptx`,
  `indir/${proje}/${proje}-${KISA[sekme]}-tanitim-kilavuzu.pdf`,
  `indir/${proje}/${proje}-${KISA[sekme]}-tanitim-sunumu.pdf`,
];
const bolum = (page: Page) => page.getByRole('region', { name: 'Tanıtım dosyaları' });
const ROL_ID = { 'Çözüm ortağı': 'cozum', 'Kadrolu uzman': 'kadrolu', 'Mevcut müşteri': 'tavsiye', 'Marka elçisi': 'elci' } as const;
const ozet = (yol: string) => createHash('sha256').update(readFileSync(`public/${yol}`)).digest('hex');

test('her proje ve persona için üç tanıtım dosyası doğru adla tutulur', () => {
  expect(PERSONA_SEKMELERI).toEqual(['cozum', 'kadrolu', 'tavsiye', 'elci', 'crm']);
  for (const proje of PROJELER) for (const sekme of PERSONA_SEKMELERI) {
    expect(tanitimDosyalari(proje, sekme).map((d) => d.dosya)).toEqual(beklenen(proje, sekme));
  }
});

test('50 dosyanın hepsi public klasöründe vardır', () => {
  const yollar = PROJELER.flatMap((p) => PERSONA_SEKMELERI.flatMap((s) => [...tanitimDosyalari(p, s), ...onboardingDosyalari(p, s)]))
    .map((d) => d.dosya);
  expect(new Set(yollar).size).toBe(50);
  const eksik = yollar.filter((yol) => !existsSync(`public/${yol}`) || statSync(`public/${yol}`).size === 0);
  expect(eksik, 'public/ altında bulunmayan dosyalar').toEqual([]);
});

test('aynı projenin iki personasının dosya özetleri farklıdır', () => {
  for (const proje of PROJELER) {
    const tumu = PERSONA_SEKMELERI.flatMap((s) => [...tanitimDosyalari(proje, s), ...onboardingDosyalari(proje, s)]).map((d) => ozet(d.dosya));
    expect(new Set(tumu).size, `${proje}: aynı özetli dosya var`).toBe(tumu.length);
  }
});

// Eski ortak tanıtım dosyalarını Meta reklam planı kullanır. Bu dosyalar yerinde kalır.
test('reklam planının kullandığı eski tanıtım dosyaları yerinde durur', () => {
  const eksik = PROJELER.flatMap((p) => INDIRILECEKLER[p]).map((d) => `public/${d.dosya}`)
    .filter((yol) => !existsSync(yol) || statSync(yol).size === 0);
  expect(eksik).toEqual([]);
});

for (const proje of PROJELER) {
  test(`${proje}: her persona sekmesi kendi üç tanıtım dosyasını indirtir, başka projenin dosyası görünmez`, async ({ page }) => {
    await page.goto(`politikalar/?proje=${proje}&rol=cozum`);
    for (const sekme of PERSONA_SEKMELERI) {
      await page.goto(`politikalar/?proje=${proje}&rol=${sekme}`);
      const linkler = bolum(page).getByRole('link');
      await expect(linkler).toHaveCount(3);
      await expect(linkler).toHaveText(tanitimDosyalari(proje, sekme).map(baglantiMetni));
      for (const [i, yol] of beklenen(proje, sekme).entries()) {
        await expect(linkler.nth(i)).toHaveAttribute('href', `/19ekim/${yol}`);
        await expect(linkler.nth(i)).toHaveAttribute('download', yol.split('/').at(-1)!);
      }
      const baska = proje === 'istoc' ? 'segika' : 'istoc';
      await expect(bolum(page).locator(`a[href*="/${baska}/"]`)).toHaveCount(0);
    }
  });
}

test('düğme metni dosya türünü söyler', () => {
  for (const proje of PROJELER) {
    const metin = tanitimDosyalari(proje, 'cozum').map(baglantiMetni).concat(onboardingDosyalari(proje, 'cozum').map(baglantiMetni));
    expect(metin.filter((m) => m.endsWith('(PowerPoint)'))).toHaveLength(2);
    expect(metin.filter((m) => m.endsWith('(PDF, A4 dikey)'))).toHaveLength(2);
    expect(metin.filter((m) => m.endsWith('(PDF, A4 yatay)'))).toHaveLength(1);
  }
  expect(baglantiMetni(tanitimDosyalari('segika', 'cozum')[0])).toBe('Tanıtım sunumu (PowerPoint)');
});

test('bölüm bütün rol sekmelerinde rol sekmelerinin altında ve rehberin üstünde durur ve seçili personanın dosyalarını gösterir', async ({ page }) => {
  await page.goto('politikalar/?proje=istoc&rol=cozum');
  for (const rol of Object.keys(ROL_ID) as (keyof typeof ROL_ID)[]) {
    await page.getByRole('tab', { name: rol, exact: true }).click();
    await expect(page.locator('.pol-yol')).toBeVisible();
    await expect(bolum(page).getByRole('link')).toHaveCount(3);
    await expect(bolum(page).getByRole('link').first()).toHaveAttribute('href', new RegExp(`-${KISA[ROL_ID[rol]]}-tanitim-sunumu\\.pptx$`));
    const sira = await page.evaluate(() => {
      const roller = document.querySelector('[aria-label="Çalışma rolü"]')!;
      const indir = document.querySelector('.pol-indir')!;
      const yol = document.querySelector('.pol-yol')!;
      const once = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
      return once(roller, indir) && once(indir, yol);
    });
    expect(sira).toBe(true);
  }
  await expect(page.locator('h1')).toHaveCount(1);
});

test('proje değişince bağlantılar o projenin dosyalarına geçer', async ({ page }) => {
  await page.goto('politikalar/?proje=istoc&rol=cozum');
  await expect(bolum(page).getByRole('link').first()).toHaveAttribute('href', `/19ekim/${beklenen('istoc', 'cozum')[0]}`);
  await page.getByRole('tab', { name: 'Segika', exact: true }).click();
  await expect(page).toHaveURL(/proje=segika/);
  const linkler = bolum(page).getByRole('link');
  await expect(linkler).toHaveCount(3);
  for (const [i, yol] of beklenen('segika', 'cozum').entries()) await expect(linkler.nth(i)).toHaveAttribute('href', `/19ekim/${yol}`);
});

test('bağlantılara klavyeyle ulaşılır ve odak çevreleyen halka çizmez', async ({ page, browserName }) => {
  // macOS WebKit bağlantıya Tab ile değil, Alt+Tab ile gider (Safari varsayılanı). Komşu testler de böyle yapar.
  const tab = browserName === 'webkit' ? 'Alt+Tab' : 'Tab';
  await page.goto('politikalar/?proje=segika&rol=cozum');
  const linkler = bolum(page).getByRole('link');
  await page.getByRole('tablist', { name: 'Çalışma rolü' }).getByRole('tab', { selected: true }).focus();
  for (let i = 0; i < 10; i += 1) {
    await page.keyboard.press(tab);
    if (await linkler.first().evaluate((el) => el === document.activeElement)) break;
  }
  await expect(linkler.first()).toBeFocused();
  await page.keyboard.press(tab);
  await expect(linkler.nth(1)).toBeFocused();
  const stil = await linkler.nth(1).evaluate((el) => {
    const s = getComputedStyle(el);
    return { outline: s.outlineStyle, shadow: s.boxShadow };
  });
  expect(stil).toEqual({ outline: 'none', shadow: 'none' });
});

for (const genislik of [320, 390]) {
  test(`${genislik} px: bölüm ilk ekranda görünür, yazı 14 px altına inmez, sayfa yatay taşmaz`, async ({ page }) => {
    await page.setViewportSize({ width: genislik, height: 720 });
    await page.goto('politikalar/?proje=istoc&rol=cozum');
    const linkler = bolum(page).getByRole('link');
    await expect(linkler).toHaveCount(3);
    const ilk = await bolum(page).getByRole('heading').boundingBox();
    expect(ilk && ilk.y + ilk.height).toBeLessThanOrEqual(720);
    const boyutlar = await bolum(page).locator('h2, p, a').evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
    expect(Math.min(...boyutlar)).toBeGreaterThanOrEqual(14);
    for (const h of await linkler.evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}
