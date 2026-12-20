import { expect, test, type Locator, type Page } from './fixtures/persona';
import {
  BASLANGIC,
  DEGER_GRUPLARI,
  DEGER_HAZIRLIK_ADI,
  DEGER_SATIRLARI,
  DEGER_TABLOSU_NOTU,
  PAKET_KARTLARI,
  SEVIYE_ADI,
  SOZ_VERILIR,
  SUNUM_ILKELERI,
  UCRETLI_PAKETLER,
  hucreHazirligi,
  paketAdi,
  type DegerHazirlik,
  type DegerSatiri,
  type UcretliPaketId,
} from '../src/data/paketDegeri';
import { YAZILIM_DURUMU } from '../src/data/hizmetler';
import { KAPSAM } from '../src/data/fiyatlandirma';

/**
 * Paket değer tablosu (kullanıcı isteği 7 Aralık 2026 Pazartesi, `/pricing/#deger`). Testler ortak DOM sözleşmesine
 * dayanır (`docs/fiyat-tablosu-sozlesmesi.md`): üç ücretli paket kartı, Ücretsiz şeridi, grup başına bir değer tablosu,
 * satır başlığında nedensellik ipucu, öne çıkan hücrede paket ipucu. Sunum ilkeleri gerekçe sayfasındadır (8 Aralık 2026).
 * Veri testleri tarayıcı açmaz. Sayfa testleri 1280×900 ve dar ekranda 390×844 ölçüsünde çalışır.
 */

/* ---------- Yardımcılar ---------- */

/** Nesnedeki bütün metinler, yoluyla birlikte: kural ihlali yoluyla raporlanır. */
function metinler(x: unknown, yol: string): [string, string][] {
  if (typeof x === 'string') return [[yol, x]];
  if (Array.isArray(x)) return x.flatMap((v, i) => metinler(v, `${yol}[${i}]`));
  if (x && typeof x === 'object') return Object.entries(x).flatMap(([k, v]) => metinler(v, `${yol}.${k}`));
  return [];
}

/** Cümle sayısı: nokta, soru ya da ünlem işaretinden sonra boşluk ya da metin sonu. */
const cumleSayisi = (metin: string) => (metin.match(/[.!?](?=\s|$)/g) ?? []).length;

const hucreler = (p: UcretliPaketId) => DEGER_SATIRLARI.map((s) => s.hucre[p]);
const toplamSeviye = (p: UcretliPaketId) => hucreler(p).reduce((t, h) => t + h.seviye, 0);
const vurguSayisi = (p: UcretliPaketId) => hucreler(p).filter((h) => h.vurgu).length;
const satir = (id: string) => DEGER_SATIRLARI.find((s) => s.id === id);
const grubu = (s: DegerSatiri) => DEGER_GRUPLARI.find((g) => g.satirlar.includes(s))!;

/** Değer tablosu Paket ayrıntıları sayfasındadır, paket kartları Fiyatlandırma sayfasındadır (18 Aralık 2026 Cuma notu). */
async function ac(page: Page, genislik = 1280, yukseklik = 900, yol = 'paket-ayrintilari/') {
  await page.setViewportSize({ width: genislik, height: yukseklik });
  await page.goto(yol);
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
}

/** Açık ipucu paneli. Kapalı panel DOM’da kalsa bile görünür değildir. */
const acikPanel = (page: Page) => page.locator('.pz-ipucu-panel:visible');

/** Açık panelde 14 px altı ya da 300 altı ağırlıkta metin taşıyan öğeler. */
const paneldeKucukMetin = (panel: Locator) =>
  panel.evaluate((kok) =>
    [kok, ...kok.querySelectorAll<HTMLElement>('*')]
      .filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent!.trim()) && e.getClientRects().length)
      .filter((e) => parseFloat(getComputedStyle(e).fontSize) < 14 || Number(getComputedStyle(e).fontWeight) < 300)
      .map((e) => `${e.className || e.tagName}: ${getComputedStyle(e).fontSize}`),
  );

/* ---------- Veri ---------- */

test.describe('paket değeri verisi', () => {
  // Veri testleri tarayıcıdan bağımsızdır: yalnız Chromium projesinde bir kez çalışır.
  test.skip(({ browserName }) => browserName !== 'chromium', 'Veri testi tarayıcı gerektirmez.');
  test('veri: her satırın nedeni en az iki cümle, dayanağında yazar, eser ve ilke var', () => {
    const eksik = DEGER_SATIRLARI.filter(
      (s) => cumleSayisi(s.neden) < 2 || !s.dayanak?.yazar?.trim() || !s.dayanak?.eser?.trim() || !s.dayanak?.ilke?.trim(),
    ).map((s) => s.id);
    expect(eksik).toEqual([]);
    // Satır kimliği tektir: ipucu ve kart maddeleri kimlikle eşlenir.
    expect(new Set(DEGER_SATIRLARI.map((s) => s.id)).size).toBe(DEGER_SATIRLARI.length);
    expect(new Set(DEGER_GRUPLARI.map((g) => g.id)).size).toBe(DEGER_GRUPLARI.length);
  });

  test('veri: metinde noktalı virgül, uzun çizgi, euro tutarı ve eski paket adı yok', () => {
    const butun = [
      ...metinler(DEGER_GRUPLARI, 'DEGER_GRUPLARI'),
      ...metinler(PAKET_KARTLARI, 'PAKET_KARTLARI'),
      ...metinler(SUNUM_ILKELERI, 'SUNUM_ILKELERI'),
      ...metinler(BASLANGIC, 'BASLANGIC'),
      ...metinler(DEGER_TABLOSU_NOTU, 'DEGER_TABLOSU_NOTU'),
    ];
    expect(butun.length).toBeGreaterThan(100);
    // Fiyat bu veride yazılmaz (indirim yasağı, 2026-11-10). Paket adları istoc.com’daki adlardır (13 Kasım 2026).
    const yasak = /;|—|\d\s?€|Platinum|Standart paket|Kurumsal paket|Pro paket/;
    const ihlal = butun.filter(([, m]) => yasak.test(m)).map(([yol, m]) => `${yol}: ${m.match(yasak)![0]}`);
    expect(ihlal).toEqual([]);
  });

  test('veri: kartlarda öne çıkan her satır değer tablosunda var', () => {
    for (const p of UCRETLI_PAKETLER) {
      const k = PAKET_KARTLARI[p];
      expect(k.oneCikanlar.length, p).toBeGreaterThan(0);
      expect(k.oneCikanlar.filter((id) => !satir(id)), p).toEqual([]);
      expect(new Set(k.oneCikanlar).size, p).toBe(k.oneCikanlar.length);
    }
    expect(UCRETLI_PAKETLER.map((p) => PAKET_KARTLARI[p].seviye)).toEqual([1, 2, 3]);
  });

  test('veri: canlı özelliği hazır olmayan satır hazır yazılmaz (YAZILIM_DURUMU)', () => {
    const kacak: Set<DegerHazirlik> = new Set(['hazir-degil', 'yakinda']);
    const hucredeIsaretVar = (s: DegerSatiri) => UCRETLI_PAKETLER.some((p) => s.hucre[p].hazirlik && kacak.has(s.hucre[p].hazirlik!));
    const hazirDegilIhlali: string[] = [];
    const yakindaIhlali: string[] = [];
    for (const s of DEGER_SATIRLARI.filter((x) => x.canli?.length)) {
      const durumlar = s.canli!.map((a) => YAZILIM_DURUMU[a]?.durum);
      // Kod incelemesinde çalışmayan özelliğe dayanan satır söz verilir yazılmaz, ya da eksik hücre işaretlenir.
      if (durumlar.includes('hazir-degil') && ['hazir', 'ayar'].includes(s.hazirlik) && !hucredeIsaretVar(s)) hazirDegilIhlali.push(s.id);
      // Bir kısmı çalışan özelliğe dayanan satır “Bugün çalışır” yazılmaz, ya da eksik hücre işaretlenir.
      if (durumlar.includes('yakinda') && s.hazirlik === 'hazir' && !hucredeIsaretVar(s)) yakindaIhlali.push(s.id);
    }
    expect(hazirDegilIhlali, 'hazir-degil anahtarı olan satırlar').toEqual([]);
    expect(yakindaIhlali, 'yakinda anahtarı olan satırlar').toEqual([]);
  });

  test('veri: ipuçlu (lider) hücre söz verilebilir hazırlıktadır', () => {
    // Paketin seçilme nedeni olarak öne çıkan özellik hazır olmayan bir özellik olamaz (SOZ_VERILIR).
    const ihlal = DEGER_SATIRLARI.flatMap((s) =>
      UCRETLI_PAKETLER.filter((p) => s.hucre[p].vurgu && !SOZ_VERILIR.includes(hucreHazirligi(s, p))).map((p) => `${s.id}.${p}: ${hucreHazirligi(s, p)}`),
    );
    expect(ihlal).toEqual([]);
  });

  test('veri: değer paketlere dengeli dağılır, Platinium öne çıkar', () => {
    // Platinium toplamda Basic’ten çok değer verir.
    expect(toplamSeviye('pro')).toBeGreaterThan(toplamSeviye('standart'));
    // Basic de boş bir basamak değildir: en az altı satırda güçlü ya da tam seviyededir.
    expect(hucreler('standart').filter((h) => h.seviye >= 2).length).toBeGreaterThanOrEqual(6);
    // Her ücretli paketin en az üç lider özelliği (ipuçlu hücresi) vardır. En çok ipucu Platinium’dadır.
    for (const p of UCRETLI_PAKETLER) expect(vurguSayisi(p), p).toBeGreaterThanOrEqual(3);
    expect(vurguSayisi('pro')).toBeGreaterThanOrEqual(Math.max(...UCRETLI_PAKETLER.map(vurguSayisi)));
    expect(vurguSayisi('pro')).toBeGreaterThan(vurguSayisi('kurumsal'));
    expect(vurguSayisi('pro')).toBeGreaterThanOrEqual(vurguSayisi('standart'));
    // “Neden Platinium?” yalnız öne çıkan kartta yazar.
    expect(PAKET_KARTLARI.pro.nedenler?.length ?? 0).toBeGreaterThan(0);
    expect(PAKET_KARTLARI.standart.nedenler).toBeUndefined();
    expect(PAKET_KARTLARI.kurumsal.nedenler).toBeUndefined();
  });

});

/* ---------- Sayfa: paket kartları ---------- */

test('paket değeri: Ücretsiz şerit, üç kart, Platinium ortada ve önerimiz', async ({ page }) => {
  await ac(page, 1280, 900, 'pricing/');
  const ucretsiz = page.locator('#paketler #oneri-ucretsiz.pz-baslangic');
  await expect(ucretsiz).toHaveCount(1);
  await expect(ucretsiz.locator('.pz-paket-ad')).toHaveText('Ücretsiz');
  await expect(ucretsiz.locator('.pz-paket-tutar')).toHaveText('0 €');
  await expect(ucretsiz).toContainText(BASLANGIC.metin);

  const liste = page.locator('#paketler ul.pz-paketler');
  await expect(liste).toHaveAttribute('data-sayi', '3');
  await expect(liste.locator(':scope > li.pz-paket')).toHaveCount(3);
  // Merkez sahne etkisi: Platinium ortadadır, yükseltilmiş yüzeyde durur ve “Önerimiz” yazar.
  await expect(liste.locator(':scope > li:nth-child(2)')).toHaveAttribute('id', 'oneri-pro');
  const pro = page.locator('#oneri-pro');
  await expect(pro).toHaveAttribute('data-one', /.*/);
  await expect(pro).toHaveAttribute('data-edge', 'top');
  await expect(pro.locator('.pz-one-cip')).toHaveText('Önerimiz');
  await expect(pro).toContainText('Önerimiz');
  await expect(page.locator('#paketler [data-one]')).toHaveCount(1);
  await expect(page.locator('#paketler .pz-one-cip')).toHaveCount(1);

  for (const p of UCRETLI_PAKETLER) {
    const k = PAKET_KARTLARI[p];
    const kart = page.locator(`#oneri-${p}`);
    await expect(kart, p).toHaveClass(/\bpz-paket\b/);
    await expect(kart).toHaveAttribute('data-seviye', String(k.seviye));
    await expect(kart.locator('.pz-paket-seviye')).toContainText(`Seviye ${k.seviye}`);
    await expect(kart.locator('.pz-paket-seviye')).toContainText(k.seviyeAdi);
    await expect(kart.locator('.pz-paket-ad')).toHaveText(paketAdi(p));
    await expect(kart.locator('.pz-paket-baslik')).toHaveText(k.baslik);
    await expect(kart.locator('.pz-paket-is')).toContainText(k.is);
    // Kart maddeleri değer tablosundaki hücre metnidir. Söz verilemeyen hücre hazırlık hapıyla işaretlenir.
    const maddeler = kart.locator('ul.pz-paket-maddeler > li');
    await expect(maddeler).toHaveCount(k.oneCikanlar.length);
    for (const [i, id] of k.oneCikanlar.entries()) {
      const s = satir(id)!;
      const madde = maddeler.nth(i);
      await expect(madde, `${p} ${id}`).toContainText(s.hucre[p].metin);
      const hz = hucreHazirligi(s, p);
      const cip = madde.locator('.chip[data-hazirlik]');
      if (hz === 'hazir') await expect(cip, `${p} ${id}`).toHaveCount(0);
      else {
        await expect(cip, `${p} ${id}`).toHaveAttribute('data-hazirlik', hz);
        await expect(cip).toHaveText(DEGER_HAZIRLIK_ADI[hz]);
      }
    }
    const ekip = kart.locator('.pz-paket-ekip');
    await expect(ekip).toContainText('Ekibimiz sizin için');
    for (const e of k.ekip) await expect(ekip).toContainText(e);
    await expect(kart.locator('.pz-paket-nedenler')).toHaveCount(k.nedenler ? 1 : 0);
    if (k.nedenler) {
      await expect(kart.locator('.pz-paket-nedenler')).toContainText('Neden Platinium?');
      for (const n of k.nedenler) await expect(kart.locator('.pz-paket-nedenler')).toContainText(n);
    }
    await expect(kart.locator('.pz-paket-gecis')).toHaveCount(1);
  }
});

/** Kullanıcı isteği 7 Aralık 2026 Pazartesi: kapsam tablosunun her satırı fiyat tablosunda bir satırla karşılanır. */
test('paket değeri veri: kapsam tablosunun her satırı fiyat tablosunun içindedir', () => {
  const karsilanan = new Set(DEGER_SATIRLARI.flatMap((s) => s.kapsam ?? []));
  const eksik = KAPSAM.flatMap((g) => g.satirlar).map((s) => s.id).filter((id) => !karsilanan.has(id));
  expect(eksik).toEqual([]);
});

/**
 * Kullanıcı istekleri 7 ve 8 Aralık 2026: sayfada yalnız fiyat tablosu durur. Paket kartları ve değer tablosu (ek modüller
 * dahil) başlıksız gelir, karar soruları fiyat tablosunun bitiminde, en alttadır. Gerekçe `/gerekce/` sayfasındadır.
 */
test('paket değeri: bölüm sırası sözleşmeye uyar, sayfa paketlerle başlar, karar soruları sayfada yok', async ({ page }) => {
  await ac(page, 1280, 900, 'pricing/');
  expect(await page.evaluate(() => document.querySelector('.pz-sayfa')!.firstElementChild!.id)).toBe('paketler');
  await expect(page.locator('#paketler .section-head')).toHaveCount(0);
  await expect(page.locator('.pz-giris')).toHaveCount(0);
  await expect(page.locator('#kararlar')).toHaveCount(0);
  await expect(page.locator('#deger')).toHaveCount(0);
  // Değer tablosu ve ek modüller Paket ayrıntıları sayfasındadır.
  await ac(page);
  expect(await page.evaluate(() => document.querySelector('.pz-sayfa')!.firstElementChild!.id)).toBe('deger');
  await expect(page.locator('#deger .section-head')).toHaveCount(0);
  await expect(page.locator('#kararlar')).toHaveCount(0);
  const sira = ['deger', 'deger-ek-moduller'];
  const dogru = await page.evaluate((ids) => {
    const els = ids.map((id) => document.getElementById(id));
    if (els.some((e) => !e)) return ids.filter((_, i) => !els[i]);
    return els.every((e, i) => i === 0 || els[i - 1]!.compareDocumentPosition(e!) & Node.DOCUMENT_POSITION_FOLLOWING) ? [] : ['sıra'];
  }, sira);
  expect(dogru).toEqual([]);
});

/* ---------- Sayfa: değer tablosu ---------- */

test('paket değeri 1280×900: gruplar, satır ipuçları, hücre ipuçları, seviyeler ve durum hapları', async ({ page }) => {
  await ac(page);
  const deger = page.locator('#deger');
  await expect(deger.locator('.pz-deger-grup')).toHaveCount(DEGER_GRUPLARI.length);
  await expect(deger.locator('.pz-notlar')).toHaveCount(0);
  await expect(deger.locator('.pz-ipucu-dugme[data-tur="neden"]')).toHaveCount(DEGER_SATIRLARI.length);
  const vurgulu = DEGER_SATIRLARI.flatMap((s) => UCRETLI_PAKETLER.filter((p) => s.hucre[p].vurgu));
  await expect(deger.locator('.pz-ipucu-dugme[data-tur="vurgu"]')).toHaveCount(vurgulu.length);

  for (const g of DEGER_GRUPLARI) {
    const grup = page.locator(`#deger-grup-${g.id}.pz-deger-grup`);
    await expect(grup.locator('.pz-deger-grup-ust'), g.id).toContainText(g.ad);
    await expect(grup.locator('.pz-deger-soz')).toContainText(g.soz);
    await expect(grup.locator('.table-block')).toHaveAttribute('data-kabuk', 'tablo');
    // Sütun başlıkları: paket adı ve seviyesi. Platinium üçüncü sütundadır (öne çıkan sütun).
    const basliklar = grup.locator('thead .pz-sutun-baslik');
    await expect(basliklar).toHaveCount(3);
    for (const [i, p] of UCRETLI_PAKETLER.entries()) {
      await expect(basliklar.nth(i)).toContainText(paketAdi(p));
      await expect(basliklar.nth(i)).toContainText(`Seviye ${PAKET_KARTLARI[p].seviye}`);
    }
    await expect(grup.locator('thead th:nth-child(3)')).toContainText(paketAdi('pro'));
    await expect(grup.locator('thead th')).toContainText(['Durum']);

    const olcum = await grup.locator('tbody tr').evaluateAll((trs) =>
      trs.map((tr) => ({
        ad: tr.querySelector('th')?.textContent ?? '',
        seviye: [...tr.querySelectorAll<HTMLElement>('.pz-deger-hucre')].map((h) => [h.dataset.seviye, h.querySelector<HTMLElement>('.pz-seviye')?.dataset.seviye, h.querySelector('.pz-seviye-ad')?.textContent?.trim()]),
        // Durum sütunu değer hücresi taşımayan hücredir.
        durum: [...tr.querySelectorAll<HTMLElement>('td')].filter((td) => !td.querySelector('.pz-deger-hucre')).map((td) => {
          const cip = td.querySelector<HTMLElement>('.chip[data-hazirlik]');
          return [cip?.dataset.hazirlik, cip?.textContent?.trim()];
        }),
      })),
    );
    expect(olcum.map((o) => o.durum), g.id).toEqual(g.satirlar.map((s) => [[s.hazirlik, DEGER_HAZIRLIK_ADI[s.hazirlik]]]));
    expect(olcum.map((o) => o.seviye), g.id).toEqual(
      g.satirlar.map((s) => UCRETLI_PAKETLER.map((p) => [String(s.hucre[p].seviye), String(s.hucre[p].seviye), SEVIYE_ADI[s.hucre[p].seviye]])),
    );
    for (const [i, s] of g.satirlar.entries()) expect(olcum[i].ad, s.id).toContain(s.ad);
  }

  // Satır ipucunun erişilebilir adı satırın adıdır. Hücre ipucu paketi de söyler.
  const s = DEGER_SATIRLARI[0];
  await expect(deger.getByRole('button', { name: `${s.ad}: neden önemli`, exact: true })).toHaveCount(1);
  const vs = DEGER_SATIRLARI.find((x) => x.hucre.pro.vurgu)!;
  await expect(deger.getByRole('button', { name: `${paketAdi('pro')}, ${vs.ad}: bu pakette neden önemli`, exact: true })).toHaveCount(1);
});

test('paket değeri 1280×900: Platinium sütunu ayırt edici zeminle çizilir', async ({ page }) => {
  await ac(page);
  const zemin = (secici: string) =>
    page.locator(`#deger-grup-${DEGER_GRUPLARI[0].id} ${secici}`).first().evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await zemin('thead th:nth-child(3)')).not.toBe(await zemin('thead th:nth-child(2)'));
  expect(await zemin('tbody tr :is(th, td):nth-child(3)')).not.toBe(await zemin('tbody tr :is(th, td):nth-child(2)'));
});

test('paket değeri: hazırlık lejantı yok, seviye lejantı dört seviye, sunum ilkeleri gerekçe sayfasında', async ({ page }) => {
  await ac(page);
  // Kullanıcı isteği 8 Aralık 2026 Salı: hazırlık lejantı ve tablo notu sayfadan kalktı.
  await expect(page.locator('#deger ul.pz-hazirlik-lejanti')).toHaveCount(0);
  const seviye = page.locator('#deger ul.pz-lejant.pz-seviye-lejanti');
  for (const ad of Object.values(SEVIYE_ADI)) await expect(seviye).toContainText(ad);

  await expect(page.locator('.pz-ilkeler')).toHaveCount(0);
  await page.goto('gerekce/');
  await page.waitForSelector('html[data-hydrated]', { state: 'attached' });
  const ilkeler = page.locator('#ilkeler ul.pz-ilkeler li.pz-ilke');
  await expect(ilkeler).toHaveCount(SUNUM_ILKELERI.length);
  for (const i of SUNUM_ILKELERI) {
    const ilke = page.locator(`#ilke-${i.id}.pz-ilke`);
    await expect(ilke, i.id).toContainText(i.ad);
    await expect(ilke).toContainText(i.yazar);
    await expect(ilke).toContainText(i.uygulama);
  }
});

/* ---------- Sayfa: ipucu davranışı ---------- */

test('paket değeri: satır ipucu tıklamayla açılır, nedeni ve dayanağı yazar, Escape kapatır ve odak düğmeye döner', async ({ page }) => {
  await ac(page);
  const s = DEGER_SATIRLARI[0];
  const dugme = page.locator(`#deger-grup-${grubu(s).id} .pz-ipucu-dugme[data-tur="neden"]`).first();
  await expect(dugme).toHaveAccessibleName(`${s.ad}: neden önemli`);
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
  await expect(acikPanel(page)).toHaveCount(0);

  await dugme.click();
  const panel = acikPanel(page);
  await expect(panel).toHaveCount(1);
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  // Düğme açık paneli gösterir.
  const kimlik = await dugme.getAttribute('aria-controls');
  expect(kimlik).toBeTruthy();
  await expect(page.locator(`[id="${kimlik}"]`)).toHaveClass(/\bpz-ipucu-panel\b/);
  await expect(panel.locator('.pz-ipucu-baslik')).toHaveText('Neden önemli');
  await expect(panel.locator('.pz-ipucu-metin')).toHaveText(s.neden);
  const dayanak = panel.locator('.pz-ipucu-dayanak');
  await expect(dayanak).toContainText('Dayanak');
  await expect(dayanak).toContainText(s.dayanak.yazar);
  await expect(dayanak).toContainText(s.dayanak.eser);
  await expect(dayanak).toContainText(s.dayanak.ilke);
  expect(await paneldeKucukMetin(panel)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(acikPanel(page)).toHaveCount(0);
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
  await expect(dugme).toBeFocused();

  // Tıklama paneli sabitler, ikinci tıklama kapatır.
  await dugme.click();
  await expect(acikPanel(page)).toHaveCount(1);
  await dugme.click();
  await expect(acikPanel(page)).toHaveCount(0);
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
});

test('paket değeri: satır ipucu fareyle üzerine gelince açılır, fare çıkınca kapanır', async ({ page }) => {
  await ac(page);
  const s = DEGER_SATIRLARI[1];
  const dugme = page.locator('#deger .pz-ipucu-dugme[data-tur="neden"]').nth(1);
  await expect(dugme).toHaveAccessibleName(`${s.ad}: neden önemli`);
  await dugme.hover();
  await expect(acikPanel(page)).toHaveCount(1);
  await expect(acikPanel(page).locator('.pz-ipucu-metin')).toHaveText(s.neden);
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  // Fare sayfa başlığına gider: ne düğmenin ne panelin üzerindedir.
  await page.getByRole('heading', { level: 1 }).hover();
  await expect(acikPanel(page)).toHaveCount(0);
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
});

test('paket değeri: satır ipucu klavyeyle Enter ve Space ile açılır, Escape kapatır', async ({ page }) => {
  await ac(page);
  const s = DEGER_SATIRLARI[2];
  const dugme = page.locator('#deger .pz-ipucu-dugme[data-tur="neden"]').nth(2);
  await dugme.focus();
  await page.keyboard.press('Enter');
  await expect(acikPanel(page)).toHaveCount(1);
  await expect(acikPanel(page)).toContainText(s.neden);
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(acikPanel(page)).toHaveCount(0);
  await expect(dugme).toHaveAttribute('aria-expanded', 'false');
  await expect(dugme).toBeFocused();
  await page.keyboard.press('Space');
  await expect(acikPanel(page)).toHaveCount(1);
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');
  await page.keyboard.press('Escape');
  await expect(acikPanel(page)).toHaveCount(0);
});

test('paket değeri: hücre ipucu paketin lider özelliğini, grup ipucu Kotler düzeyini yazar', async ({ page }) => {
  await ac(page);
  const s = DEGER_SATIRLARI.find((x) => x.hucre.pro.vurgu)!;
  const dugme = page.locator(`#deger-grup-${grubu(s).id}`).getByRole('button', { name: `${paketAdi('pro')}, ${s.ad}: bu pakette neden önemli`, exact: true });
  await expect(dugme).toHaveAttribute('data-tur', 'vurgu');
  // Hücrenin bütün içeriği düğmenin içindedir: seviye ölçüsü ve hücre metni.
  await expect(dugme.locator('.pz-seviye')).toHaveCount(1);
  await expect(dugme.locator('.pz-deger-metin')).toHaveText(s.hucre.pro.metin);
  await dugme.click();
  const panel = acikPanel(page);
  await expect(panel).toHaveCount(1);
  await expect(panel.locator('.pz-ipucu-baslik')).toHaveText(`${paketAdi('pro')} paketinde neden önemli`);
  await expect(panel.locator('.pz-ipucu-metin')).toHaveText(s.hucre.pro.vurgu!);
  expect(await paneldeKucukMetin(panel)).toEqual([]);
  await page.keyboard.press('Escape');
  await expect(acikPanel(page)).toHaveCount(0);

  const g = DEGER_GRUPLARI[0];
  const grupDugmesi = page.locator(`#deger-grup-${g.id} .pz-deger-grup-ust .pz-ipucu-dugme`);
  await expect(grupDugmesi).toHaveCount(1);
  await grupDugmesi.click();
  await expect(acikPanel(page)).toHaveCount(1);
  await expect(acikPanel(page)).toContainText(g.duzey);
  expect(await paneldeKucukMetin(acikPanel(page))).toEqual([]);
});

/* ---------- Dar ekran ---------- */

test('paket değeri 390×844: tablolar kayıt listesi, kayıttaki ipucu çalışır ve açık panel taşmaz', async ({ page }) => {
  await ac(page, 390, 844);
  const deger = page.locator('#deger');
  await expect(deger.locator('.pz-deger-grup')).toHaveCount(DEGER_GRUPLARI.length);
  for (const g of DEGER_GRUPLARI) {
    const blok = page.locator(`#deger-grup-${g.id} .table-block`);
    await expect(blok, g.id).toHaveAttribute('data-kabuk', 'kayit');
    // Kapalı kayıtta satır adı ve durum hapı görünür.
    const ozet = await blok.locator('.kayit').evaluateAll((els) =>
      els.map((e) => {
        const cip = e.querySelector<HTMLElement>('.kayit-ozet .chip[data-hazirlik]');
        return [e.querySelector('.kayit-ad')?.textContent?.trim(), cip?.dataset.hazirlik, cip?.textContent?.trim()];
      }),
    );
    // Kayıt başlığı satır motorunun sıra numarasıyla başlar (8 Aralık 2026 Salı).
    expect(ozet, g.id).toEqual(g.satirlar.map((s, i) => [`${i + 1}. ${s.ad}`, s.hazirlik, DEGER_HAZIRLIK_ADI[s.hazirlik]]));
  }

  const g = DEGER_GRUPLARI[0];
  const s = g.satirlar[0];
  const kayit = page.locator(`#deger-grup-${g.id} .kayit`).first();
  await kayit.locator('h4 button').click();
  await expect(kayit.locator('h4 button')).toHaveAttribute('aria-expanded', 'true');
  const dugme = kayit.locator('.kayit-panel .pz-ipucu-dugme[data-tur="neden"]');
  await expect(dugme).toBeVisible();
  await expect(dugme).toHaveAccessibleName(`${s.ad}: neden önemli`);
  await dugme.click();
  const panel = acikPanel(page);
  await expect(panel).toHaveCount(1);
  await expect(panel.locator('.pz-ipucu-metin')).toHaveText(s.neden);
  await expect(panel).toContainText('Dayanak');
  await expect(panel).toContainText(s.dayanak.yazar);
  await expect(dugme).toHaveAttribute('aria-expanded', 'true');

  const olcum = await panel.evaluate((p) => {
    const r = p.getBoundingClientRect();
    return { tasma: document.documentElement.scrollWidth - innerWidth, sol: r.left, sag: r.right - innerWidth };
  });
  expect(olcum.tasma).toBeLessThanOrEqual(0);
  expect(olcum.sol).toBeGreaterThanOrEqual(0);
  expect(olcum.sag).toBeLessThanOrEqual(0);
  expect(await paneldeKucukMetin(panel)).toEqual([]);

  await page.keyboard.press('Escape');
  await expect(acikPanel(page)).toHaveCount(0);
  await expect(dugme).toBeFocused();
});

test('paket değeri 390×844: hücre ipucu kayıt panelinde açılır ve sayfa taşmaz', async ({ page }) => {
  await ac(page, 390, 844);
  const s = DEGER_SATIRLARI.find((x) => x.hucre.pro.vurgu)!;
  const g = grubu(s);
  const kayit = page.locator(`#deger-grup-${g.id} .kayit`).nth(g.satirlar.indexOf(s));
  await kayit.locator('h4 button').click();
  const dugme = kayit.getByRole('button', { name: `${paketAdi('pro')}, ${s.ad}: bu pakette neden önemli`, exact: true });
  await expect(dugme).toBeVisible();
  await dugme.click();
  const panel = acikPanel(page);
  await expect(panel.locator('.pz-ipucu-metin')).toHaveText(s.hucre.pro.vurgu!);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  expect(await paneldeKucukMetin(panel)).toEqual([]);
});
