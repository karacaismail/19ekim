import { useId } from 'react';
import { IconDownload } from '@tabler/icons-react';
import { ONBOARDING_GRUBU, baglantiMetni, onboardingDosyalari, type OnboardingSekmesi } from '../data/politikalar/indirilecekler';
import type { Marka } from '../data/politikalar/types';
import '../styles/politikalar.css';

const taban = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** Seçili sekmenin onboarding dosyaları. Görünüm `TanitimDosyalari` bölümüyle aynıdır. */
export function OnboardingDosyalari({ proje, sekme }: { proje: Marka; sekme: OnboardingSekmesi }) {
  const baslik = useId();
  return <section className="pol-indir" aria-labelledby={baslik}>
    <h2 id={baslik} className="panel-baslik">Onboarding eğitim dosyaları</h2>
    <p className="pol-indir-aciklama">Onboarding, işe başlangıç eğitimi demektir. Bu eğitimin dosyalarını buradan indirebilirsiniz.</p>
    <ul className="pol-indir-liste">
      {onboardingDosyalari(proje, ONBOARDING_GRUBU[sekme]).map((d) => <li key={d.dosya}>
        <a className="pol-indir-baglanti" href={`${taban}/${d.dosya}`} download={d.dosya.split('/').at(-1)}>
          <IconDownload className="pol-indir-simge" aria-hidden="true" stroke={1.75} />{baglantiMetni(d)}</a>
      </li>)}
    </ul>
  </section>;
}
