import { Alinti } from '../components/Alinti';
import { AppFrame } from '../components/AppFrame';
import { PageHeader } from '../components/PageHeader';
import { BolumDizini, SayfaNotu, Section } from '../components/ui';
import { useEffect, useState } from 'react';
import { Tabs } from '@mantine/core';
import { BASLANGIC_NOTU, ESKI_SOZLER, ESNAF_TIPLERI, GUCLU_SOZLER, ILK_30_SANIYE, ILK_GUN_ADI, KATEGORILER, KISALTMALAR, ORTAK_NOKTA, type GucluSoz, type Kategori, type Oneri } from '../data/degerOnerisi';
import {
  SEGIKA_ALICI_TIPLERI, SEGIKA_BASLANGIC_NOTU, SEGIKA_ESKI_SOZLER, SEGIKA_FIYAT_NOTU, SEGIKA_GUCLU_SOZLER, SEGIKA_ILK_30_SANIYE,
  SEGIKA_KATEGORILER, SEGIKA_KISALTMALAR, SEGIKA_ORTAK_NOKTA, SEGIKA_PAKETLER,
} from '../data/degerOnerisiSegika';
import { href } from '../lib/paths';
import '../styles/politikalar.css';

/**
 * Değer önerisi (kullanıcı kararı 2026-11-03): saha ekibinin esnafa söyleyeceği sözler alt alta, alıntı olarak.
 * Sıra: en güçlü sözler → kapıda ilk 30 saniye → kategorilere göre öneriler → eski sözlerin güçlü hali → kısaltmalar.
 *
 * Kullanıcı kararı 14 Aralık 2026 Pazartesi: sayfa parolasız açılır. Çalışma rehberleri gibi iStoc ve Segika seçilir.
 * Seçim adreste `?proje=` ile durur. Segika sözleri segika.com sayfalarından çıkarıldı (`degerOnerisiSegika.ts`).
 */

const iki = (n: number) => String(n).padStart(2, '0');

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
  },
};

function OneriKarti({ o, v }: { o: Oneri; v: Veri }) {
  return (
    <li className="dg-oneri" id={`oneri-${o.no}`}>
      <div className="dg-oneri-ust">
        <span className="dg-oneri-no">Öneri {o.no}</span>
        <span className="dg-rozet" data-durum={o.ilkGun}>
          {v.fiyat ? 'Bugün çalışır' : ILK_GUN_ADI[o.ilkGun]}
        </span>
      </div>
      <p className="dg-sikinti">{o.sikinti}</p>
      <Alinti>{o.soz}</Alinti>
      <dl className="dg-bilgi">
        <div className="dg-bilgi-genis">
          <dt>{v.platformAd}</dt>
          <dd>{o.platform}</dd>
        </div>
        <div>
          <dt>{v.fiyat ? 'Söz verirken dikkat' : 'Maliyet ve risk'}</dt>
          <dd>{o.risk}</dd>
        </div>
        <div>
          <dt>Dayanak</dt>
          <dd>{o.dayanak === 'Öneri' ? 'Dış kaynak yok. Bu bir öneridir.' : o.dayanak}</dd>
        </div>
        <div className="dg-bilgi-genis">
          <dt>Kime söylenir?</dt>
          <dd>
            <ul className="dg-persona">
              {o.persona.map((p) => (
                <li key={p}>{p === 'Hepsi' ? v.hepsi : p}</li>
              ))}
            </ul>
          </dd>
        </div>
      </dl>
    </li>
  );
}

function Icerik({ v }: { v: Veri }) {
  const ICINDEKILER = [
    { id: 'en-guclu', baslik: `En güçlü ${v.guclu.length} söz` },
    { id: 'ilk-30-saniye', baslik: v.kapi },
    { id: 'butun-oneriler', baslik: 'Bütün öneriler' },
    ...(v.fiyat ? [{ id: 'paketler', baslik: 'Paketler ve fiyat' }] : []),
    { id: 'eski-sozler', baslik: 'Eski sözlerin güçlü hâli' },
    { id: 'kisaltmalar', baslik: 'Kısaltmalar' },
  ];
  return (
    <>
      <SayfaNotu>
        <p>{v.not}</p>
      </SayfaNotu>

      <div className="dg">

      <BolumDizini bolumler={ICINDEKILER} />

      <Section id="en-guclu" title={`En güçlü ${v.guclu.length} söz`} desc={v.gucluDesc} dizin>
        <ol className="dg-guclu-liste">
          {v.guclu.map((s, i) => (
            <li key={s.baslik} className="dg-guclu">
              <span className="dg-guclu-no" aria-hidden="true">
                {iki(i + 1)}
              </span>
              <div className="dg-guclu-govde">
                <h3 className="dg-guclu-baslik">{s.baslik}</h3>
                <Alinti>{s.soz}</Alinti>
                <dl className="dg-guclu-taraf">
                  <dt>Güçlü tarafı</dt>
                  <dd>{s.gucluTarafi}</dd>
                </dl>
              </div>
            </li>
          ))}
        </ol>
        <div className="dg-ortak">
          <p className="dg-ortak-ad">Bu sözlerin ortak noktası</p>
          <Alinti boyut="buyuk">{v.ortak}</Alinti>
        </div>
      </Section>

      <Section id="ilk-30-saniye" title={v.kapi} desc={v.kapiDesc} dizin>
        <ol className="dg-adimlar">
          {v.ilk30.map((a, i) => (
            <li key={a.ad} className="dg-adim">
              <span className="dg-adim-no" aria-hidden="true">
                {i + 1}
              </span>
              <div className="dg-adim-govde">
                <p className="dg-adim-ad">
                  {a.ad}
                  <span className="dg-adim-bag">
                    {a.oneriler.map((n, j) => (
                      <span key={n}>
                        {j ? ', ' : ''}
                        <a href={`#oneri-${n}`}>Öneri {n}</a>
                      </span>
                    ))}
                  </span>
                </p>
                <Alinti>{a.soz}</Alinti>
              </div>
            </li>
          ))}
        </ol>
        <p className="dg-not">
          <strong>Hangisiyle başlanır?</strong> {v.baslangic}
        </p>
      </Section>

      <Section id="butun-oneriler" title="Bütün öneriler" desc={`${v.kategoriler.reduce((n, k) => n + k.oneriler.length, 0)} öneri ${v.kategoriler.length} başlıkta toplandı.`} dizin>
        <p className="dg-bolum-giris">{v.tipGiris}</p>
        <dl className="dg-kisaltmalar" id="esnaf-tipleri" aria-label={v.tipEtiket}>
          {v.tipler.map((t) => (
            <div key={t.kod}>
              <dt>{t.kod}</dt>
              <dd>{t.tanim}</dd>
            </div>
          ))}
        </dl>
        {v.kategoriler.map((k) => (
          <section key={k.id} className="dg-bolum dg-kategori" id={k.id} aria-labelledby={`${k.id}-baslik`}>
            <header className="dg-bolum-ust">
              <span className="dg-harf" aria-hidden="true">
                {k.harf}
              </span>
              <h3 id={`${k.id}-baslik`} className="dg-bolum-baslik">
                {k.ad}
              </h3>
              <p className="dg-bolum-sayi">{k.oneriler.length} öneri</p>
              {k.giris ? <p className="dg-bolum-giris">{k.giris}</p> : null}
            </header>
            <ol className="dg-oneriler">
              {k.oneriler.map((o) => (
                <OneriKarti key={o.no} o={o} v={v} />
              ))}
            </ol>
          </section>
        ))}
      </Section>

      {v.fiyat ? <Section id="paketler" title="Paketler ve fiyat" desc="Müşteri fiyat sorarsa bu tabloyu kullanın." dizin>
        <ol className="dg-eskiler">
          {SEGIKA_PAKETLER.map((p) => (
            <li key={p.ad} className="dg-eski">
              <p className="dg-eski-ad">{p.ad}</p>
              <p className="dg-guclu-baslik">{p.fiyat} <span className="dg-bolum-sayi">aylık</span></p>
              <p className="dg-guclu-taraf">{p.icerik}</p>
            </li>
          ))}
        </ol>
        <p className="dg-not">{SEGIKA_FIYAT_NOTU}</p>
      </Section> : null}

      <Section id="eski-sozler" title="Eski sözlerin güçlü hâli" desc="Bu bölüm, tutulamayacak iki sözün yerine tutulabilecek iki söz önerir." dizin>
        <ol className="dg-eskiler">
          {v.eskiler.map((e) => (
            <li key={e.eski} className="dg-eski">
              <p className="dg-eski-ad">Eski söz</p>
              <p className="dg-eski-metin">
                <s>{e.eski}</s>
              </p>
              <p className="dg-eski-ad">Yerine söylenecek söz</p>
              <Alinti kaynak={e.not}>{e.yeni}</Alinti>
              <p className="dg-guclu-taraf">
                <strong>Neden daha iyi?</strong> {e.neden}
              </p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="kisaltmalar" title="Kısaltmalar" desc="Bu bölüm sayfada geçen kısaltmaların açık adını verir." dizin>
        <dl className="dg-kisaltmalar">
          {v.kisaltmalar.map((k) => (
            <div key={k.kisa}>
              <dt>{k.kisa}</dt>
              <dd>{k.acik}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </div>
    </>
  );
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
  return (
    <>
      <PageHeader title="Değer önerisi" purpose={VERI[proje].amac} />
      <Tabs value={proje} onChange={(p) => { if (p) sec(p as Proje); }} keepMounted={false} unstyled classNames={siniflar}>
        <Tabs.List aria-label="Proje">
          {PROJELER.map((p) => <Tabs.Tab key={p.id} value={p.id}>{p.ad}</Tabs.Tab>)}
        </Tabs.List>
        {PROJELER.map((p) => <Tabs.Panel key={p.id} value={p.id}><Icerik v={VERI[p.id]} /></Tabs.Panel>)}
      </Tabs>
    </>
  );
}

export function DegerOnerisiPage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname} herkeseAcik>
      <ProjeliIcerik />
    </AppFrame>
  );
}
