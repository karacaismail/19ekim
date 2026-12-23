// E-posta şablonu. Saf fonksiyonlar: aynı girdi her zaman aynı çıktıyı verir.
// Segika sitesindeki eposta-sablonu.ts dosyasının kopyasıdır. Yalnız marka, renk ve içerik değişti.
// Çıktı Outlook, Hotmail, Gmail ve Proton içindir. Bu yüzden:
// - Yerleşim tabloyla kurulur. Bütün stiller satır içidir. <style>, <script>, class ve <div> yoktur.
// - Tek tablo vardır, iç içe tablo yoktur. Genişlik akışkandır, en çok 600 px olur.
// - Her yazı en az 16 px olur.
// - Outlook'a özel gizli kod (MSO koşulu, VML) yoktur. Posta editörü yapıştırırken o kodu silebilir.
// - Renkler burada sabit yazılır. E-postada CSS değişkeni çalışmaz. Değerler Thoptan tanıtım setiyle aynıdır
//   (brosur/istoc/tokenlar.mjs: lacivert, koyu lacivert ve sarı).
// - Yazı tipi Outfit önce gelir. Posta programı web yazı tipi indirmez. Outfit kurulu değilse Helvetica ya da Arial görünür.
import { EN_COK_KART, ISTOC_ADRESI, SLOGAN, THOPTAN_ADRESI, kartlar as tumKartlar, platformTanitimlari, talepTesekkuru } from '../data/mailing';

export type Alici = { ad: string; soyad: string; unvan: string; firma: string };
export type Randevu = { tarih: string; saat: string; tur: string; baglanti?: string };
export type Gonderen = { ad: string; unvan: string; telefon: string; eposta: string; sirket: string };
export type Girdi = {
  alici: Alici;
  konu: string;
  talep: boolean; // alıcı önce bilgi istediyse teşekkür cümlesi eklenir
  giris: string;
  kapanis: string;
  randevu: Randevu | null;
  kartlar: string[]; // kart kodları
  platformlar: string[]; // platform kodları
  gonderen: Gonderen;
};

// Logo markanın kendi sitesinden gelir. Adres 23 Aralık 2026 Çarşamba günü açılıyordu.
export const LOGO_ADRESI = `${THOPTAN_ADRESI}/images/thoptan-logo.png`;
export const ANA_DUGME = 'thoptan.com adresini açın';
export const IKINCI_BAGLANTI = 'istoc.com adresini açın';
export const PLATFORM_BASLIGI = 'İki platformumuz';

const RENK = { zemin: '#f7f9fc', yuzey: '#ffffff', kart: '#e9eff8', vurgu: '#fff4bf', murekkep: '#1c3a72', soluk: '#4a5a78', lacivert: '#23488d', sari: '#fcde00', cizgi: '#d3ddec' };
const YAZI = 'font-family:Outfit,Helvetica,Arial,sans-serif';
const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const t = (s: string | undefined | null) => (s ?? '').replace(/\s+/g, ' ').trim();
const paragraflar = (s: string) => s.split(/\n+/).map(t).filter(Boolean);

export const kacis = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

// Yalnız https bağlantısı kabul edilir. Geçersiz bağlantı boş döner.
export const guvenliBaglanti = (s: string | undefined | null) => {
  try {
    const u = new URL(t(s));
    return u.protocol === 'https:' && u.hostname ? u.href : '';
  } catch {
    return '';
  }
};

// Yalnız düz bir e-posta adresi kabul edilir. Geçersiz adres boş döner ve bağlantı yapılmaz.
export const guvenliEposta = (s: string | undefined | null) => {
  const adres = t(s);
  return /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:]{2,}$/.test(adres) ? adres : '';
};

export const selam = ({ ad, soyad }: Pick<Alici, 'ad' | 'soyad'>) => {
  const a = t(ad);
  const s = t(soyad);
  if (a && s) return `Sayın ${a} ${s},`;
  if (a) return `Merhaba ${a},`;
  if (s) return `Sayın ${s},`;
  return 'Merhaba,';
};

// Selamın üstündeki alıcı satırları. Unvan ve firma yoksa satır yazılmaz.
export const aliciSatirlari = (a: Alici) => {
  const ek = [t(a.unvan), t(a.firma)].filter(Boolean).join(', ');
  if (!ek) return [];
  return [[t(a.ad), t(a.soyad)].filter(Boolean).join(' '), ek].filter(Boolean);
};

// Firma adına ek gelmez. Böylece her firma adıyla cümle doğru okunur.
export const firmaCumlesi = (firma: string) => (t(firma) ? `Bu notu ${t(firma)} için hazırladık.` : 'Bu notu sizin için hazırladık.');

// Örnek: "23 Aralık 2026 Çarşamba günü, saat 14:30". Tarih geçersizse boş döner.
export const randevuMetni = (r: Randevu | null) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(r?.tarih ?? '');
  if (!m) return '';
  const [yil, ay, gun] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const d = new Date(Date.UTC(yil, ay - 1, gun));
  if (d.getUTCFullYear() !== yil || d.getUTCMonth() !== ay - 1 || d.getUTCDate() !== gun) return '';
  const tarih = `${gun} ${AYLAR[ay - 1]} ${yil} ${GUNLER[d.getUTCDay()]} günü`;
  return /^([01]\d|2[0-3]):[0-5]\d$/.test(r!.saat ?? '') ? `${tarih}, saat ${r!.saat}` : tarih;
};

// İmza satırları. Ad yoksa unvan da yazılmaz.
const imza = (g: Gonderen) => [...(t(g.ad) ? [t(g.ad), t(g.unvan)] : []), t(g.telefon), t(g.eposta), 'Thoptan'].filter(Boolean);
const secilenKartlar = (g: Girdi) => g.kartlar.map((kod) => tumKartlar.find((k) => k.kod === kod)).filter((k) => !!k).slice(0, EN_COK_KART);
const secilenPlatformlar = (g: Girdi) => g.platformlar.map((kod) => platformTanitimlari.find((p) => p.kod === kod)).filter((p) => !!p);
const siteYazi = (adres: string) => adres.replace('https://', '');

// --- HTML ---
// Tek tablo vardır. İç içe tablo yoktur: posta editörü iç tabloyu sağa kaydırıp taşırıyordu.
// Renkli kutunun yan boşluğunu hücrenin beyaz kenarlığı verir.
// Her yazı en az 16 px olur.
const satir = (ic: string, stil: string, ek = '') => `<tr><td${ek} style="${YAZI};${stil}">${ic}</td></tr>`;
const govde = `font-size:16px;line-height:26px;color:${RENK.murekkep}`;
const bag = (href: string, yazi: string, renk = RENK.lacivert) => `<a href="${kacis(href)}" style="color:${renk};text-decoration:underline">${yazi}</a>`;
const yanBosluk = `border-left:24px solid ${RENK.yuzey};border-right:24px solid ${RENK.yuzey}`;
// Renkli kutu: art arda gelen satırlar. Son satır alttaki beyaz boşluğu taşır.
const kutu = (satirlar: [ic: string, stil: string][], renk: string, bolum: string, alt: number) =>
  satirlar
    .map(([ic, stil], i) =>
      satir(ic, `${stil};background-color:${renk};${yanBosluk}${i === satirlar.length - 1 ? `;border-bottom:${alt}px solid ${RENK.yuzey}` : ''}`, ` bgcolor="${renk}" data-kutu="${bolum}"${i === 0 ? ` data-bolum="${bolum}"` : ''}`),
    )
    .join('');

const randevuHtml = (r: Randevu | null) => {
  const zaman = randevuMetni(r);
  if (!zaman) return '';
  const baglanti = guvenliBaglanti(r!.baglanti);
  const satirlar: [string, string][] = [
    ['Görüşme zamanı', `font-size:16px;line-height:24px;font-weight:bold;color:${RENK.lacivert};padding:16px 20px 4px`],
    [kacis(zaman), `font-size:18px;line-height:26px;font-weight:bold;color:${RENK.murekkep};padding:0 20px 4px`],
  ];
  if (t(r!.tur)) satirlar.push([kacis(t(r!.tur)), `${govde};padding:0 20px 4px`]);
  if (baglanti) satirlar.push([bag(baglanti, 'Görüşme bağlantısını açın'), `${govde};padding:0 20px 4px`]);
  const son = satirlar[satirlar.length - 1];
  son[1] = son[1].replace(/padding:0 20px 4px$/, 'padding:0 20px 16px');
  return satir('&nbsp;', 'font-size:16px;line-height:8px;padding:0') + kutu(satirlar, RENK.vurgu, 'randevu', 16);
};

const kartHtml = (g: Girdi) =>
  secilenKartlar(g)
    .map((k) =>
      kutu(
        [
          [kacis(k.baslik), `font-size:18px;line-height:26px;font-weight:bold;color:${RENK.murekkep};padding:16px 20px 4px`],
          [kacis(k.metin), `font-size:16px;line-height:25px;color:${RENK.murekkep};padding:0 20px 16px`],
        ],
        RENK.kart,
        'kart',
        12,
      ),
    )
    .join('');

const platformHtml = (g: Girdi) => {
  const secilen = secilenPlatformlar(g);
  if (!secilen.length) return '';
  return (
    satir(PLATFORM_BASLIGI, `font-size:18px;line-height:26px;font-weight:bold;color:${RENK.murekkep};padding:16px 24px 8px`) +
    secilen
      .map((p) => satir(`${bag(p.href, `<strong>${kacis(p.ad)}</strong>`)}<br>${kacis(p.ozet)}`, `${govde};padding:0 24px 12px`, ' data-bolum="platform"'))
      .join('')
  );
};

// Düğme bir bağlantıdır. İç tablo kullanılmaz. Yanındaki ikinci bağlantı istoc.com adresine gider.
const dugmeHtml = () =>
  satir(
    `<a href="${THOPTAN_ADRESI}/" style="display:inline-block;${YAZI};background-color:${RENK.lacivert};color:#ffffff;padding:13px 26px;font-size:16px;line-height:22px;font-weight:bold;text-decoration:none">${ANA_DUGME}</a>`,
    'font-size:16px;line-height:22px;padding:12px 24px 12px',
  ) + satir(bag(`${ISTOC_ADRESI}/`, IKINCI_BAGLANTI), `${govde};font-weight:bold;padding:0 24px 20px`);

const cikisCumlesi = 'Bu e-postaları almak istemiyorsanız';

const altHtml = (g: Girdi) => {
  const kucuk = `font-size:16px;line-height:25px;color:${RENK.soluk}`;
  const eposta = guvenliEposta(g.gonderen.eposta);
  const sirket = t(g.gonderen.sirket);
  return (
    satir(`${bag(`${THOPTAN_ADRESI}/`, siteYazi(THOPTAN_ADRESI))} &nbsp; ${bag(`${ISTOC_ADRESI}/`, siteYazi(ISTOC_ADRESI))}`, `${kucuk};padding:20px 24px 8px;border-top:1px solid ${RENK.cizgi}`) +
    (sirket ? satir(kacis(sirket), `${kucuk};padding:0 24px 8px`) : '') +
    satir(eposta ? `${cikisCumlesi} ${bag(`mailto:${eposta}`, 'bize yazın')}.` : `${cikisCumlesi} bu e-postayı yanıtlayın.`, `${kucuk};padding:0 24px 24px`)
  );
};

const imzaHtml = (g: Gonderen) => {
  const eposta = guvenliEposta(g.eposta);
  return imza(g)
    .map((s) => (eposta && s === eposta ? bag(`mailto:${eposta}`, kacis(s)) : kacis(s)))
    .join('<br>');
};

// E-postanın gövdesi. Posta editörüne bu parça yapıştırılır.
export const epostaHtml = (g: Girdi) => {
  const ust = aliciSatirlari(g.alici);
  const ic =
    satir(
      `<a href="${THOPTAN_ADRESI}/" style="text-decoration:none"><img src="${LOGO_ADRESI}" width="160" alt="Thoptan" style="display:block;border:0;width:160px;height:auto;${YAZI};font-size:22px;font-weight:bold;color:${RENK.murekkep}"></a>`,
      'padding:24px 24px 8px',
    ) +
    satir(`<a href="${ISTOC_ADRESI}/" style="color:${RENK.lacivert};text-decoration:none">${kacis(SLOGAN)}</a>`, `font-size:16px;line-height:24px;font-weight:bold;color:${RENK.lacivert};padding:0 24px 16px;border-bottom:4px solid ${RENK.sari}`, ' data-bolum="slogan"') +
    (ust.length ? satir(ust.map(kacis).join('<br>'), `font-size:16px;line-height:25px;color:${RENK.soluk};padding:20px 24px 0`) : '') +
    satir(kacis(selam(g.alici)), `${govde};font-weight:bold;padding:20px 24px 8px`) +
    [...(g.talep ? [talepTesekkuru] : []), ...paragraflar(g.giris), firmaCumlesi(g.alici.firma)].map((p) => satir(kacis(p), `${govde};padding:0 24px 12px`)).join('') +
    randevuHtml(g.randevu) +
    kartHtml(g) +
    platformHtml(g) +
    paragraflar(g.kapanis).map((p) => satir(kacis(p), `${govde};padding:${secilenPlatformlar(g).length ? '4px' : '12px'} 24px 12px`)).join('') +
    dugmeHtml() +
    satir(imzaHtml(g.gonderen), `${govde};padding:4px 24px 24px`) +
    altHtml(g);
  // Tablo ekranı doldurur, en çok 600 px genişler. Eski Outlook width niteliğini okur.
  return `<table role="presentation" width="600" align="center" cellpadding="0" cellspacing="0" border="0" bgcolor="${RENK.yuzey}" style="width:100%;max-width:600px;margin:0 auto;border-collapse:separate;border-spacing:0;background-color:${RENK.yuzey}">${ic}</table>`;
};

// Tam belge. .eml taslağı ve indirilen dosya bu sürümü kullanır.
export const epostaBelge = (g: Girdi) =>
  `<!doctype html>\n<html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${kacis(t(g.konu))}</title></head><body style="margin:0;padding:0;background-color:${RENK.zemin}">${epostaHtml(g)}</body></html>`;

// --- Düz metin ---
export const epostaMetin = (g: Girdi) => {
  const zaman = randevuMetni(g.randevu);
  const baglanti = guvenliBaglanti(g.randevu?.baglanti);
  const platformMetni = secilenPlatformlar(g).map((p) => `${p.ad}\n${p.ozet}\n${p.href}`);
  const eposta = guvenliEposta(g.gonderen.eposta);
  const bloklar = [
    SLOGAN,
    aliciSatirlari(g.alici).join('\n'),
    selam(g.alici),
    g.talep ? talepTesekkuru : '',
    ...paragraflar(g.giris),
    firmaCumlesi(g.alici.firma),
    zaman ? ['Görüşme zamanı', zaman, t(g.randevu!.tur), baglanti].filter(Boolean).join('\n') : '',
    ...secilenKartlar(g).map((k) => `${k.baslik}\n${k.metin}`),
    ...(platformMetni.length ? [PLATFORM_BASLIGI, ...platformMetni] : []),
    ...paragraflar(g.kapanis),
    `${ANA_DUGME}\n${THOPTAN_ADRESI}/`,
    `${IKINCI_BAGLANTI}\n${ISTOC_ADRESI}/`,
    imza(g.gonderen).join('\n'),
    ['--', `${THOPTAN_ADRESI}/`, `${ISTOC_ADRESI}/`, t(g.gonderen.sirket)].filter(Boolean).join('\n'),
    eposta ? `${cikisCumlesi} bize yazın: ${eposta}` : `${cikisCumlesi} bu e-postayı yanıtlayın.`,
  ];
  return `${bloklar.filter(Boolean).join('\n\n')}\n`;
};

// --- .eml taslağı ---
const base64 = (s: string) => {
  let ikili = '';
  for (const b of new TextEncoder().encode(s)) ikili += String.fromCharCode(b);
  return btoa(ikili);
};
const sar = (s: string) => s.match(/.{1,76}/g)?.join('\r\n') ?? '';
// Konu RFC 2047 ile kodlanır. Uzun konu birden çok parçaya bölünür.
const konuBasligi = (konu: string) => {
  const parcalar: string[] = [];
  let parca = '';
  const kodlayici = new TextEncoder();
  for (const harf of t(konu.replace(/[\u0000-\u001f\u007f]/g, ' ')) || 'Thoptan') {
    if (kodlayici.encode(parca + harf).length > 39) {
      parcalar.push(parca);
      parca = '';
    }
    parca += harf;
  }
  parcalar.push(parca);
  return parcalar.map((p) => `=?UTF-8?B?${base64(p)}?=`).join('\r\n ');
};

// Outlook ve Thunderbird bu dosyayı gönderilmemiş taslak olarak açar (X-Unsent).
// Alıcı ve gönderen adresi başlığa yazılmaz. Gönderen kişi adresi posta programında yazar.
export const epostaEml = (g: Girdi) => {
  const sinir = '=_thoptan_eposta_sinir';
  const parca = (tur: string, icerik: string) => `--${sinir}\r\nContent-Type: ${tur}; charset=UTF-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${sar(base64(icerik))}\r\n`;
  return (
    `MIME-Version: 1.0\r\nX-Unsent: 1\r\nSubject: ${konuBasligi(g.konu)}\r\nContent-Type: multipart/alternative; boundary="${sinir}"\r\n\r\n` +
    parca('text/plain', epostaMetin(g)) +
    parca('text/html', epostaBelge(g)) +
    `--${sinir}--\r\n`
  );
};
