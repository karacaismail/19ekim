import { useLayoutEffect, useRef, type ReactNode } from 'react';
import {
  IconPhone, IconHeadset, IconNotes, IconCalendarEvent, IconMessage, IconUserPlus, IconDeviceDesktop, IconPercentage,
  IconNews, IconBuildingStore, IconCircleCheck, IconX, IconLock, IconAlertTriangle, IconClock, IconArrowRight,
  IconMoodSmile, IconHelpCircle, IconEar, IconBulb, IconChecklist, IconUsers, IconBuildingFactory2, IconCalculator,
  IconTruckDelivery, IconShieldCheck, IconThumbUp, IconThumbDown, IconTrophy, IconSparkles, IconTargetArrow,
  IconTools, IconRefresh, IconCash, IconUser, IconRocket, IconHeartHandshake, IconFlag,
} from '@tabler/icons-react';
import { Tabs } from '@mantine/core';
import { num } from '../lib/format';
import { href } from '../lib/paths';
import * as V from '../data/crmMasasi';
import type { CrmProje, Ton } from '../data/crmMasasi';
import '../styles/crmMasasi.css';

/*
 * CRM masası rehberi (kullanıcı kararları 13 Aralık 2026 Pazar). Sayfa, masaya oturan kişinin sorularına sırayla cevap
 * verir. Görsel dil flat 2.0 ve yarı düzdür: pastel zemin, düz renk piktogram, sert ofset gölge ve bilgi grafikleri.
 * Her grafikteki sayı metinde de yazılıdır. Renk tek başına bilgi taşımaz. Bütün kişisel sonuçlar örnektir.
 */

const IKONLAR = {
  telefon: IconPhone, kulaklik: IconHeadset, not: IconNotes, takvim: IconCalendarEvent, mesaj: IconMessage,
  'kisi-ekle': IconUserPlus, ekran: IconDeviceDesktop, yuzde: IconPercentage, gazete: IconNews, magaza: IconBuildingStore,
  kisi: IconUser, saat: IconClock, kalkan: IconShieldCheck, gulus: IconMoodSmile, soru: IconHelpCircle, kulak: IconEar,
  ampul: IconBulb, liste: IconChecklist, kisiler: IconUsers, fabrika: IconBuildingFactory2, hesap: IconCalculator,
  kamyon: IconTruckDelivery, kupa: IconTrophy, parilti: IconSparkles, hedef: IconTargetArrow, alet: IconTools,
  yenile: IconRefresh, para: IconCash, roket: IconRocket, el: IconHeartHandshake, bayrak: IconFlag, x: IconX,
} as const;
type Ikon = keyof typeof IKONLAR;

/** Piktogram: güçlü renkli kare zemin, üstünde simge, altında sert ofset gölge. */
function Pikto({ ikon, ton, boyut = 'orta' }: { ikon: Ikon | string; ton: Ton; boyut?: 'kucuk' | 'orta' | 'buyuk' }) {
  const C = IKONLAR[ikon as Ikon] ?? IconSparkles;
  const px = boyut === 'buyuk' ? 40 : boyut === 'kucuk' ? 20 : 28;
  return <span className="crm-pikto" data-ton={ton} data-boyut={boyut} aria-hidden="true"><C size={px} stroke={2} /></span>;
}

/** CSS değişkenini ref ile verir (satır içi stil yok). Açılışta 0’dan değerine geçer. */
function useDeger<T extends HTMLElement>(ad: string, deger: number) {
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

function Bolum({ id, soru, alt, ikon, ton, children }: { id: string; soru: string; alt?: string; ikon: Ikon; ton: Ton; children: ReactNode }) {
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

function Acilir({ baslik, children }: { baslik: string; children: ReactNode }) {
  return <details className="crm-acilir"><summary>{baslik}</summary><div className="crm-acilir-ic">{children}</div></details>;
}

/* ---------- Bilgi grafikleri ---------- */

/** Günün denklemi: aramadan randevuya dört kutu, aralarında ok. */
function Denklem({ huni }: { huni: V.CrmVeri['huni'] }) {
  const ikonlar: Ikon[] = ['telefon', 'kulaklik', 'not', 'takvim'];
  return <ol className="crm-denklem" aria-label="Bir günün sonucu">
    {huni.slice(0, 4).map((h, i) => <li key={h.ad} data-ton={V.ton(i)}>
      <Pikto ikon={ikonlar[i]} ton={V.ton(i)} boyut="kucuk" />
      <strong>{num(h.sayi)}</strong>
      <span>{h.ad}</span>
      {i < 3 && <IconArrowRight className="crm-denklem-ok" aria-hidden="true" size={22} />}
    </li>)}
  </ol>;
}

/** 100 nokta: her nokta bir aramadır. Renk sonucu gösterir. Sayılar yanındaki listede yazılıdır. */
function YuzNokta({ huni, destekVar }: { huni: V.CrmVeri['huni']; destekVar: boolean }) {
  const [arama, acan, gorusme, randevu] = huni.map((h) => Math.round(h.sayi));
  const gruplar: { k: string; ad: string; sayi: number; ton?: Ton }[] = [
    { k: 'randevu', ad: `${huni[3].ad} alındı`, sayi: randevu, ton: 'nane' },
    { k: 'gorusme', ad: 'Gerçek görüşme oldu, randevu çıkmadı', sayi: gorusme - randevu, ton: 'gok' },
    { k: 'acan', ad: 'Telefonu açtı, yetkili değildi ya da ilgilenmedi', sayi: acan - gorusme, ton: 'lavanta' },
    { k: 'acmadi', ad: 'Telefonu açmadı', sayi: arama - acan },
  ];
  if (destekVar) gruplar.push({ k: 'destek', ad: 'Destek araması (kayıtlı satıcı)', sayi: 100 - arama, ton: 'pembe' });
  const noktalar = gruplar.flatMap((g) => Array.from({ length: g.sayi }, () => g.k));
  const ozet = gruplar.map((g) => `${g.sayi} ${g.ad.toLocaleLowerCase('tr')}`).join(', ');
  return <figure className="crm-yuz">
    <svg viewBox="0 0 200 200" role="img" aria-label={`100 aramanın sonucu: ${ozet}.`}>
      {noktalar.map((k, i) => <circle key={i} className="crm-nokta" data-k={k} cx={10 + (i % 10) * 20} cy={10 + Math.floor(i / 10) * 20} r={7.5} />)}
    </svg>
    <figcaption>
      <ul className="crm-lejant">
        {gruplar.map((g) => <li key={g.k}><span className="crm-lejant-isaret" data-k={g.k} aria-hidden="true" /><strong>{g.sayi}</strong> {g.ad}</li>)}
      </ul>
    </figcaption>
  </figure>;
}

/** Aralık çubuğu: 0 ile 120 ölçek, 90 ile 110 bandı, bugünkü işaret. */
function AralikCubugu({ deger }: { deger: number }) {
  const OLCEK = 120;
  const iz = useDeger<HTMLDivElement>('--isaret', deger / OLCEK);
  const icinde = deger >= 90 && deger <= 110;
  return <div className="crm-aralik">
    <p className="crm-aralik-ust"><span>Bugünkü arama: <strong>{deger}</strong></span>
      <span className="crm-durum" data-durum={icinde ? 'iyi' : 'destek'}>
        {icinde ? <IconCircleCheck aria-hidden="true" size={18} /> : <IconAlertTriangle aria-hidden="true" size={18} />}
        {icinde ? 'Hedef aralığında' : deger < 90 ? 'Aralığın altında' : 'Aralığın üstünde'}
      </span>
    </p>
    <div className="crm-aralik-iz" ref={iz} role="img" aria-label={`Bugün ${deger} arama. Hedef aralığı 90 ile 110 arası.`}>
      <span className="crm-aralik-bant" />
      <span className="crm-aralik-isaret" />
    </div>
    <p className="crm-aralik-olcek" aria-hidden="true"><span>0</span><span>60</span><span>90</span><span>110</span></p>
    <p className="crm-aralik-not">Yeşil bant hedef aralığıdır: 90 ile 110 arama.</p>
  </div>;
}

function HuniSatiri({ ad, sayi, not, i, tavan }: { ad: string; sayi: number; not: string; i: number; tavan: number }) {
  const ref = useDeger<HTMLSpanElement>('--doluluk', Math.max(0.08, sayi / tavan));
  return <li data-ton={V.ton(i)}>
    <span className="crm-huni-iz" aria-hidden="true"><span ref={ref} /></span>
    <p className="crm-huni-ust"><strong>{num(sayi)}</strong> <span>{ad}</span></p>
    <p className="crm-huni-not">{not}</p>
  </li>;
}

function GunCubugu({ g }: { g: (typeof V.HAFTA_GUNLERI)[number] }) {
  const ref = useDeger<HTMLSpanElement>('--doluluk', g.arama / 110);
  return <li>
    <span className="crm-hafta-sayi">{g.arama}</span>
    <span className="crm-hafta-iz" aria-hidden="true"><span ref={ref} data-cmt={g.arama < 100 ? 'evet' : undefined} /></span>
    <span className="crm-hafta-gun" aria-hidden="true">{g.kisa}</span>
    <span className="crm-hafta-randevu"><IconCalendarEvent aria-hidden="true" size={18} /> {g.randevu}</span>
    <span className="visually-hidden">{g.gun}: {g.arama} arama, {g.randevu} randevu.</span>
  </li>;
}

/** Haftanın çubuk grafiği: her gün arama sayısı ve randevu sayısı. */
function HaftaGrafigi() {
  return <figure className="crm-hafta-grafik">
    <ol className="crm-hafta" aria-label="Örnek hafta: gün gün arama ve randevu">{V.HAFTA_GUNLERI.map((g) => <GunCubugu key={g.gun} g={g} />)}</ol>
    <figcaption>Hafta içi her gün 100 arama, cumartesi 50 arama. Toplam 550 arama ve 12 randevu.</figcaption>
  </figure>;
}

function RampaBasamagi({ sayi, i, donem, ne }: { sayi: number; i: number; donem: string; ne: string }) {
  const ref = useDeger<HTMLSpanElement>('--doluluk', sayi / 100);
  return <li data-ton={V.ton(i + 3)}>
    <span className="crm-rampa-iz" aria-hidden="true"><span ref={ref}><strong>{sayi}</strong></span></span>
    <p className="crm-kart-ad">{donem}: günde {sayi} arama</p>
    <p>{ne}</p>
  </li>;
}

/* Gün şeridi: plan satırları türüne göre renklenir. Türü satırın metni belirler. */
type DilimTur = 'hazirlik' | 'arama' | 'mola' | 'mesaj' | 'destek' | 'aday';
const DILIM: Record<DilimTur, { ad: string; ton: Ton; ikon: Ikon }> = {
  hazirlik: { ad: 'Hazırlık ve kayıt', ton: 'gok', ikon: 'liste' },
  arama: { ad: 'Arama bloğu', ton: 'seftali', ikon: 'telefon' },
  mola: { ad: 'Öğle arası', ton: 'limon', ikon: 'gulus' },
  mesaj: { ad: 'Mesaj ve e-posta', ton: 'lavanta', ikon: 'mesaj' },
  destek: { ad: 'Destek araması', ton: 'pembe', ikon: 'kulaklik' },
  aday: { ad: 'Yeni aday bulma', ton: 'nane', ikon: 'kisi-ekle' },
};
function turu(metin: string): DilimTur {
  if (/Öğle/.test(metin)) return 'mola';
  if (/Destek bloğu/.test(metin)) return 'destek';
  if (/bloğu/.test(metin)) return 'arama';
  if (/yeni aday/.test(metin)) return 'aday';
  if (/mesaj|e-posta/.test(metin)) return 'mesaj';
  return 'hazirlik';
}
const dakika = (s: string) => { const [h, m] = s.split('.').map(Number); return h * 60 + m; };

function Dilim({ tur, sure }: { tur: DilimTur; sure: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => { ref.current?.style.setProperty('--sure', String(sure)); }, [sure]);
  return <span ref={ref} className="crm-serit-dilim" data-ton={DILIM[tur].ton} />;
}

function GunSeridi({ plan, bitis }: { plan: [string, string][]; bitis: string }) {
  const satirlar = plan.map(([s, x], i) => ({ s, x, tur: turu(x), sure: dakika(plan[i + 1]?.[0] ?? bitis) - dakika(s) }));
  const turler = [...new Set(satirlar.map((r) => r.tur))];
  const aramaDk = satirlar.filter((r) => r.tur === 'arama' || r.tur === 'destek').reduce((t, r) => t + r.sure, 0);
  return <>
    <figure className="crm-serit">
      <div className="crm-serit-iz" role="img" aria-label={`Gün ${plan[0][0]} ile ${bitis} arası. Telefonda geçen süre yaklaşık ${Math.round(aramaDk / 60 * 10) / 10} saattir.`}>
        {satirlar.map((r) => <Dilim key={r.s} tur={r.tur} sure={r.sure} />)}
      </div>
      <p className="crm-serit-uclar" aria-hidden="true"><span>{plan[0][0]}</span><span>{bitis}</span></p>
      <figcaption><ul className="crm-lejant">{turler.map((t) => <li key={t}><Pikto ikon={DILIM[t].ikon} ton={DILIM[t].ton} boyut="kucuk" /> {DILIM[t].ad}</li>)}</ul></figcaption>
    </figure>
    <ol className="crm-saatler">{satirlar.map((r) => <li key={r.s} data-ton={DILIM[r.tur].ton}>
      <span className="crm-saat"><Pikto ikon={DILIM[r.tur].ikon} ton={DILIM[r.tur].ton} boyut="kucuk" /> {r.s}</span><span>{r.x}</span>
    </li>)}</ol>
  </>;
}

/** Hedef kartları: piktogram, büyük sayı, kabul aralığı, tek cümle açıklama. */
function HedefKartlari({ hedefler, kayma = 0 }: { hedefler: V.Hedef[]; kayma?: number }) {
  return <ul className="crm-hedefler">
    {hedefler.map((h, i) => <li key={h.ad} data-ton={V.ton(i + kayma)}>
      <p className="crm-hedef-ad"><Pikto ikon={h.ikon} ton={V.ton(i + kayma)} /> {h.ad}</p>
      <p className="crm-hedef-sayi">{h.hedef}</p>
      <p className="crm-hedef-aralik">{h.aralik}</p>
      <p className="crm-hedef-ne">{h.ne}</p>
    </li>)}
  </ul>;
}

const ADIM_IKON: Ikon[] = ['gulus', 'kisi', 'kulak', 'ampul', 'takvim', 'liste'];
const ALICI_IKON: Ikon[] = ['kisi', 'hesap', 'kisiler', 'fabrika', 'kamyon', 'magaza'];
const ANLAT_IKON: Ikon[] = ['para', 'kalkan', 'yenile', 'hesap', 'kisiler', 'liste'];
const ISTOC_ANLAT_IKON: Ikon[] = ['kisiler', 'magaza', 'para', 'bayrak'];
const DURUM_IKON: Ikon[] = ['alet', 'yenile', 'takvim', 'para'];

/** Satış öncesi pazarlama: hedefler, konuşma ve anlatılacaklar. */
function Pazarlama({ v, proje }: { v: V.CrmVeri; proje: CrmProje }) {
  const tavan = v.huni[0].sayi;
  return <div className="crm-ic">
    <Bolum id="crm-bugun" soru="Bugün ne yapacağım?" ikon="hedef" ton="seftali" alt="Her gün bu altı işi yaparsınız. Büyük sayı hedeftir. Altındaki aralık kabul edilen sınırdır.">
      <HedefKartlari hedefler={v.gunluk} />
      <div className="crm-ornek-kutu">
        <p className="crm-ornek">Örnek gün</p>
        <AralikCubugu deger={V.ORNEK_BUGUN.arama} />
        <p>Bugün {V.ORNEK_BUGUN.gorusme} gerçek görüşme ve {V.ORNEK_BUGUN.randevu} randevu var. İkisi de hedef aralığında.</p>
      </div>
      <h3>Ne yaparım?</h3>
      <ol className="crm-numarali">{v.ne.map((x, i) => <li key={x} data-ton={V.ton(i)}><span className="crm-numara" aria-hidden="true">{i + 1}</span><span>{x}</span></li>)}</ol>
    </Bolum>

    <Bolum id="crm-hafta" soru="Bu hafta neyi tutturacağım?" ikon="kupa" ton="nane" alt="Haftalık hedef esastır. Bir gün eksik kalırsa ertesi gün tamamlayabilirsiniz.">
      <HedefKartlari hedefler={v.haftalik} kayma={1} />
      <h3>Haftam nasıl görünür?</h3>
      <HaftaGrafigi />
      <h3>{v.huniBaslik}</h3>
      <p>Bu sayılar orta değerdir. Her gün aynı çıkmaz. Ortalamada böyle olur.</p>
      <div className="crm-iki-grafik">
        <YuzNokta huni={v.huni} destekVar={proje === 'istoc'} />
        <ol className="crm-huni">{v.huni.map((h, i) => <HuniSatiri key={h.ad} {...h} i={i} tavan={tavan} />)}</ol>
      </div>
      <p className="crm-not">Yani her gün yaklaşık 2 randevu, her hafta yaklaşık 12 randevu çıkar.</p>
      <h3>İşe yeni başlarsanız</h3>
      <ol className="crm-rampa">{V.ISE_BASLAMA.map((x, i) => <RampaBasamagi key={x.donem} sayi={V.ISE_BASLAMA_SAYI[i]} i={i} donem={x.donem} ne={x.ne} />)}</ol>
      <Acilir baslik="Sayılar nasıl sayılır?">
        <ol className="crm-liste">{V.SAYMA_KURALLARI.map((x) => <li key={x}>{x}</li>)}</ol>
      </Acilir>
      <Acilir baslik="Sayı düşerse ne yaparım?">
        <dl className="crm-dl">{V.SAYI_DUSERSE.map((x) => <div key={x.durum}><dt>{x.durum}</dt><dd>{x.yap}</dd></div>)}</dl>
      </Acilir>
    </Bolum>

    <Bolum id="crm-once" soru="Aramadan önce neye bakarım?" ikon="liste" ton="gok" alt="Her aramadan önce bu dört soruya bakın. Bir dakikadan kısa sürer.">
      <ol className="crm-kontrol">{V.ARAMA_ONCESI.map((x, i) => <li key={x.baslik} data-ton={V.ton(i + 2)}>
        <Pikto ikon={x.ikon} ton={V.ton(i + 2)} boyut="buyuk" />
        <p className="crm-kart-ad">{i + 1}. {x.baslik}</p>
        <p>{x.metin}</p>
      </li>)}</ol>
    </Bolum>

    <Bolum id="crm-konusma" soru="Müşteriyi arayınca ne diyeceğim?" ikon="telefon" ton="lavanta" alt="Konuşma altı adımdır. Her adımda örnek cümle var. Kendi sözlerinizle söyleyebilirsiniz.">
      <ol className="crm-harita" aria-label="Konuşmanın altı adımı">{v.adimlar.map((a, i) => <li key={a.baslik} data-ton={V.ton(i)}>
        <Pikto ikon={ADIM_IKON[i]} ton={V.ton(i)} /><span>{i + 1}. {a.baslik}</span>
      </li>)}</ol>
      <ol className="crm-adimlar">
        {v.adimlar.map((a, i) => <li key={a.baslik} data-ton={V.ton(i)}>
          <p className="crm-adim-baslik"><Pikto ikon={ADIM_IKON[i]} ton={V.ton(i)} /> <span>{i + 1}. adım: {a.baslik}</span></p>
          <p>{a.ne}</p>
          <div className="crm-diyalog">
            {a.ornek.map((k) => <p key={k.soz} data-kim={k.kim === 'Siz' ? 'siz' : 'musteri'}><strong>{k.kim}:</strong> {k.soz}</p>)}
          </div>
        </li>)}
      </ol>
      <h3>İyi arama nasıl olur?</h3>
      <div className="crm-yapyapma">
        <div data-ton="nane"><p className="crm-kart-ad"><Pikto ikon="kalkan" ton="nane" /> Yapın</p>
          <ul>{V.YAP_YAPMA.yap.map((x) => <li key={x}><IconThumbUp aria-hidden="true" size={20} /><span>{x}</span></li>)}</ul></div>
        <div data-ton="pembe"><p className="crm-kart-ad"><Pikto ikon="x" ton="pembe" /> Yapmayın</p>
          <ul>{V.YAP_YAPMA.yapma.map((x) => <li key={x}><IconThumbDown aria-hidden="true" size={20} /><span>{x}</span></li>)}</ul></div>
      </div>
      <h3>Kime ne sorarım?</h3>
      <ul className="crm-kartlar">
        {v.alicilar.map((a, i) => <li key={a.alici} data-ton={V.ton(i + 1)}>
          <p className="crm-kart-ad"><Pikto ikon={proje === 'istoc' ? (['roket', 'kamyon', 'bayrak', 'magaza'] as Ikon[])[i] : ALICI_IKON[i]} ton={V.ton(i + 1)} /> {a.alici}</p>
          <p><strong>Derdi:</strong> {a.dert}</p>
          <p><strong>Siz sorun:</strong> {a.soru}</p>
          <p><strong>Siz söyleyin:</strong> {a.fayda}</p>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-itiraz" soru="Müşteri şunu derse ne derim?" ikon="soru" ton="limon" alt="Sakin kalın. Kısa cevap verin. Sonra randevu sorusuna dönün.">
      <ul className="crm-itirazlar">
        {v.itirazlar.map((x) => <li key={x.der}>
          <p data-kim="musteri"><strong>Müşteri:</strong> {x.der}</p>
          <p data-kim="siz"><strong>Siz:</strong> {x.soyle}</p>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-anlat" soru={`${v.urun} hakkında ne anlatacağım?`} ikon="ampul" ton="pembe" alt="Hepsini birden anlatmayın. Müşterinin derdine uyan tek maddeyi seçin.">
      <ul className="crm-kartlar">{v.anlatilacaklar.map((x, i) => <li key={x.baslik} data-ton={V.ton(i + 2)}>
        <p className="crm-kart-ad"><Pikto ikon={(proje === 'istoc' ? ISTOC_ANLAT_IKON : ANLAT_IKON)[i] ?? 'parilti'} ton={V.ton(i + 2)} /> {x.baslik}</p><p>{x.metin}</p>
      </li>)}</ul>
      <p className="crm-not">{v.kanitNotu}</p>
      <h3>{v.fiyat.baslik}</h3>
      <div className="crm-tablo-kap" tabIndex={0} role="region" aria-label="Fiyat tablosu">
        <table className="crm-tablo"><tbody>{v.fiyat.satirlar.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
      </div>
      <p className="crm-not">{v.fiyat.not}</p>
      <h3>CRM’e ne yazarım?</h3>
      <ul className="crm-tikler">{v.crmKaydi.map((x) => <li key={x}><IconCircleCheck aria-hidden="true" size={22} /><span>{x}</span></li>)}</ul>
    </Bolum>
  </div>;
}

/** 14 günün şeridi: 0. günden 14. güne kadar her gün bir kare. İş olan günler renkli ve adlıdır. */
const DESTEK_GUNLERI: { gun: number; ad: string; ton: Ton }[] = [
  { gun: 0, ad: 'İlk arama', ton: 'seftali' },
  { gun: 2, ad: 'Kurulum', ton: 'nane' },
  { gun: 3, ad: 'Vitrin', ton: 'lavanta' },
  { gun: 7, ad: 'Kontrol', ton: 'gok' },
  { gun: 11, ad: 'Özet', ton: 'limon' },
  { gun: 14, ad: 'Karar', ton: 'pembe' },
];
function OnDortGun() {
  return <figure className="crm-14">
    <ol className="crm-14-gunler" aria-label="Kayıttan sonraki 14 gün">
      {Array.from({ length: 15 }, (_, g) => {
        const is = DESTEK_GUNLERI.find((d) => d.gun === g);
        return <li key={g} data-ton={is?.ton} data-bos={is ? undefined : 'evet'}>
          <span className="crm-14-no">{g}</span>
          <span className="visually-hidden">{is ? `. gün: ${is.ad}` : '. gün: iş yok'}</span>
        </li>;
      })}
    </ol>
    <figcaption>
      <p>Her kare bir gündür. 0, kayıt günüdür. Renkli günlerde iş vardır.</p>
      <ul className="crm-lejant">{DESTEK_GUNLERI.map((d) => <li key={d.gun} data-ton={d.ton}><span className="crm-14-isaret" aria-hidden="true">{d.gun}</span> {d.gun}. gün: {d.ad}</li>)}</ul>
    </figcaption>
  </figure>;
}

/** Satış sonrası müşteri desteği (iStoc): hedefler, 14 günün yolu ve sık durumlar. */
function Destek({ d }: { d: V.DestekSureci }) {
  return <div className="crm-ic">
    <Bolum id="crm-destek" soru="Destekte ne yapacağım?" ikon="el" ton="pembe" alt={d.ozet}>
      <HedefKartlari hedefler={d.hedefler} kayma={5} />
    </Bolum>
    <Bolum id="crm-yol" soru="Kayıttan sonraki 14 gün nasıl geçer?" ikon="takvim" ton="nane" alt="Her adımda CRM kartının durumunu değiştirin. Durumun adı kartın sağ üstünde yazar.">
      <OnDortGun />
      <ol className="crm-yol">{d.yol.map((y, i) => <li key={y.ad} data-ton={V.ton(i)}>
        <p className="crm-yol-ust"><span className="crm-yol-gun">{y.gun}</span><span className="crm-hap">“{y.durum}”</span></p>
        <p className="crm-kart-ad">{y.ad}</p>
        <p>{y.ne}</p>
      </li>)}</ol>
      <p><a className="crm-bag" href={href('/onboarding/')}>Bütün adımlar “Onboarding” sayfasında</a></p>
    </Bolum>
    <Bolum id="crm-durum" soru="Satıcı şunu yaşarsa ne yaparım?" ikon="alet" ton="gok">
      <ul className="crm-kartlar">{d.durumlar.map((x, i) => <li key={x.durum} data-ton={V.ton(i + 3)}>
        <p className="crm-kart-ad"><Pikto ikon={DURUM_IKON[i] ?? 'soru'} ton={V.ton(i + 3)} /> {x.durum}</p>
        <ol className="crm-liste">{x.yap.map((y) => <li key={y}>{y}</li>)}</ol>
      </li>)}</ul>
    </Bolum>
    <Bolum id="crm-destek-sinir" soru="Destekte nelere dikkat ederim?" ikon="kalkan" ton="limon">
      <ul className="crm-sinirlar">{d.sinirlar.map((x) => <li key={x}><IconX aria-hidden="true" size={20} /><span>{x}</span></li>)}</ul>
    </Bolum>
  </div>;
}

/** Başlıktaki piktogram mozaiği: yalnız süs, ekran okuyucu okumaz. */
function Mozaik() {
  const parcalar: [Ikon, Ton][] = [['telefon', 'seftali'], ['takvim', 'nane'], ['mesaj', 'lavanta'], ['kulaklik', 'gok'], ['kupa', 'limon'], ['kisiler', 'pembe']];
  return <div className="crm-mozaik" aria-hidden="true">{parcalar.map(([ikon, t]) => <span key={ikon} data-ton={t}><Pikto ikon={ikon} ton={t} boyut="buyuk" /></span>)}</div>;
}

export default function CrmMasasi({ proje }: { proje: CrmProje }) {
  const v = V.CRM_VERI[proje];
  // İki süreçli masada süreç bölümleri sekme içindedir. Dizin yalnız her zaman görünen bölümlere gider.
  const dizin: [string, string][] = v.destek
    ? [['crm-isler', 'İki işim'], ['crm-sinir', 'Sınırlarım'], ['crm-gun', 'Günüm'], ['crm-ilerle', 'İlerleme']]
    : [['crm-bugun', 'Bugün'], ['crm-hafta', 'Bu hafta'], ['crm-once', 'Aramadan önce'], ['crm-konusma', 'Ne diyeceğim'],
      ['crm-itiraz', 'Müşteri şunu derse'], ['crm-anlat', 'Ne anlatacağım'], ['crm-sinir', 'Sınırlarım'], ['crm-gun', 'Günüm'], ['crm-ilerle', 'İlerleme']];
  return <div className="crm">
    <header className="crm-gorev" data-ton="seftali">
      <Mozaik />
      <div className="crm-gorev-metin">
        <p className="crm-gorev-ust">{v.urun} CRM masası rehberi</p>
        <h2 className="crm-gorev-cumle">{v.gorev}</h2>
        <p className="crm-gorev-alt">{v.gorevAlt}</p>
        <p className="crm-gorev-kim"><IconPhone aria-hidden="true" size={22} /> {v.kimiAradiniz}</p>
      </div>
      <Denklem huni={v.huni} />
    </header>

    <nav className="crm-dizin" aria-label="Bu rehberdeki bölümler">
      <ul>{dizin.map(([id, ad], i) => <li key={id} data-ton={V.ton(i)}><a href={`#${id}`}>{ad}</a></li>)}</ul>
    </nav>

    {v.destek ? <>
      <section className="crm-bolum" id="crm-isler" aria-labelledby="crm-isler-b" data-ton="limon">
        <h2 id="crm-isler-b">İki işiniz var</h2>
        <ol className="crm-surecler">{v.surecler!.map((x, i) => <li key={x.ad} data-ton={i === 0 ? 'seftali' : 'pembe'}>
          <Pikto ikon={i === 0 ? 'telefon' : 'el'} ton={i === 0 ? 'seftali' : 'pembe'} boyut="buyuk" />
          <div><p className="crm-kart-ad">{i + 1}. {x.ad}</p><p>{x.ne}</p></div>
        </li>)}</ol>
        <figure className="crm-pay-kap">
          <div className="crm-pay" aria-hidden="true"><span data-ton="seftali">80</span><span data-ton="pembe">20</span></div>
          <figcaption>Günlük 100 aramanın yaklaşık 80’i pazarlama araması, 20’si destek aramasıdır.</figcaption>
        </figure>
        <p>Aşağıdan işi seçin. Her işin hedefi ve adımları ayrıdır.</p>
      </section>
      <Tabs defaultValue="pazarlama" keepMounted={false} unstyled classNames={{ list: 'pol-sekme-listesi', tab: 'pol-sekme', panel: 'crm-surec-paneli' }}>
        <Tabs.List aria-label="CRM masasındaki iş">
          <Tabs.Tab value="pazarlama">{v.surecler![0].ad}</Tabs.Tab>
          <Tabs.Tab value="destek">{v.surecler![1].ad}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="pazarlama"><Pazarlama v={v} proje={proje} /></Tabs.Panel>
        <Tabs.Panel value="destek"><Destek d={v.destek} /></Tabs.Panel>
      </Tabs>
    </> : <Pazarlama v={v} proje={proje} />}

    <Bolum id="crm-sinir" soru="Sınırlarım neler?" ikon="kalkan" ton="pembe" alt="Bu kurallar herkes içindir. Kurala uymak sizi ve müşteriyi korur.">
      <ul className="crm-sinirlar">
        {[...v.sinirlar, ...V.ORTAK_SINIRLAR].map((x) => <li key={x}><IconX aria-hidden="true" size={20} /><span>{x}</span></li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-gun" soru="Günüm nasıl geçer?" ikon="saat" ton="gok" alt="Hafta içi 08.30’da başlar, 18.30’da biter. Şerit, günün nasıl bölündüğünü gösterir.">
      <GunSeridi plan={v.gunPlani ?? V.GUN_PLANI} bitis="18.30" />
      <Acilir baslik="Cumartesi nasıl geçer?">
        <ol className="crm-saatler">{V.CUMARTESI.map(([s, x]) => <li key={s}><span className="crm-saat"><IconClock aria-hidden="true" size={18} /> {s}</span><span>{x}</span></li>)}</ol>
      </Acilir>
    </Bolum>

    <Bolum id="crm-ilerle" soru="Nasıl ilerlerim?" ikon="roket" ton="limon" alt="Beş seviye var. Her seviye bir önceki seviyenin üstüne kurulur.">
      <p className="crm-ornek">Örnek: 2. seviyedesiniz.</p>
      <ol className="crm-merdiven">
        {V.SEVIYELER.map((s, i) => {
          const durum = s.no < V.ORNEK_SEVIYE ? 'tamam' : s.no === V.ORNEK_SEVIYE ? 'simdi' : s.no === V.ORNEK_SEVIYE + 1 ? 'sonraki' : 'kilitli';
          return <li key={s.no} data-durum={durum} data-ton={V.ton(i)}>
            <span className="crm-basamak-no" aria-hidden="true">{durum === 'tamam' ? <IconCircleCheck size={24} /> : durum === 'kilitli' ? <IconLock size={22} /> : s.no}</span>
            <div>
              <p className="crm-basamak-ad">{s.no}. {s.ad}
                {durum === 'simdi' && <span className="crm-hap">Şu an buradasınız</span>}
                {durum === 'sonraki' && <span className="crm-hap">Sıradaki hedef</span>}
                {durum === 'tamam' && <span className="visually-hidden"> (tamamlandı)</span>}
              </p>
              <p>{s.kosul}</p>
              <p className="crm-mesaj">“{s.mesaj}”</p>
            </div>
          </li>;
        })}
      </ol>
      <p className="crm-not">{V.OYUN_KURALLARI}</p>
      {proje === 'segika' && <div className="crm-senaryo">
        <h3>Randevularınız ekibe ne kazandırır?</h3>
        <p>Bu bir senaryodur, gerçek sonuç değildir. Demodan satışa dönüş yüzde {V.SEGIKA_SENARYO.donusum} varsayıldı.</p>
        <ol className="crm-denklem" aria-label="Senaryo">
          <li data-ton="nane"><Pikto ikon="ekran" ton="nane" boyut="kucuk" /><strong>{V.SEGIKA_SENARYO.demo}</strong><span>demo her hafta</span><IconArrowRight className="crm-denklem-ok" aria-hidden="true" size={22} /></li>
          <li data-ton="gok"><Pikto ikon="el" ton="gok" boyut="kucuk" /><strong>{V.SEGIKA_SENARYO.aylikSatis}</strong><span>satış her ay</span><IconArrowRight className="crm-denklem-ok" aria-hidden="true" size={22} /></li>
          <li data-ton="limon"><Pikto ikon="para" ton="limon" boyut="kucuk" /><strong>{num(V.SEGIKA_SENARYO.aylikGelir)} TL</strong><span>yeni gelir her ay</span></li>
        </ol>
        <p>Siz haftada {V.SEGIKA_SENARYO.demo} demo yaptırırsınız. Uzman ayda yaklaşık {V.SEGIKA_SENARYO.aylikSatis} satış kapatır. 100 çalışanlık paketle bu her ay yaklaşık {num(V.SEGIKA_SENARYO.aylikGelir)} TL yeni gelir demektir.</p>
      </div>}
      <h3>İş koşulları</h3>
      <ul className="crm-tikler">{V.IS_KOSULLARI.map((x) => <li key={x}><IconCircleCheck aria-hidden="true" size={22} /><span>{x}</span></li>)}</ul>
    </Bolum>
  </div>;
}
