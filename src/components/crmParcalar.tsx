import { useLayoutEffect, useRef, type ReactNode } from 'react';
import {
  IconPhone, IconHeadset, IconNotes, IconCalendarEvent, IconMessage, IconUserPlus, IconDeviceDesktop, IconPercentage,
  IconNews, IconBuildingStore, IconX, IconClock, IconMoodSmile, IconHelpCircle, IconEar, IconBulb, IconChecklist, IconUsers,
  IconBuildingFactory2, IconCalculator, IconTruckDelivery, IconShieldCheck, IconTrophy, IconSparkles, IconTargetArrow,
  IconTools, IconRefresh, IconCash, IconUser, IconRocket, IconHeartHandshake, IconFlag, IconWorld, IconPackage,
  IconPlaneDeparture, IconHourglass, IconMedal, IconCards, IconStar, IconBook,
} from '@tabler/icons-react';
import type { Ton } from '../data/crmMasasi';
import '../styles/crmMasasi.css';

/*
 * CRM masası tasarım dilinin ortak parçaları (kullanıcı kararı 14 Aralık 2026 Pazartesi). CRM masası rehberi ve değer
 * önerisi sayfası aynı piktogramı, bölümü ve açılır kutuyu kullanır. Böylece iki sayfa aynı görünür.
 */

export const IKONLAR = {
  telefon: IconPhone, kulaklik: IconHeadset, not: IconNotes, takvim: IconCalendarEvent, mesaj: IconMessage,
  'kisi-ekle': IconUserPlus, ekran: IconDeviceDesktop, yuzde: IconPercentage, gazete: IconNews, magaza: IconBuildingStore,
  kisi: IconUser, saat: IconClock, kalkan: IconShieldCheck, gulus: IconMoodSmile, soru: IconHelpCircle, kulak: IconEar,
  ampul: IconBulb, liste: IconChecklist, kisiler: IconUsers, fabrika: IconBuildingFactory2, hesap: IconCalculator,
  kamyon: IconTruckDelivery, kupa: IconTrophy, parilti: IconSparkles, hedef: IconTargetArrow, alet: IconTools,
  yenile: IconRefresh, para: IconCash, roket: IconRocket, el: IconHeartHandshake, bayrak: IconFlag, x: IconX,
  dunya: IconWorld, paket: IconPackage, ucak: IconPlaneDeparture, kum: IconHourglass, madalya: IconMedal, kart: IconCards,
  yildiz: IconStar, kitap: IconBook,
} as const;
export type Ikon = keyof typeof IKONLAR;

/** Piktogram: güçlü renkli kare zemin, üstünde simge, altında sert ofset gölge. */
export function Pikto({ ikon, ton, boyut = 'orta' }: { ikon: Ikon | string; ton: Ton; boyut?: 'kucuk' | 'orta' | 'buyuk' }) {
  const C = IKONLAR[ikon as Ikon] ?? IconSparkles;
  const px = boyut === 'buyuk' ? 40 : boyut === 'kucuk' ? 20 : 28;
  return <span className="crm-pikto" data-ton={ton} data-boyut={boyut} aria-hidden="true"><C size={px} stroke={2} /></span>;
}

/** CSS değişkenini ref ile verir (satır içi stil yok). Açılışta 0’dan değerine geçer. */
export function useDeger<T extends HTMLElement>(ad: string, deger: number) {
  const ref = useRef<T>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.style.setProperty(ad, '0');
    const kare = requestAnimationFrame(() => el.style.setProperty(ad, String(deger)));
    return () => cancelAnimationFrame(kare);
  }, [ad, deger]);
  return ref;
}

export function Bolum({ id, soru, alt, ikon, ton, children }: { id: string; soru: string; alt?: string; ikon: Ikon; ton: Ton; children: ReactNode }) {
  return <section className="crm-bolum" id={id} aria-labelledby={`${id}-b`} data-ton={ton}>
    <div className="crm-bolum-bas">
      <Pikto ikon={ikon} ton={ton} boyut="buyuk" />
      <div>
        <h2 id={`${id}-b`}>{soru}</h2>
        {alt && <p className="crm-bolum-alt">{alt}</p>}
      </div>
    </div>
    {children}
  </section>;
}

export function Acilir({ baslik, children }: { baslik: string; children: ReactNode }) {
  return <details className="crm-acilir"><summary>{baslik}</summary><div className="crm-acilir-ic">{children}</div></details>;
}

