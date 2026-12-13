// Onboarding belgelerinin ortak görsel dili (kullanıcı kararı 13 Aralık 2026 Pazar): flat 2.0, yarı düz, pastel zemin,
// piktogram ve oyunlaştırma. Palet sitedeki CRM rehberiyle aynıdır (src/styles/tokens.css, açık tema).
// Kontrast: koyu yazı (ink) kendi pastel zemininde en az 9:1, beyaz simge güçlü rengin üstünde en az 4.98:1,
// güçlü renk beyaz kâğıtta en az 4.5:1 verir. Simgeler Tabler simge setindendir (sitedeki React paketiyle aynı).
import { createRequire } from 'node:module';
import { mkdirSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';

const kokRequire = createRequire(resolve(import.meta.dirname, '../../package.json'));
const React = kokRequire('react');
const { renderToStaticMarkup } = kokRequire('react-dom/server');
const Ikonlar = kokRequire('@tabler/icons-react');

export const PASTEL = {
  seftali: { bg: '#ffe4cf', ink: '#5c2600', guclu: '#a94c0a' },
  nane: { bg: '#d3f2e3', ink: '#08452f', guclu: '#1d7f55' },
  lavanta: { bg: '#e7e0fb', ink: '#341f6b', guclu: '#6a4fd0' },
  gok: { bg: '#d5eafa', ink: '#0b3a5c', guclu: '#1f73b0' },
  limon: { bg: '#fbefc2', ink: '#473600', guclu: '#8a6a00' },
  pembe: { bg: '#fbdce6', ink: '#651230', guclu: '#c23b68' },
};
export const TONLAR = Object.keys(PASTEL);
export const ton = (i) => TONLAR[((i % TONLAR.length) + TONLAR.length) % TONLAR.length];
export const BEYAZ = '#ffffff';

const AD = {
  telefon: 'IconPhone', kulaklik: 'IconHeadset', not: 'IconNotes', takvim: 'IconCalendarEvent', mesaj: 'IconMessage',
  'kisi-ekle': 'IconUserPlus', ekran: 'IconDeviceDesktop', yuzde: 'IconPercentage', gazete: 'IconNews', magaza: 'IconBuildingStore',
  kisi: 'IconUser', saat: 'IconClock', kalkan: 'IconShieldCheck', gulus: 'IconMoodSmile', soru: 'IconHelpCircle', kulak: 'IconEar',
  ampul: 'IconBulb', liste: 'IconChecklist', kisiler: 'IconUsers', fabrika: 'IconBuildingFactory2', hesap: 'IconCalculator',
  kamyon: 'IconTruckDelivery', kupa: 'IconTrophy', parilti: 'IconSparkles', hedef: 'IconTargetArrow', alet: 'IconTools',
  yenile: 'IconRefresh', para: 'IconCash', roket: 'IconRocket', el: 'IconHeartHandshake', bayrak: 'IconFlag', x: 'IconX',
  tik: 'IconCircleCheck', kilit: 'IconLock', yildiz: 'IconStar', madalya: 'IconMedal', basamak: 'IconStairsUp', ok: 'IconArrowRight',
  ates: 'IconFlame', kitap: 'IconBook', harita: 'IconMap2', imza: 'IconSignature', kutu: 'IconSquare', rozet: 'IconAward',
};
export const IKON_ADLARI = Object.keys(AD);

/** Simgenin SVG metni. Renk çizgi rengidir. */
export function ikonSvg(ad, renk, px = 24, cizgi = 2) {
  const C = Ikonlar[AD[ad]];
  if (!C) throw new Error(`Bilinmeyen simge: ${ad}`);
  return renderToStaticMarkup(React.createElement(C, { size: px, stroke: cizgi, color: renk, 'aria-hidden': 'true' }));
}

/** Bölüm başlığına göre bölüm simgesi. Başlık eşleşmezse parıltı simgesi gelir. */
const BOLUM_IKONU = [
  [/nedir|İki işiniz/i, 'ampul'], [/bekleniyor|Görevleriniz|hedef/i, 'hedef'], [/sınır|dikkat/i, 'kalkan'], [/Çalışma düzeni|Günüm|gün nasıl/i, 'saat'],
  [/İş adımları|adım/i, 'liste'], [/Kiminle|Kime ne/i, 'kisiler'], [/ortak aday/i, 'kisi-ekle'], [/Kazanc|Kazanç|ücret|fiyat/i, 'para'],
  [/sorun|yaşarsa|düşerse/i, 'alet'], [/yazılı kabul/i, 'imza'], [/Haftalık|hafta/i, 'takvim'], [/görev kartı|seviye|ilerle/i, 'kupa'],
  [/bağlı/i, 'kisi'], [/derse|itiraz/i, 'soru'], [/diyeceğim|konuşma|arayınca/i, 'telefon'], [/anlat/i, 'gazete'],
  [/CRM’e|kayıt/i, 'not'], [/Aramadan önce/i, 'liste'], [/destek|Satış sonrası/i, 'el'], [/14 gün|Aşama/i, 'harita'],
  [/kurallar/i, 'kitap'], [/çıkar\?/i, 'yuzde'], [/başlarsanız|başlarken/i, 'roket'],
];
export const bolumIkonu = (baslik) => BOLUM_IKONU.find(([d]) => d.test(baslik))?.[1] ?? 'parilti';

/* Sunum için simge PNG'leri. Chromium SVG'yi şeffaf zeminde çizer. Aynı simge ve renk bir kez çizilir. */
let sayfa = null;
const klasor = resolve(import.meta.dirname, '.uretim/ikon');
export async function ikonHazirla(tarayici) {
  mkdirSync(klasor, { recursive: true });
  const ctx = await tarayici.newContext({ deviceScaleFactor: 1 });
  sayfa = await ctx.newPage();
}
export async function ikonPng(ad, renk) {
  const yol = resolve(klasor, `${ad}-${renk.replace('#', '')}.png`);
  if (existsSync(yol)) return yol;
  if (!sayfa) throw new Error('Simge çizici hazır değil. Önce ikonHazirla() çağrılmalı.');
  await sayfa.setContent(`<html><body style="margin:0;background:transparent">${ikonSvg(ad, renk, 256, 2)}</body></html>`);
  await sayfa.locator('svg').screenshot({ path: yol, omitBackground: true });
  return yol;
}
