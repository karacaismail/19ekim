import type { Marka } from './types';

/**
 * Eski ortak iş ortaklığı tanıtım dosyalarının listesi. Rehber sayfası artık persona dosyalarını gösterir (aşağıda).
 * Dosyalar `public/indir/<proje>/` altında durur. Kaynakları `brosur/<proje>/` klasöründedir.
 * `tests/politika-indirme.spec.ts` bağlantıları ve dosyaların varlığını denetler.
 */
export type IndirilecekDosya = { dosya: string; ad: string; tur: string };

/** Bağlantıda görünen adlar. Dosya yolu bu adlardan bağımsızdır. */
type Adlar = { sunum: string; kitapcik: string };
const VARSAYILAN_AD: Adlar = { sunum: 'Görsel sunum', kitapcik: 'El kitapçığı' };

const ortakTanitimDosyalari = (proje: Marka, ad: Adlar = VARSAYILAN_AD): IndirilecekDosya[] => [
  { dosya: `indir/${proje}/${proje}-is-ortakligi-sunum.pptx`, ad: ad.sunum, tur: 'PowerPoint' },
  { dosya: `indir/${proje}/${proje}-is-ortakligi-el-kitapcigi.pdf`, ad: ad.kitapcik, tur: 'PDF, A4 dikey' },
  { dosya: `indir/${proje}/${proje}-is-ortakligi-gorsel-sunum.pdf`, ad: ad.sunum, tur: 'PDF, A4 yatay' },
];

export const INDIRILECEKLER: Record<Marka, IndirilecekDosya[]> = {
  // iStoc dosyalarının asıl markası Thoptan'dır (kullanıcı kararı, 25 Kasım 2026). Dosya yolları aynı kalır.
  istoc: ortakTanitimDosyalari('istoc', { sunum: 'Thoptan iş ortaklığı tanıtım sunumu', kitapcik: 'Thoptan iş ortaklığı kılavuzu' }),
  segika: ortakTanitimDosyalari('segika'),
};

/** Bağlantı metni dosyanın ne olduğunu ve türünü söyler. Örnek: "El kitapçığı (PDF, A4 dikey)". */
export const baglantiMetni = (d: IndirilecekDosya) => `${d.ad} (${d.tur})`;

/**
 * Rehber sayfasının persona dosyaları (AJA-6956). Her proje ve persona için beş dosya vardır.
 * Üçü tanıtım dosyasıdır: sunum (PPTX), kılavuz (PDF, A4 dikey) ve sunum (PDF, A4 yatay).
 * İkisi onboarding (işe başlangıç eğitimi) dosyasıdır: el kitapçığı (PDF, A4 dikey) ve eğitim sunumu (PPTX).
 * Dosyaları `brosur/onboarding/` klasöründeki `npm run uret:persona` komutu üretir.
 * Yukarıdaki eski ortak tanıtım dosyaları yerinde kalır. Meta reklam planı bu dosyalara bağlantı verir.
 */
export const PERSONA_SEKMELERI = ['cozum', 'kadrolu', 'tavsiye', 'elci', 'crm'] as const;
export type PersonaSekmesi = (typeof PERSONA_SEKMELERI)[number];
/** Reklam planı eşlemesi bu adı kullanır. Sekmeler aynıdır. */
export type OnboardingSekmesi = PersonaSekmesi;
const PERSONA_DOSYA: Record<PersonaSekmesi, string> = {
  cozum: 'cozum-ortagi', kadrolu: 'kadrolu-uzman', tavsiye: 'mevcut-musteri', elci: 'marka-elcisi', crm: 'crm-masasi',
};
const onek = (proje: Marka, sekme: PersonaSekmesi) => `indir/${proje}/${proje}-${PERSONA_DOSYA[sekme]}`;
/** iStoc dosyalarının markası Thoptan'dır (kullanıcı kararı, 25 Kasım 2026). Bağlantı metni bunu söyler. */
const markali = (proje: Marka, ad: string) => (proje === 'istoc' ? `Thoptan ${ad.charAt(0).toLocaleLowerCase('tr')}${ad.slice(1)}` : ad);

export const tanitimDosyalari = (proje: Marka, sekme: PersonaSekmesi): IndirilecekDosya[] => [
  { dosya: `${onek(proje, sekme)}-tanitim-sunumu.pptx`, ad: markali(proje, 'Tanıtım sunumu'), tur: 'PowerPoint' },
  { dosya: `${onek(proje, sekme)}-tanitim-kilavuzu.pdf`, ad: markali(proje, 'Tanıtım kılavuzu'), tur: 'PDF, A4 dikey' },
  { dosya: `${onek(proje, sekme)}-tanitim-sunumu.pdf`, ad: markali(proje, 'Tanıtım sunumu'), tur: 'PDF, A4 yatay' },
];

export const onboardingDosyalari = (proje: Marka, sekme: PersonaSekmesi): IndirilecekDosya[] => [
  { dosya: `${onek(proje, sekme)}-onboarding-el-kitapcigi.pdf`, ad: markali(proje, 'Onboarding el kitapçığı'), tur: 'PDF, A4 dikey' },
  { dosya: `${onek(proje, sekme)}-onboarding-sunumu.pptx`, ad: markali(proje, 'Onboarding eğitim sunumu'), tur: 'PowerPoint' },
];
