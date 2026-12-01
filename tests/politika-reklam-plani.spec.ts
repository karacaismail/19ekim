import { existsSync, readFileSync } from 'node:fs';
import { expect, test } from './fixtures/persona';
import { REKLAM_PLANI, reklamPlaniAdresi } from '../src/data/politikalar/reklamPlani';

/* Rehber sayfasında her rol sekmesinin altında "Reklam planı" bağlantısı vardır.
   Bağlantı Meta reklam planını yeni sekmede, o role ait kampanya ve reklam setiyle açar. */
const PROJELER = ['istoc', 'segika'] as const;
const SEKMELER = [
  { ad: 'Çözüm ortağı', rol: 'cozum' },
  { ad: 'Kadrolu uzman', rol: 'kadrolu' },
  { ad: 'Mevcut müşteri', rol: 'tavsiye' },
  { ad: 'Marka elçisi', rol: 'elci' },
  { ad: 'CRM masası', rol: 'crm' },
] as const;
const PLAN_DOSYASI: Record<string, string> = {
  'istoc-istihdam': 'istoc-istihdam.json', 'istoc-ortaklik': 'istoc-is-ortakligi.json',
  'segika-istihdam': 'segika-istihdam.json', 'segika-ortaklik': 'segika-is-ortakligi.json',
};

test('her sekmenin hedefi yayındaki planda gerçek bir kampanya ve reklam setidir', () => {
  expect(existsSync('public/meta-reklam/index.html')).toBe(true);
  for (const proje of PROJELER) for (const { rol } of SEKMELER) {
    const { kampanya, set } = REKLAM_PLANI[proje][rol];
    expect(kampanya.startsWith(`${proje}-`), `${proje}/${rol}`).toBe(true);
    const veri = JSON.parse(readFileSync(`public/meta-reklam/veri/${PLAN_DOSYASI[kampanya]}`, 'utf8'));
    expect(veri.kampanya.id).toBe(kampanya);
    expect(veri.reklamSetleri.map((s: { id: string }) => s.id), `${proje}/${rol}`).toContain(set);
  }
});

for (const proje of PROJELER) test(`${proje}: beş sekmenin her birinde reklam planı bağlantısı yeni sekmede doğru sete gider`, async ({ page }) => {
  await page.goto(`politikalar/?proje=${proje}&rol=cozum`);
  for (const s of SEKMELER) {
    await page.getByRole('tablist', { name: 'Çalışma rolü' }).getByRole('tab', { name: s.ad, exact: true }).click();
    const baglanti = page.getByRole('link', { name: /^Reklam planı/ });
    await expect(baglanti).toHaveCount(1);
    await expect(baglanti).toHaveAccessibleName('Reklam planı (yeni sekmede açılır)');
    await expect(baglanti).toHaveAttribute('href', `/19ekim/${reklamPlaniAdresi(proje, s.rol)}`);
    await expect(baglanti).toHaveAttribute('target', '_blank');
    await expect(baglanti).toHaveAttribute('rel', /noopener/);
    await expect(baglanti.locator('svg')).toHaveCount(1);
  }
});

test('bağlantıya tıklayınca plan yeni sekmede seçili setle açılır', async ({ page, context }) => {
  await page.goto('politikalar/?proje=istoc&rol=crm');
  const [yeni] = await Promise.all([context.waitForEvent('page'), page.getByRole('link', { name: /^Reklam planı/ }).click()]);
  await yeni.waitForLoadState();
  await expect(yeni.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(yeni.getByRole('tab', { selected: true })).toHaveAttribute('id', `sekme-${REKLAM_PLANI.istoc.crm.set}`);
});

for (const genislik of [320, 390]) test(`${genislik} px: reklam planı bağlantısı okunur, dokunulur ve sayfa taşmaz`, async ({ page }) => {
  await page.setViewportSize({ width: genislik, height: 720 });
  await page.goto('politikalar/?proje=segika&rol=kadrolu');
  const baglanti = page.getByRole('link', { name: /^Reklam planı/ });
  expect(parseFloat(await baglanti.evaluate((el) => getComputedStyle(el).fontSize))).toBeGreaterThanOrEqual(14);
  expect((await baglanti.boundingBox())!.height).toBeGreaterThanOrEqual(44);
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
