import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Tabs } from '@mantine/core';
import { AppFrame } from '../components/AppFrame';
import { PageHeader } from '../components/PageHeader';
import { PERSONALAR, type Marka, type RolId } from '../data/politikalar/types';
import type { AkisOlustur } from '../data/politikaAkislari/types';
import { href } from '../lib/paths';
import { PolitikaAkisi } from './PolitikaAkisi';
import { KazancPlaniBolumu } from '../components/KazancPlaniBolumu';
import { TanitimDosyalari } from '../components/TanitimDosyalari';
import { OnboardingDosyalari } from '../components/OnboardingDosyalari';
import { ReklamPlaniBaglantisi } from '../components/ReklamPlaniBaglantisi';

/* Segika CRM masası yol haritası yalnız bu sekme açılınca yüklenir. */
const SegikaCrmYolHaritasi = lazy(() => import('../components/SegikaCrmYolHaritasi'));

const PROJELER = [{ id: 'istoc', ad: 'iStoc' }, { id: 'segika', ad: 'Segika' }] as const;
// Kullanıcı kararı 17 Kasım 2026: “Öncü ortak” rolü ve bütün içeriği bu sayfadan kalktı. Eski adres ilk role döner.
type RehberRol = Exclude<RolId, 'oncu'>;
/* Kullanıcı kararı 17 Kasım 2026 Salı: "Çözüm ortağı" ilk sekmedir ve sayfa bu sekmeyle açılır. */
const ROLLER = PERSONALAR.filter((p): p is typeof p & { id: RehberRol } => p.id !== 'oncu')
  .sort((a, b) => Number(b.id === 'cozum') - Number(a.id === 'cozum'));
/* Beşinci sekme pazarlama CRM masasıdır. Bu sekmede rehber yoktur. Sekme yalnız onboarding dosyalarını indirtir. */
type Sekme = RehberRol | 'crm';
const SEKMELER: { id: Sekme }[] = [...ROLLER, { id: 'crm' }];
const KISA_ADLAR: Record<Sekme, string> = {
  kadrolu: 'Kadrolu uzman', cozum: 'Çözüm ortağı', tavsiye: 'Mevcut müşteri', elci: 'Marka elçisi', crm: 'CRM masası',
};
type Secim = { proje: Marka; rol: Sekme };
type Anahtar = `${Marka}/${RehberRol}`;
const anahtar = ({ proje, rol }: Secim) => `${proje}/${rol}` as const;
const rehberVar = (k: string): k is Anahtar => !k.endsWith('/crm');
const yukleyiciler: Record<Anahtar, () => Promise<{ akisOlustur: AkisOlustur }>> = {
  'istoc/kadrolu': () => import('../data/politikaAkislari/istoc/kadrolu'),
  'istoc/cozum': () => import('../data/politikaAkislari/istoc/cozum'),
  'istoc/tavsiye': () => import('../data/politikaAkislari/istoc/tavsiye'),
  'istoc/elci': () => import('../data/politikaAkislari/istoc/elci'),
  'segika/kadrolu': () => import('../data/politikaAkislari/segika/kadrolu'),
  'segika/cozum': () => import('../data/politikaAkislari/segika/cozum'),
  'segika/tavsiye': () => import('../data/politikaAkislari/segika/tavsiye'),
  'segika/elci': () => import('../data/politikaAkislari/segika/elci'),
};
function adrestenOku(eskiRol?: RolId): Secim {
  const sorgu = new URLSearchParams(window.location.search);
  const proje = sorgu.get('proje') === 'segika' ? 'segika' : 'istoc';
  const rol = SEKMELER.find((p) => p.id === sorgu.get('rol'))?.id ?? ROLLER.find((p) => p.id === eskiRol)?.id ?? ROLLER[0].id;
  return { proje, rol };
}
function adresYaz(secim: Secim, degistir = false) {
  const url = `${href('/politikalar/')}?proje=${secim.proje}&rol=${secim.rol}${degistir ? window.location.hash : ''}`;
  if (degistir) window.history.replaceState(null, '', url);
  else window.history.pushState(null, '', url);
}

/** Giriş kapısı açılmadan bu bileşen kurulmaz ve belge yüklenmez. */
function RehberSekmeleri({ eskiRol }: { eskiRol?: RolId }) {
  const [secim, setSecim] = useState<Secim>(() => adrestenOku(eskiRol));
  const [belge, setBelge] = useState<{ key: Anahtar; olustur: AkisOlustur } | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const onbellek = useRef(new Map<Anahtar, AkisOlustur>());
  const merkez = useRef<HTMLDivElement>(null);
  const secili = anahtar(secim);
  const etkinBelge = belge?.key === secili ? belge.olustur : null;

  // Doğrudan adres ve boyut değişimi seçili rolü gizlemesin. Odak yerinde kalır.
  useLayoutEffect(() => {
    const list = merkez.current?.querySelector<HTMLElement>('[aria-label="Çalışma rolü"]');
    const active = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !active) return;
    const goster = () => {
      const area = list.getBoundingClientRect();
      const tab = active.getBoundingClientRect();
      // Kesirli piksel genişliği sekmenin bir kısmını kesmesin diye kaydırma yukarı yuvarlanır.
      if (tab.left < area.left) list.scrollLeft -= Math.ceil(area.left - tab.left);
      else if (tab.right > area.right) list.scrollLeft += Math.ceil(tab.right - area.right);
    };
    goster();
    const observer = new ResizeObserver(goster);
    observer.observe(list);
    observer.observe(active);
    return () => observer.disconnect();
  }, [secili]);

  useEffect(() => {
    adresYaz(adrestenOku(eskiRol), true);
    const geri = () => {
      const yeni = adrestenOku();
      adresYaz(yeni, true);
      setSecim(yeni);
    };
    window.addEventListener('popstate', geri);
    return () => window.removeEventListener('popstate', geri);
  }, [eskiRol]);

  useEffect(() => {
    let gecerli = true;
    if (!rehberVar(secili)) return;
    const kayit = onbellek.current.get(secili);
    if (kayit) { setBelge({ key: secili, olustur: kayit }); return; }
    setHata(null);
    yukleyiciler[secili]().then(({ akisOlustur }) => {
      onbellek.current.set(secili, akisOlustur);
      if (gecerli) setBelge({ key: secili, olustur: akisOlustur });
    }).catch(() => {
      if (gecerli) setHata(secili);
    });
    return () => { gecerli = false; };
  }, [secili]);


  function sec(yeni: Secim) {
    if (anahtar(yeni) === secili) return;
    adresYaz(yeni);
    setSecim(yeni);
  }
  const siniflar = { list: 'pol-sekme-listesi', tab: 'pol-sekme', panel: 'pol-sekme-paneli' };
  return <>
    <PageHeader title="Çalışma rehberleri" purpose="Projenizi ve rolünüzü seçin. Her adımda durumunuza uyan yanıtı verin." />
    <div className="pol-merkez" ref={merkez}>
      <Tabs value={secim.proje} onChange={(proje) => { if (proje) sec({ ...secim, proje: proje as Marka }); }}
        keepMounted={false} unstyled classNames={siniflar}>
        <Tabs.List aria-label="Proje">
          {PROJELER.map((p) => <Tabs.Tab key={p.id} value={p.id}>{p.ad}</Tabs.Tab>)}
        </Tabs.List>
        {PROJELER.map((proje) => <Tabs.Panel key={proje.id} value={proje.id}>
          <Tabs value={secim.rol} onChange={(rol) => { if (rol) sec({ ...secim, rol: rol as Sekme }); }}
            keepMounted={false} unstyled classNames={siniflar}>
            <Tabs.List aria-label="Çalışma rolü">
              {SEKMELER.map((p) => <Tabs.Tab key={p.id} value={p.id}>{KISA_ADLAR[p.id]}</Tabs.Tab>)}
            </Tabs.List>
            {/* Her rol kendi reklam setine gider. Plan yeni sekmede açılır. */}
            <ReklamPlaniBaglantisi proje={secim.proje} sekme={secim.rol} />
            {/* Her proje ve persona kendi beş dosyasını indirtir (AJA-6956): üç tanıtım ve iki onboarding dosyası. */}
            <TanitimDosyalari proje={secim.proje} sekme={secim.rol} />
            <OnboardingDosyalari proje={secim.proje} sekme={secim.rol} />
            {ROLLER.map((p) => <Tabs.Panel key={p.id} value={p.id}>
              {/* Kullanıcı kararı 17 Kasım 2026 Salı: önce seçenekler ve kararlar, sonra iş sırası gelir. */}
              <KazancPlaniBolumu proje={secim.proje} rol={p.id} />
              {etkinBelge ? <PolitikaAkisi key={secili} proje={secim.proje} rol={p.id} olustur={etkinBelge} />
                : hata === secili ? <div className="pol-yukleme" role="alert">
                  <p>Rehber yüklenemedi. İnternet bağlantınızı kontrol edin.</p>
                  <button className="pol-sekme" type="button" onClick={() => window.location.reload()}>Sayfayı yeniden yükle</button>
                </div> : <p className="pol-yukleme" role="status">{proje.ad} rehberi yükleniyor.</p>}
            </Tabs.Panel>)}
            <Tabs.Panel value="crm">
              {proje.id === 'segika' ? <Suspense fallback={<p className="pol-yukleme" role="status">Yol haritası yükleniyor.</p>}>
                <SegikaCrmYolHaritasi />
              </Suspense> : null}
            </Tabs.Panel>
          </Tabs>
        </Tabs.Panel>)}
      </Tabs>
    </div>
  </>;
}

export function PolitikaSekmeleriPage({ eskiRol }: { eskiRol?: RolId }) {
  return <AppFrame pathname={href('/politikalar/')} herkeseAcik><RehberSekmeleri eskiRol={eskiRol} /></AppFrame>;
}
