/**
 * Onboarding setini üretir. Tek komut: `npm run uret` (brosur/onboarding klasöründe).
 * Her proje için üç belge vardır: iş ortakları, kadrolu satış uzmanı, pazarlama CRM masası.
 * Her belgenin bir el kitapçığı (PDF, A4 dikey) ve bir eğitim sunumu (PPTX) olur. Toplam 12 dosya.
 * Çıktılar:
 *   public/indir/<proje>/<proje>-onboarding-<belge>-el-kitapcigi.pdf
 *   public/indir/<proje>/<proje>-onboarding-<belge>-sunum.pptx
 *   brosur/onboarding/onizleme/*.png
 * PDF için kök depodaki @playwright/test Chromium'u kullanılır. Önce kökte `npm ci` çalışmış olmalıdır.
 * İsteğe bağlı süzgeç: `node uret.mjs segika` ya da `node uret.mjs istoc crm`.
 *
 * Persona kipi (AJA-6956): `npm run uret:persona` ya da `node uret.mjs persona [proje]`.
 * Her proje ve persona için beş dosya üretir. Belgeler `persona.mjs` dosyasında kurulur. Toplam 50 dosya.
 */
import { mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';
import { belgeler } from './kaynak.mjs';
import { kitapcikHtml } from './kitapcik.mjs';
import { sunumUret, sunumOnizlemeHtml } from './sunum.mjs';
import { personaBelgeleri } from './persona.mjs';
import { ikonHazirla } from './gorsel.mjs';

const burasi = import.meta.dirname;
const kok = resolve(burasi, '../..');
const ara = resolve(burasi, '.uretim');
const onizleme = resolve(burasi, 'onizleme');
const argumanlar = process.argv.slice(2);
const personaKipi = argumanlar[0] === 'persona';
const [projeSuzgeci, turSuzgeci] = personaKipi ? argumanlar.slice(1) : argumanlar;
const { chromium } = createRequire(resolve(kok, 'package.json'))('@playwright/test');

mkdirSync(ara, { recursive: true });
mkdirSync(onizleme, { recursive: true });
const temizle = (onek) => { for (const f of readdirSync(onizleme)) if (f.startsWith(onek)) rmSync(resolve(onizleme, f)); };

async function pdfUret(baglam, b, hedef) {
  const htmlYolu = resolve(ara, `${b.dosya}.html`);
  writeFileSync(htmlYolu, kitapcikHtml(b));
  const sayfa = await baglam.newPage();
  await sayfa.goto(pathToFileURL(htmlYolu).href, { waitUntil: 'load' });
  await sayfa.emulateMedia({ media: 'print' });
  await sayfa.evaluate(() => document.fonts.ready);
  if (!(await sayfa.evaluate(() => document.fonts.check('700 20px Outfit')))) throw new Error('Outfit yazı tipi yüklenmedi.');
  // A4 belgede gövde yazısı en az 11 pt (14,67 CSS px) olur. Alt bilgi sayfa kenarındadır ve 9 pt'tir.
  const kucuk = await sayfa.evaluate(() => [...document.querySelectorAll('body *')].flatMap((e) => {
    if (![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return [];
    const px = parseFloat(getComputedStyle(e).fontSize);
    return px < 14.6 ? [`${(px * 0.75).toFixed(1)} pt: ${e.textContent.trim().slice(0, 50)}`] : [];
  }));
  if (kucuk.length) throw new Error(`${b.dosya}: 11 pt altında yazı var:\n${kucuk.join('\n')}`);
  // Sayfa genişliğini aşan öğe olmamalıdır.
  const tasan = await sayfa.evaluate(() => {
    const sinir = document.documentElement.clientWidth;
    return [...document.querySelectorAll('body *')].filter((e) => e.getBoundingClientRect().right > sinir + 0.5 || e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== 'visible')
      .map((e) => `${e.tagName.toLowerCase()}.${e.className}: ${e.textContent.trim().slice(0, 50)}`);
  });
  if (tasan.length) throw new Error(`${b.dosya}: taşan öğe var:\n${tasan.join('\n')}`);
  const pdfYolu = resolve(hedef, b.pdfAdi ?? `${b.dosya}-el-kitapcigi.pdf`);
  await sayfa.pdf({ path: pdfYolu, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true });
  await sayfa.close();
  const n = await pdfOnizle(baglam, pdfYolu, `${b.dosya}-kitapcik`);
  console.log(`${pdfYolu} (${n} sayfa)`);
}

/** Önizleme PDF'in kendisinden çizilir. pdf.js her sayfayı Chromium içinde tuvale çizer. */
async function pdfOnizle(baglam, pdfYolu, onek) {
  const pdfjs = resolve(burasi, 'node_modules/pdfjs-dist/build');
  const sunucu = createServer((istek, yanit) => {
    const ad = new URL(istek.url, 'http://x').pathname;
    if (ad === '/') { yanit.setHeader('content-type', 'text/html'); return yanit.end('<!doctype html><body></body>'); }
    const dosya = ad === '/belge.pdf' ? pdfYolu : resolve(pdfjs, ad.slice(1));
    if (dosya !== pdfYolu && !dosya.startsWith(pdfjs)) { yanit.statusCode = 404; return yanit.end(); }
    yanit.setHeader('content-type', dosya.endsWith('.pdf') ? 'application/pdf' : 'text/javascript');
    return yanit.end(readFileSync(dosya));
  });
  await new Promise((tamam) => sunucu.listen(0, '127.0.0.1', tamam));
  const adres = `http://127.0.0.1:${sunucu.address().port}`;
  const sayfa = await baglam.newPage();
  try {
    await sayfa.goto(`${adres}/`);
    const resimler = await sayfa.evaluate(async (a) => {
      const pdfjsLib = await import(`${a}/pdf.mjs`);
      pdfjsLib.GlobalWorkerOptions.workerSrc = `${a}/pdf.worker.mjs`;
      const belge = await pdfjsLib.getDocument(`${a}/belge.pdf`).promise;
      const sonuc = [];
      for (let i = 1; i <= belge.numPages; i++) {
        const s = await belge.getPage(i);
        const v = s.getViewport({ scale: 1100 / s.getViewport({ scale: 1 }).width });
        const tuval = document.createElement('canvas');
        tuval.width = Math.round(v.width);
        tuval.height = Math.round(v.height);
        await s.render({ canvasContext: tuval.getContext('2d'), viewport: v }).promise;
        sonuc.push(tuval.toDataURL('image/png'));
      }
      return sonuc;
    }, adres);
    temizle(onek);
    resimler.forEach((r, i) => writeFileSync(resolve(onizleme, `${onek}-${String(i + 1).padStart(2, '0')}.png`), Buffer.from(r.split(',')[1], 'base64')));
    return resimler.length;
  } finally {
    await sayfa.close();
    sunucu.close();
  }
}

/** Tanıtım sunumunun A4 yatay PDF'i. Sayfalar PPTX ile aynı yerleşimden çizilir. */
async function yatayPdfUret(tarayici, b, slaytlar, hedef) {
  const htmlYolu = resolve(ara, `${b.dosya}-yatay.html`);
  writeFileSync(htmlYolu, sunumOnizlemeHtml(b, slaytlar, { yazdir: true }));
  const ctx = await tarayici.newContext();
  const sayfa = await ctx.newPage();
  await sayfa.goto(pathToFileURL(htmlYolu).href, { waitUntil: 'load' });
  await sayfa.emulateMedia({ media: 'print' });
  await sayfa.evaluate(() => document.fonts.ready);
  const pdfYolu = resolve(hedef, b.yatayPdfAdi);
  await sayfa.pdf({ path: pdfYolu, preferCSSPageSize: true, printBackground: true, tagged: true });
  await ctx.close();
  const baglam = await tarayici.newContext({ deviceScaleFactor: 1 });
  const n = await pdfOnizle(baglam, pdfYolu, `${b.dosya}-yatay`);
  await baglam.close();
  if (n !== slaytlar.length) throw new Error(`${b.yatayPdfAdi}: ${slaytlar.length} slayt var, PDF'te ${n} sayfa çıktı.`);
  console.log(`${pdfYolu} (${n} sayfa)`);
}

async function sunumDenetle(tarayici, b, slaytlar) {
  const htmlYolu = resolve(ara, `${b.dosya}-sunum.html`);
  writeFileSync(htmlYolu, sunumOnizlemeHtml(b, slaytlar));
  const ctx = await tarayici.newContext({ deviceScaleFactor: 0.5, viewport: { width: 1920, height: 1080 } });
  const sayfa = await ctx.newPage();
  await sayfa.goto(pathToFileURL(htmlYolu).href);
  await sayfa.evaluate(() => document.fonts.ready);
  if (!(await sayfa.evaluate(() => document.fonts.check('16px Arial')))) throw new Error('Arial bulunamadı. Slayt ölçümü yapılamaz.');
  // PPTX'in bütün metni Arial'dir. Taşma, PPTX ile aynı yerleşimden çizilen HTML'de Arial ile ölçülür.
  const tasma = await sayfa.evaluate(() => [...document.querySelectorAll('.metin')].filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1)
    .map((e) => `slayt ${e.dataset.slayt}: ${e.textContent.slice(0, 60)}`));
  if (tasma.length) throw new Error(`${b.dosya}: slaytta taşan metin var:\n${tasma.join('\n')}`);
  const onek = `${b.dosya}-sunum`;
  temizle(onek);
  const kutular = await sayfa.$$('.slayt');
  for (const [i, sl] of kutular.entries()) await sl.screenshot({ path: resolve(onizleme, `${onek}-${String(i + 1).padStart(3, '0')}.png`) });
  await ctx.close();
}

const tarayici = await chromium.launch();
await ikonHazirla(tarayici);
try {
  for (const proje of ['segika', 'istoc']) {
    if (projeSuzgeci && projeSuzgeci !== proje) continue;
    const hedef = resolve(kok, `public/indir/${proje}`);
    mkdirSync(hedef, { recursive: true });
    for (const b of await (personaKipi ? personaBelgeleri(proje) : belgeler(proje))) {
      if (turSuzgeci && turSuzgeci !== b.tur) continue;
      const baglam = await tarayici.newContext({ deviceScaleFactor: 1 });
      await pdfUret(baglam, b, hedef);
      await baglam.close();
      const pptxYolu = resolve(hedef, b.pptxAdi ?? `${b.dosya}-sunum.pptx`);
      const slaytlar = await sunumUret(b, pptxYolu);
      await sunumDenetle(tarayici, b, slaytlar);
      if (b.yatayPdfAdi) await yatayPdfUret(tarayici, b, slaytlar, hedef);
      console.log(`${pptxYolu} (${slaytlar.length} slayt)`);
      if (!existsSync(pptxYolu)) throw new Error(`Sunum yazılmadı: ${pptxYolu}`);
    }
  }
} finally {
  await tarayici.close();
}
