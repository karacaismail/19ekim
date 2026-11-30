import type { Marka } from './types';

/**
 * İş ortaklığı tanıtım dosyalarının tek listesi.
 * Dosyalar `public/indir/<proje>/` altında durur. Kaynakları `brosur/<proje>/` klasöründedir.
 * `tests/politika-indirme.spec.ts` bağlantıları ve dosyaların varlığını denetler.
 */
export type IndirilecekDosya = { dosya: string; ad: string; tur: string };

/** Bağlantıda görünen adlar. Dosya yolu bu adlardan bağımsızdır. */
type Adlar = { sunum: string; kitapcik: string };
const VARSAYILAN_AD: Adlar = { sunum: 'Görsel sunum', kitapcik: 'El kitapçığı' };

const tanitimDosyalari = (proje: Marka, ad: Adlar = VARSAYILAN_AD): IndirilecekDosya[] => [
  { dosya: `indir/${proje}/${proje}-is-ortakligi-sunum.pptx`, ad: ad.sunum, tur: 'PowerPoint' },
  { dosya: `indir/${proje}/${proje}-is-ortakligi-el-kitapcigi.pdf`, ad: ad.kitapcik, tur: 'PDF, A4 dikey' },
  { dosya: `indir/${proje}/${proje}-is-ortakligi-gorsel-sunum.pdf`, ad: ad.sunum, tur: 'PDF, A4 yatay' },
];

export const INDIRILECEKLER: Record<Marka, IndirilecekDosya[]> = {
  // iStoc dosyalarının asıl markası Thoptan'dır (kullanıcı kararı, 25 Kasım 2026). Dosya yolları aynı kalır.
  istoc: tanitimDosyalari('istoc', { sunum: 'Thoptan iş ortaklığı tanıtım sunumu', kitapcik: 'Thoptan iş ortaklığı kılavuzu' }),
  segika: tanitimDosyalari('segika'),
};

/** Bağlantı metni dosyanın ne olduğunu ve türünü söyler. Örnek: "El kitapçığı (PDF, A4 dikey)". */
export const baglantiMetni = (d: IndirilecekDosya) => `${d.ad} (${d.tur})`;

/**
 * Onboarding (işe başlangıç eğitimi) dosyaları. Her proje için üç grup vardır.
 * Dosyaları `brosur/onboarding/` klasörü üretir. Rehber sayfasında her sekme kendi grubunu indirtir.
 */
export type OnboardingGrubu = 'ortak' | 'uzman' | 'crm';
export type OnboardingSekmesi = 'cozum' | 'kadrolu' | 'tavsiye' | 'elci' | 'crm';
/** Çözüm ortağı, mevcut müşteri ve marka elçisi iş ortağıdır. Üçü aynı iş ortakları belgesini kullanır. */
export const ONBOARDING_GRUBU: Record<OnboardingSekmesi, OnboardingGrubu> = {
  cozum: 'ortak', tavsiye: 'ortak', elci: 'ortak', kadrolu: 'uzman', crm: 'crm',
};
const ONBOARDING_DOSYA: Record<OnboardingGrubu, string> = { ortak: 'satis-uzmanligi', uzman: 'satis-uzmani', crm: 'pazarlama-crm-masasi' };

export const onboardingDosyalari = (proje: Marka, grup: OnboardingGrubu): IndirilecekDosya[] => {
  const onek = `indir/${proje}/${proje}-onboarding-${ONBOARDING_DOSYA[grup]}`;
  const marka = proje === 'istoc' ? 'Thoptan onboarding' : 'Onboarding';
  return [
    { dosya: `${onek}-el-kitapcigi.pdf`, ad: `${marka} el kitapçığı`, tur: 'PDF, A4 dikey' },
    { dosya: `${onek}-sunum.pptx`, ad: `${marka} eğitim sunumu`, tur: 'PowerPoint' },
  ];
};
