import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Tabs } from '@mantine/core';
import {
  IconAlertTriangle, IconArrowRight, IconCircleCheck, IconCircleX, IconLock, IconPlayerPlay, IconRotate, IconThumbDown, IconThumbUp,
} from '@tabler/icons-react';
import { AppFrame } from '../components/AppFrame';
import { PageHeader } from '../components/PageHeader';
import { SayfaNotu } from '../components/ui';
import { Acilir, Bolum, Pikto, type Ikon } from '../components/crmParcalar';
import { BASLANGIC_NOTU, ESKI_SOZLER, ESNAF_TIPLERI, GUCLU_SOZLER, ILK_30_SANIYE, ILK_GUN_ADI, KATEGORILER, KISALTMALAR, ORTAK_NOKTA, type GucluSoz, type IlkGun, type Kategori, type Oneri } from '../data/degerOnerisi';
import {
  SEGIKA_ALICI_TIPLERI, SEGIKA_BASLANGIC_NOTU, SEGIKA_ESKI_SOZLER, SEGIKA_FIYAT_NOTU, SEGIKA_GUCLU_SOZLER, SEGIKA_ILK_30_SANIYE,
  SEGIKA_KATEGORILER, SEGIKA_KISALTMALAR, SEGIKA_ORTAK_NOKTA, SEGIKA_PAKETLER,
} from '../data/degerOnerisiSegika';
import { ton, type Ton } from '../data/crmMasasi';
import { href } from '../lib/paths';
import '../styles/politikalar.css';
import '../styles/degerOnerisi.css';

/**
 * Değer önerisi (kullanıcı kararı 2026-11-03): saha ekibinin müşteriye söyleyeceği sözler ve her sözün dayanağı.
 *
 * Kullanıcı kararları 14 Aralık 2026 Pazartesi: sayfa parolasız açılır. iStoc ve Segika sekmeyle seçilir. Seçim adreste
 * `?proje=` ile durur. Tasarım CRM masası rehberiyle aynı dildedir: pastel bölüm, piktogram, sert ofset gölgeli kart.
 * Oyunlaştırma iki parçadır: söz destesi ve “Doğru sözü bul” oyunu. İkisi de yalnız bu tarayıcıda ilerleme tutar.
 * Rozetler para ya da ödül değildir.
 */

type Proje = 'istoc' | 'segika';
const PROJELER: { id: Proje; ad: string }[] = [{ id: 'istoc', ad: 'iStoc' }, { id: 'segika', ad: 'Segika' }];

interface Veri {
  amac: string;
  not: string;
  kapi: string;
  kapiDesc: string;
  gucluDesc: string;
  guclu: GucluSoz[];
  ortak: string;
  ilk30: { ad: string; oneriler: number[]; soz: string }[];
  baslangic: string;
  tipGiris: string;
  tipEtiket: string;
  tipler: { kod: string; tanim: string }[];
  kategoriler: Kategori[];
  platformAd: string;
  hepsi: string;
  eskiler: { eski: string; yeni: string; neden: string; not?: string }[];
  kisaltmalar: { kisa: string; acik: string }[];
  fiyat?: boolean;
  urun: string;
  sayilar: { sayi: string; ad: string; ikon: Ikon }[];
  kim: string;
}

const VERI: Record<Proje, Veri> = {
  istoc: {
    amac: 'Saha ekibinin esnafa vereceği sözleri ve her söz için platformun yapacağı işi gösterir.',
    not: 'Bu sözlerin çoğu henüz istoc.com’da çalışan bir hizmet değildir. Bunlar geliştirilmesi gereken önerilerdir. Esnafa söz vermeden önce hizmetin hazır olduğunu doğrulayın.',
    kapi: 'Kapıda ilk 30 saniye',
    kapiDesc: 'Bu sıra, esnafın en çok yaşadığı sıkıntılara ve ilk günden verilebilen hizmetlere göre kuruldu.',
    gucluDesc: 'Bu sözlerin çoğu bugün tutulamaz. Saha ekibi bir sözü yalnız hizmet hazırsa kullanır.',
    guclu: GUCLU_SOZLER,
    ortak: ORTAK_NOKTA,
    ilk30: ILK_30_SANIYE,
    baslangic: BASLANGIC_NOTU,
    tipGiris: '“Kime söylenir?” satırındaki P1 ile P7 arasındaki kodlar esnaf tipleridir. Her tanım o tipe yazılan sözlerden çıkarıldı.',
    tipEtiket: 'Esnaf tipleri',
    tipler: ESNAF_TIPLERI,
    kategoriler: KATEGORILER,
    platformAd: 'Platform ne yapmalı?',
    hepsi: 'Bütün esnaf',
    eskiler: ESKI_SOZLER,
    kisaltmalar: KISALTMALAR,
    urun: 'iStoc',
    sayilar: [],
    kim: 'Sözler toptancıya ve dükkân sahibine söylenir. P1 ile P7 arasındaki kodlar esnaf tipidir.',
  },
  segika: {
    amac: 'Satış ekibinin işverene vereceği sözleri ve her sözün arkasındaki Segika özelliğini gösterir.',
    not: 'Bu sözlerin hepsi segika.com’da anlatılan, bugün çalışan özelliklere dayanır. Kesin teşvik tutarı söylemeyin. Sayıları sitedeki hâliyle kullanın.',
    kapi: 'Telefonda ilk 30 saniye',
    kapiDesc: 'Bu sıra, CRM masasının konuşma adımlarına göre kuruldu. Önce dert sorulur, sonra para anlatılır.',
    gucluDesc: 'Bu sözlerin hepsi bugün tutulabilir. Her söz segika.com’daki bir özelliğe dayanır.',
    guclu: SEGIKA_GUCLU_SOZLER,
    ortak: SEGIKA_ORTAK_NOKTA,
    ilk30: SEGIKA_ILK_30_SANIYE,
    baslangic: SEGIKA_BASLANGIC_NOTU,
    tipGiris: '“Kime söylenir?” satırındaki S1 ile S4 arasındaki kodlar alıcı tipleridir. CRM masası bu kişileri arar.',
    tipEtiket: 'Alıcı tipleri',
    tipler: SEGIKA_ALICI_TIPLERI,
    kategoriler: SEGIKA_KATEGORILER,
    platformAd: 'Segika ne yapar?',
    hepsi: 'Bütün alıcılar',
    eskiler: SEGIKA_ESKI_SOZLER,
    kisaltmalar: SEGIKA_KISALTMALAR,
    fiyat: true,
    urun: 'Segika',
    sayilar: [
      { sayi: '650 milyon TL+', ad: 'teşvik her ay hesaplanır', ikon: 'para' },
      { sayi: '34 bin+', ad: 'firma her ay Segika’yı kullanır', ikon: 'fabrika' },
      { sayi: '2,4 milyon+', ad: 'çalışan için her ay işlem', ikon: 'kisiler' },
      { sayi: '19 bin+', ad: 'sağlık raporu her ay kendiliğinden onaylanır', ikon: 'kalkan' },
    ],
    kim: 'Sözler işverene, İK sorumlusuna ve mali müşavire söylenir. S1 ile S4 arasındaki kodlar alıcı tipidir.',
  },
};


const DURUM_TON: Record<IlkGun, Ton> = { evet: 'nane', ortakla: 'gok', kismen: 'limon', ileride: 'lavanta' };
const KATEGORI_IKON: Record<string, Ikon> = {
  para: 'para', talep: 'hedef', ihracat: 'dunya', operasyon: 'alet', stok: 'paket', guven: 'kalkan', topluluk: 'kisiler',
  'ihracat-hazirlik': 'ucak', tesvik: 'para', sure: 'saat', zaman: 'kum', musavir: 'hesap',
};
const TIP_IKON: Ikon[] = ['magaza', 'roket', 'kamyon', 'dunya', 'para', 'ucak', 'paket'];
const SEGIKA_TIP_IKON: Ikon[] = ['kisi', 'kisiler', 'hesap', 'fabrika'];
const ADIM_IKON: Ikon[] = ['soru', 'para', 'ampul', 'kalkan', 'takvim'];

/** Tarayıcı deposu: okuma ve yazma hata verirse sayfa yine çalışır. */
function depoOku<T>(anahtar: string, yedek: T): T {
  try { const ham = localStorage.getItem(anahtar); return ham ? (JSON.parse(ham) as T) : yedek; } catch { return yedek; }
}
function depoYaz(anahtar: string, deger: unknown) {
  try { localStorage.setItem(anahtar, JSON.stringify(deger)); } catch { /* depo kapalı */ }
}

/** CSS değişkenini ref ile verir. Satır içi stil yazılmaz. Değer değişince geçiş tokenlarıyla akar. */
function useCssDegiskeni<T extends HTMLElement>(ad: string, deger: number) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => { ref.current?.style.setProperty(ad, String(deger)); }, [ad, deger]);
  return ref;
}

/* ---------- Başlık panosu ---------- */

function Mozaik({ urun }: { urun: string }) {
  const parcalar: [Ikon, Ton][] = urun === 'Segika'
    ? [['para', 'seftali'], ['kalkan', 'nane'], ['saat', 'lavanta'], ['hesap', 'gok'], ['kupa', 'limon'], ['el', 'pembe']]
    : [['magaza', 'seftali'], ['para', 'nane'], ['dunya', 'lavanta'], ['paket', 'gok'], ['kupa', 'limon'], ['el', 'pembe']];
  return <div className="crm-mozaik" aria-hidden="true">{parcalar.map(([ikon, t]) => <span key={ikon} data-ton={t}><Pikto ikon={ikon} ton={t} boyut="buyuk" /></span>)}</div>;
}

function Pano({ v }: { v: Veri }) {
  const oneriSayisi = v.kategoriler.reduce((n, k) => n + k.oneriler.length, 0);
  const sayilar = v.sayilar.length ? v.sayilar : [
    { sayi: String(v.guclu.length), ad: 'güçlü söz', ikon: 'yildiz' as Ikon },
    { sayi: String(oneriSayisi), ad: 'öneri', ikon: 'kart' as Ikon },
    { sayi: String(v.kategoriler.length), ad: 'başlık', ikon: 'liste' as Ikon },
    { sayi: String(v.tipler.length), ad: 'esnaf tipi', ikon: 'kisiler' as Ikon },
  ];
  return <header className="crm-gorev" data-ton="seftali">
    <Mozaik urun={v.urun} />
    <div className="crm-gorev-metin">
      <p className="crm-gorev-ust">{v.urun} değer önerisi</p>
      <h2 className="crm-gorev-cumle">{v.ortak}</h2>
      <p className="crm-gorev-alt">{v.amac}</p>
      <p className="crm-gorev-kim">{v.kim}</p>
    </div>
    <ul className="crm-denklem dg2-sayilar" aria-label={`${v.urun} sayılarla`}>
      {sayilar.map((x, i) => <li key={x.ad} data-ton={ton(i)}>
        <Pikto ikon={x.ikon} ton={ton(i)} boyut="kucuk" />
        <strong>{x.sayi}</strong>
        <span>{x.ad}</span>
      </li>)}
    </ul>
  </header>;
}

/* ---------- Durum grafiği ---------- */

function SeritParcasi({ ton: t, sayi }: { ton: Ton; sayi: number }) {
  const ref = useCssDegiskeni<HTMLSpanElement>('--pay', sayi);
  return <span ref={ref} data-ton={t}>{sayi}</span>;
}

function DurumGrafigi({ v }: { v: Veri }) {
  const hepsi = v.kategoriler.flatMap((k) => k.oneriler);
  const sayim = (Object.keys(ILK_GUN_ADI) as IlkGun[]).map((d) => ({ d, sayi: hepsi.filter((o) => o.ilkGun === d).length })).filter((x) => x.sayi);
  const ad = (d: IlkGun) => (v.fiyat ? 'Bugün çalışır' : ILK_GUN_ADI[d]);
  return <figure className="crm-pay-kap dg2-durumlar">
    <div className="dg2-serit" aria-hidden="true">
      {sayim.map((x) => <SeritParcasi key={x.d} ton={DURUM_TON[x.d]} sayi={x.sayi} />)}
    </div>
    <figcaption>
      <ul className="crm-lejant">{sayim.map((x) => <li key={x.d} data-ton={DURUM_TON[x.d]}>
        <span className="crm-14-isaret" aria-hidden="true">{x.sayi}</span> {x.sayi} öneri: {ad(x.d)}
      </li>)}</ul>
    </figcaption>
  </figure>;
}

/* ---------- Söz destesi (oyunlaştırma) ---------- */

function IlerlemeDolgusu({ oran }: { oran: number }) {
  const ref = useCssDegiskeni<HTMLSpanElement>('--doluluk', oran);
  return <span ref={ref} />;
}

const ROZETLER = [
  { ad: 'İlk söz', ikon: 'yildiz' as Ikon, kosul: () => 1, mesaj: 'İlk sözünüzü hazırladınız.' },
  { ad: 'Yarı yol', ikon: 'madalya' as Ikon, kosul: (n: number) => Math.ceil(n / 2), mesaj: 'Sözlerin yarısı hazır.' },
  { ad: 'Söz ustası', ikon: 'kupa' as Ikon, kosul: (n: number) => n, mesaj: 'Bütün sözler hazır. Artık telefonda serbestsiniz.' },
];

function SozDestesi({ v, proje }: { v: Veri; proje: Proje }) {
  const anahtar = `deger-onerisi-deste-${proje}`;
  const [hazir, setHazir] = useState<string[]>([]);
  useEffect(() => { setHazir(depoOku<string[]>(anahtar, [])); }, [anahtar]);
  const toplam = v.guclu.length;
  const sayi = hazir.filter((b) => v.guclu.some((s) => s.baslik === b)).length;
  function degistir(baslik: string) {
    setHazir((eski) => {
      const yeni = eski.includes(baslik) ? eski.filter((b) => b !== baslik) : [...eski, baslik];
      depoYaz(anahtar, yeni);
      return yeni;
    });
  }
  const ilkKilitli = ROZETLER.findIndex((r) => sayi < r.kosul(toplam));
  return <>
    <div className="crm-ornek-kutu dg2-ilerleme" data-ton="nane">
      <p className="dg2-ilerleme-ust"><strong>{sayi} / {toplam}</strong> söz hazır</p>
      <div className="dg2-ilerleme-iz" role="progressbar" aria-label="Hazır sözler" aria-valuemin={0} aria-valuemax={toplam} aria-valuenow={sayi}>
        <IlerlemeDolgusu oran={sayi / toplam} />
      </div>
      <p>Bir sözü kendi sözlerinizle söyleyebiliyorsanız “Hazırım” düğmesine basın.</p>
    </div>
    <ol className="dg2-deste">
      {v.guclu.map((s, i) => {
        const tamam = hazir.includes(s.baslik);
        return <li key={s.baslik} data-ton={ton(i)} data-tamam={tamam ? 'evet' : undefined}>
          <p className="dg2-deste-no" aria-hidden="true">{String(i + 1).padStart(2, '0')}</p>
          <p className="crm-kart-ad">{s.baslik}</p>
          <div className="crm-diyalog"><p data-kim="siz"><strong>Siz:</strong> {s.soz}</p></div>
          <p><strong>Neden güçlü?</strong> {s.gucluTarafi}</p>
          <button type="button" className="dg2-dugme" aria-pressed={tamam} onClick={() => degistir(s.baslik)}>
            {tamam ? <IconCircleCheck aria-hidden="true" size={22} /> : <IconPlayerPlay aria-hidden="true" size={20} />}
            {tamam ? 'Hazırım' : 'Bu söz hazır mı?'}
          </button>
        </li>;
      })}
    </ol>
    <h3>Rozetleriniz</h3>
    <ol className="crm-merdiven">
      {ROZETLER.map((r, i) => {
        const esik = r.kosul(toplam);
        const durum = sayi >= esik ? 'tamam' : i === ilkKilitli ? 'sonraki' : 'kilitli';
        return <li key={r.ad} data-durum={durum === 'tamam' ? 'simdi' : durum} data-ton={ton(i + 1)}>
          <span className="crm-basamak-no" aria-hidden="true">{durum === 'kilitli' ? <IconLock size={22} /> : <Pikto ikon={r.ikon} ton={ton(i + 1)} boyut="kucuk" />}</span>
          <div>
            <p className="crm-basamak-ad">{r.ad}
              {durum === 'tamam' && <span className="crm-hap">Kazanıldı</span>}
              {durum === 'sonraki' && <span className="crm-hap">Sıradaki rozet</span>}
            </p>
            <p>{esik} söz hazır olunca açılır.</p>
            {durum === 'tamam' && <p className="crm-mesaj">“{r.mesaj}”</p>}
          </div>
        </li>;
      })}
    </ol>
    <p className="crm-not">Rozetler yalnız ilerlemenizi gösterir. Rozet para ya da ödül değildir. İlerleme yalnız bu tarayıcıda durur.</p>
  </>;
}

/* ---------- Doğru sözü bul (oyunlaştırma) ---------- */

interface Soru { dert: string; secenekler: string[]; dogru: number; no: number }

function sorulariKur(kategoriler: Kategori[]): Soru[] {
  const ilkler = kategoriler.map((k) => k.oneriler[0]).filter(Boolean);
  return ilkler.slice(0, 5).map((o, i) => {
    const yanlis = [ilkler[(i + 1) % ilkler.length], ilkler[(i + 2) % ilkler.length]].map((x) => x.soz);
    const yer = i % 3;
    const secenekler = [...yanlis];
    secenekler.splice(yer, 0, o.soz);
    return { dert: o.sikinti, secenekler, dogru: yer, no: o.no };
  });
}

function DogruSozOyunu({ v, proje }: { v: Veri; proje: Proje }) {
  const sorular = useMemo(() => sorulariKur(v.kategoriler), [v]);
  const rekorAnahtari = `deger-onerisi-oyun-${proje}`;
  const [sira, setSira] = useState(0);
  const [secim, setSecim] = useState<number | null>(null);
  const [puan, setPuan] = useState(0);
  const [rekor, setRekor] = useState(0);
  useEffect(() => { setRekor(depoOku<number>(rekorAnahtari, 0)); }, [rekorAnahtari]);
  const bitti = sira >= sorular.length;
  const s = sorular[sira];
  function sec(i: number) {
    if (secim !== null) return;
    setSecim(i);
    if (i === s.dogru) setPuan((p) => p + 1);
  }
  function sonraki() {
    const yeniSira = sira + 1;
    if (yeniSira >= sorular.length) {
      const yeniRekor = Math.max(rekor, puan);
      setRekor(yeniRekor);
      depoYaz(rekorAnahtari, yeniRekor);
    }
    setSira(yeniSira);
    setSecim(null);
  }
  function bastan() { setSira(0); setSecim(null); setPuan(0); }
  return <div className="dg2-oyun crm-ornek-kutu" data-ton="lavanta">
    <p className="dg2-oyun-ust">
      <span className="crm-ornek">Oyun</span>
      <span><strong>Puan:</strong> {puan} / {sorular.length}</span>
      <span><strong>En iyi skorunuz:</strong> {rekor}</span>
    </p>
    {bitti ? <div className="dg2-oyun-son" role="status">
      <Pikto ikon={puan === sorular.length ? 'kupa' : 'madalya'} ton="limon" boyut="buyuk" />
      <p className="crm-kart-ad">{puan === sorular.length ? 'Tam puan. Bütün sözleri doğru eşleştirdiniz.' : `${sorular.length} sorudan ${puan} tanesini bildiniz.`}</p>
      <p>Yanlış bildiğiniz sözleri aşağıdaki öneri kartlarında yeniden okuyun.</p>
      <button type="button" className="dg2-dugme" onClick={bastan}><IconRotate aria-hidden="true" size={20} /> Yeniden oyna</button>
    </div> : <>
      <p className="dg2-oyun-sira">{sira + 1}. soru, toplam {sorular.length} soru</p>
      <div className="crm-diyalog"><p data-kim="musteri"><strong>Müşterinin derdi:</strong> {s.dert}</p></div>
      <p className="crm-kart-ad">Bu müşteriye hangi sözü söylersiniz?</p>
      <ul className="dg2-secenekler">
        {s.secenekler.map((x, i) => {
          const sonuc = secim === null ? undefined : i === s.dogru ? 'dogru' : i === secim ? 'yanlis' : 'pasif';
          return <li key={x}>
            <button type="button" className="dg2-secenek" data-sonuc={sonuc} aria-disabled={secim !== null} onClick={() => sec(i)}>
              {sonuc === 'dogru' ? <IconCircleCheck aria-hidden="true" size={22} /> : sonuc === 'yanlis' ? <IconCircleX aria-hidden="true" size={22} /> : <span className="dg2-harf" aria-hidden="true">{'ABC'[i]}</span>}
              <span>{x}</span>
            </button>
          </li>;
        })}
      </ul>
      <p className="dg2-geri" role="status">{secim === null ? '' : secim === s.dogru ? 'Doğru. Bu söz müşterinin derdine uyar.' : 'Yanlış. Doğru söz yeşil işaretli olandır.'}</p>
      {secim !== null && <button type="button" className="dg2-dugme" onClick={sonraki}>
        {sira + 1 < sorular.length ? 'Sonraki soru' : 'Sonucu gör'} <IconArrowRight aria-hidden="true" size={20} />
      </button>}
    </>}
  </div>;
}

/* ---------- Öneri kartı ---------- */

function OneriKarti({ o, v, i }: { o: Oneri; v: Veri; i: number }) {
  const durumTon = DURUM_TON[o.ilkGun];
  return <li className="dg2-oneri" id={`oneri-${o.no}`} data-ton={ton(i)}>
    <p className="dg2-oneri-ust">
      <span className="crm-hap">Öneri {o.no}</span>
      <span className="dg2-durum" data-ton={durumTon}>
        {o.ilkGun === 'evet' ? <IconCircleCheck aria-hidden="true" size={18} /> : <IconAlertTriangle aria-hidden="true" size={18} />}
        {v.fiyat ? 'Bugün çalışır' : ILK_GUN_ADI[o.ilkGun]}
      </span>
    </p>
    <div className="crm-diyalog">
      <p data-kim="musteri"><strong>Müşterinin derdi:</strong> {o.sikinti}</p>
      <p data-kim="siz"><strong>Siz:</strong> {o.soz}</p>
    </div>
    <dl className="dg2-bilgi">
      <div><dt><Pikto ikon="alet" ton={ton(i)} boyut="kucuk" /> {v.platformAd}</dt><dd>{o.platform}</dd></div>
      <div><dt><Pikto ikon="kalkan" ton="pembe" boyut="kucuk" /> {v.fiyat ? 'Söz verirken dikkat' : 'Maliyet ve risk'}</dt><dd>{o.risk}</dd></div>
      <div><dt><Pikto ikon="kitap" ton="gok" boyut="kucuk" /> Dayanak</dt><dd>{o.dayanak === 'Öneri' ? 'Dış kaynak yok. Bu bir öneridir.' : o.dayanak}</dd></div>
    </dl>
    <p className="dg2-kime"><strong>Kime söylenir?</strong>
      {o.persona.map((p) => <span key={p} className="dg2-cip">{p === 'Hepsi' ? v.hepsi : p}</span>)}
    </p>
  </li>;
}

/* ---------- Sayfa ---------- */

function Icerik({ v, proje }: { v: Veri; proje: Proje }) {
  const dizin: [string, string][] = [
    ['en-guclu', 'Güçlü sözler'], ['oyun', 'Oyun'], ['ilk-30-saniye', 'İlk 30 saniye'], ['kime', 'Kime?'],
    ['butun-oneriler', 'Bütün öneriler'], ...(v.fiyat ? [['paketler', 'Fiyat'] as [string, string]] : []),
    ['eski-sozler', 'Eski sözler'], ['kisaltmalar', 'Kısaltmalar'],
  ];
  return <div className="crm dg2">
    <Pano v={v} />
    <SayfaNotu><p>{v.not}</p></SayfaNotu>
    <nav className="crm-dizin" aria-label="Bu sayfadaki bölümler">
      <ul>{dizin.map(([id, ad], i) => <li key={id} data-ton={ton(i)}><a href={`#${id}`}>{ad}</a></li>)}</ul>
    </nav>

    <Bolum id="en-guclu" soru={`En güçlü ${v.guclu.length} söz`} ikon="yildiz" ton="seftali" alt={v.gucluDesc}>
      <SozDestesi v={v} proje={proje} />
    </Bolum>

    <Bolum id="oyun" soru="Doğru sözü bul" ikon="kupa" ton="lavanta" alt="Müşterinin derdini okuyun. Derde uyan sözü seçin. Beş soru var.">
      <DogruSozOyunu v={v} proje={proje} />
    </Bolum>

    <Bolum id="ilk-30-saniye" soru={v.kapi} ikon="saat" ton="nane" alt={v.kapiDesc}>
      <ol className="crm-harita" aria-label="İlk 30 saniyenin adımları">{v.ilk30.map((a, i) => <li key={a.ad} data-ton={ton(i)}>
        <Pikto ikon={ADIM_IKON[i] ?? 'yildiz'} ton={ton(i)} /><span>{i + 1}. {a.ad}</span>
      </li>)}</ol>
      <ol className="crm-adimlar">{v.ilk30.map((a, i) => <li key={a.ad} data-ton={ton(i)}>
        <p className="crm-adim-baslik"><Pikto ikon={ADIM_IKON[i] ?? 'yildiz'} ton={ton(i)} /> <span>{i + 1}. adım: {a.ad}</span></p>
        <div className="crm-diyalog"><p data-kim="siz"><strong>Siz:</strong> {a.soz}</p></div>
        <p className="dg2-kime"><strong>Dayandığı öneri:</strong>
          {a.oneriler.map((n) => <a key={n} className="dg2-cip" href={`#oneri-${n}`}>Öneri {n}</a>)}
        </p>
      </li>)}</ol>
      <p className="crm-not"><strong>Hangisiyle başlanır?</strong> {v.baslangic}</p>
    </Bolum>

    <Bolum id="kime" soru="Kime söylüyorum?" ikon="kisiler" ton="gok" alt={v.tipGiris}>
      <ul className="crm-kartlar" aria-label={v.tipEtiket}>{v.tipler.map((t, i) => <li key={t.kod} data-ton={ton(i + 2)}>
        <p className="crm-kart-ad"><Pikto ikon={(v.fiyat ? SEGIKA_TIP_IKON : TIP_IKON)[i] ?? 'kisi'} ton={ton(i + 2)} /> {t.kod}</p>
        <p>{t.tanim}</p>
      </li>)}</ul>
    </Bolum>

    <section className="crm-bolum" id="butun-oneriler" aria-labelledby="butun-oneriler-b" data-ton="limon">
      <div className="crm-bolum-bas">
        <Pikto ikon="kart" ton="limon" boyut="buyuk" />
        <div>
          <h2 id="butun-oneriler-b">Bütün öneriler</h2>
          <p className="crm-bolum-alt">{v.kategoriler.reduce((n, k) => n + k.oneriler.length, 0)} öneri {v.kategoriler.length} başlıkta toplandı. Renkli şerit, sözün bugün tutulup tutulamayacağını gösterir.</p>
        </div>
      </div>
      <DurumGrafigi v={v} />
      <ul className="crm-dizin dg2-basliklar" aria-label="Öneri başlıkları">{v.kategoriler.map((k, i) => <li key={k.id} data-ton={ton(i)}>
        <a href={`#${k.id}`}><Pikto ikon={KATEGORI_IKON[k.id] ?? 'yildiz'} ton={ton(i)} boyut="kucuk" /> {k.harf}. {k.ad}</a>
      </li>)}</ul>
    </section>

    {v.kategoriler.map((k, ki) => <Bolum key={k.id} id={k.id} soru={`${k.harf}. ${k.ad}`} ikon={KATEGORI_IKON[k.id] ?? 'yildiz'} ton={ton(ki)}
      alt={`${k.oneriler.length} öneri.${k.giris ? ` ${k.giris}` : ''}`}>
      <ol className="dg2-oneriler">{k.oneriler.map((o, i) => <OneriKarti key={o.no} o={o} v={v} i={ki + i + 1} />)}</ol>
    </Bolum>)}

    {v.fiyat && <Bolum id="paketler" soru="Müşteri fiyat sorarsa ne derim?" ikon="para" ton="nane" alt="Paketler çalışan sayısına göre fiyatlanır. Bu fiyatlar 100 çalışana kadar geçerlidir.">
      <ul className="crm-hedefler">{SEGIKA_PAKETLER.map((p, i) => <li key={p.ad} data-ton={ton(i + 1)}>
        <p className="crm-hedef-ad"><Pikto ikon={(['kalkan', 'para', 'kupa'] as Ikon[])[i]} ton={ton(i + 1)} /> {p.ad}</p>
        <p className="crm-hedef-sayi">{p.fiyat}</p>
        <p className="crm-hedef-aralik">aylık</p>
        <p>{p.icerik}</p>
      </li>)}</ul>
      <p className="crm-not">{SEGIKA_FIYAT_NOTU}</p>
    </Bolum>}

    <Bolum id="eski-sozler" soru="Hangi sözü söylemem?" ikon="x" ton="pembe" alt="Tutulamayacak sözü söylemeyin. Her eski sözün yanında güçlü hâli var.">
      {v.eskiler.map((e) => <div key={e.eski} className="crm-yapyapma">
        <div data-ton="pembe"><p className="crm-kart-ad"><Pikto ikon="x" ton="pembe" /> Söylemeyin</p>
          <ul><li><IconThumbDown aria-hidden="true" size={20} /><span><s>{e.eski}</s></span></li></ul></div>
        <div data-ton="nane"><p className="crm-kart-ad"><Pikto ikon="kalkan" ton="nane" /> Bunu söyleyin</p>
          <ul><li><IconThumbUp aria-hidden="true" size={20} /><span>{e.yeni}</span></li></ul>
          <p><strong>Neden daha iyi?</strong> {e.neden}</p>
          {e.not && <p className="crm-not">{e.not}</p>}</div>
      </div>)}
    </Bolum>

    <Bolum id="kisaltmalar" soru="Kısaltmalar ne demek?" ikon="kitap" ton="gok">
      <Acilir baslik={`${v.kisaltmalar.length} kısaltmanın açık adı`}>
        <dl className="crm-dl">{v.kisaltmalar.map((k) => <div key={k.kisa}><dt>{k.kisa}</dt><dd>{k.acik}</dd></div>)}</dl>
      </Acilir>
      <p><a className="crm-bag" href={`${href('/politikalar/')}?proje=${proje}&rol=crm`}>{v.urun} CRM masası rehberini açın</a></p>
    </Bolum>
  </div>;
}

function adrestenOku(): Proje {
  return new URLSearchParams(window.location.search).get('proje') === 'segika' ? 'segika' : 'istoc';
}

function ProjeliIcerik() {
  const [proje, setProje] = useState<Proje>(adrestenOku);
  useEffect(() => {
    const geri = () => setProje(adrestenOku());
    window.addEventListener('popstate', geri);
    return () => window.removeEventListener('popstate', geri);
  }, []);
  function sec(yeni: Proje) {
    if (yeni === proje) return;
    window.history.pushState(null, '', `${href('/deger-onerisi/')}?proje=${yeni}`);
    setProje(yeni);
  }
  const siniflar = { list: 'pol-sekme-listesi', tab: 'pol-sekme', panel: 'pol-sekme-paneli' };
  return <>
    <PageHeader title="Değer önerisi" purpose="Projeyi seçin. Müşteriye söyleyeceğiniz sözleri ve her sözün dayanağını görün." />
    <Tabs value={proje} onChange={(p) => { if (p) sec(p as Proje); }} keepMounted={false} unstyled classNames={siniflar}>
      <Tabs.List aria-label="Proje">
        {PROJELER.map((p) => <Tabs.Tab key={p.id} value={p.id}>{p.ad}</Tabs.Tab>)}
      </Tabs.List>
      {PROJELER.map((p) => <Tabs.Panel key={p.id} value={p.id}><Icerik v={VERI[p.id]} proje={p.id} /></Tabs.Panel>)}
    </Tabs>
  </>;
}

export function DegerOnerisiPage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname} herkeseAcik>
      <ProjeliIcerik />
    </AppFrame>
  );
}
