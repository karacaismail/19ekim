import { existsSync, statSync } from 'node:fs';
import { expect, test, type Page } from './fixtures/persona';
import { ONBOARDING_GRUBU, onboardingDosyalari, baglantiMetni } from '../src/data/politikalar/indirilecekler';

/* Rehber sayfasında her sekme kendi onboarding dosyalarını indirtir. Beşinci sekme pazarlama CRM masasıdır. */
const PROJELER = ['istoc', 'segika'] as const;
const SEKMELER = [
  { ad: 'Çözüm ortağı', rol: 'cozum', dosya: 'satis-uzmanligi' },
  { ad: 'Kadrolu uzman', rol: 'kadrolu', dosya: 'satis-uzmani' },
  { ad: 'Mevcut müşteri', rol: 'tavsiye', dosya: 'satis-uzmanligi' },
  { ad: 'Marka elçisi', rol: 'elci', dosya: 'satis-uzmanligi' },
  { ad: 'CRM masası', rol: 'crm', dosya: 'pazarlama-crm-masasi' },
] as const;
const bolum = (page: Page) => page.getByRole('region', { name: 'Onboarding eğitim dosyaları' });

test('her sekmenin iki dosyası doğru adla tutulur ve public klasöründe vardır', () => {
  for (const proje of PROJELER) for (const s of SEKMELER) {
    const yollar = onboardingDosyalari(proje, ONBOARDING_GRUBU[s.rol]).map((d) => d.dosya);
    expect(yollar).toEqual([`indir/${proje}/${proje}-onboarding-${s.dosya}-el-kitapcigi.pdf`, `indir/${proje}/${proje}-onboarding-${s.dosya}-sunum.pptx`]);
    for (const y of yollar) expect(existsSync(`public/${y}`) && statSync(`public/${y}`).size > 0, y).toBe(true);
  }
});

for (const proje of PROJELER) test(`${proje}: beş sekmenin her biri kendi onboarding dosyalarını indirtir`, async ({ page }) => {
  await page.goto(`politikalar/?proje=${proje}&rol=cozum`);
  for (const s of SEKMELER) {
    await page.getByRole('tablist', { name: 'Çalışma rolü' }).getByRole('tab', { name: s.ad, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`proje=${proje}&rol=${s.rol}`));
    const linkler = bolum(page).getByRole('link');
    const beklenen = onboardingDosyalari(proje, ONBOARDING_GRUBU[s.rol]);
    await expect(linkler).toHaveText(beklenen.map(baglantiMetni));
    for (const [i, d] of beklenen.entries()) {
      await expect(linkler.nth(i)).toHaveAttribute('href', `/19ekim/${d.dosya}`);
      await expect(linkler.nth(i)).toHaveAttribute('download', d.dosya.split('/').at(-1)!);
    }
  }
});

test('CRM sekmesi adresle açılır ve rehber yükleme hatası göstermez', async ({ page }) => {
  await page.goto('politikalar/?proje=segika&rol=crm');
  await expect(page.getByRole('tab', { name: 'CRM masası', exact: true })).toHaveAttribute('aria-selected', 'true');
  await expect(bolum(page).getByRole('link')).toHaveCount(2);
  await expect(page.getByRole('alert')).toHaveCount(0);
  await expect(page.getByRole('status').filter({ hasText: 'yükleniyor' })).toHaveCount(0);
});

for (const genislik of [320, 390]) test(`${genislik} px: CRM sekmesinde yazı 14 px altına inmez ve sayfa yatay taşmaz`, async ({ page }) => {
  await page.setViewportSize({ width: genislik, height: 720 });
  await page.goto('politikalar/?proje=istoc&rol=crm');
  await expect(bolum(page).getByRole('link')).toHaveCount(2);
  const boyutlar = await bolum(page).locator('h2, p, a').evaluateAll((els) => els.map((el) => parseFloat(getComputedStyle(el).fontSize)));
  expect(Math.min(...boyutlar)).toBeGreaterThanOrEqual(14);
  for (const h of await bolum(page).getByRole('link').evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height))) expect(h).toBeGreaterThanOrEqual(44);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
