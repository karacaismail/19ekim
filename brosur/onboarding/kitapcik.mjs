// A4 dikey el kitapçığı. Metin akarak sayfalara yerleşir. Chromium sayfaları kendisi böler.
// Kapak ilk sayfadır ve kenar boşluğu yoktur. Öteki sayfaların altında belge adı ve sayfa numarası bulunur.
// Yazı boyları: gövde 11,5 pt, en küçük gövde 11 pt, yalnız alt bilgi 9 pt.
// Kavisli kutularda renkli kenar çizgisi kullanılmaz. Ayrım yüzey tonu ve boşlukla yapılır.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { MARKA, TARIH } from './kaynak.mjs';
import { TEMA, YAZI_TIPI_KLASORU, GORSEL } from './tema.mjs';
import { PASTEL, TONLAR, ton, ikonSvg, bolumIkonu, BEYAZ } from './gorsel.mjs';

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
  --b1: 1.5mm; --b2: 3mm; --b3: 5mm; --b4: 8mm; --b5: 12mm; --kose: 0mm; }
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
.madde li::before { content: ""; position: absolute; left: 0.6mm; top: 0.5em; width: 2.4mm; height: 2.4mm; background: var(--vurgu-sekil); }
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
${GORSEL_CSS}`;
}

function kapak(b, t) {
  const marka = MARKA[b.proje];
  const baslik = `${marka} ${b.baslik.charAt(0).toLocaleLowerCase('tr')}${b.baslik.slice(1)}`;
  if (b.proje === 'segika') {
    return `<section class="kapak" style="background:var(--koyu)">
  <img src="${resim(GORSEL.segikaKapak)}" alt="" style="position:absolute;inset:0 0 auto 0;width:100%;height:150mm;object-fit:cover;object-position:35% 20%">
  <div style="position:absolute;left:0;right:0;top:150mm;bottom:0;padding:14mm 17mm 16mm;color:var(--koyu-metin);display:flex;flex-direction:column">
    <p style="font-size:26pt;font-weight:800;letter-spacing:-0.03em;line-height:1">Segika<span style="display:inline-block;width:0.26em;height:0.26em;border-radius:50%;background:var(--vurgu-sekil);margin-left:0.06em"></span></p>
    <div class="kapak-mozaik" style="margin-top:7mm">${KAPAK_IKON.map((ad, i) => pikto(ad, ton(i), 'orta')).join('')}</div>
    <p style="margin-top:7mm;font-size:13pt;font-weight:600;color:var(--vurgu-sekil)">${kac(b.kime)}</p>
    <h1 style="color:var(--koyu-metin);font-size:30pt;margin:2mm 0 0">${kac(baslik)}</h1>
    <p style="margin-top:6mm;font-size:12pt;max-width:150mm">${kac(b.kapakNot ?? 'Onboarding, işe başlangıç eğitimi demektir.')}</p>
    <p style="margin-top:auto;font-size:12pt;color:var(--koyu-ikincil)">${b.tarih ?? TARIH}</p>
  </div>
</section>`;
  }
  return `<section class="kapak" style="background:var(--vurgu-sekil);color:var(--vurgu-sekil-metin);padding:22mm 20mm 18mm;display:flex;flex-direction:column">
  <img src="${resim(GORSEL.thoptanLogo)}" alt="Thoptan" style="width:62mm;display:block">
  <div class="kapak-mozaik" style="margin-top:22mm">${KAPAK_IKON.map((ad, i) => pikto(ad, ton(i), 'buyuk')).join('')}</div>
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
    case 'kitle': return `<div class="kartlar">${k.items.map((x, i) => `<div class="kart ${tc(i)}"><h3>${bitisik(x.ad)}</h3><p>${bitisik(x.ihtiyac)}</p><p>${bitisik(x.ulasim)}</p><blockquote>${bitisik(x.mesaj)}</blockquote><p>${bitisik(x.uygunluk)}</p><p>${bitisik(x.sonrasi)}</p></div>`).join('')}</div>`;
    case 'kitle-ozet': return `<div class="kartlar giris">${k.items.map((x, i) => `<div class="kart ${tc(i)}"><h3>${bitisik(x.ad)}</h3><p>${bitisik(x.metin)}</p></div>`).join('')}</div>`;
    case 'sorun': return `<dl class="sorunlar">${k.items.map((s, i) => `<div class="kart ${tc(i + 2)}"><dt>${bitisik(s.kosul)}</dt><dd><p>${bitisik(s.islem)}</p><p>${bitisik(s.sonuc)}</p></dd></div>`).join('')}</dl>`;
    case 'gorev': return `<div class="kartlar gorev">${k.items.map((g, i) => `<div class="kart ${tc(i)}"><h3>${bitisik(g.task)}</h3><p class="olcu">${bitisik(g.measure)}</p></div>`).join('')}</div>`;
    case 'harita': return `<ol class="harita giris">${k.items.map((a) => `<li class="kart"><span class="no">${a.no}</span><div><h3>${bitisik(a.ad)}</h3><p class="ikincil">${bitisik(a.gun)}</p><p>${bitisik(a.kart)}</p>${paragraflar(a.cikislar)}</div></li>`).join('')}
<li class="kart son"><span class="no">✓</span><div><h3>Süreç biter</h3>${paragraflar(k.son)}</div></li></ol>`;
    case 'asama': return `<p class="gun">${bitisik(k.gun)}</p>
<div class="sinir"><p class="etiket">Başlar</p>${paragraflar(k.baslar)}</div>
<h3>Bu aşamada karşılaşacağınız durumlar</h3>
<div class="durumlar">${k.durumlar.map(durumHtml).join('')}</div>
<div class="sinir"><p class="etiket">Biter</p><p>${bitisik(k.biter)}</p><ul class="cikislar">${k.cikislar.map((c) => `<li><p><b>${bitisik(c.kosul)}</b></p><p>${bitisik(c.kart)}</p>${c.sonra ? `<p>${bitisik(c.sonra.metin)}${c.sonra.hedef ? ` <span class="git">${c.sonra.hedefNo ? `${kac(c.sonra.hedefNo)} ` : ''}${bitisik(c.sonra.hedef)}</span>` : ''}</p>` : ''}</li>`).join('')}</ul></div>`;
    case 'durumlar': return `<div class="durumlar">${k.items.map(durumHtml).join('')}</div>`;
    default: return gorselBlok(k);
  }
}

/* ---------- Görsel dil: flat 2.0, pastel zemin, piktogram ve oyunlaştırma (13 Aralık 2026 Pazar) ---------- */
const tc = (i) => `t-${ton(i)}`;
const pikto = (ad, t, boyut = 'orta') => `<span class="pikto p-${boyut} t-${t}" aria-hidden="true">${ikonSvg(ad, BEYAZ, 24, 2)}</span>`;
const KAPAK_IKON = ['telefon', 'takvim', 'mesaj', 'kupa', 'hedef', 'kisiler'];
const kutu = () => '<span class="kutucuk" aria-hidden="true"></span>';
const mozaik = (ikonlar, kayma) => `<div class="mozaik" aria-hidden="true">${[...new Set([...ikonlar, 'kupa', 'yildiz', 'hedef', 'roket', 'parilti', 'el'])].slice(0, 6)
  .map((ad, i) => `<span class="${tc(i + kayma)}">${pikto(ad, ton(i + kayma), 'kucuk')}</span>`).join('')}</div>`;

const TON_CSS = TONLAR.map((t) => `.t-${t} { --t-bg: ${PASTEL[t].bg}; --t-ink: ${PASTEL[t].ink}; --t-guclu: ${PASTEL[t].guclu}; }`).join('\n');
const SIRA_CSS = TONLAR.map((t, i) => `.madde li:nth-child(6n+${i + 1})::before, .adimlar > li:nth-child(6n+${i + 1})::before, .harita li:nth-child(6n+${i + 1}) .no { background: ${PASTEL[t].guclu}; color: ${BEYAZ}; }`).join('\n');

const GORSEL_CSS = `${TON_CSS}
${SIRA_CSS}
.kart, .durum { background: var(--t-bg, var(--yuzey)); color: var(--t-ink, var(--metin)); box-shadow: 1.4mm 1.4mm 0 var(--t-guclu, var(--cizgi)); padding: var(--b3); margin-right: 1.4mm; }
.kart h3, .durum h3, .kart dt { color: var(--t-ink, var(--baslik)); }
.kartlar, .sorunlar, .durumlar { gap: var(--b4); }
blockquote { background: ${BEYAZ}; }
.sinir { background: ${PASTEL.limon.bg}; color: ${PASTEL.limon.ink}; box-shadow: 1.4mm 1.4mm 0 ${PASTEL.limon.guclu}; margin-right: 1.4mm; }
.harita .son .no { background: ${PASTEL.nane.guclu}; color: ${BEYAZ}; }
.adimlar > li::before, .no { border-radius: 0; }
.pikto { display: inline-flex; align-items: center; justify-content: center; flex: none; background: var(--t-guclu); box-shadow: 0.8mm 0.8mm 0 var(--t-ink); }
.pikto svg { width: 62%; height: 62%; }
.p-kucuk { width: 8mm; height: 8mm; box-shadow: 0.6mm 0.6mm 0 var(--t-ink); }
.p-orta { width: 11mm; height: 11mm; }
.p-buyuk { width: 15mm; height: 15mm; box-shadow: 1.2mm 1.2mm 0 var(--t-ink); }
.h2-ikon { display: grid; grid-template-columns: auto 1fr; align-items: center; gap: var(--b3); break-inside: avoid; }
.h2-ikon::after { content: ""; grid-column: 1 / -1; height: 40mm; margin-bottom: -40mm; }
.denklem, .harita6, .hafta-grafik, .yuz, .serit-kap, .ondort, .ondort-lejant, .pay, .yapyapma, .tablo, .rozetler { break-inside: avoid; }
.kapak-mozaik { display: flex; gap: 3mm; }
.kisim-bant { display: grid; grid-template-columns: 1fr auto; gap: var(--b4); align-items: center; padding: var(--b4); margin-bottom: var(--b5); background: var(--t-bg); color: var(--t-ink); box-shadow: 2mm 2mm 0 var(--t-guclu); margin-right: 2mm; }
.kisim-bant h1 { color: var(--t-ink); margin: var(--b1) 0 var(--b2); }
.kisim-bant .kisim-ust { color: var(--t-ink); }
.kisim-icerik { font-weight: 500; }
.mozaik { display: grid; grid-template-columns: repeat(3, 12mm); gap: 2.5mm; }
.mozaik > span { width: 12mm; height: 12mm; display: flex; align-items: center; justify-content: center; background: ${BEYAZ}; }
.kutucuk { display: inline-block; flex: none; width: 5.5mm; height: 5.5mm; border: 0.5mm solid var(--metin); background: ${BEYAZ}; }
.etiket-hap { display: inline-block; padding: 0.4mm 2mm; background: var(--t-ink); color: var(--t-bg); font-weight: 700; font-size: var(--kucuk); }
.gk-baslik { display: flex; align-items: center; gap: var(--b3); font-size: var(--h3); font-weight: 700; }
.gorsel { margin: var(--b4) 0; break-inside: avoid; }
.gorsel-not { font-weight: 500; margin-top: var(--b2); }

/* Hedef kartları */
.hedefler { display: grid; grid-template-columns: 1fr 1fr; gap: var(--b4) var(--b4); margin: var(--b4) 1.6mm var(--b4) 0; }
.hedef { background: ${BEYAZ}; box-shadow: 1.6mm 1.6mm 0 var(--t-guclu); padding: var(--b3); break-inside: avoid; outline: 0.3mm solid ${PASTEL.gok.bg}; }
.hedef-ad { display: flex; align-items: center; gap: var(--b2); font-weight: 700; line-height: 1.25; }
.hedef-sayi { font-size: 28pt; font-weight: 800; line-height: 1.1; margin: var(--b2) 0 var(--b1); color: var(--t-ink); }
.hedef-aralik { display: inline-block; padding: 0.4mm 2mm; background: var(--t-bg); color: var(--t-ink); font-weight: 700; }
.hedef p + p { margin-top: var(--b1); }

/* Görev kartı ve rozetler */
.gorev-karti { background: ${PASTEL.limon.bg}; color: ${PASTEL.limon.ink}; box-shadow: 2mm 2mm 0 ${PASTEL.limon.guclu}; padding: var(--b4); margin: var(--b4) 2mm var(--b4) 0; break-inside: avoid; }
.gk-liste { list-style: none; display: grid; gap: var(--b2); margin: var(--b3) 0; }
.gk-liste li { display: flex; gap: var(--b3); align-items: flex-start; background: ${BEYAZ}; color: var(--metin); padding: var(--b2) var(--b3); }
.gk-no { font-weight: 700; min-width: 7mm; }
.rozetler { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--b3); margin-top: var(--b3); }
.rozet { background: ${BEYAZ}; color: var(--metin); padding: var(--b3); display: grid; gap: var(--b1); justify-items: start; box-shadow: 1mm 1mm 0 var(--t-guclu); }
.rozet b { font-size: var(--h3); }
.rozet-alt { display: flex; align-items: center; gap: var(--b2); font-weight: 500; }

/* Haftalık çubuk grafik */
.hafta-grafik { display: grid; grid-template-columns: repeat(6, 1fr); gap: 3mm; align-items: end; padding: var(--b4); background: ${PASTEL.nane.bg}; box-shadow: 2mm 2mm 0 ${PASTEL.nane.guclu}; margin-right: 2mm; }
.hafta-gun { display: grid; gap: var(--b1); justify-items: center; color: ${PASTEL.nane.ink}; font-weight: 700; }
.hafta-iz { width: 100%; height: 40mm; display: flex; align-items: flex-end; background: ${BEYAZ}; }
.hafta-iz > span { display: block; width: 100%; background: ${PASTEL.seftali.guclu}; }
.hafta-iz > span.cmt { background: ${PASTEL.lavanta.guclu}; }
.hafta-randevu { display: inline-flex; align-items: center; gap: 1mm; background: ${BEYAZ}; padding: 0 1.5mm; }
.hafta-randevu svg { width: 4.5mm; height: 4.5mm; }

/* 100 nokta */
.yuz { display: grid; grid-template-columns: 70mm 1fr; gap: var(--b4); align-items: center; background: ${BEYAZ}; padding: var(--b4); box-shadow: 2mm 2mm 0 ${PASTEL.gok.guclu}; outline: 0.3mm solid ${PASTEL.gok.bg}; margin-right: 2mm; }
.yuz svg { width: 70mm; height: 70mm; }
.lejant { list-style: none; display: grid; gap: var(--b2); }
.lejant li { display: flex; align-items: flex-start; gap: var(--b2); }
.lejant-nokta { flex: none; width: 4.5mm; height: 4.5mm; border-radius: 50%; margin-top: 0.8mm; }
.lejant-nokta.bos { background: ${BEYAZ}; border: 0.5mm solid var(--metin); }

/* Denklem */
.denklem { display: flex; align-items: stretch; gap: 2mm; margin: var(--b4) 2mm var(--b4) 0; }
.denklem-kutu { flex: 1; display: grid; gap: var(--b1); align-content: start; padding: var(--b3); background: var(--t-bg); color: var(--t-ink); box-shadow: 1.2mm 1.2mm 0 var(--t-guclu); }
.denklem-kutu b { font-size: 22pt; line-height: 1.1; }
.denklem-ok { align-self: center; display: flex; }
.denklem-ok svg { width: 6mm; height: 6mm; }

/* Rampa */
.rampa { display: grid; gap: var(--b4); margin-right: 2mm; }
.rampa-satir { background: var(--t-bg); color: var(--t-ink); padding: var(--b3); box-shadow: 1.4mm 1.4mm 0 var(--t-guclu); break-inside: avoid; }
.rampa-iz { background: ${BEYAZ}; height: 10mm; margin: var(--b2) 0; }
.rampa-iz > span { display: flex; align-items: center; justify-content: flex-end; height: 100%; padding-right: 2mm; background: var(--t-guclu); color: ${BEYAZ}; font-weight: 800; font-size: 15pt; }

/* Gün şeridi */
.serit-kap { background: ${BEYAZ}; padding: var(--b4); box-shadow: 2mm 2mm 0 ${PASTEL.gok.guclu}; outline: 0.3mm solid ${PASTEL.gok.bg}; margin-right: 2mm; }
.serit { display: flex; gap: 0.6mm; height: 13mm; }
.serit > span { display: block; }
.serit-uclar { display: flex; justify-content: space-between; font-weight: 700; margin: var(--b1) 0 var(--b3); }
.serit-lejant { list-style: none; display: grid; grid-template-columns: 1fr 1fr; gap: var(--b2) var(--b4); }
.serit-lejant li { display: flex; align-items: center; gap: var(--b2); }
.saatler { list-style: none; display: grid; gap: var(--b2); margin-top: var(--b4); }
.saatler li { display: grid; grid-template-columns: 30mm 1fr; gap: var(--b3); align-items: start; padding: var(--b2) var(--b3); background: var(--t-bg); color: var(--t-ink); break-inside: avoid; }
.saat { display: flex; align-items: center; gap: var(--b2); font-weight: 700; }

/* Simgeli kartlar */
.ikon-kartlar { display: grid; grid-template-columns: 1fr 1fr; gap: var(--b4); margin: var(--b3) 2mm var(--b4) 0; }
.ikon-kart { background: var(--t-bg); color: var(--t-ink); padding: var(--b3); box-shadow: 1.4mm 1.4mm 0 var(--t-guclu); break-inside: avoid; display: grid; gap: var(--b2); align-content: start; }
.ikon-kart h3 { color: var(--t-ink); margin: 0; display: flex; align-items: center; gap: var(--b2); }
.ikon-kart ol { padding-left: 5mm; display: grid; gap: var(--b1); }

/* Konuşma */
.harita6 { display: grid; grid-template-columns: repeat(3, 1fr); gap: var(--b3); margin: var(--b3) 2mm var(--b4) 0; }
.harita6 > div { display: grid; gap: var(--b2); justify-items: start; padding: var(--b3); background: var(--t-bg); color: var(--t-ink); box-shadow: 1.2mm 1.2mm 0 var(--t-guclu); font-weight: 700; line-height: 1.25; }
.konusma-adim { background: ${BEYAZ}; padding: var(--b3) var(--b4); margin: 0 2mm var(--b4) 0; box-shadow: 1.6mm 1.6mm 0 var(--t-guclu); outline: 0.3mm solid var(--t-bg); break-inside: avoid; display: grid; gap: var(--b2); }
.konusma-adim h3 { display: flex; align-items: center; gap: var(--b3); margin: 0; }
.balon { padding: var(--b2) var(--b3); }
.balon.siz { background: ${PASTEL.seftali.bg}; color: ${PASTEL.seftali.ink}; margin-right: 14mm; }
.balon.musteri { background: ${PASTEL.gok.bg}; color: ${PASTEL.gok.ink}; margin-left: 14mm; }
.itiraz { display: grid; gap: var(--b2); padding: var(--b3); background: ${BEYAZ}; box-shadow: 1.4mm 1.4mm 0 ${PASTEL.limon.guclu}; outline: 0.3mm solid ${PASTEL.limon.bg}; margin: 0 2mm var(--b4) 0; break-inside: avoid; }

/* Yapın ve yapmayın */
.yapyapma { display: grid; grid-template-columns: 1fr 1fr; gap: var(--b4); margin-right: 2mm; break-inside: avoid; }
.yapyapma > div { background: var(--t-bg); color: var(--t-ink); padding: var(--b3); box-shadow: 1.4mm 1.4mm 0 var(--t-guclu); }
.yapyapma ul { list-style: none; display: grid; gap: var(--b2); margin-top: var(--b2); }
.yapyapma li { display: grid; grid-template-columns: 5mm 1fr; gap: var(--b2); }
.yapyapma li svg { width: 5mm; height: 5mm; margin-top: 0.6mm; }

/* Tablo, yasaklar */
.tablo { width: 100%; border-collapse: collapse; margin: var(--b3) 0; }
.tablo th, .tablo td { padding: var(--b2) var(--b3); text-align: left; vertical-align: top; }
.tablo th { background: ${PASTEL.limon.bg}; color: ${PASTEL.limon.ink}; width: 45%; }
.tablo tr:nth-child(even) td { background: ${PASTEL.gok.bg}; color: ${PASTEL.gok.ink}; }
.yasaklar { list-style: none; display: grid; gap: var(--b2); }
.yasaklar li { display: flex; gap: var(--b3); align-items: flex-start; padding: var(--b2) var(--b3); background: ${PASTEL.pembe.bg}; color: ${PASTEL.pembe.ink}; break-inside: avoid; }

/* Seviye merdiveni */
.seviyeler { list-style: none; display: grid; gap: var(--b3); margin: var(--b4) 2mm var(--b4) 0; }
.seviye { display: grid; grid-template-columns: 15mm 1fr 6mm; gap: var(--b3); align-items: center; padding: var(--b3); background: var(--t-bg); color: var(--t-ink); box-shadow: 1.4mm 1.4mm 0 var(--t-guclu); break-inside: avoid; }
.seviye:nth-child(2) { margin-left: 8mm; } .seviye:nth-child(3) { margin-left: 16mm; } .seviye:nth-child(4) { margin-left: 24mm; } .seviye:nth-child(5) { margin-left: 32mm; }
.seviye-no { width: 15mm; height: 15mm; display: flex; align-items: center; justify-content: center; background: var(--t-guclu); color: ${BEYAZ}; font-size: 20pt; font-weight: 800; box-shadow: 1mm 1mm 0 var(--t-ink); }
.seviye b { font-size: var(--h3); }
.seviye i { font-style: normal; font-weight: 600; }

/* 14 gün ve pay */
.ondort { display: grid; grid-template-columns: repeat(15, 1fr); gap: 1mm; margin: var(--b3) 0; }
.ondort > span { height: 11mm; display: flex; align-items: center; justify-content: center; font-weight: 700; background: ${PASTEL.gok.bg}; color: ${PASTEL.gok.ink}; }
.ondort > span.is { background: var(--t-guclu); color: ${BEYAZ}; }
.ondort-lejant { list-style: none; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: var(--b2); margin-bottom: var(--b4); }
.ondort-lejant li { display: flex; align-items: center; gap: var(--b2); }
.ondort-lejant .kare { width: 7mm; height: 7mm; display: flex; align-items: center; justify-content: center; background: var(--t-guclu); color: ${BEYAZ}; font-weight: 700; }
.pay { display: flex; gap: 0.8mm; height: 13mm; margin: var(--b3) 0 var(--b2); }
.pay > span { display: flex; align-items: center; padding-left: var(--b3); background: var(--t-guclu); color: ${BEYAZ}; font-weight: 800; font-size: 15pt; }
`;

function gorselBlok(k) {
  switch (k.t) {
    case 'hedefler': return `<div class="hedefler">${k.items.map((h, i) => { const t = ton(i + (k.kayma ?? 0)); return `<div class="hedef t-${t}">
<p class="hedef-ad">${pikto(h.ikon, t)}<span>${bitisik(h.ad)}</span></p><p class="hedef-sayi">${bitisik(h.hedef)}</p>
<p><span class="hedef-aralik">${bitisik(h.aralik)}</span></p><p>${bitisik(h.ne)}</p></div>`; }).join('')}</div>`;
    case 'gorevKarti': return `<div class="gorev-karti t-limon"><p class="gk-baslik">${pikto('kupa', 'limon')}<span>${bitisik(k.baslik)}</span></p>
<ol class="gk-liste">${k.gorevler.map((g, i) => `<li>${kutu()}<span class="gk-no">${i + 1}.</span><span>${bitisik(g.baslik)}</span></li>`).join('')}</ol>
${k.rozetler ? `<div class="rozetler">${k.rozetler.map((r, i) => `<div class="rozet t-${ton(i + 1)}">${pikto(r.ikon, ton(i + 1))}<b>${bitisik(r.ad)} rozeti</b><p>${bitisik(r.kosul)}</p><p class="rozet-alt">${kutu()} Kazandım</p></div>`).join('')}</div>` : ''}
<p class="gorsel-not">${bitisik(k.not)}</p></div>`;
    case 'hafta': return `<div class="gorsel"><div class="hafta-grafik">${k.gunler.map((g) => `<div class="hafta-gun"><span>${g.arama}</span>
<span class="hafta-iz"><span class="${g.arama < 100 ? 'cmt' : ''}" style="height:${Math.round(g.arama / 110 * 100)}%"></span></span>
<span>${kac(g.kisa)}</span><span class="hafta-randevu">${ikonSvg('takvim', PASTEL.nane.ink, 18)} ${g.randevu}</span></div>`).join('')}</div>
<p class="gorsel-not">${bitisik(k.not)} Çubuk arama sayısıdır. Takvim simgesinin yanındaki sayı randevudur.</p></div>`;
    case 'yuzNokta': {
      const noktalar = k.gruplar.flatMap((g) => Array.from({ length: g.sayi }, () => g.ton));
      return `<div class="gorsel yuz"><svg viewBox="0 0 200 200" aria-hidden="true">${noktalar.map((t, i) => `<circle cx="${10 + (i % 10) * 20}" cy="${10 + Math.floor(i / 10) * 20}" r="7.5" ${t ? `fill="${PASTEL[t].guclu}"` : `fill="${BEYAZ}" stroke="${PASTEL.gok.ink}" stroke-width="2"`}/>`).join('')}</svg>
<ul class="lejant">${k.gruplar.map((g) => `<li><span class="lejant-nokta${g.ton ? '' : ' bos'}" ${g.ton ? `style="background:${PASTEL[g.ton].guclu}"` : ''}></span><span><b>${g.sayi}</b> ${bitisik(g.ad)}</span></li>`).join('')}</ul></div>`;
    }
    case 'denklem': return `<div class="denklem">${k.items.map((d, i) => `${i ? `<span class="denklem-ok">${ikonSvg('ok', PASTEL.gok.ink, 24, 2.5)}</span>` : ''}<div class="denklem-kutu t-${ton(i)}">${pikto(d.ikon, ton(i), 'kucuk')}<b>${bitisik(d.sayi)}</b><span>${bitisik(d.ad)}</span></div>`).join('')}</div>`;
    case 'rampa': return `<div class="rampa">${k.items.map((r, i) => `<div class="rampa-satir t-${ton(i + 3)}"><h3>${bitisik(r.donem)}: günde ${r.sayi} arama</h3>
<div class="rampa-iz"><span style="width:${Math.max(18, r.sayi)}%">${r.sayi}</span></div><p>${bitisik(r.ne)}</p></div>`).join('')}</div>`;
    case 'serit': {
      const toplam = k.satirlar.reduce((t, r) => t + r.sure, 0);
      const turler = [...new Map(k.satirlar.map((r) => [r.ad, r])).values()];
      return `<div class="gorsel serit-kap"><div class="serit">${k.satirlar.map((r) => `<span style="width:${(r.sure / toplam * 100).toFixed(2)}%;background:${PASTEL[r.ton].guclu}"></span>`).join('')}</div>
<p class="serit-uclar"><span>${k.satirlar[0].s}</span><span>${k.bitis}</span></p>
<ul class="serit-lejant">${turler.map((r) => `<li>${pikto(r.ikon, r.ton, 'kucuk')}<span>${bitisik(r.ad)}</span></li>`).join('')}</ul></div>
<ol class="saatler">${k.satirlar.map((r) => `<li class="t-${r.ton}"><span class="saat">${pikto(r.ikon, r.ton, 'kucuk')} ${r.s}</span><span>${bitisik(r.x)}</span></li>`).join('')}</ol>`;
    }
    case 'ikonKartlar': return `<div class="ikon-kartlar">${k.items.map((x, i) => { const t = x.ton ?? ton(i); return `<div class="ikon-kart t-${t}">
${x.etiket ? `<p><span class="etiket-hap">${bitisik(x.etiket)}</span></p>` : ''}<h3>${pikto(x.ikon, t, 'kucuk')}<span>${bitisik(x.baslik)}</span></h3>
${x.metin ? paragraflar(x.metin) : ''}${x.liste ? `<ol>${x.liste.map((y) => `<li>${bitisik(y)}</li>`).join('')}</ol>` : ''}</div>`; }).join('')}</div>`;
    case 'konusma': return `<div class="harita6">${k.items.map((a, i) => `<div class="t-${ton(i)}">${pikto(a.ikon, ton(i), 'kucuk')}<span>${i + 1}. ${bitisik(a.baslik)}</span></div>`).join('')}</div>
${k.items.map((a, i) => `<div class="konusma-adim t-${ton(i)}"><h3>${pikto(a.ikon, ton(i))}<span>${i + 1}. adım: ${bitisik(a.baslik)}</span></h3><p>${bitisik(a.ne)}</p>
${a.ornek.map((o) => `<p class="balon ${o.kim === 'Siz' ? 'siz' : 'musteri'}"><b>${kac(o.kim)}:</b> ${bitisik(o.soz)}</p>`).join('')}</div>`).join('')}`;
    case 'itiraz': return k.items.map((x) => `<div class="itiraz"><p class="balon musteri"><b>Müşteri:</b> ${bitisik(x.der)}</p><p class="balon siz"><b>Siz:</b> ${bitisik(x.soyle)}</p></div>`).join('');
    case 'yapYapma': return `<div class="yapyapma"><div class="t-nane"><p class="gk-baslik">${pikto('tik', 'nane')}<span>Yapın</span></p><ul>${k.yap.map((x) => `<li>${ikonSvg('tik', PASTEL.nane.guclu, 20)}<span>${bitisik(x)}</span></li>`).join('')}</ul></div>
<div class="t-pembe"><p class="gk-baslik">${pikto('x', 'pembe')}<span>Yapmayın</span></p><ul>${k.yapma.map((x) => `<li>${ikonSvg('x', PASTEL.pembe.guclu, 20, 2.5)}<span>${bitisik(x)}</span></li>`).join('')}</ul></div></div>`;
    case 'tablo': return `<table class="tablo"><tbody>${k.satirlar.map(([a, b2]) => `<tr><th scope="row">${bitisik(a)}</th><td>${bitisik(b2)}</td></tr>`).join('')}</tbody></table>`;
    case 'yasak': return `<ul class="yasaklar">${k.metin.map((x) => `<li>${pikto('x', 'pembe', 'kucuk')}<span>${bitisik(x)}</span></li>`).join('')}</ul>`;
    case 'seviyeler': return `<ol class="seviyeler">${k.items.map((s, i) => `<li class="seviye t-${ton(i)}"><span class="seviye-no">${s.no}</span>
<div><b>${s.no}. seviye: ${bitisik(s.ad)}</b><p>${bitisik(s.kosul)}</p><p><i>“${bitisik(s.mesaj)}”</i></p></div>${kutu()}</li>`).join('')}</ol>
<div class="sinir"><p class="etiket">Oyunun kuralları</p><p>${bitisik(k.kural)}</p></div>`;
    case 'ondort': return `<div class="ondort">${Array.from({ length: 15 }, (_, g) => { const d = k.gunler.find((x) => x.gun === g); return `<span class="${d ? `is t-${d.ton}` : ''}">${g}</span>`; }).join('')}</div>
<ul class="ondort-lejant">${k.gunler.map((d) => `<li class="t-${d.ton}"><span class="kare">${d.gun}</span><span>${d.gun}. gün: ${bitisik(d.ad)}</span></li>`).join('')}</ul>`;
    case 'pay': return `<div class="pay">${k.parcalar.map((x) => `<span class="t-${x.ton}" style="flex:${x.sayi} 1 0">${x.sayi}</span>`).join('')}</div>
<ul class="serit-lejant">${k.parcalar.map((x) => `<li class="t-${x.ton}">${pikto(x.ton === 'pembe' ? 'el' : 'telefon', x.ton, 'kucuk')}<span>${x.sayi} ${bitisik(x.ad)}</span></li>`).join('')}</ul>
<p class="gorsel-not">${bitisik(k.metin)}</p>`;
    default: throw new Error(`Bilinmeyen blok: ${k.t}`);
  }
}

export function kitapcikHtml(b) {
  const t = TEMA[b.proje];
  const altBilgi = `${MARKA[b.proje]} ${b.baslik.charAt(0).toLocaleLowerCase('tr')}${b.baslik.slice(1)}`;
  const tekKisim = b.kisimlar.length === 1;
  let sira = 0;
  const kisimlar = b.kisimlar.map((k, i) => `<article class="kisim">
<header class="kisim-bant ${tc(i)}"><div>${tekKisim ? '' : `<p class="kisim-ust">Bölüm ${i + 1}</p>`}<h1>${bitisik(k.baslik)}</h1>
<p class="kisim-icerik">${k.bolumler.length} konu: ${k.bolumler.slice(0, 4).map((x) => bitisik(x.baslik)).join(', ')}${k.bolumler.length > 4 ? ' ve diğerleri' : ''}.</p></div>
${mozaik(k.bolumler.map((x) => bolumIkonu(x.baslik)), i)}</header>
${i === 0 && b.giris ? `<div class="giris">${paragraflar(b.giris)}</div>` : ''}
${k.bolumler.map((s) => { const n = sira++; return `<section class="${tc(n)}"><h2 class="h2-ikon">${pikto(bolumIkonu(s.baslik), ton(n), 'orta')}<span>${bitisik(s.baslik)}</span></h2>${s.bloklar.map(blokHtml).join('\n')}</section>`; }).join('\n')}
</article>`).join('\n');
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>${kac(altBilgi)}</title><style>${css(t, altBilgi)}</style></head>
<body>${kapak(b, t)}
${kisimlar}
</body></html>`;
}
