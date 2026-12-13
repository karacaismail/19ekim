// Sunumun görsel slaytları (kullanıcı kararı 13 Aralık 2026 Pazar): hedef kartları, görev kartı, seviye merdiveni,
// 100 nokta, hafta grafiği, gün şeridi, konuşma balonları ve öteki bilgi grafikleri.
// Her blok, gövde alanına (x 0,7 inç, y 1,85 inç, 11,933 × 4,85 inç) yerleşen çizim nesneleri üretir.
// Nesneler: kutu, elips, ikon ve metin. Metin Arial’dir ve en küçük yazı 12 pt’dir. Taşma HTML önizlemede ölçülür.
import { PASTEL, ton, BEYAZ } from './gorsel.mjs';

export const BX = 0.7;
export const BY = 1.85;
export const BW = 13.333 - 2 * BX;
export const BH = 4.85;
const GOLGE = 0.08;
const KOYU = '#16181a';

/** Metnin verilen genişlikteki yaklaşık yüksekliği (inç). Arial ortalama harf genişliği yazı boyunun yarısından azdır. */
export function metinBoyu(metin, boyut, w) {
  const harf = Math.max(1, Math.floor((w * 72) / (boyut * 0.49)));
  const satir = String(metin).split('\n').reduce((t, s) => t + Math.max(1, Math.ceil((s.length * 1.04) / harf)), 0);
  return (satir * boyut * 1.2) / 72;
}

const m = (x, y, w, h, paragraflar, ek = {}) => ({ tip: 'metin', x, y, w, h, paragraflar, ...ek });
const yaz = (metin, boyut, renk, kalin = false, once = 0) => ({ metin, boyut, renk, kalin, once });
const kutu = (x, y, w, h, renk, ek = {}) => ({ tip: 'kutu', x, y, w, h, renk, ...ek });

/** Düz kart: güçlü renkte sert ofset gölge, üstünde pastel ya da beyaz yüzey. */
function kart(x, y, w, h, t, beyaz = false) {
  const p = PASTEL[t];
  return [kutu(x + GOLGE, y + GOLGE, w, h, p.guclu), kutu(x, y, w, h, beyaz ? BEYAZ : p.bg)];
}
/** Piktogram: güçlü renkli kare, koyu ofset gölge, beyaz simge. */
export function pik(ad, t, x, y, s) {
  const p = PASTEL[t];
  const g = s * 0.1;
  return [kutu(x + g, y + g, s, s, p.ink), kutu(x, y, s, s, p.guclu), { tip: 'ikon', ad, renk: BEYAZ, x: x + s * 0.19, y: y + s * 0.19, w: s * 0.62, h: s * 0.62 }];
}
const kutucuk = (x, y, s) => kutu(x, y, s, s, BEYAZ, { cizgi: KOYU });

/** Kart içinde alt alta metin: her parça kendi yüksekliğiyle yerleşir. */
function yigin(x, y, w, parcalar) {
  const o = [];
  let yy = y;
  for (const p of parcalar) {
    const h = metinBoyu(p.metin, p.boyut, w) + 0.04;
    yy += p.once ?? 0;
    o.push(m(x, yy, w, h, [yaz(p.metin, p.boyut, p.renk, p.kalin)]));
    yy += h;
  }
  return { o, y: yy };
}
const yiginBoyu = (w, parcalar) => parcalar.reduce((t, p) => t + (p.once ?? 0) + metinBoyu(p.metin, p.boyut, w) + 0.04, 0);

const grupla = (dizi, n) => Array.from({ length: Math.ceil(dizi.length / n) }, (_, i) => dizi.slice(i * n, i * n + n));
/** En çok `n` ögeli, boyları birbirine yakın gruplar. Son slayt neredeyse boş kalmaz. */
const dengeli = (dizi, n) => grupla(dizi, Math.ceil(dizi.length / Math.ceil(dizi.length / n)));

/* ---------- Bloklar ---------- */

function hedefler(k) {
  return grupla(k.items.map((h, i) => ({ ...h, t: ton(i + (k.kayma ?? 0)) })), 6).map((grup) => {
    const w = (BW - 0.5) / 3;
    const h = 2.35;
    return grup.flatMap((x, i) => {
      const cx = BX + (i % 3) * (w + 0.25);
      const cy = BY + Math.floor(i / 3) * (h + 0.15);
      const p = PASTEL[x.t];
      return [
        ...kart(cx, cy, w, h, x.t, true),
        ...pik(x.ikon, x.t, cx + 0.2, cy + 0.2, 0.5),
        m(cx + 0.85, cy + 0.12, w - 1.0, 0.66, [yaz(x.ad, 15, KOYU, true)], { dikey: 'middle' }),
        m(cx + 0.2, cy + 0.78, w - 0.4, 0.55, [yaz(x.hedef, 30, p.ink, true)]),
        kutu(cx + 0.2, cy + 1.33, w - 0.4, 0.32, p.bg),
        m(cx + 0.28, cy + 1.35, w - 0.56, 0.3, [yaz(x.aralik, 14, p.ink, true)]),
        m(cx + 0.2, cy + 1.7, w - 0.4, 0.62, [yaz(x.ne, 13, KOYU)]),
      ];
    });
  });
}

function gorevKarti(k) {
  const satirH = 0.44;
  const rozetli = Boolean(k.rozetler);
  const lw = rozetli ? 7.3 : BW - 0.1;
  const sigan = Math.floor((BH - 1.6) / (satirH + 0.06));
  return dengeli(k.gorevler, sigan).map((grup, gi) => {
    const o = [...kart(BX, BY, lw, BH - 0.1, 'limon'), ...pik('kupa', 'limon', BX + 0.25, BY + 0.2, 0.55),
      m(BX + 0.95, BY + 0.22, lw - 1.2, 0.5, [yaz(gi ? `${k.baslik} (devam)` : k.baslik, 22, PASTEL.limon.ink, true)], { dikey: 'middle' })];
    grup.forEach((g, i) => {
      const y = BY + 0.95 + i * (satirH + 0.06);
      o.push(kutu(BX + 0.25, y, lw - 0.5, satirH, BEYAZ), kutucuk(BX + 0.38, y + 0.07, 0.3),
        m(BX + 0.85, y + 0.04, lw - 1.2, satirH - 0.08, [yaz(`${gi * Math.ceil(k.gorevler.length / Math.ceil(k.gorevler.length / sigan)) + i + 1}. ${g.baslik}`, 15, KOYU)], { dikey: 'middle' }));
    });
    o.push(m(BX + 0.25, BY + BH - 0.55, lw - 0.5, 0.4, [yaz(k.not, 13, PASTEL.limon.ink, true)]));
    if (rozetli) {
      const rx = BX + lw + 0.35;
      const rw = BW - lw - 0.35;
      const rh = (BH - 0.1 - 0.3) / 3;
      k.rozetler.forEach((r, i) => {
        const t = ton(i + 1);
        const y = BY + i * (rh + 0.15);
        o.push(...kart(rx, y, rw, rh, t), ...pik(r.ikon, t, rx + 0.2, y + 0.2, 0.6),
          m(rx + 0.95, y + 0.18, rw - 1.1, 0.4, [yaz(`${r.ad} rozeti`, 18, PASTEL[t].ink, true)]),
          m(rx + 0.95, y + 0.52, rw - 1.1, 0.5, [yaz(r.kosul, 13, PASTEL[t].ink)]),
          kutucuk(rx + 0.95, y + rh - 0.38, 0.26), m(rx + 1.35, y + rh - 0.41, rw - 1.5, 0.32, [yaz('Kazandım', 14, PASTEL[t].ink, true)]));
      });
    }
    return o;
  });
}

function hafta(k) {
  const o = [...kart(BX, BY, BW - 0.1, BH - 0.75, 'nane')];
  const cw = (BW - 0.1 - 0.6) / k.gunler.length;
  const izH = 2.35;
  k.gunler.forEach((g, i) => {
    const x = BX + 0.3 + i * cw + 0.12;
    const w = cw - 0.24;
    const doluH = izH * (g.arama / 110);
    o.push(m(x, BY + 0.15, w, 0.35, [yaz(String(g.arama), 16, PASTEL.nane.ink, true)], { hiza: 'center' }),
      kutu(x, BY + 0.55, w, izH, BEYAZ),
      kutu(x, BY + 0.55 + izH - doluH, w, doluH, g.arama < 100 ? PASTEL.lavanta.guclu : PASTEL.seftali.guclu),
      m(x, BY + 0.6 + izH, w, 0.32, [yaz(g.gun, 14, PASTEL.nane.ink, true)], { hiza: 'center' }),
      { tip: 'ikon', ad: 'takvim', renk: PASTEL.nane.ink, x: x + w / 2 - 0.36, y: BY + 0.98 + izH, w: 0.26, h: 0.26 },
      m(x + w / 2 - 0.06, BY + 0.97 + izH, 0.6, 0.3, [yaz(String(g.randevu), 14, PASTEL.nane.ink, true)]));
  });
  o.push(m(BX, BY + BH - 0.6, BW, 0.6, [yaz(`${k.not} Çubuk arama sayısıdır. Takvim simgesinin yanındaki sayı randevudur.`, 14, KOYU)]));
  return [o];
}

function yuzNokta(k) {
  const o = [...kart(BX, BY, BW - 0.1, BH - 0.1, 'gok', true)];
  const d = 0.37;
  const ara = 0.44;
  const x0 = BX + 0.3;
  const y0 = BY + 0.25;
  const noktalar = k.gruplar.flatMap((g) => Array.from({ length: g.sayi }, () => g.ton));
  noktalar.forEach((t, i) => {
    const x = x0 + (i % 10) * ara;
    const y = y0 + Math.floor(i / 10) * ara;
    o.push(t ? { tip: 'elips', x, y, w: d, h: d, renk: PASTEL[t].guclu } : { tip: 'elips', x, y, w: d, h: d, renk: BEYAZ, cizgi: PASTEL.gok.ink });
  });
  const lx = x0 + 10 * ara + 0.5;
  const lw = BX + BW - 0.4 - lx;
  let y = BY + 0.35;
  for (const g of k.gruplar) {
    const h = Math.max(0.42, metinBoyu(`${g.sayi} ${g.ad}`, 17, lw - 0.6));
    o.push(g.ton ? { tip: 'elips', x: lx, y: y + 0.05, w: 0.3, h: 0.3, renk: PASTEL[g.ton].guclu } : { tip: 'elips', x: lx, y: y + 0.05, w: 0.3, h: 0.3, renk: BEYAZ, cizgi: PASTEL.gok.ink },
      m(lx + 0.5, y, lw - 0.6, h, [yaz(`${g.sayi}  ${g.ad}`, 17, KOYU, false)]));
    y += h + 0.25;
  }
  return [o];
}

function denklem(k) {
  const n = k.items.length;
  const okW = 0.6;
  const w = (BW - 0.1 - (n - 1) * okW) / n;
  const h = 2.6;
  const y = BY + 0.9;
  return [k.items.flatMap((d, i) => {
    const t = ton(i);
    const x = BX + i * (w + okW);
    return [
      ...kart(x, y, w, h, t), ...pik(d.ikon, t, x + 0.25, y + 0.25, 0.6),
      m(x + 0.25, y + 1.0, w - 0.5, 0.75, [yaz(d.sayi, n > 3 ? 36 : 40, PASTEL[t].ink, true)]),
      m(x + 0.25, y + 1.8, w - 0.5, 0.7, [yaz(d.ad, 16, PASTEL[t].ink, true)]),
      ...(i < n - 1 ? [{ tip: 'ikon', ad: 'ok', renk: PASTEL.gok.ink, x: x + w + 0.1, y: y + h / 2 - 0.2, w: 0.4, h: 0.4 }] : []),
    ];
  })];
}

function rampa(k) {
  const h = (BH - 0.3) / k.items.length;
  return [k.items.flatMap((r, i) => {
    const t = ton(i + 3);
    const y = BY + i * (h + 0.1);
    const izW = BW - 0.6;
    return [
      ...kart(BX, y, BW - 0.1, h - 0.05, t),
      m(BX + 0.25, y + 0.1, BW - 0.6, 0.35, [yaz(`${r.donem}: günde ${r.sayi} arama`, 18, PASTEL[t].ink, true)]),
      kutu(BX + 0.25, y + 0.5, izW, 0.38, BEYAZ),
      kutu(BX + 0.25, y + 0.5, Math.max(0.9, izW * r.sayi / 100), 0.38, PASTEL[t].guclu),
      m(BX + 0.25, y + 0.53, Math.max(0.9, izW * r.sayi / 100) - 0.12, 0.34, [yaz(String(r.sayi), 16, BEYAZ, true)], { hiza: 'right' }),
      m(BX + 0.25, y + 0.95, BW - 0.6, h - 1.05, [yaz(r.ne, 13, PASTEL[t].ink)]),
    ];
  })];
}

function serit(k) {
  const toplam = k.satirlar.reduce((t, r) => t + r.sure, 0);
  const a = [...kart(BX, BY, BW - 0.1, BH - 0.1, 'gok', true)];
  let x = BX + 0.3;
  const sw = BW - 0.7;
  for (const r of k.satirlar) {
    const w = (sw * r.sure) / toplam;
    a.push(kutu(x, BY + 0.35, Math.max(0.02, w - 0.03), 1.0, PASTEL[r.ton].guclu));
    x += w;
  }
  a.push(m(BX + 0.3, BY + 1.45, 2, 0.35, [yaz(k.satirlar[0].s, 16, KOYU, true)]), m(BX + BW - 2.4, BY + 1.45, 2, 0.35, [yaz(k.bitis, 16, KOYU, true)], { hiza: 'right' }));
  const turler = [...new Map(k.satirlar.map((r) => [r.ad, r])).values()];
  turler.forEach((r, i) => {
    const lx = BX + 0.3 + (i % 3) * 3.8;
    const ly = BY + 2.15 + Math.floor(i / 3) * 0.75;
    a.push(...pik(r.ikon, r.ton, lx, ly, 0.5), m(lx + 0.7, ly + 0.08, 3.0, 0.38, [yaz(r.ad, 16, KOYU, true)]));
  });
  const satirlar = dengeli(k.satirlar, 8).map((grup) => grup.flatMap((r, i) => {
    const y = BY + i * 0.6;
    return [kutu(BX, y, BW, 0.52, PASTEL[r.ton].bg), ...pik(r.ikon, r.ton, BX + 0.1, y + 0.08, 0.36),
      m(BX + 0.62, y + 0.1, 0.9, 0.34, [yaz(r.s, 15, PASTEL[r.ton].ink, true)]),
      m(BX + 1.6, y + 0.1, BW - 1.75, 0.34, [yaz(r.x, 14, PASTEL[r.ton].ink)])];
  }));
  return [a, ...satirlar];
}

/** Simgeli kartlar: metin uzunluğuna göre slayta 4, 2 ya da 1 kart yerleşir. */
function ikonKartlar(k) {
  const parcalar = (x, t) => [
    ...(x.metin ?? []).map((s) => ({ metin: s, boyut: 14, renk: PASTEL[t].ink, once: 0.05 })),
    ...(x.liste ?? []).map((s, i) => ({ metin: `${i + 1}. ${s}`, boyut: 14, renk: PASTEL[t].ink, once: 0.03 })),
  ];
  const ogeler = k.items.map((x, i) => ({ ...x, t: x.ton ?? ton(i) }));
  const ust = (x) => (x.etiket ? 0.42 : 0) + 0.75;
  const enBoy = (w) => Math.max(...ogeler.map((x) => ust(x) + yiginBoyu(w - 0.5, parcalar(x, x.t)) + 0.2));
  const w2 = (BW - 0.35) / 2;
  const duzen = enBoy(w2) <= (BH - 0.25) / 2 ? { kol: 2, sat: 2, w: w2, h: (BH - 0.25) / 2 } : enBoy(w2) <= BH - 0.1 ? { kol: 2, sat: 1, w: w2, h: BH - 0.1 } : { kol: 1, sat: 1, w: BW - 0.1, h: BH - 0.1 };
  return grupla(ogeler, duzen.kol * duzen.sat).map((grup) => grup.flatMap((x, i) => {
    const cx = BX + (i % duzen.kol) * (duzen.w + 0.25);
    const cy = BY + Math.floor(i / duzen.kol) * (duzen.h + 0.15);
    const p = PASTEL[x.t];
    const o = [...kart(cx, cy, duzen.w, duzen.h, x.t)];
    let y = cy + 0.18;
    if (x.etiket) {
      o.push(kutu(cx + 0.25, y, metinBoyu(x.etiket, 13, 20) * 0 + Math.min(duzen.w - 0.5, x.etiket.length * 0.105 + 0.3), 0.32, p.ink), m(cx + 0.35, y + 0.02, duzen.w - 0.7, 0.3, [yaz(x.etiket, 13, p.bg, true)]));
      y += 0.42;
    }
    o.push(...pik(x.ikon, x.t, cx + 0.25, y, 0.48), m(cx + 0.9, y, duzen.w - 1.15, 0.55, [yaz(x.baslik, 17, p.ink, true)], { dikey: 'middle' }));
    o.push(...yigin(cx + 0.25, y + 0.62, duzen.w - 0.5, parcalar(x, x.t)).o);
    return o;
  }));
}

function konusma(k) {
  const harita = k.items.flatMap((a, i) => {
    const t = ton(i);
    const w = (BW - 0.6) / 3;
    const h = (BH - 0.3) / 2;
    const x = BX + (i % 3) * (w + 0.25);
    const y = BY + Math.floor(i / 3) * (h + 0.2);
    return [...kart(x, y, w, h, t), ...pik(a.ikon, t, x + 0.3, y + 0.3, 0.75),
      m(x + 0.3, y + 1.25, w - 0.6, h - 1.4, [yaz(`${i + 1}. ${a.baslik}`, 20, PASTEL[t].ink, true)])];
  });
  const adimlar = k.items.map((a, i) => {
    const t = ton(i);
    const o = [...kart(BX, BY, BW - 0.1, BH - 0.1, t, true), ...pik(a.ikon, t, BX + 0.3, BY + 0.25, 0.65),
      m(BX + 1.2, BY + 0.25, BW - 1.6, 0.65, [yaz(`${i + 1}. adım: ${a.baslik}`, 22, PASTEL[t].ink, true)], { dikey: 'middle' }),
      m(BX + 0.3, BY + 1.05, BW - 0.7, 0.45, [yaz(a.ne, 16, KOYU)])];
    let y = BY + 1.65;
    for (const s of a.ornek) {
      const siz = s.kim === 'Siz';
      const bw = BW - 2.4;
      const metin = `${s.kim}: ${s.soz}`;
      const h = metinBoyu(metin, 16, bw - 0.4) + 0.24;
      const p = PASTEL[siz ? 'seftali' : 'gok'];
      o.push(kutu(BX + (siz ? 0.3 : 2.0), y, bw, h, p.bg), m(BX + (siz ? 0.5 : 2.2), y + 0.1, bw - 0.4, h - 0.12, [yaz(metin, 16, p.ink, false)]));
      y += h + 0.15;
    }
    return o;
  });
  return [harita, ...adimlar];
}

function itiraz(k) {
  return grupla(k.items, 2).map((grup) => {
    const o = [];
    let y = BY;
    for (const x of grup) {
      const bw = BW - 2.2;
      const hm = metinBoyu(`Müşteri: ${x.der}`, 16, bw - 0.4) + 0.24;
      const hs = metinBoyu(`Siz: ${x.soyle}`, 16, bw - 0.4) + 0.24;
      const h = hm + hs + 0.45;
      o.push(...kart(BX, y, BW - 0.1, h, 'limon', true),
        kutu(BX + 1.9, y + 0.15, bw, hm, PASTEL.gok.bg), m(BX + 2.1, y + 0.25, bw - 0.4, hm - 0.12, [yaz(`Müşteri: ${x.der}`, 16, PASTEL.gok.ink, true)]),
        kutu(BX + 0.2, y + 0.3 + hm, bw, hs, PASTEL.seftali.bg), m(BX + 0.4, y + 0.4 + hm, bw - 0.4, hs - 0.12, [yaz(`Siz: ${x.soyle}`, 16, PASTEL.seftali.ink)]));
      y += h + 0.25;
    }
    return o;
  });
}

function yapYapma(k) {
  const w = (BW - 0.35) / 2;
  const kolon = (x, t, baslik, ikon, satirlar) => {
    const o = [...kart(x, BY, w, BH - 0.1, t), ...pik(ikon, t, x + 0.25, BY + 0.2, 0.55), m(x + 0.95, BY + 0.25, w - 1.2, 0.45, [yaz(baslik, 22, PASTEL[t].ink, true)])];
    let y = BY + 0.95;
    for (const s of satirlar) {
      const h = metinBoyu(s, 15, w - 1.0) + 0.06;
      o.push({ tip: 'ikon', ad: t === 'nane' ? 'tik' : 'x', renk: PASTEL[t].guclu, x: x + 0.28, y: y + 0.02, w: 0.3, h: 0.3 }, m(x + 0.72, y, w - 0.97, h, [yaz(s, 15, PASTEL[t].ink)]));
      y += h + 0.16;
    }
    return o;
  };
  return [[...kolon(BX, 'nane', 'Yapın', 'tik', k.yap), ...kolon(BX + w + 0.25, 'pembe', 'Yapmayın', 'x', k.yapma)]];
}

function tablo(k) {
  const h = Math.min(0.62, (BH - 0.2) / k.satirlar.length);
  return [k.satirlar.flatMap(([a, b], i) => {
    const y = BY + i * h;
    return [kutu(BX, y, 4.8, h - 0.06, PASTEL.limon.bg), m(BX + 0.2, y + 0.1, 4.4, h - 0.2, [yaz(a, 17, PASTEL.limon.ink, true)]),
      kutu(BX + 4.9, y, BW - 4.9, h - 0.06, i % 2 ? PASTEL.gok.bg : BEYAZ), m(BX + 5.1, y + 0.1, BW - 5.3, h - 0.2, [yaz(b, 17, i % 2 ? PASTEL.gok.ink : KOYU)])];
  })];
}

function yasak(k) {
  const satir = (s) => metinBoyu(s, 15, BW - 1.2) + 0.2;
  const sayfalar = [];
  let mevcut = [];
  let dolu = 0;
  for (const s of k.metin) {
    const h = Math.max(0.55, satir(s));
    if (dolu + h > BH) { sayfalar.push(mevcut); mevcut = []; dolu = 0; }
    mevcut.push({ s, h, y: BY + dolu });
    dolu += h + 0.1;
  }
  if (mevcut.length) sayfalar.push(mevcut);
  return sayfalar.map((sf) => sf.flatMap(({ s, h, y }) => [kutu(BX, y, BW, h, PASTEL.pembe.bg), ...pik('x', 'pembe', BX + 0.12, y + (h - 0.36) / 2, 0.36),
    m(BX + 0.7, y + 0.1, BW - 0.85, h - 0.14, [yaz(s, 15, PASTEL.pembe.ink)], { dikey: 'middle' })]));
}

function seviyeler(k) {
  const h = (BH - 1.05) / k.items.length;
  const o = k.items.flatMap((s, i) => {
    const t = ton(i);
    const x = BX + i * 0.55;
    const w = BW - 2.3;
    const y = BY + i * (h + 0.1);
    return [...kart(x, y, w, h - 0.05, t), kutu(x + 0.12 + 0.05, y + 0.1 + 0.05, h - 0.25, h - 0.25, PASTEL[t].ink), kutu(x + 0.12, y + 0.1, h - 0.25, h - 0.25, PASTEL[t].guclu),
      m(x + 0.12, y + 0.1, h - 0.25, h - 0.25, [yaz(String(s.no), 22, BEYAZ, true)], { hiza: 'center', dikey: 'middle' }),
      m(x + h + 0.05, y + 0.05, w - h - 0.75, 0.32, [yaz(`${s.no}. seviye: ${s.ad}`, 16, PASTEL[t].ink, true)]),
      m(x + h + 0.05, y + 0.36, w - h - 0.75, h - 0.42, [yaz(`${s.kosul} “${s.mesaj}”`, 13, PASTEL[t].ink)]),
      kutucuk(x + w - 0.5, y + (h - 0.35) / 2, 0.3)];
  });
  const ky = BY + BH - 0.82;
  o.push(...kart(BX, ky, BW - 0.1, 0.72, 'limon'), ...pik('kitap', 'limon', BX + 0.15, ky + 0.13, 0.46),
    m(BX + 0.8, ky + 0.06, BW - 1.05, 0.62, [yaz(`Oyunun kuralları: ${k.kural}`, 14, PASTEL.limon.ink)], { dikey: 'middle' }));
  return [o];
}

function ondort(k) {
  const w = (BW - 14 * 0.06) / 15;
  const o = [];
  for (let g = 0; g < 15; g++) {
    const d = k.gunler.find((x) => x.gun === g);
    const x = BX + g * (w + 0.06);
    o.push(kutu(x, BY + 0.2, w, 0.9, d ? PASTEL[d.ton].guclu : PASTEL.gok.bg), m(x, BY + 0.2, w, 0.9, [yaz(String(g), 18, d ? BEYAZ : PASTEL.gok.ink, true)], { hiza: 'center', dikey: 'middle' }));
  }
  k.gunler.forEach((d, i) => {
    const x = BX + (i % 3) * 3.95;
    const y = BY + 1.6 + Math.floor(i / 3) * 0.9;
    o.push(...kart(x, y, 3.7, 0.7, d.ton), kutu(x + 0.12, y + 0.12, 0.46, 0.46, PASTEL[d.ton].guclu),
      m(x + 0.12, y + 0.12, 0.46, 0.46, [yaz(String(d.gun), 15, BEYAZ, true)], { hiza: 'center', dikey: 'middle' }),
      m(x + 0.72, y + 0.17, 2.9, 0.4, [yaz(`${d.gun}. gün: ${d.ad}`, 16, PASTEL[d.ton].ink, true)]));
  });
  o.push(m(BX, BY + 3.55, BW, 0.6, [yaz('Her kare bir gündür. 0, kayıt günüdür. Renkli günlerde iş vardır.', 15, KOYU)]));
  return [o];
}

function pay(k) {
  const toplam = k.parcalar.reduce((t, x) => t + x.sayi, 0);
  const o = [];
  let x = BX;
  for (const p of k.parcalar) {
    const w = (BW * p.sayi) / toplam;
    o.push(kutu(x, BY + 0.4, w - 0.05, 1.2, PASTEL[p.ton].guclu), m(x + 0.25, BY + 0.6, w - 0.4, 0.8, [yaz(String(p.sayi), 40, BEYAZ, true)], { dikey: 'middle' }));
    x += w;
  }
  k.parcalar.forEach((p, i) => {
    const lx = BX + i * 5.5;
    o.push(...pik(p.ton === 'pembe' ? 'el' : 'telefon', p.ton, lx, BY + 2.0, 0.55), m(lx + 0.75, BY + 2.08, 4.5, 0.45, [yaz(`${p.sayi} ${p.ad}`, 18, KOYU, true)]));
  });
  o.push(m(BX, BY + 2.9, BW, 0.8, [yaz(k.metin, 18, KOYU)]));
  return [o];
}

const BLOK = { hedefler, gorevKarti, hafta, yuzNokta, denklem, rampa, serit, ikonKartlar, konusma, itiraz, yapYapma, tablo, yasak, seviyeler, ondort, pay };
export const gorselMi = (k) => k.t in BLOK;
/** Bir görsel bloğun slaytları. Her eleman bir slaytın gövde nesneleridir. Seviyelerde kural metni ayrıca döner. */
export function gorselSlaytlar(k) {
  return BLOK[k.t](k);
}
