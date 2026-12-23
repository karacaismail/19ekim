import { useEffect, useLayoutEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react';
import { Drawer, MantineProvider, Menu, useMantineColorScheme, type MantineColorSchemeManager } from '@mantine/core';
import { useMediaQuery } from '@mantine/hooks';
import { IconChecklist, IconChevronDown, IconMenu2, IconMoon, IconReceipt2, IconSettings, IconSpeakerphone, IconSun, IconUsersGroup, type Icon } from '@tabler/icons-react';
import { BrandMark } from './BrandMark';
import { CikisDugmesi, GirisEkrani } from './Giris';
import { ModelProvider, useParams } from './ModelContext';
import { altBilgiKapsami, altBilgiOnCumle, ICERIK, icerikOf } from '../data/icerik';
import { NAV_GROUPS, SEQUENCE, type NavLink } from '../data/tree';
import { FrameContext } from '../lib/frame';
import { cssVariablesResolver, theme } from '../lib/theme';
import { useGiris } from '../lib/giris';
import { useMotionMs } from '../lib/motion';
import { href, normalizePath } from '../lib/paths';

const THEME_KEY = 'istoc-plan-tema';

/**
 * Renk şeması tema düğmesinin anahtarında saklanır; kayıt yoksa işletim sistemi tercihi (auto). İlk boyamayı
 * BaseLayout içindeki satır içi betik yapar, Mantine aynı kaynaktan okur (iki taraf çelişmez).
 */
const themeManager: MantineColorSchemeManager = {
  get: () => {
    try {
      const value = localStorage.getItem(THEME_KEY);
      return value === 'light' || value === 'dark' ? value : 'auto';
    } catch {
      return 'auto';
    }
  },
  set: (value) => {
    try {
      if (value === 'auto') localStorage.removeItem(THEME_KEY);
      else localStorage.setItem(THEME_KEY, value);
    } catch {
      /* Depolama kapalıysa tercih yalnız bu sayfada geçerli olur. */
    }
  },
  subscribe: () => undefined,
  unsubscribe: () => undefined,
  clear: () => {
    try {
      localStorage.removeItem(THEME_KEY);
    } catch {
      /* yok */
    }
  },
};

/** Durum anında güncellenir: aria-pressed kök öğedeki şemayı izler. JavaScript yoksa düğme gizli kalır. */
function ThemeToggle() {
  // Mantine şema değişiminde geçişleri varsayılan olarak kapatır; anahtarın kayması ve renk geçişi korunur.
  const { setColorScheme } = useMantineColorScheme({ keepTransitions: true });
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const sync = () => setDark(root.getAttribute('data-mantine-color-scheme') === 'dark');
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(root, { attributes: true, attributeFilter: ['data-mantine-color-scheme'] });
    return () => observer.disconnect();
  }, []);
  return (
    <button
      type="button"
      className="theme-toggle"
      data-theme-toggle
      aria-pressed={dark ? 'true' : 'false'}
      hidden
      onClick={() => {
        // Kullanıcı kararı 2026-10-21: tema ani değişmez; sayfa simetrik easeInOut eğrisiyle yumuşak geçer (görünüm
        // geçişi, çapraz solma). Destek yoksa veya hareket azaltılmışsa anında değişir; anahtar yine kendi geçişiyle kayar.
        const degistir = () => setColorScheme(dark ? 'light' : 'dark');
        // Anlamsal durum (aria-pressed) anında; görsel geçiş ardından başlar.
        setDark(!dark);
        const root = document.documentElement;
        if (!('startViewTransition' in document) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          degistir();
          return;
        }
        root.setAttribute('data-tema-gecis', '');
        document.startViewTransition(degistir).finished.finally(() => root.removeAttribute('data-tema-gecis'));
      }}
    >
      {/*
        Kullanıcı kararı 2026-10-21: görünür yazı yok (adı ekran okuyucuya); büyük anahtar. Simge izin boş tarafında:
        koyu temada turuncu izde güneş, açık temada beyaz izde ay.
      */}
      <span className="theme-track" aria-hidden="true">
        <IconSun className="theme-icon theme-icon-sun" size={16} stroke={2} />
        <IconMoon className="theme-icon theme-icon-moon" size={16} stroke={2} />
        <span className="theme-thumb" />
      </span>
      <span className="theme-label">Koyu tema</span>
    </button>
  );
}

/** Parametreler varsayılandan farklıysa her sayfada görünür not. */
function ParamsNotice({ rehber = false }: { rehber?: boolean }) {
  const { changed } = useParams();
  if (!changed) return null;
  return (
    <div className="params-notice" role="status">
      <div className="wrap">
        {/* Kısa durum + kapsam bağlantısı (gorsel_algi.md F05 / C002): uzun açıklama her sayfada yinelenmez. */}
        <p>
          {changed} parametre bu tarayıcıda değiştirildi. {rehber ? 'Çalışma rehberleri satış ortaklığı ayarlarını kullanır.' : 'Sayfalar bu değerlerle hesaplanır.'}{' '}
          <a className="text-link" href={href('/parametreler/')}>
            Parametreler
          </a>
        </p>
      </div>
    </div>
  );
}

/**
 * Alt bilgi kapsam cümlesi (docs/contents.md F10, kullanıcı kararı 2026-10-28): sayfanın içerik envanteri kaydından
 * (`src/data/icerik.ts`) okunur — öneri, eğitim, örnek ve kişisel taslak “kesinleşen karar” varsayılanıyla sunulmaz;
 * finans sayfaları koşullu tahmin, Giderler Sheets planı der. Kaydı olmayan sayfa için genel, kapsamı doğru özetleyen cümle.
 */
const altBilgiNotu = (current: string) => altBilgiKapsami(current);

/** Bağlantının etkin sayfaya göre durumu: tam eşleşme (aria-current) ya da bölümü (data-section). */
function durumOf(item: NavLink, current: string) {
  const target = normalizePath(href(item.path));
  const exact = target === current;
  const inSection = !exact && (item.also ?? []).some((p) => normalizePath(href(p)) === current);
  return { ...item, exact, inSection };
}

/**
 * Menü öğesinin solundaki işaret: numaralı öğede numara rozeti, diğerlerinde sade nokta. Yeni öğenin noktası yeşil olur
 * ve yanıp söner (kullanıcı isteği 2026-11-12). Ekran okuyucu bu noktayı “Yeni” diye okur. Öğenin metni değişmez.
 */
function MenuIsareti({ item }: { item: NavLink }) {
  if (item.no) return <span className="tree-no">{item.no}</span>;
  if (item.yeni) return <span className="navmenu-bullet" data-yeni="true" role="img" aria-label="Yeni" />;
  return <span className="navmenu-bullet" aria-hidden="true" />;
}

/** Grup simgeleri (kullanıcı kararı 2026-10-21: öğeler ayırt edilsin, menü olduğu anlaşılsın). */
const GRUP_SIMGESI: Record<string, Icon> = { istihdam: IconUsersGroup, pazarlama: IconSpeakerphone, finans: IconReceipt2, yonetim: IconChecklist, yardimci: IconSettings };
/** Üst gezinme (kullanıcı kararı 2026-10-28, docs/contents.md §5.2): beş grup menüsü; kapsam `src/data/tree.ts NAV_GROUPS`. */
const NAV_MENUS: { label: string; items: NavLink[]; dividerBefore?: string; icon: Icon }[] = NAV_GROUPS.map((g) => ({ label: g.label, items: g.items, dividerBefore: g.dividerBefore, icon: GRUP_SIMGESI[g.id] ?? IconChecklist }));

/**
 * Açılır gezinme menüsü. Mantine Menu (erişilebilir menü: oklar, Home/End, Escape, odak tetikleyiciye döner); panel ve
 * tetikleyici markalı. Etkin sayfa menüdeyse tetikleyici seçili görünür, öğe aria-current taşır.
 */
function NavMenu({ label, items: links, dividerBefore, icon: Simge, current }: { label: string; items: NavLink[]; dividerBefore?: string; icon: Icon; current: string }) {
  const duration = useMotionMs('--motion-duration-fast');
  const items = links.map((item) => durumOf(item, current));
  const active = items.some((i) => i.exact || i.inSection);
  return (
    <Menu
      position="bottom-start"
      offset={4}
      loop
      returnFocus
      // Alçak ekranda (yatay telefon) panel görünür alana sığar ve kendi içinde kayar; sayfa kaymaz.
      middlewares={{ flip: true, shift: true, size: { padding: 8 } }}
      transitionProps={{ transition: 'fade', duration, exitDuration: duration, timingFunction: 'var(--motion-ease-standard)' }}
      classNames={{ dropdown: 'navmenu', item: 'navmenu-item', itemLabel: 'navmenu-item-label' }}
    >
      <Menu.Target>
        <button type="button" className="mainnav-link mainnav-menu" data-section={active ? 'true' : undefined}>
          <Simge className="mainnav-icon" size={18} stroke={1.75} aria-hidden="true" />
          {label}
          <IconChevronDown className="mainnav-chevron" size={16} stroke={2} aria-hidden="true" />
        </button>
      </Menu.Target>
      <Menu.Dropdown aria-label={label}>
        {items.map((item) => [
          item.path === dividerBefore ? <Menu.Divider key="ayrac" className="navmenu-divider" /> : null,
          <Menu.Item
            key={item.path}
            component="a"
            href={href(item.path)}
            data-role={item.role}
            aria-current={item.exact ? 'page' : undefined}
            data-section={item.inSection ? 'true' : undefined}
          >
            {/* Numarasız öğede aynı sade nokta (numara rozetiyle aynı genişlikte; yazılar hizalı). */}
            <MenuIsareti item={item} />
            {item.label}
          </Menu.Item>,
        ])}
      </Menu.Dropdown>
    </Menu>
  );
}

/** Dar ekranda (< 48em) gezinmenin kabuğu değişir: şerit yerine çekmece (AppFrame yalnız birini çizer). */
const GENIS_GEZINME = '(min-width: 48em)';

/**
 * Dar ekran gezinmesi (kullanıcı kararı 2026-10-27, docs/ux.md §3, M01/M02): yatay kayan şerit yerine markanın altında
 * “Menü” düğmesi ve sağdan açılan çekmece (Mantine Drawer: odak tuzağı, Escape, kapanınca odak düğmeye döner, sayfa
 * kaydırması kilitli). İçerik tam gezinmedir: beş grup (İstihdam 1–7 + takvim + Applet, Pazarlama, Finans, Yönetim, Yardımcı); etkin sayfa
 * aria-current, bölümü data-section. Süre ve eğri hareket tokenlarından.
 */
function CekmeceGezinme({ current }: { current: string }) {
  const [acik, setAcik] = useState(false);
  const sure = useMotionMs('--motion-duration-base');
  return (
    <>
      {/* Kendi satırında (marka satırının altında); sığsa da ilk satıra çıkmaz — yerleşim her genişlikte aynı. */}
      <div className="cekmece-satir">
        <button type="button" className="cekmece-tetik" aria-haspopup="dialog" aria-expanded={acik} onClick={() => setAcik(true)}>
          <IconMenu2 className="mainnav-icon" size={20} stroke={1.75} aria-hidden="true" />
          Menü
        </button>
      </div>
      <Drawer
        opened={acik}
        onClose={() => setAcik(false)}
        title="Menü"
        position="right"
        size="min(20rem, 100%)"
        transitionProps={{ duration: sure, timingFunction: 'var(--motion-ease-standard)' }}
        overlayProps={{ backgroundOpacity: 0.45 }}
        closeButtonProps={{ 'aria-label': 'Menüyü kapat', size: 'xl' }}
        classNames={{ content: 'cekmece', header: 'cekmece-ust', title: 'cekmece-baslik', body: 'cekmece-govde', close: 'cekmece-kapat' }}
      >
        <nav className="cekmece-nav" aria-label="Ana gezinme">
          {NAV_MENUS.map((menu) => {
            const Simge = menu.icon;
            return (
              <div key={menu.label} className="cekmece-grup">
                <p className="cekmece-grup-ad">
                  <Simge className="mainnav-icon" size={18} stroke={1.75} aria-hidden="true" />
                  {menu.label}
                </p>
                <ul className="cekmece-liste">
                  {menu.items.map((link) => {
                    const item = durumOf(link, current);
                    return (
                      <li key={item.path}>
                        <a className="cekmece-link" href={href(item.path)} data-role={item.role} aria-current={item.exact ? 'page' : undefined} data-section={item.inSection ? 'true' : undefined}>
                          <MenuIsareti item={item} />
                          {item.label}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </Drawer>
    </>
  );
}

/** Kırıntı satırı ve sayfa başlığı artık `PageHeader`’dadır (ux.md M03); araç yeri kimliği oradan yeniden dışa aktarılır. */
export { PAGE_TOOLS_ID } from './PageHeader';
/** Üst bantta tema düğmesinin solundaki sayfa araçları yeri (ör. Giderler canlı durumu; kullanıcı kararı 2026-10-21). */
export const HEADER_TOOLS_ID = 'bant-araclari';

const istemciAbone = () => () => {};

export function AppFrame({
  pathname,
  children,
  wide = false,
  gecersiz,
  herkeseAcik = false,
}: {
  pathname: string;
  children: ReactNode;
  wide?: boolean;
  /** Geçersiz sayfa (kullanıcı kararı 16 Kasım 2026). Uyarı en üstte durur. Sayfanın bütün yazısı gri ve üstü çizilidir. */
  gecersiz?: ReactNode;
  /** Kullanıcı kararı 17 Kasım 2026 Salı: Çalışma rehberleri herkese açıktır. Değer önerisi ve üç fiyat sayfası da açıktır. Öteki sayfalar giriş ister. */
  herkeseAcik?: boolean;
}) {
  const current = normalizePath(pathname);
  const index = SEQUENCE.findIndex((stop) => normalizePath(href(stop.path)) === current);
  const prev = index > 0 ? SEQUENCE[index - 1] : null;
  const next = index >= 0 && index < SEQUENCE.length - 1 ? SEQUENCE[index + 1] : null;
  // Sayfa başlığı ve kırıntılar içerikteki `PageHeader`’da (ux.md M03, kullanıcı kararı 2026-10-27); yol bağlamla verilir.
  const frame = useMemo(() => ({ pathname: current }), [current]);
  // Giriş kapısı (kullanıcı kararı 2026-10-21): giriş yoksa gezinme, sayfa içeriği ve alt bilgi çizilmez; statik
  // HTML'de yalnız giriş formu bulunur.
  const girisli = useGiris();
  // Herkese açık sayfada içerik ve gezinme girişsiz çizilir. Menüden açılan öteki sayfalar yine giriş ister.
  // İçerik yalnız tarayıcıda çizilir (rehber adresi okur). Sunucu çiziminde herkese açık sayfa da boş kalır.
  const istemcide = useSyncExternalStore(istemciAbone, () => true, () => false);
  const acik = girisli || (herkeseAcik && istemcide);
  // Gezinme kabuğu (kullanıcı kararı 2026-10-27): ≥ 48em şerit, altında çekmece. İçerik yalnız istemcide çizildiğinden
  // ilk değer gerçek pencereden okunur; iki kabuk aynı anda mount edilmez.
  const genis = useMediaQuery(GENIS_GEZINME, true, { getInitialValueInEffect: false });

  // Tablet şeridinde (48–64em) etkin bağlantı görünür alana gelir (animasyonsuz, boyamadan önce). Gezinme girişten
  // sonra çizildiğinden sayfa betiği yerine burada.
  useLayoutEffect(() => {
    if (!acik || !genis) return;
    document.querySelectorAll<HTMLElement>('.mainnav-list').forEach((list) => {
      const active = list.querySelector<HTMLElement>('[aria-current="page"]') ?? list.querySelector<HTMLElement>('[data-section="true"]');
      if (!active || list.scrollWidth <= list.clientWidth) return;
      const listBox = list.getBoundingClientRect();
      const box = active.getBoundingClientRect();
      if (box.left < listBox.left || box.right > listBox.right) list.scrollLeft += box.left - listBox.left - (listBox.width - box.width) / 2;
    });
  }, [acik, genis]);

  // Kullanıcı kararı 2026-10-21: aşağı kaydırınca üst bant gizlenir, kırıntı satırı üstte yapışık kalır; yukarı
  // kaydırınca (veya odak banda girince) bant görünür. Yalnız bandın yapışık olduğu ekranlarda etkilidir (CSS).
  useEffect(() => {
    if (!acik) return;
    const root = document.documentElement;
    const bant = document.querySelector<HTMLElement>('.topbar');
    if (!bant) return;
    // Kırıntı satırının boyu da ölçülür: sayfadaki ikinci yapışık şerit (senaryo özeti) onun hemen altında durur.
    const kirinti = document.querySelector<HTMLElement>('.crumbs-row');
    const olc = () => {
      root.style.setProperty('--bant-h', `${bant.offsetHeight}px`);
      if (kirinti) root.style.setProperty('--kirinti-h', `${kirinti.offsetHeight}px`);
    };
    olc();
    const gozlem = new ResizeObserver(olc);
    gozlem.observe(bant);
    // Kenarlık kutusu izlenir. Satırın iç boşluğu değişirse yükseklik yine doğru ölçülür.
    if (kirinti) gozlem.observe(kirinti, { box: 'border-box' });
    let son = window.scrollY;
    let bekliyor = false;
    const guncelle = () => {
      bekliyor = false;
      const y = window.scrollY;
      root.toggleAttribute('data-kaydirildi', y > bant.offsetHeight);
      if (y <= bant.offsetHeight) {
        root.removeAttribute('data-bant-gizli');
        son = y;
        return;
      }
      // Küçük titreşimler (dokunmatik, ivmeli kaydırma) yön değiştirmez.
      if (Math.abs(y - son) < 8) return;
      root.toggleAttribute('data-bant-gizli', y > son && !bant.contains(document.activeElement));
      son = y;
    };
    const kaydir = () => {
      if (bekliyor) return;
      bekliyor = true;
      requestAnimationFrame(guncelle);
    };
    const odak = () => root.removeAttribute('data-bant-gizli');
    window.addEventListener('scroll', kaydir, { passive: true });
    bant.addEventListener('focusin', odak);
    return () => {
      window.removeEventListener('scroll', kaydir);
      bant.removeEventListener('focusin', odak);
      gozlem.disconnect();
      root.removeAttribute('data-bant-gizli');
      root.removeAttribute('data-kaydirildi');
    };
  }, [acik]);

  return (
    <MantineProvider theme={theme} cssVariablesResolver={cssVariablesResolver} defaultColorScheme="auto" colorSchemeManager={themeManager}>
      <ModelProvider>
      <FrameContext.Provider value={frame}>
      <a className="skip-link" href="#icerik">
        İçeriğe geç
      </a>
      <div className="app">
        <header className="topbar">
          <div className="wrap">
            {/* Logo altında alt başlık; plan tarihi başlıkta yok (kullanıcı kararı 2026-10-20). */}
            {/* Logo (kullanıcı kararı 2026-10-21): Türksab yazı imi “TURKS/AB”, orijinaline göre çizilmiş SVG (kalın kırmızı
                eğik çizgi, ağır grotesk harfler); adı ekran okuyucuya “Türksab”. */}
            <a className="brand" href={href('/')} aria-label="Türksab · Pazarlama & Finansal Planlama">
              <BrandMark />
              <span className="brand-tagline" aria-hidden="true">
                Pazarlama &amp; Finansal Planlama
              </span>
            </a>
            {/* Gezinme: ≥ 48em şerit (kullanıcı kararı 2026-10-21: geniş ekranda üst satırda); dar ekranda çekmece
                (kullanıcı kararı 2026-10-27, ux.md §3). */}
            {acik && genis ? (
              <nav className="mainnav" aria-label="Ana gezinme">
                <ul className="mainnav-list">
                  {NAV_MENUS.map((menu) => (
                    <li key={menu.label} className="mainnav-menu-li">
                      <NavMenu {...menu} current={current} />
                    </li>
                  ))}
                </ul>
              </nav>
            ) : null}
            <div className="topbar-tools">
              <div className="header-tools" id={HEADER_TOOLS_ID} />
              {acik && !genis ? <CekmeceGezinme current={current} /> : null}
              <ThemeToggle />
            </div>
          </div>
        </header>
        {girisli ? <ParamsNotice rehber={current === normalizePath(href('/politikalar/'))} /> : null}
        <main className="app-main" id="icerik" tabIndex={-1}>
          {acik && gecersiz ? <div className="gecersiz-not" role="alert" data-arsiv-uyari>
            <div className="gecersiz-not-ic" data-wide={wide ? '' : undefined}>{gecersiz}</div>
          </div> : null}
          <div className="wrap" data-wide={wide && acik ? '' : undefined} data-arsiv={acik && gecersiz ? 'gecersiz' : undefined}>
            {!acik ? (
              herkeseAcik ? null : <GirisEkrani />
            ) : (
              <>
                {children}
                {prev || next ? (
                  <nav aria-label="Sunum sırası" className="pager">
                    {prev ? (
                      <a className="pager-link" href={href(prev.path)} rel="prev">
                        <span className="pager-dir">← Önceki</span>
                        <span className="pager-label">{prev.label}</span>
                      </a>
                    ) : (
                      <span />
                    )}
                    {next ? (
                      <a className="pager-link pager-next" href={href(next.path)} rel="next">
                        <span className="pager-dir">Sonraki →</span>
                        <span className="pager-label">{next.label}</span>
                      </a>
                    ) : null}
                  </nav>
                ) : (
                  <IlgiliSayfalar current={current} />
                )}
              </>
            )}
          </div>
        </main>
        {acik ? (
          <footer className="app-footer">
            <div className="wrap">
              {/* Ön cümle kayıt bazlı (B2c, docs/missings.md MS-11): yalnız tahtadan türetilen sayfada; kapsam cümlesi her sayfada kayıttan. */}
              <p>
                {altBilgiOnCumle(current)}
                {altBilgiNotu(current)}
              </p>
              <p className="footer-links">
                <a className="text-link" data-standalone="" href={href('/arsiv/')}>
                  Arşiv: tahtadan karara
                </a>
                {girisli ? <CikisDugmesi /> : null}
              </p>
            </div>
          </footer>
        ) : null}
      </div>
      </FrameContext.Provider>
      </ModelProvider>
    </MantineProvider>
  );
}

/**
 * Sayfa sonu gezinmesi (sayfa iskeleti sözleşmesi, kullanıcı isteği 13 Kasım 2026): sunum sırasında olmayan sayfa
 * “Önceki / Sonraki” yerine ilgili sayfaları gösterir. Liste içerik kaydındaki `iliskili` alanından gelir. Her bağlantıda
 * sayfanın adı ve okurun o sayfada cevap aradığı soru yazar. Böylece her sayfa aynı biçimde biter.
 */
function IlgiliSayfalar({ current }: { current: string }) {
  const kayit = icerikOf(current);
  const ilgili = (kayit?.iliskili ?? []).map((id) => ICERIK.find((k) => k.id === id)).filter((k) => k && !k.planlandi && !k.gizli) as typeof ICERIK;
  if (!ilgili.length) return null;
  return (
    <nav aria-labelledby="ilgili-sayfalar-baslik" className="pager" data-tur="ilgili">
      <p className="pager-baslik" id="ilgili-sayfalar-baslik">
        İlgili sayfalar
      </p>
      <ul className="pager-ilgili">
        {ilgili.map((k) => (
          <li key={k.id}>
            <a className="pager-link" href={href(k.path)}>
              <span className="pager-label">{k.baslik}</span>
              <span className="pager-dir">{k.kullaniciSorusu}</span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
