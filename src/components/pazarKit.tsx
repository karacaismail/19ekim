import { IconInfoCircle } from '@tabler/icons-react';
import { Fragment } from 'react';
import type { Kaynak } from '../data/fiyatlandirma';

/**
 * Fiyatlandırma ve gerekçe sayfalarının ortak küçük parçaları: kaynak bağlantısı, satır içi kaynak ve not kutusu.
 * Stil `src/styles/pazar.css` (`.pz-kaynak`, `.pz-notlar`).
 */

/** Tek başına duran kaynak bağlantısı (kaynak listesi): dokunma hedefi en az 44 px. */
export function KaynakBaglantisi({ k }: { k: Kaynak }) {
  return (
    <span className="pz-kaynak">
      <a href={k.url} target="_blank" rel="noopener noreferrer" data-yalin="kunye">
        {k.ad}
      </a>
      {k.ikincil ? (
        <span className="chip pz-cip" data-ton="ikincil">
          İkincil kaynak
        </span>
      ) : null}
    </span>
  );
}

/** Cümlenin sonundaki kaynak: düzyazı içindeki bağlantıdır. */
export function SatirIciKaynak({ kaynaklar }: { kaynaklar: Kaynak[] }) {
  if (!kaynaklar.length) return null;
  return (
    <>
      {' '}
      {kaynaklar.length > 1 ? 'Kaynaklar: ' : 'Kaynak: '}
      {kaynaklar.map((k, i) => (
        <Fragment key={k.url}>
          {i === 0 ? null : i === kaynaklar.length - 1 ? ' ve ' : ', '}
          <a className="text-link" href={k.url} target="_blank" rel="noopener noreferrer" data-yalin="kunye">
            {k.ad}
          </a>
          {k.ikincil ? ' (ikincil kaynak)' : null}
        </Fragment>
      ))}
      .
    </>
  );
}

export function Notlar({ notlar }: { notlar: string[] }) {
  return (
    <div className="pz-notlar">
      <IconInfoCircle className="pz-simge" size={20} stroke={1.75} aria-hidden="true" />
      <div className="pz-notlar-metin">
        {notlar.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </div>
    </div>
  );
}
