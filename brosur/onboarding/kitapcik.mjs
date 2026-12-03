// A4 dikey el kitapçığı. Metin akarak sayfalara yerleşir. Chromium sayfaları kendisi böler.
// Kapak ilk sayfadır ve kenar boşluğu yoktur. Öteki sayfaların altında belge adı ve sayfa numarası bulunur.
// Yazı boyları: gövde 11,5 pt, en küçük gövde 11 pt, yalnız alt bilgi 9 pt.
// Kavisli kutularda renkli kenar çizgisi kullanılmaz. Ayrım yüzey tonu ve boşlukla yapılır.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MARKA, TARIH } from './kaynak.mjs';
import { TEMA, YAZI_TIPI_KLASORU, GORSEL } from './tema.mjs';

const kac = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
/** Tutar ile birim ve gün sırası ile "gün" aynı satırda kalır. */
const bitisik = (s) => kac(s).replace(/(\d) ([€₺])/g, '$1 $2').replace(/(\d\.) (gün)/g, '$1 $2')
  .replace(/([Ee]-post[a-zçğıöşü’']*)/g, '<span class="bolme">$1</span>');
const paragraflar = (metin, cls = '') => metin.map((m) => `<p${cls ? ` class="${cls}"` : ''}>${bitisik(m)}</p>`).join('');
const resim = (yol) => `data:image/${yol.endsWith('.png') ? 'png' : 'jpeg'};base64,${readFileSync(yol).toString('base64')}`;

const YAZI_TIPLERI = [[400, 'Regular'], [500, 'Medium'], [600, 'SemiBold'], [700, 'Bold'], [800, 'ExtraBold']]
  .map(([w, ad]) => `@font-face { font-family: 'Outfit'; font-weight: ${w}; src: url('${pathToFileURL(resolve(YAZI_TIPI_KLASORU, `Outfit-${ad}.ttf`)).href}') format('truetype'); }`).join('\n');

function css(t, altBilgi) {
  return `${YAZI_TIPLERI}
:root { --koyu: ${t.koyu}; --koyu-metin: ${t.koyuMetin}; --koyu-ikincil: ${t.koyuIkincil}; --metin: ${t.metin}; --baslik: ${t.baslik};
  --ikincil: ${t.ikincil}; --vurgu-metin: ${t.vurguMetin}; --vurgu-sekil: ${t.vurguSekil}; --vurgu-sekil-metin: ${t.vurguSekilMetin};
  --kagit: ${t.kagit}; --yuzey: ${t.yuzey}; --yuzey-koyu: ${t.yuzeyKoyu}; --cizgi: ${t.cizgi};
  --govde: 11.5pt; --kucuk: 11pt; --h1: 26pt; --h2: 17pt; --h3: 13pt; --satir: 1.45;
  --b1: 1.5mm; --b2: 3mm; --b3: 5mm; --b4: 8mm; --b5: 12mm; --kose: 2.5mm; }
@page { size: A4; margin: 17mm 17mm 19mm;
  @bottom-left { content: "${kac(altBilgi)}"; font: 400 9pt Outfit, Arial, sans-serif; color: ${t.ikincil}; vertical-align: top; padding-top: 5mm; }
  @bottom-right { content: counter(page); font: 600 9pt Outfit, Arial, sans-serif; color: ${t.ikincil}; vertical-align: top; padding-top: 5mm; } }
@page :first { margin: 0; @bottom-left { content: none; } @bottom-right { content: none; } }
* { box-sizing: border-box; margin: 0; padding: 0; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body { font-family: Outfit, Arial, sans-serif; font-size: var(--govde); line-height: var(--satir); color: var(--metin); background: var(--kagit); font-weight: 400; }
p + p { margin-top: var(--b2); }
b, strong { font-weight: 600; }
.kapak { width: 210mm; height: 297mm; position: relative; overflow: hidden; break-after: page; }
.kisim { break-before: page; }
.kisim-ust { font-size: var(--kucuk); font-weight: 600; color: var(--vurgu-metin); letter-spacing: 0.02em; }
h1 { font-size: var(--h1); line-height: 1.15; font-weight: 700; color: var(--baslik); margin: var(--b1) 0 var(--b4); }
h2 { font-size: var(--h2); line-height: 1.25; font-weight: 700; color: var(--baslik); margin: var(--b5) 0 var(--b3); break-after: avoid; }
.kisim > section:first-of-type > h2 { margin-top: 0; }
h3 { font-size: var(--h3); line-height: 1.3; font-weight: 600; color: var(--baslik); margin-bottom: var(--b2); break-after: avoid; }
.madde { list-style: none; display: grid; gap: var(--b2); }
.madde li { position: relative; padding-left: 6mm; }
.madde li::before { content: ""; position: absolute; left: 0.6mm; top: 0.55em; width: 2mm; height: 2mm; border-radius: 50%; background: var(--vurgu-sekil); }
.adimlar { list-style: none; display: grid; gap: var(--b4); counter-reset: adim; }
.adimlar > li { display: grid; grid-template-columns: 9mm 1fr; column-gap: var(--b3); counter-increment: adim; break-inside: avoid; }
.adimlar > li::before { content: counter(adim); width: 9mm; height: 9mm; border-radius: 50%; background: var(--koyu); color: var(--koyu-metin); font-weight: 700; font-size: var(--kucuk); display: flex; align-items: center; justify-content: center; }
.adimlar.numarasiz > li { grid-template-columns: 1fr; }
.adimlar.numarasiz > li::before { display: none; }
.kart { background: var(--yuzey); border-radius: var(--kose); padding: var(--b3) var(--b3) var(--b3) 6mm; break-inside: avoid; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.kartlar { display: grid; gap: var(--b3); }
blockquote { margin-top: var(--b2); padding: var(--b2) var(--b3); background: var(--kagit); border-radius: var(--kose); font-weight: 500; color: var(--baslik); }
blockquote + p { margin-top: var(--b2); }
.sorunlar { display: grid; gap: var(--b3); }
.sorunlar dt { font-weight: 600; color: var(--baslik); margin-bottom: var(--b1); }
.gorev .olcu { color: var(--metin); }
.harita { list-style: none; display: grid; gap: var(--b2); counter-reset: none; }
.harita li { display: grid; grid-template-columns: 9mm 1fr; column-gap: var(--b3); }
.no { width: 9mm; height: 9mm; border-radius: 50%; background: var(--koyu); color: var(--koyu-metin); font-weight: 700; font-size: var(--kucuk); display: flex; align-items: center; justify-content: center; }
.son .no { background: var(--vurgu-sekil); color: var(--vurgu-sekil-metin); }
.ikincil { color: var(--ikincil); }
.gun { color: var(--ikincil); font-weight: 500; margin-bottom: var(--b3); }
.sinir { background: var(--yuzey-koyu); border-radius: var(--kose); padding: var(--b3) 6mm; break-inside: avoid; margin-bottom: var(--b4); }
.sinir + h3, .sinir-ust { margin-top: var(--b4); }
.etiket { font-size: var(--kucuk); font-weight: 600; color: var(--vurgu-metin); letter-spacing: 0.02em; }
.durumlar { display: grid; gap: var(--b3); margin-bottom: var(--b4); }
.durum { background: var(--yuzey); border-radius: var(--kose); padding: var(--b3) var(--b3) var(--b3) 6mm; -webkit-box-decoration-break: clone; box-decoration-break: clone; }
.durum h3 { display: flex; gap: var(--b2); align-items: baseline; }
.durum h3 .dno { color: var(--vurgu-metin); font-weight: 700; flex: none; }
.durum ol { padding-left: 6mm; display: grid; gap: var(--b1); }
.durum ol li::marker { color: var(--ikincil); font-weight: 600; }
.durum .kart-satir { margin-top: var(--b3); }
.durum .kart-satir .etiket { display: block; }
.git { font-weight: 600; color: var(--baslik); }
.sablon { break-inside: avoid; margin-top: var(--b3); background: var(--kagit); border-radius: var(--kose); padding: var(--b3); }
.sablon .govde { white-space: pre-wrap; margin-top: var(--b2); }
.cikislar { list-style: none; display: grid; gap: var(--b3); margin-top: var(--b2); }
.giris { margin-bottom: var(--b4); }
ol + .giris, ul + .giris, dl + .giris, .kartlar + .giris { margin-top: var(--b4); }
.bolme { white-space: nowrap; }
`;
}

function kapak(b, t) {
  const marka = MARKA[b.proje];
  const baslik = `${marka} ${b.baslik.charAt(0).toLocaleLowerCase('tr')}${b.baslik.slice(1)}`;
  if (b.proje === 'segika') {
    return `<section class="kapak" style="background:var(--koyu)">
  <img src="${resim(GORSEL.segikaKapak)}" alt="" style="position:absolute;inset:0 0 auto 0;width:100%;height:150mm;object-fit:cover;object-position:35% 20%">
  <div style="position:absolute;left:0;right:0;top:150mm;bottom:0;padding:14mm 17mm 16mm;color:var(--koyu-metin);display:flex;flex-direction:column">
    <p style="font-size:26pt;font-weight:800;letter-spacing:-0.03em;line-height:1">Segika<span style="display:inline-block;width:0.26em;height:0.26em;border-radius:50%;background:var(--vurgu-sekil);margin-left:0.06em"></span></p>
    <p style="margin-top:9mm;font-size:13pt;font-weight:600;color:var(--vurgu-sekil)">${kac(b.kime)}</p>
    <h1 style="color:var(--koyu-metin);font-size:30pt;margin:2mm 0 0">${kac(baslik)}</h1>
    <p style="margin-top:6mm;font-size:12pt;max-width:150mm">${kac(b.kapakNot ?? 'Onboarding, işe başlangıç eğitimi demektir.')}</p>
    <p style="margin-top:auto;font-size:12pt;color:var(--koyu-ikincil)">${b.tarih ?? TARIH}</p>
  </div>
</section>`;
  }
  return `<section class="kapak" style="background:var(--vurgu-sekil);color:var(--vurgu-sekil-metin);padding:22mm 20mm 18mm;display:flex;flex-direction:column">
  <img src="${resim(GORSEL.thoptanLogo)}" alt="Thoptan" style="width:62mm;display:block">
  <div style="margin-top:auto">
    <div style="height:2.4mm;width:40mm;background:var(--metin);margin-bottom:10mm"></div>
    <p style="font-size:13pt;font-weight:600">${kac(b.kime)}</p>
    <h1 style="color:var(--metin);font-size:34pt;margin:3mm 0 0">${kac(baslik)}</h1>
    <p style="margin-top:7mm;font-size:12pt;max-width:150mm">${kac(b.kapakNot ?? 'Onboarding, işe başlangıç eğitimi demektir.')}</p>
  </div>
  <p style="margin-top:18mm;font-size:12pt;font-weight:500">${b.tarih ?? TARIH}</p>
</section>`;
}

function durumHtml(d) {
  const adim = (a) => (typeof a === 'string' ? bitisik(a) : `${bitisik(a.metin)} <span class="git">${kac(a.gitNo)} ${bitisik(a.git)}</span>`);
  const s = d.sablon;
  return `<div class="durum"><h3><span class="dno">${kac(d.no)}</span><span>${bitisik(d.ad)}</span></h3>
<ol>${d.adimlar.map((a) => `<li>${adim(a)}</li>`).join('')}</ol>
<p class="kart-satir"><span class="etiket">Kayıt kartında</span>${bitisik(d.kart)}</p>
${s ? `<div class="sablon"><p class="etiket">Bu durumda “${kac(s.ad)}” hazır metnini kullanın.</p>${s.konu ? `<p><b>Konu: ${bitisik(s.konu)}</b></p>` : ''}<p class="govde">${bitisik(s.metin)}</p></div>` : ''}
</div>`;
}

function blokHtml(k) {
  switch (k.t) {
    case 'p': return `<div class="giris">${paragraflar(k.metin)}</div>`;
    case 'madde': return `<ul class="madde">${k.metin.map((m) => `<li>${bitisik(m)}</li>`).join('')}</ul>`;
    case 'adimlar': return `<ol class="adimlar${k.numarasiz ? ' numarasiz' : ''}">${k.items.map((a) => `<li><div><h3>${bitisik(a.baslik)}</h3>${paragraflar(a.metin)}</div></li>`).join('')}</ol>`;
    case 'kitle': return `<div class="kartlar">${k.items.map((x) => `<div class="kart"><h3>${bitisik(x.ad)}</h3><p>${bitisik(x.ihtiyac)}</p><p>${bitisik(x.ulasim)}</p><blockquote>${bitisik(x.mesaj)}</blockquote><p>${bitisik(x.uygunluk)}</p><p>${bitisik(x.sonrasi)}</p></div>`).join('')}</div>`;
    case 'kitle-ozet': return `<div class="kartlar giris">${k.items.map((x) => `<div class="kart"><h3>${bitisik(x.ad)}</h3><p>${bitisik(x.metin)}</p></div>`).join('')}</div>`;
    case 'sorun': return `<dl class="sorunlar">${k.items.map((s) => `<div class="kart"><dt>${bitisik(s.kosul)}</dt><dd><p>${bitisik(s.islem)}</p><p>${bitisik(s.sonuc)}</p></dd></div>`).join('')}</dl>`;
    case 'gorev': return `<div class="kartlar gorev">${k.items.map((g) => `<div class="kart"><h3>${bitisik(g.task)}</h3><p class="olcu">${bitisik(g.measure)}</p></div>`).join('')}</div>`;
    case 'harita': return `<ol class="harita giris">${k.items.map((a) => `<li class="kart"><span class="no">${a.no}</span><div><h3>${bitisik(a.ad)}</h3><p class="ikincil">${bitisik(a.gun)}</p><p>${bitisik(a.kart)}</p>${paragraflar(a.cikislar)}</div></li>`).join('')}
<li class="kart son"><span class="no">✓</span><div><h3>Süreç biter</h3>${paragraflar(k.son)}</div></li></ol>`;
    case 'asama': return `<p class="gun">${bitisik(k.gun)}</p>
<div class="sinir"><p class="etiket">Başlar</p>${paragraflar(k.baslar)}</div>
<h3>Bu aşamada karşılaşacağınız durumlar</h3>
<div class="durumlar">${k.durumlar.map(durumHtml).join('')}</div>
<div class="sinir"><p class="etiket">Biter</p><p>${bitisik(k.biter)}</p><ul class="cikislar">${k.cikislar.map((c) => `<li><p><b>${bitisik(c.kosul)}</b></p><p>${bitisik(c.kart)}</p>${c.sonra ? `<p>${bitisik(c.sonra.metin)}${c.sonra.hedef ? ` <span class="git">${c.sonra.hedefNo ? `${kac(c.sonra.hedefNo)} ` : ''}${bitisik(c.sonra.hedef)}</span>` : ''}</p>` : ''}</li>`).join('')}</ul></div>`;
    case 'durumlar': return `<div class="durumlar">${k.items.map(durumHtml).join('')}</div>`;
    default: throw new Error(`Bilinmeyen blok: ${k.t}`);
  }
}

export function kitapcikHtml(b) {
  const t = TEMA[b.proje];
  const altBilgi = `${MARKA[b.proje]} ${b.baslik.charAt(0).toLocaleLowerCase('tr')}${b.baslik.slice(1)}`;
  const tekKisim = b.kisimlar.length === 1;
  const kisimlar = b.kisimlar.map((k, i) => `<article class="kisim">
${tekKisim ? '' : `<p class="kisim-ust">Bölüm ${i + 1}</p>`}<h1>${bitisik(k.baslik)}</h1>
${i === 0 && b.giris ? `<div class="giris">${paragraflar(b.giris)}</div>` : ''}
${k.bolumler.map((s) => `<section><h2>${bitisik(s.baslik)}</h2>${s.bloklar.map(blokHtml).join('\n')}</section>`).join('\n')}
</article>`).join('\n');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${kac(altBilgi)}</title><style>${css(t, altBilgi)}</style></head>
<body>${kapak(b, t)}
${kisimlar}
</body></html>`;
}
