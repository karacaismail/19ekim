import { IconArrowUpRight } from '@tabler/icons-react';
import type { OnboardingSekmesi } from '../data/politikalar/indirilecekler';
import { reklamPlaniAdresi } from '../data/politikalar/reklamPlani';
import type { Marka } from '../data/politikalar/types';
import '../styles/politikalar.css';

const taban = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Seçili rolün Meta reklam planını yeni sekmede açar. Plan o rolün reklam setiyle açılır. */
export function ReklamPlaniBaglantisi({ proje, sekme }: { proje: Marka; sekme: OnboardingSekmesi }) {
  return <p className="pol-reklam">
    <a className="pol-reklam-dugme" href={`${taban}/${reklamPlaniAdresi(proje, sekme)}`} target="_blank" rel="noopener noreferrer">
      Reklam planı
      <span className="visually-hidden"> (yeni sekmede açılır)</span>
      <IconArrowUpRight className="pol-reklam-simge" aria-hidden="true" stroke={2} />
    </a>
  </p>;
}
