// 16:9 eğitim sunumu (13,333 × 7,5 inç). Slaytlar önce yerleşim verisi olarak kurulur.
// Aynı veri hem PPTX'i hem ölçüm için HTML önizlemeyi çizer. Taşma HTML'de Arial ile ölçülür.
// Bütün metnin yazı tipi Arial'dir. Outfit PPTX'e gömülemez, Outfit'i olmayan görüntüleyici Times'a düşer.
// Yazı boyları: gövde 18 pt, en küçük yazı 12 pt.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import { MARKA, TARIH } from './kaynak.mjs';
import { TEMA, GORSEL } from './tema.mjs';
import { PASTEL, ton, ikonSvg, ikonPng, bolumIkonu, BEYAZ } from './gorsel.mjs';
import { gorselMi, gorselSlaytlar, pik, metinBoyu } from './sunumGorsel.mjs';

const require = createRequire(import.meta.url);
const PptxGenJS = require('pptxgenjs');

const W = 13.333;
const H = 7.5;
const FONT = 'Arial';
const GOVDE = 18;
const ALT = 20;
const KENAR = 0.7;
const GOVDE_Y = 1.85;
const GOVDE_H = 4.85;
const GOVDE_W = W - 2 * KENAR;
const KIRPMA_X = 0.3;

const kucukHarf = (s) => `${s.charAt(0).toLocaleLowerCase('tr')}${s.slice(1)}`;
const belgeAdi = (b, ad) => `${MARKA[b.proje]} ${kucukHarf(ad)}`;

// Paragraf türleri: alt (öge başlığı), p, madde, numara, etiket, kalin, alinti.
const BICIM = {
  alt: { boyut: ALT, kalin: true, renk: 'baslik', once: 14 },
  p: { boyut: GOVDE, renk: 'metin', once: 6 },
  madde: { boyut: GOVDE, renk: 'metin', once: 6, madde: true },
  numara: { boyut: GOVDE, renk: 'metin', once: 4 },
  etiket: { boyut: 15, kalin: true, renk: 'vurguMetin', once: 10 },
  kalin: { boyut: GOVDE, kalin: true, renk: 'baslik', once: 10 },
  alinti: { boyut: GOVDE, renk: 'vurguMetin', kalin: true, once: 6 },
};

/** Paragrafın yaklaşık yüksekliği (inç). Arial'de ortalama harf genişliği yazı boyunun yarısından azdır. */
function yukseklik(par, ilk) {
  const b = BICIM[par.tur];
  const genislik = (GOVDE_W - (b.madde ? 0.35 : 0)) * 72;
  const harf = Math.floor(genislik / (b.boyut * 0.49));
  const satir = par.metin.split('\n').reduce((t, s) => t + Math.max(1, Math.ceil((s.length * 1.04) / harf)), 0);
  return (satir * b.boyut * 1.2 + (ilk ? 0 : b.once)) / 72;
}

const par = (tur, metin) => ({ tur, metin });

/** Bir bloğu slayt ögelerine çevirir. Her öge bir paragraf listesidir ve mümkünse aynı slaytta kalır. */
function ogeler(k) {
  switch (k.t) {
    case 'p': return k.metin.map((m) => [par('p', m)]);
    case 'madde': return k.metin.map((m) => [par('madde', m)]);
    case 'adimlar': return k.items.map((a, i) => [par('alt', k.numarasiz ? a.baslik : `${i + 1}. ${a.baslik}`), ...a.metin.map((m) => par('madde', m))]);
    case 'kitle': return k.items.map((x) => [par('alt', x.ad), par('p', x.ihtiyac), par('p', x.ulasim), par('alinti', `“${x.mesaj}”`), par('p', x.uygunluk), par('p', x.sonrasi)]);
    case 'kitle-ozet': return k.items.map((x) => [par('alt', x.ad), par('p', x.metin)]);
    case 'sorun': return k.items.map((s) => [par('alt', s.kosul), par('p', s.islem), par('p', s.sonuc)]);
    case 'gorev': return k.items.map((g) => [par('alt', g.task), par('p', g.measure)]);
    case 'harita': return [...k.items.map((a) => [par('alt', a.ad), par('p', a.gun), par('p', a.kart), ...a.cikislar.map((c) => par('madde', c))]), [par('alt', 'Süreç biter'), ...k.son.map((m) => par('p', m))]];
    case 'asama': return [
      [par('etiket', k.gun), par('alt', 'Başlar'), ...k.baslar.map((m) => par('p', m))],
      ...k.durumlar.map(durumOgesi),
      [par('alt', 'Biter'), par('p', k.biter), ...k.cikislar.flatMap((c) => [par('kalin', c.kosul), par('p', c.kart), ...(c.sonra ? [par('p', `${c.sonra.metin}${c.sonra.hedef ? ` ${c.sonra.hedefNo ? `${c.sonra.hedefNo} ` : ''}${c.sonra.hedef}` : ''}`)] : [])])],
    ];
    case 'durumlar': return k.items.map(durumOgesi);
    default: throw new Error(`Bilinmeyen blok: ${k.t}`);
  }
}

function durumOgesi(d) {
  const adim = (a) => (typeof a === 'string' ? a : `${a.metin} ${a.gitNo} ${a.git}`);
  return [
    par('alt', `${d.no} ${d.ad}`),
    ...d.adimlar.map((a, i) => par('numara', `${i + 1}. ${adim(a)}`)),
    par('etiket', 'Kayıt kartında'),
    par('p', d.kart),
    ...(d.sablon ? [par('p', `Bu durumda “${d.sablon.ad}” hazır metnini kullanın. Metnin tamamı el kitapçığındadır.`)] : []),
  ];
}

/** Bir bölümün ögelerini slaytlara yerleştirir. Sığmayan öge paragraf paragraf bölünür. */
function sayfala(baslik, liste) {
  const slaytlar = [];
  let mevcut = [];
  let dolu = 0;
  const kapat = () => { if (mevcut.length) slaytlar.push(mevcut); mevcut = []; dolu = 0; };
  for (const oge of liste) {
    const boy = oge.reduce((t, p, i) => t + yukseklik(p, i === 0 && !mevcut.length), 0);
    if (dolu + boy <= GOVDE_H) { mevcut.push(...oge); dolu += boy; continue; }
    kapat();
    // Öge tek başına sığıyorsa yeni slayta geçer. Sığmıyorsa bölünür ve başlığı "(devam)" ile tekrar eder.
    const baslikPar = oge[0].tur === 'alt' ? oge[0] : null;
    for (const [i, p] of oge.entries()) {
      const h = yukseklik(p, !mevcut.length);
      if (dolu + h > GOVDE_H) {
        kapat();
        if (baslikPar && i > 0) { mevcut.push(par('alt', `${baslikPar.metin} (devam)`)); dolu = yukseklik(mevcut[0], true); }
      }
      mevcut.push(p);
      dolu += yukseklik(p, mevcut.length === 1);
    }
  }
  kapat();
  return slaytlar.map((paragraflar, i) => ({ tur: 'icerik', baslik: i ? `${baslik} (devam)` : baslik, paragraflar }));
}

/** Sunumun bütün slaytları: kapak, içindekiler, bölüm ayıraçları ve içerik slaytları. */
export function slaytlariKur(b) {
  const s = [{ tur: 'kapak' }];
  const tek = b.kisimlar.length === 1;
  let sira = 0;
  if (b.giris) s.push({ tur: 'icerik', baslik: 'Bu eğitim hakkında', paragraflar: b.giris.map((m) => par('p', m)) });
  if (!tek) s.push({ tur: 'icerik', baslik: 'Bu eğitimde neler var?', paragraflar: b.kisimlar.map((k, i) => par('alt', `Bölüm ${i + 1}: ${k.baslik}`)) });
  b.kisimlar.forEach((k, i) => {
    s.push({ tur: 'ayirac', ust: tek ? '' : `Bölüm ${i + 1}`, baslik: k.baslik, ikonlar: k.bolumler.map((x) => bolumIkonu(x.baslik)) });
    for (const bolum of k.bolumler) {
      // Metin blokları birikir. Görsel blok gelince biriken metin slayta dökülür, görsel blok kendi slaytlarına çizilir.
      const ikon = bolumIkonu(bolum.baslik);
      const tonu = ton(sira++);
      let liste = [];
      let ilk = true;
      const ekle = (sl) => { s.push({ ...sl, baslik: ilk ? bolum.baslik : `${bolum.baslik} (devam)`, ust: k.baslik, ikon, ton: tonu }); ilk = false; };
      let sonGorsel = null;
      const dok = () => {
        // Görselden sonra gelen kısa not, yer varsa görsel slaytın altına yazılır.
        const parlar = liste.flat();
        if (sonGorsel && parlar.length && parlar.every((x) => x.tur === 'p')) {
          const metin = parlar.map((x) => x.metin).join(' ');
          const alt = Math.max(...sonGorsel.nesneler.map((o) => o.y + o.h));
          const boy = metinBoyu(metin, 16, GOVDE_W) + 0.05;
          if (alt + 0.2 + boy <= GOVDE_Y + GOVDE_H) {
            sonGorsel.nesneler.push({ tip: 'metin', x: KENAR, y: alt + 0.2, w: GOVDE_W, h: boy, paragraflar: [{ metin, boyut: 16, renk: '#16181a', kalin: false }] });
            liste = [];
          }
        }
        sonGorsel = null;
        if (liste.length) for (const sl of sayfala(bolum.baslik, liste)) ekle(sl);
        liste = [];
      };
      for (const blok of bolum.bloklar) {
        if (!gorselMi(blok)) { liste.push(...ogeler(blok)); continue; }
        // Görselden önceki kısa açıklama ayrı slayt olmaz. Görsel slaytın başlığının altına yazılır.
        const parlar = liste.flat();
        const giris = parlar.map((x) => x.metin).join(' ');
        const kisa = parlar.length && parlar.every((x) => x.tur === 'p') && metinBoyu(giris, 14, GOVDE_W - 1.25) <= 0.5;
        if (kisa) liste = []; else dok();
        gorselSlaytlar(blok).forEach((nesneler, j) => ekle({ tur: 'gorsel', nesneler, giris: kisa && !j ? giris : null }));
        sonGorsel = s.at(-1);
      }
      dok();
    }
  });
  return s;
}

/** Slaytı çizim nesnelerine çevirir: kutu, resim, metin. Ölçüler inçtir. */
function ciz(b, sl, no) {
  const t = TEMA[b.proje];
  const m = (x, y, w, h, paragraflar, ek = {}) => ({ tip: 'metin', x, y, w, h, paragraflar, ...ek });
  const tekPar = (metin, boyut, renk, kalin = false) => [{ metin, boyut, renk, kalin }];
  if (sl.tur === 'kapak') {
    const baslik = belgeAdi(b, b.sunumBaslik);
    if (b.proje === 'segika') {
      const px = 7.4;
      return [
        { tip: 'kutu', x: 0, y: 0, w: W, h: H, renk: t.koyu },
        { tip: 'resim', x: px, y: 0, w: W - px, h: H, yol: GORSEL.segikaSunumKapak },
        m(KENAR, 0.7, 5.5, 0.7, tekPar('Segika', 32, t.koyuMetin, true)),
        m(KENAR, 1.85, px - 2 * KENAR + 0.3, 0.8, tekPar(b.kime, 20, t.vurguSekil, true)),
        m(KENAR, 2.8, px - 2 * KENAR + 0.3, 2.35, tekPar(baslik, 36, t.koyuMetin, true)),
        m(KENAR, 5.3, px - 2 * KENAR + 0.3, 0.5, tekPar(b.kapakNot ?? 'Onboarding, işe başlangıç eğitimi demektir.', 18, t.koyuMetin)),
        m(KENAR, 6.5, px - 2 * KENAR, 0.45, tekPar(b.tarih ?? TARIH, 16, t.koyuIkincil)),
      ];
    }
    return [
      { tip: 'kutu', x: 0, y: 0, w: W, h: H, renk: t.vurguSekil },
      { tip: 'resim', x: KENAR, y: 0.7, w: 2.6, h: 2.6 * 640 / 2500, yol: GORSEL.thoptanLogo },
      { tip: 'kutu', x: KENAR, y: 2.45, w: 1.6, h: 0.09, renk: t.metin },
      m(KENAR, 2.75, GOVDE_W, 0.5, tekPar(b.kime, 20, t.metin, true)),
      m(KENAR, 3.3, GOVDE_W, 1.9, tekPar(baslik, 40, t.metin, true)),
      m(KENAR, 5.3, GOVDE_W, 0.5, tekPar(b.kapakNot ?? 'Onboarding, işe başlangıç eğitimi demektir.', 18, t.metin)),
      m(KENAR, 6.5, GOVDE_W, 0.45, tekPar(b.tarih ?? TARIH, 16, t.metin, true)),
    ];
  }
  if (sl.tur === 'ayirac') {
    return [
      { tip: 'kutu', x: 0, y: 0, w: W, h: H, renk: t.koyu },
      ...(sl.ust ? [m(KENAR, 2.4, GOVDE_W, 0.5, tekPar(sl.ust, 20, t.vurguSekil, true))] : []),
      m(KENAR, 3.0, 8.2, 2.0, tekPar(sl.baslik, 40, t.koyuMetin, true)),
      ...[...new Set([...(sl.ikonlar ?? []), 'kupa', 'yildiz', 'hedef', 'roket', 'parilti', 'el'])].slice(0, 6)
        .flatMap((ad, i) => pik(ad, ton(i + no), W - KENAR - 3.3 + (i % 3) * 1.15, 2.3 + Math.floor(i / 3) * 1.15, 0.85)),
      m(KENAR, 6.85, 9, 0.4, tekPar(belgeAdi(b, b.sunumBaslik), 12, t.koyuIkincil)),
      m(W - KENAR - 1, 6.85, 1, 0.4, tekPar(String(no), 12, t.koyuIkincil), { hiza: 'right' }),
    ];
  }
  const ust = [
    { tip: 'kutu', x: 0, y: 0, w: W, h: H, renk: sl.tur === 'gorsel' ? BEYAZ : t.kagit },
    { tip: 'kutu', x: 0, y: 0, w: W, h: 0.12, renk: t.vurguSekil },
    ...(sl.ikon ? pik(sl.ikon, sl.ton, KENAR, 0.5, 0.95) : []),
    m(KENAR + (sl.ikon ? 1.25 : 0), 0.42, GOVDE_W - 1.25, 0.4, tekPar(sl.ust ?? '', 14, t.ikincil, true)),
    m(KENAR + (sl.ikon ? 1.25 : 0), 0.82, GOVDE_W - 1.25, sl.giris ? 0.52 : 0.85, tekPar(sl.baslik, 28, t.baslik, true)),
    ...(sl.giris ? [m(KENAR + 1.25, 1.33, GOVDE_W - 1.25, 0.5, tekPar(sl.giris, 14, t.metin))] : []),
  ];
  const alt = [
    m(KENAR, 6.95, 9, 0.35, tekPar(belgeAdi(b, b.sunumBaslik), 12, t.ikincil)),
    m(W - KENAR - 1, 6.95, 1, 0.35, tekPar(String(no), 12, t.ikincil), { hiza: 'right' }),
  ];
  if (sl.tur === 'gorsel') return [...ust, ...sl.nesneler, ...alt];
  return [
    ...ust,
    ...(sl.ton ? [{ tip: 'kutu', x: 0, y: GOVDE_Y, w: 0.22, h: GOVDE_H, renk: PASTEL[sl.ton].guclu }] : []),
    m(KENAR, GOVDE_Y, GOVDE_W, GOVDE_H + 0.05, sl.paragraflar.map((p, i) => {
      const bc = BICIM[p.tur];
      return { metin: p.metin, boyut: bc.boyut, renk: t[bc.renk], kalin: Boolean(bc.kalin), madde: Boolean(bc.madde), once: i ? bc.once : 0 };
    }), { govde: true }),
    ...alt,
  ];
}

const hex = (r) => r.replace('#', '').toUpperCase();

/** JPEG dosyasının en boy oranı (genişlik / yükseklik). Ölçü SOF bölümünden okunur. */
function jpegOrani(yol) {
  const v = readFileSync(yol);
  for (let i = 2; i < v.length;) {
    const isaret = v[i + 1];
    const boy = v.readUInt16BE(i + 2);
    if (isaret >= 0xc0 && isaret <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(isaret)) return v.readUInt16BE(i + 7) / v.readUInt16BE(i + 5);
    i += 2 + boy;
  }
  throw new Error(`JPEG ölçüsü okunamadı: ${yol}`);
}

export async function sunumUret(b, yol) {
  const slaytlar = slaytlariKur(b);
  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = MARKA[b.proje];
  pptx.title = belgeAdi(b, b.sunumBaslik);
  pptx.lang = 'tr-TR';
  for (const [i, sl] of slaytlar.entries()) {
    const s = pptx.addSlide();
    for (const o of ciz(b, sl, i + 1)) {
      if (o.tip === 'kutu' || o.tip === 'elips') {
        s.addShape(o.tip === 'kutu' ? pptx.ShapeType.rect : pptx.ShapeType.ellipse, { x: o.x, y: o.y, w: o.w, h: o.h, fill: { color: hex(o.renk) },
          line: o.cizgi ? { color: hex(o.cizgi), width: 1.5 } : { color: hex(o.renk), width: 0 } });
      } else if (o.tip === 'ikon') {
        s.addImage({ data: `data:image/png;base64,${readFileSync(await ikonPng(o.ad, o.renk)).toString('base64')}`, x: o.x, y: o.y, w: o.w, h: o.h });
      }
      else if (o.tip === 'resim') {
        const veri = `data:image/${o.yol.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(o.yol).toString('base64')}`;
        if (!o.yol.endsWith('.jpg')) s.addImage({ data: veri, x: o.x, y: o.y, w: o.w, h: o.h });
        else {
          // Fotoğraf kutuyu doldurur. Yüz görünsün diye yatayda soldan %30 noktasından kırpılır (HTML'de object-position aynıdır).
          const oran = jpegOrani(o.yol);
          const olcek = Math.max(o.w / oran, o.h);
          const [iw, ih] = [olcek * oran, olcek];
          s.addImage({ data: veri, x: o.x, y: o.y, w: iw, h: ih, sizing: { type: 'crop', x: (iw - o.w) * KIRPMA_X, y: (ih - o.h) / 2, w: o.w, h: o.h } });
        }
      }
      else {
        const runs = o.paragraflar.map((p, j) => ({
          text: p.metin,
          options: { fontSize: p.boyut, bold: p.kalin, color: hex(p.renk), breakLine: j < o.paragraflar.length - 1, paraSpaceBefore: p.once || 0, bullet: p.madde ? { indent: 18 } : false },
        }));
        s.addText(runs, { x: o.x, y: o.y, w: o.w, h: o.h, fontFace: FONT, valign: o.dikey ?? 'top', align: o.hiza ?? 'left', margin: 0, fit: 'none', lineSpacingMultiple: 1.0 });
      }
    }
  }
  await pptx.writeFile({ fileName: yol, compression: true });
  return slaytlar;
}

/** Ölçüm ve önizleme için aynı yerleşimin HTML'i. 1 inç 144 piksel, 1 pt 2 piksel olur. */
/**
 * `yazdir: true` ise her slayt A4 yatay bir sayfaya yerleşir. Bu biçim tanıtım sunumunun PDF'idir.
 * Slayt sayfa genişliğine ölçeklenir (297 mm / 13,333 inç). Gövde yazısı 18 pt'den yaklaşık 15,8 pt'ye iner.
 * Sayfanın kalan üst ve alt boşluğu slaytın zemin rengini alır.
 */
export function sunumOnizlemeHtml(b, slaytlar, { yazdir = false } = {}) {
  const px = (x) => `${(x * 144).toFixed(1)}px`;
  const kac = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const resim = (yol) => `data:image/${yol.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(yol).toString('base64')}`;
  const govde = slaytlar.map((sl, i) => `${yazdir ? `<div class="sayfa" style="background:${ciz(b, sl, i + 1)[0].renk}">` : ''}<div class="slayt">${ciz(b, sl, i + 1).map((o) => {
    const yer = `left:${px(o.x)};top:${px(o.y)};width:${px(o.w)};height:${px(o.h)}`;
    if (o.tip === 'kutu' || o.tip === 'elips') return `<div style="position:absolute;${yer};background:${o.renk};box-sizing:border-box;${o.cizgi ? `border:3px solid ${o.cizgi};` : ''}${o.tip === 'elips' ? 'border-radius:50%;' : ''}"></div>`;
    if (o.tip === 'ikon') return `<div class="ikon" style="position:absolute;${yer}">${ikonSvg(o.ad, o.renk, 24, 2)}</div>`;
    if (o.tip === 'resim') return `<img style="position:absolute;${yer};object-fit:cover;object-position:${KIRPMA_X * 100}% 50%" src="${resim(o.yol)}" alt="">`;
    return `<div class="metin${o.dikey === 'middle' ? ' orta' : ''}" data-slayt="${i + 1}" style="position:absolute;${yer};text-align:${o.hiza ?? 'left'}">${o.paragraflar.map((p) => `<p class="${p.madde ? 'madde' : ''}" style="font-size:${p.boyut * 2}px;color:${p.renk};font-weight:${p.kalin ? 700 : 400};margin-top:${(p.once || 0) * 2}px">${kac(p.metin)}</p>`).join('')}</div>`;
  }).join('')}</div>${yazdir ? '</div>' : ''}`).join('\n');
  const yazdirCss = yazdir ? `@page { size: 297mm 210mm; margin: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { background: none; }
.sayfa { width: 297mm; height: 210mm; display: flex; align-items: center; justify-content: center; overflow: hidden; break-after: page; }
.slayt { margin: 0; zoom: ${(297 / 25.4 * 96 / 1920).toFixed(4)}; flex: none; }` : '';
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><style>
body { margin: 0; background: #888; font-family: Arial; }
.slayt { position: relative; width: 1920px; height: 1080px; overflow: hidden; margin-bottom: 20px; }
.metin { overflow: hidden; }
.metin.orta { display: flex; flex-direction: column; justify-content: safe center; }
.ikon svg { width: 100%; height: 100%; display: block; }
.metin p { margin: 0; line-height: 1.2; white-space: pre-wrap; overflow-wrap: break-word; }
.metin p.madde { padding-left: 36px; position: relative; }
.metin p.madde::before { content: "•"; position: absolute; left: 4px; }
${yazdirCss}
</style></head><body>${govde}</body></html>`;
}
