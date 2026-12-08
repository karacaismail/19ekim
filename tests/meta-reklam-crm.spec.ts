import { expect, test } from './fixtures/persona';

/* İki CRM setinde ölçüm, deneme planı, yayın öncesi işler ve form kuralları görünür.
   Reklam metni işin yalnız veri girişi olmadığını söyler. */
const SETLER = [
  { adres: 'meta-reklam/#k=segika-istihdam&s=crm-cagri', set: 'crm-cagri' },
  { adres: 'meta-reklam/#k=istoc-istihdam&s=crm-masasi', set: 'crm-masasi' },
];

for (const { adres, set } of SETLER) test(`${set}: ölçüm, deneme, yayın öncesi işler ve form kuralları görünür`, async ({ page }) => {
  await page.goto(adres);
  await expect(page.getByRole('tab', { selected: true })).toHaveAttribute('id', `sekme-${set}`);
  const panel = page.getByRole('tabpanel');
  const olcum = panel.getByRole('region', { name: 'Ölçüm ve deneme planı' });
  await expect(olcum).toBeVisible();
  await expect(olcum).toContainText('uygun başvuru başına maliyettir');
  await expect(olcum).toContainText('Hesaplanamadı');
  await expect(olcum.getByRole('list', { name: 'Karar kuralları' }).getByRole('listitem')).toHaveCount(5);
  await expect(olcum.getByRole('list', { name: 'Deneme takvimi' }).getByRole('listitem')).toHaveCount(3);
  const isler = olcum.getByRole('list', { name: 'Yayından önce bitecek işler' }).getByRole('listitem');
  expect(await isler.count()).toBeGreaterThanOrEqual(8);
  await expect(isler.first()).toContainText('Sorumlu:');

  await expect(panel).toContainText('Telesales');
  await expect(panel).toContainText('Türkiye hesabındaki en küçük yarıçap');

  const reklamlar = page.locator('#reklamlar');
  await expect(reklamlar.locator('.oz-metin').first()).toContainText('Bu iş yalnız veri girişi değildir.');
  const form = reklamlar.locator('.form').first();
  await expect(form).toContainText('Bu görevin hangi işine daha yakınsınız?');
  await expect(form).toContainText('tek yön ulaşımınız');
  await expect(form).toContainText('Sizi hangi saatte arayabiliriz?');
  await expect(form.getByRole('list', { name: 'Formda sormayın' }).getByRole('listitem')).toHaveCount(8);
});

test('CRM dışındaki setlerde ölçüm bölümü çıkmaz', async ({ page }) => {
  await page.goto('meta-reklam/#k=istoc-istihdam&s=saha-emlak');
  await expect(page.getByRole('tab', { selected: true })).toHaveAttribute('id', 'sekme-saha-emlak');
  await expect(page.getByRole('region', { name: 'Ölçüm ve deneme planı' })).toHaveCount(0);
});

test('320 px: CRM ölçüm bölümü sayfayı taşırmaz, yazı en az 14 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('meta-reklam/#k=segika-istihdam&s=crm-cagri');
  const olcum = page.getByRole('region', { name: 'Ölçüm ve deneme planı' });
  await olcum.scrollIntoViewIfNeeded();
  const enKucuk = await olcum.evaluate((el) => Math.min(...[...el.querySelectorAll('*')].filter((x) => x.textContent?.trim()).map((x) => parseFloat(getComputedStyle(x).fontSize))));
  expect(enKucuk).toBeGreaterThanOrEqual(14);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
