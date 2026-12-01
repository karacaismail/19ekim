import type { Marka } from './types';
import type { OnboardingSekmesi } from './indirilecekler';

/** Meta reklam planında bir kampanya ve onun bir reklam seti. Kimlikler `public/meta-reklam/veri/` dosyalarındadır. */
export type ReklamHedefi = { kampanya: string; set: string };

/* Her rol sekmesi kendi kitlesinin reklam setine gider.
   Kadrolu uzman ve CRM masası istihdam kampanyasına, diğer üç rol iş ortaklığı kampanyasına bağlıdır. */
export const REKLAM_PLANI: Record<Marka, Record<OnboardingSekmesi, ReklamHedefi>> = {
  istoc: {
    cozum: { kampanya: 'istoc-ortaklik', set: 'cozum' },
    kadrolu: { kampanya: 'istoc-istihdam', set: 'saha-emlak' },
    tavsiye: { kampanya: 'istoc-ortaklik', set: 'tavsiye' },
    elci: { kampanya: 'istoc-ortaklik', set: 'elci' },
    crm: { kampanya: 'istoc-istihdam', set: 'crm-masasi' },
  },
  segika: {
    cozum: { kampanya: 'segika-ortaklik', set: 'mali-musavir' },
    kadrolu: { kampanya: 'segika-istihdam', set: 'saha-segika' },
    tavsiye: { kampanya: 'segika-ortaklik', set: 'tavsiye' },
    elci: { kampanya: 'segika-ortaklik', set: 'elci' },
    crm: { kampanya: 'segika-istihdam', set: 'crm-cagri' },
  },
};

/** Site kökünden göreli adres. Örnek: `meta-reklam/#k=istoc-istihdam&s=crm-masasi`. */
export const reklamPlaniAdresi = (proje: Marka, sekme: OnboardingSekmesi) => {
  const { kampanya, set } = REKLAM_PLANI[proje][sekme];
  return `meta-reklam/#${new URLSearchParams({ k: kampanya, s: set })}`;
};
