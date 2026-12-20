import { Popover } from '@mantine/core';
import { useId, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { useMotionMs } from '../lib/motion';

/**
 * İpucu düğmesi (fiyat tablosu sözleşmesi, 7 Aralık 2026 Pazartesi, `docs/fiyat-tablosu-sozlesmesi.md`). Gerçek bir
 * `button` tetikler, panel Mantine `Popover` ile açılır. Fareyle üzerine gelince açılır, çıkınca kapanır. Tıklama ve
 * Enter ya da Space paneli sabitler, ikinci basış kapatır. Escape ve dışarı tıklama kapatır, odak düğmede kalır.
 * Fareyle açılan panel işaretçiyi tutmaz, böylece altındaki komşu düğmeyi örtmez. Sabitlenen panel işaretçiyi tutar
 * (metni seçilebilir). Fare düğmeden sabit panele geçerken panel kapanmaz (panel düğmeye bitişiktir, `offset={0}`).
 * Escape, ikinci tıklama ya da dışarı tıklama paneli kapatırsa fare düğmeden çıkana kadar panel fareyle yeniden açılmaz.
 * Böylece kapanınca kayan sayfa ya da küçük bir fare titremesi paneli yeniden açmaz (WebKit, 20 Aralık 2026).
 * Süre ve eğri hareket tokenlarından okunur (giriş ve çıkış aynı süre ve aynı eğri). Satır içi stil yoktur.
 */
export function Ipucu({
  tur,
  ad,
  panel,
  tanimla = false,
  children,
}: {
  /** Düğmenin türü: `neden` satır başlığı, `vurgu` paket hücresi, `grup` grubun Kotler düzeyi. */
  tur: 'neden' | 'vurgu' | 'grup' | 'modul';
  /** Düğmenin erişilebilir adı. */
  ad: string;
  /** Panelin içeriği. */
  panel: ReactNode;
  /** Düğmenin görünen içeriği adda yoksa açıklama olarak bağlanır (`aria-describedby`). */
  tanimla?: boolean;
  children: ReactNode;
}) {
  const kimlik = useId();
  const panelId = `${kimlik}-panel`;
  const icerikId = `${kimlik}-icerik`;
  const [acik, setAcik] = useState(false);
  const [sabit, setSabit] = useState(false);
  const sure = useMotionMs('--motion-duration-fast');
  /** Kullanıcı paneli kapattı: fare düğmeden çıkana kadar üzerine gelme paneli yeniden açmaz. */
  const kapatildi = useRef(false);

  const kapat = () => {
    kapatildi.current = true;
    setAcik(false);
    setSabit(false);
  };
  /** Fare düğmeden ya da panelden çıkınca: sabit değilse ve fare öteki parçaya geçmiyorsa kapanır. */
  const ciktiysa = (e: MouseEvent<HTMLElement>) => {
    if (sabit) return;
    const hedef = e.relatedTarget;
    if (hedef instanceof Node) {
      if (document.getElementById(panelId)?.contains(hedef)) return;
      if (document.querySelector(`[aria-controls="${panelId}"]`)?.contains(hedef)) return;
    }
    setAcik(false);
  };
  // Safari (WebKit) fareyle basılan düğmeye odak vermez. Odak düğmede olsun ki Escape ve dışarı tıklama odağı düğmeye
  // döndürsün ve klavye kullanıcısı nerede kaldığını kaybetmesin.
  const tikla = (e: MouseEvent<HTMLButtonElement>) => {
    // preventScroll: odak sayfayı kaydırırsa panel eski konuma göre ölçülür ve kısa kalır.
    e.currentTarget.focus({ preventScroll: true });
    if (sabit) kapat();
    else {
      kapatildi.current = false;
      setAcik(true);
      setSabit(true);
    }
  };
  const tus = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'Escape' && acik) {
      e.preventDefault();
      e.stopPropagation();
      kapat();
    }
  };

  return (
    <Popover
      opened={acik}
      onChange={(o) => (o ? setAcik(true) : kapat())}
      withinPortal
      withRoles={false}
      position="bottom-start"
      offset={0}
      middlewares={{ flip: true, shift: true, size: { padding: 8 } }}
      returnFocus
      closeOnEscape
      transitionProps={{ transition: 'fade', duration: sure, exitDuration: sure, timingFunction: 'var(--motion-ease-standard)' }}
      classNames={{ dropdown: 'pz-ipucu-panel' }}
    >
      <Popover.Target>
        <button
          type="button"
          className="pz-ipucu-dugme"
          data-tur={tur}
          data-sabit={sabit ? '' : undefined}
          aria-label={ad}
          aria-describedby={tanimla ? icerikId : undefined}
          aria-expanded={acik}
          aria-controls={acik ? panelId : undefined}
          onMouseMove={() => {
            // Açılış fare hareketine bağlıdır: duran işaretçinin altına kayan içerik (açılan kayıt paneli) paneli açmaz.
            if (!acik && !kapatildi.current) setAcik(true);
          }}
          onMouseEnter={() => {
            // Fare düğmeye yeniden girdi: kullanıcı paneli yeniden isteyebilir.
            kapatildi.current = false;
          }}
          onMouseLeave={ciktiysa}
          onClick={tikla}
          onKeyDown={tus}
        >
          <span className="pz-ipucu-icerik" id={tanimla ? icerikId : undefined}>
            {children}
          </span>
        </button>
      </Popover.Target>
      {/* Fareyle açılan (sabitlenmemiş) panel işaretçiyi tutmaz: altındaki komşu düğmeyi örtmez (CSS, `data-sabit`). */}
      <Popover.Dropdown id={panelId} data-tur={tur} data-sabit={sabit ? '' : undefined} onMouseLeave={ciktiysa}>
        {/* Genişlik içerikten gelir ve iç kutuyla sınırlanır (konum ara katmanı panelin kendi en büyük genişliğini ezer). */}
        <div className="pz-ipucu-govde">{panel}</div>
      </Popover.Dropdown>
    </Popover>
  );
}
