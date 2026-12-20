import { expect, test } from './fixtures/persona';
import { DEFAULT_PARAMS } from '../src/data/params';
import { CRM_EKI_AYLIK_EUR, MODELLER, UCRETSIZ_SINIRLAR, eur, paketKararlari } from '../src/data/gelirModelleri';

/**
 * Gelir modelleri (kullanıcı kararı 3 Kasım 2026, yeniden düzen 13 Kasım 2026): sayfa okurun sorularını sırayla cevaplar.
 *
 * 1. Kısa özet: istoc.com bugün nasıl gelir elde ediyor, bugün ne satılabilir, ne satılamaz?
 * 2. Bugünkü model: abonelik (üç paket, Kurumsal teklifle).
 * 3. Önce denenecek üç model.
 * 4. Bütün modeller hazırlık durumuna göre üç grupta: “Hazır”, “Yakında”, “Hazır değil”.
 * 5. Araştırma notu ve kısaltmalar en sonda.
 *
 * Kart kısa başlar: ad, hazırlık etiketi, nasıl çalıştığı ve örnek hesap. Kim öder, risk ve gerekenler açılan panelde
 * durur. Kart tıklanmaz, bu yüzden üzerine gelince zemini değişmez.
 */
const MODEL_SAYISI = 19;
const HAZIRLIK = ['Hazır', 'Yakında', 'Hazır değil'];
const BOLUMLER = ['kisa-ozet', 'bugunku-model', 'oncelik-onerisi', 'aday-modeller', 'arastirma-notu', 'kisaltmalar'];

async function ac(page: import('@playwright/test').Page, genislik = 1280) {
  await page.setViewportSize({ width: genislik, height: 900 });
  await page.goto('gelir-modelleri/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
}

for (const genislik of [320, 390, 1280]) {
  test(`gelir modelleri ${genislik} px: paketler, modeller, hazırlık etiketleri, taşma yok, metin ≥ 14 px`, async ({ page }) => {
    await ac(page, genislik);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Gelir modelleri');

    const paketler = page.locator('.gm-paket');
    await expect(paketler).toHaveCount(3);
    // Kullanıcı kararı 13 Kasım 2026 (5.3): paket adları istoc.com’daki gibidir.
    await expect(paketler.locator('.gm-paket-ad')).toHaveText(['Basic', 'Platinium', 'Enterprise']);
    await expect(paketler.nth(0)).toContainText('399 €');
    // Kullanıcı kararı 20 Aralık 2026 Pazar: yıllık peşin ödemede %15 indirim vardır. 399 € × 12 × 0,85 = 4.069,8 €.
    await expect(paketler.nth(0)).toContainText('4.069,8 €');
    await expect(paketler.nth(1)).toContainText('599 €');
    // 599 € × 12 × 0,85 = 6.109,8 €.
    await expect(paketler.nth(1)).toContainText('6.109,8 €');
    await expect(paketler.nth(2).locator('.gm-paket-fiyat')).toHaveText('Teklif');

    const modeller = page.locator('.gm-model');
    await expect(modeller).toHaveCount(MODEL_SAYISI);
    const etiketler = await modeller.locator('.gm-hazirlik').allInnerTexts();
    expect(etiketler).toHaveLength(MODEL_SAYISI);
    for (const e of etiketler) expect(HAZIRLIK).toContain(e.trim());
    await expect(page.locator('#model-ihracat .gm-hazirlik')).toHaveText('Hazır değil');
    // Örnek hesap her modelde var ve varsayım olduğu yazılı (söz değil).
    await expect(modeller.locator('.gm-ornek')).toHaveCount(MODEL_SAYISI);
    for (const t of await modeller.locator('.gm-ornek').allInnerTexts()) expect(t).toMatch(/varsayım/i);
    // Öncelik önerisi: üç model, ilgili kartlara bağlı.
    await expect(page.locator('.gm-oncelik-oge')).toHaveCount(3);

    const olcum = await page.evaluate(() => ({
      tasma: document.documentElement.scrollWidth - innerWidth,
      kucuk: [...document.querySelectorAll<HTMLElement>('.gm *')]
        .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && e.getClientRects().length)
        .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14 || Number(getComputedStyle(e).fontWeight) < 300)
        .map((e) => e.className || e.tagName),
      metin: document.querySelector<HTMLElement>('.gm')!.innerText,
    }));
    expect(olcum.tasma).toBeLessThanOrEqual(0);
    expect(olcum.kucuk).toEqual([]);
    // Yazım kuralı: açıklamalarda noktalı virgül ve uzun çizgi yok.
    expect(olcum.metin).not.toMatch(/[;—]/);
  });
}

test('gelir modelleri: bölümler okurun soru sırasıyla dizilir', async ({ page }) => {
  await ac(page);
  const sira = await page.locator('.gm > section[id]').evaluateAll((s) => s.map((x) => x.id));
  expect(sira).toEqual(BOLUMLER);
});

test('gelir modelleri: kısa özet bugün satılanı, bugün eklenebileni ve satılamayanı sayıyla söyler', async ({ page }) => {
  await ac(page);
  const ozet = page.locator('#kisa-ozet .gm-ozet-oge');
  await expect(ozet).toHaveCount(3);
  await expect(ozet.nth(0)).toHaveAttribute('data-durum', 'hazir');
  await expect(ozet.nth(0)).toContainText('abonelik');
  // 19 modelden 2’si hazır: kurulum ve CRM eki. Kalan 17 model bugün satılamaz. Bunların 9’u yakında, 8’i hazır değil.
  // Ürün fotoğrafı çekimi (Media11) 18 Aralık 2026 Cuma toplantı notuyla eklendi.
  // İşlem komisyonu çıktı, marka vitrini ve alıcı paketi girdi (kullanıcı kararları 13 Kasım 2026, 9.3, 9.4 ve 9.7).
  await expect(ozet.nth(1)).toContainText('2 ek hizmet bugün satılabilir');
  await expect(ozet.nth(2)).toContainText('17 model bugün satılamaz');
  await expect(ozet.nth(2)).toContainText('söz vermeyin');
  // Her özet maddesi ilgili bölüme götürür. Üçüncü madde iki gruba da bağlanır.
  await expect(ozet.nth(2).getByRole('link')).toHaveText(['Yakında gelecek modelleri görün', 'Hazır olmayan modelleri görün']);
  await ozet.nth(2).getByRole('link', { name: 'Yakında gelecek modelleri görün' }).click();
  await expect(page).toHaveURL(/#grup-yakinda$/);
  await expect(page.locator('#grup-yakinda')).toBeInViewport();
});

test('gelir modelleri: modeller hazırlık durumuna göre üç grupta ve her grup ne yapılacağını söyler', async ({ page }) => {
  await ac(page);
  const gruplar = page.locator('.gm-grup');
  await expect(gruplar).toHaveCount(3);
  expect(await gruplar.evaluateAll((g) => g.map((x) => x.getAttribute('data-durum')))).toEqual(['hazir', 'yakinda', 'hazir-degil']);
  const sayilar: number[] = [];
  for (const [i, ad] of HAZIRLIK.entries()) {
    const grup = gruplar.nth(i);
    await expect(grup.getByRole('heading', { level: 3 })).toContainText(ad);
    const etiketler = await grup.locator('.gm-model .gm-hazirlik').allInnerTexts();
    expect(etiketler.length).toBeGreaterThan(0);
    for (const e of etiketler) expect(e.trim()).toBe(ad);
    sayilar.push(etiketler.length);
  }
  expect(sayilar.reduce((a, b) => a + b, 0)).toBe(MODEL_SAYISI);
  await expect(gruplar.nth(2).locator('.gm-grup-eylem')).toContainText('söz vermeyin');
  await expect(page.locator('#grup-hazir-degil #model-ihracat')).toHaveCount(1);
  // Grup bağlantıları sayıyı gösterir.
  const gecis = page.getByRole('navigation', { name: 'Hazırlık grupları' });
  await expect(gecis.getByRole('link')).toHaveText(sayilar.map((n, i) => `${HAZIRLIK[i]} (${n})`));
});

test('gelir modelleri: kart kısa başlar, ayrıntılar düğmeyle açılır ve kapanır', async ({ page }) => {
  await ac(page, 390);
  const kart = page.locator('#model-guvenli-odeme');
  const dugme = kart.getByRole('button', { name: 'Kimin ödediğini ve riskleri görün' });
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
  await expect(kart.locator('.gm-bilgi')).toBeHidden();
  await dugme.click();
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  const bilgi = kart.locator('.gm-bilgi');
  await expect(bilgi).toBeVisible();
  await expect(bilgi.locator('dt')).toHaveText(['Kim öder?', 'istoc.com’a uyar mı?', 'Risk', 'Başlamak için ne gerekir?']);
  await dugme.click();
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
  await expect(bilgi).toBeHidden();
});

test('gelir modelleri: kart adı h4 başlıktır, ayrıntı düğmesi modelin adını söyler ve klavyeyle çalışır', async ({ page, browserName }) => {
  test.skip(browserName === 'webkit', 'not_run: Playwright WebKit Tab ile düğmelere odak vermez');
  await ac(page);
  await expect(page.locator('.gm-model h4.gm-model-ad')).toHaveCount(MODEL_SAYISI);
  const kart = page.locator('#model-rfq');
  const dugme = kart.getByRole('button', { name: /^Kimin ödediğini ve riskleri görün/ });
  await expect(dugme).toHaveAccessibleName('Kimin ödediğini ve riskleri görün: Talep toplama ve teklif talebi ücreti');
  // Görünür odak yalnız Tab ile açılır: önceki öğeden Tab ile gelinir.
  await dugme.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  await expect(dugme).toBeFocused();
  await expect(page.locator('html')).toHaveAttribute('data-focus-mode', 'keyboard');
  const stil = await dugme.evaluate((e) => ({ odak: e.matches(':focus-visible'), cizgi: getComputedStyle(e).textDecorationLine, halka: getComputedStyle(e).outlineStyle }));
  expect(stil).toEqual({ odak: true, cizgi: 'underline', halka: 'none' });
  await page.keyboard.press('Enter');
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  await expect(kart.locator('.gm-bilgi')).toBeVisible();
  await page.keyboard.press('Space');
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
});

test('gelir modelleri: tıklanmayan kartın zemini fareyle değişmez', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await ac(page);
  const kart = page.locator('#model-sponsorlu-urun');
  await kart.scrollIntoViewIfNeeded();
  const zemin = () => kart.evaluate((e) => getComputedStyle(e).backgroundColor);
  const once = await zemin();
  await kart.locator('.gm-nasil').hover();
  expect(await zemin()).toBe(once);
});

test('gelir modelleri: öncelik bağlantısı ilgili modele gider', async ({ page }) => {
  await ac(page);
  await page.locator('.gm-oncelik-oge').first().getByRole('link', { name: 'Kurulum ve eğitim hizmeti' }).click();
  await expect(page).toHaveURL(/#model-kurulum-egitim$/);
  await expect(page.locator('#model-kurulum-egitim')).toBeInViewport();
});

test('gelir modelleri: Pazarlama menüsünde Fiyatlandırma’dan sonra', async ({ page }) => {
  await ac(page);
  await page.getByRole('button', { name: 'Pazarlama' }).click();
  const menu = page.getByRole('menu', { name: 'Pazarlama' });
  // Sıra (kullanıcı kararları 2026-11-12): Değer önerisi → Hizmetler → Fiyatlandırma → Gelir modelleri → Küresel pazaryerleri.
  // Fiyatlandırma ile Gelir modelleri arasında Paket ayrıntıları (18 Aralık 2026) ve Fiyatlandırma gerekçesi (8 Aralık 2026) durur.
  // Oyunlaştırma (2026-11-04) bunlardan sonra gelir.
  await expect(menu).toBeVisible();
  const ogeler = await menu.getByRole('menuitem').allInnerTexts();
  expect(ogeler.indexOf('Gelir modelleri')).toBe(ogeler.findIndex((t) => t.startsWith('Fiyatlandırma gerekçesi')) + 1);
  await expect(menu.getByRole('menuitem', { name: 'Gelir modelleri' })).toHaveAttribute('aria-current', 'page');
});

/**
 * Kullanıcı kararları 13 Kasım 2026 (fiyat tablosu ve gelir önerisi): paket kararları bugünkü paketlerden ayrı bir listede
 * durur. Bugünkü üç paket değişmez. Her kararın yanında işi kimin yapacağı yazar. Ücretsiz paketin sınırları listelenir.
 */
test('gelir modelleri: 13 Kasım 2026 paket kararları bugünkü paketlerden ayrı, durumu ve sınırlarıyla görünür', async ({ page }) => {
  await ac(page, 390);
  await expect(page.locator('.gm-paket')).toHaveCount(3);
  const kararlar = paketKararlari(DEFAULT_PARAMS);
  await expect(page.locator('#bugunku-model .gm-karar')).toHaveCount(kararlar.length);
  await expect(page.locator('#bugunku-model .gm-kararlar')).toContainText('13 Kasım 2026');
  const ucretsiz = page.locator('#karar-ucretsiz');
  await expect(ucretsiz.locator('.gm-karar-durum')).toHaveText('Yazılım işi gerekir');
  await expect(ucretsiz.locator('.gm-sinirlar dt')).toHaveText(UCRETSIZ_SINIRLAR.map((s) => s.ad));
  await expect(ucretsiz.locator('.gm-sinirlar dd')).toHaveText(UCRETSIZ_SINIRLAR.map((s) => s.deger));
  await expect(ucretsiz).toContainText('Esnafa tarih vermeyin');
  const crm = page.locator('#karar-crm-eki');
  await expect(crm.locator('.gm-karar-durum')).toHaveText('Yönetici ayarı yeter');
  await expect(crm).toContainText(eur(CRM_EKI_AYLIK_EUR));
  // Yıllık peşin CRM eki: 99 € × 12 × 0,85 = 1.009,8 € (kullanıcı kararı 20 Aralık 2026 Pazar).
  await expect(crm).toContainText('1.009,8 €');
  // Bölüm açıklaması yıllık peşin ödemedeki indirimi söyler. Eski “10 aylık ücret” kuralı geçmez.
  await expect(page.locator('#bugunku-model')).toContainText('Yıllık peşin ödemede %15 indirim vardır.');
  await expect(page.locator('#bugunku-model')).not.toContainText(/10 ayın ücreti|aylık ücrete eşittir/);
  await expect(page.locator('#karar-teklif-yaniti')).toContainText('Platinium paket de teklif isteğine yanıt verecek');
  await expect(page.locator('#karar-komisyon .gm-karar-durum')).toHaveText('Değişiklik yok');
  await expect(page.locator('#karar-komisyon')).toContainText('Satıştan komisyon alınmayacak');
  await expect(page.locator('#karar-alici-paketi .gm-karar-durum')).toHaveText('Yazılım işi gerekir');
  // Eski paket adları sayfada geçmez.
  await expect(page.locator('.gm')).not.toContainText(/\b(Standart|Pro|Kurumsal) paket/);
  await expect(page.locator('#karar-varyant .gm-karar-durum')).toHaveText('Değişiklik yok');
  // Tablodaki karşılıksız satırlar Hizmetler sayfasında işaretlidir. Karar o tabloya bağlanır.
  await expect(page.locator('#karar-tablo a')).toHaveAttribute('href', /\/services\/#karsilastirma$/);
});

test('gelir modelleri: onaylanan ilk fiyat kartta örnek hesaptan önce görünür', async ({ page }) => {
  await ac(page);
  const fiyatli = MODELLER.filter((m) => m.fiyat);
  expect(fiyatli.map((m) => m.id).sort()).toEqual(['crm-eki', 'dogrulanmis-tedarikci', 'eklentiler', 'kategori-vitrini', 'kurulum-egitim', 'rfq', 'sponsorlu-urun']);
  await expect(page.locator('.gm-model .gm-fiyat')).toHaveCount(fiyatli.length);
  await expect(page.locator('#model-kurulum-egitim .gm-fiyat dd')).toHaveText('Bir kez 150 €');
  await expect(page.locator('#model-dogrulanmis-tedarikci .gm-fiyat dd')).toHaveText('Yılda 150 €');
  await expect(page.locator('#model-eklentiler .gm-fiyat dd')).toHaveText('Her ek için ayda 30 €');
  await expect(page.locator('#model-kategori-vitrini .gm-fiyat dd')).toHaveText('Vitrin başına ayda 150 €');
  await expect(page.locator('#model-sponsorlu-urun .gm-fiyat dd')).toHaveText('Ayda 50 €');
  await expect(page.locator('#model-rfq .gm-fiyat dd')).toHaveText('Her istek için 5 €');
  await expect(page.locator('#model-crm-eki .gm-fiyat dd')).toHaveText(`Ayda ${eur(CRM_EKI_AYLIK_EUR)}`);
  // Fiyat, açıklamadan sonra ve örnek hesaptan önce gelir.
  const sira = await page.locator('#model-kurulum-egitim').evaluate((li) => [...li.children].map((c) => c.className.split(' ')[0]));
  expect(sira.indexOf('gm-fiyat')).toBeGreaterThan(sira.indexOf('gm-nasil'));
  expect(sira.indexOf('gm-fiyat')).toBeLessThan(sira.indexOf('gm-ornek'));
  await expect(page.locator('#aday-modeller .gm-araclar')).toContainText('İlk fiyatlar 13 Kasım 2026');
});

test('gelir modelleri: CRM eki hazır, marka hakları yakında, alıcı paketi hazır değil, işlem komisyonu yok', async ({ page }) => {
  await ac(page);
  await expect(page.locator('#grup-hazir #model-crm-eki .gm-hazirlik')).toHaveText('Hazır');
  // Kullanıcı kararı 13 Kasım 2026 (9.1, 9.2): öncelik yalnız onaylı markaya satılır ve marka sahibine verilir.
  await expect(page.locator('#grup-yakinda #model-marka-sahibi .gm-hazirlik')).toHaveText('Yakında');
  await expect(page.locator('#model-marka-sahibi .gm-model-ad')).toHaveText('Marka sahibi önceliği');
  await expect(page.locator('#model-marka-sahibi')).toContainText('onaylı');
  await expect(page.locator('#model-yetkili-satici')).toHaveCount(0);
  await expect(page.locator('.gm')).not.toContainText(/buybox|yetkili satıcı/i);
  // 9.3: marka kendi vitrininde ürün seçer. Bu ayrı ve ücretli bir haktır.
  await expect(page.locator('#grup-yakinda #model-marka-vitrini .gm-hazirlik')).toHaveText('Yakında');
  // 9.4: alıcı paketi ileri tarihli bir gelir modelidir.
  await expect(page.locator('#grup-hazir-degil #model-alici-paketi .gm-hazirlik')).toHaveText('Hazır değil');
  // 9.7: satıştan komisyon alınmaz. İşlem komisyonu modeli sayfada yoktur.
  await expect(page.locator('#model-islem-komisyonu')).toHaveCount(0);
  await expect(page.locator('#oncelik-onerisi .gm-not')).toContainText('Satıştan komisyon alınmayacak');
  const kart = page.locator('#model-sponsorlu-urun');
  await kart.getByRole('button', { name: /^Kimin ödediğini ve riskleri görün/ }).click();
  await expect(kart.locator('.gm-bilgi')).toContainText('yalnız İstoç çalışanı');
});
