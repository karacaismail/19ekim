import { useLayoutEffect, useRef, type ReactNode } from 'react';
import {
  IconPhone, IconHeadset, IconNotes, IconCalendarEvent, IconMessage, IconUserPlus, IconDeviceDesktop, IconPercentage,
  IconNews, IconBuildingStore, IconCircleCheck, IconX, IconLock, IconAlertTriangle, IconClock, IconArrowDown,
} from '@tabler/icons-react';
import { Tabs } from '@mantine/core';
import { num } from '../lib/format';
import { href } from '../lib/paths';
import * as V from '../data/crmMasasi';
import type { CrmProje, IkonAdi } from '../data/crmMasasi';
import '../styles/crmMasasi.css';

/*
 * CRM masası rehberi (kullanıcı kararı 13 Aralık 2026 Pazar). Sayfa, masaya oturan kişinin sorularına sırayla cevap verir:
 * bugün ne yapacağım, bu hafta neyi tutturacağım, sınırlarım ne, müşteriye ne diyeceğim. Bütün kişisel sonuçlar örnektir.
 */

const IKONLAR = {
  telefon: IconPhone, kulaklik: IconHeadset, not: IconNotes, takvim: IconCalendarEvent, mesaj: IconMessage,
  'kisi-ekle': IconUserPlus, ekran: IconDeviceDesktop, yuzde: IconPercentage, gazete: IconNews, magaza: IconBuildingStore,
} as const;
function Ikon({ ad, boyut = 24 }: { ad: IkonAdi; boyut?: number }) {
  const C = IKONLAR[ad];
  return <C aria-hidden="true" size={boyut} stroke={1.75} />;
}

/** Doluluk CSS değişkeniyle verilir (satır içi stil yok). Açılışta 0’dan değerine geçer. */
function useDoluluk<T extends HTMLElement>(ad: string, deger: number) {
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

/** Hedef aralığı çubuğu: 0 ile 120 arası ölçek. 90 ile 110 arası yeşil bant. İşaret bugünkü arama sayısıdır. */
function AralikCubugu({ deger }: { deger: number }) {
  const OLCEK = 120;
  const iz = useDoluluk<HTMLDivElement>('--isaret', deger / OLCEK);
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
    <p className="crm-aralik-olcek">Yeşil bant hedef aralığıdır: 90 ile 110 arama.</p>
  </div>;
}

function HuniSatiri({ ad, sayi, not }: { ad: string; sayi: number; not: string }) {
  const ref = useDoluluk<HTMLSpanElement>('--doluluk', Math.max(0.06, sayi / 100));
  return <li>
    <p className="crm-huni-ust"><strong>{num(sayi)}</strong> <span>{ad}</span></p>
    <span className="crm-huni-iz" aria-hidden="true"><span ref={ref} /></span>
    <p className="crm-huni-not">{not}</p>
  </li>;
}

function Bolum({ id, soru, alt, children }: { id: string; soru: string; alt?: string; children: ReactNode }) {
  return <section className="crm-bolum" id={id} aria-labelledby={`${id}-b`}>
    <h2 id={`${id}-b`}>{soru}</h2>
    {alt && <p className="crm-bolum-alt">{alt}</p>}
    {children}
  </section>;
}

function Acilir({ baslik, children }: { baslik: string; children: ReactNode }) {
  return <details className="crm-acilir"><summary>{baslik}</summary><div className="crm-acilir-ic">{children}</div></details>;
}

function HedefKartlari({ hedefler }: { hedefler: V.Hedef[] }) {
  return <ul className="crm-hedefler">
    {hedefler.map((h) => <li key={h.ad}>
      <p className="crm-hedef-ad"><Ikon ad={h.ikon} boyut={22} /> {h.ad}</p>
      <p className="crm-hedef-sayi">{h.hedef}</p>
      <p className="crm-hedef-aralik">{h.aralik}</p>
      <p className="crm-hedef-ne">{h.ne}</p>
    </li>)}
  </ul>;
}


/** Satış öncesi pazarlama: hedefler, konuşma ve anlatılacaklar. */
function Pazarlama({ v }: { v: V.CrmVeri }) {
  return <div className="crm-ic">
    <Bolum id="crm-bugun" soru="Bugün ne yapacağım?" alt="Her gün bu altı işi yaparsınız. Büyük sayı hedeftir. Altındaki aralık kabul edilen sınırdır.">
      <HedefKartlari hedefler={v.gunluk} />
      <div className="crm-ornek-kutu">
        <p className="crm-ornek">Örnek gün</p>
        <AralikCubugu deger={V.ORNEK_BUGUN.arama} />
        <p>Bugün {V.ORNEK_BUGUN.gorusme} gerçek görüşme ve {V.ORNEK_BUGUN.randevu} randevu var. İkisi de hedef aralığında.</p>
      </div>
      <h3>Ne yaparım?</h3>
      <ol className="crm-liste">{v.ne.map((x) => <li key={x}>{x}</li>)}</ol>
    </Bolum>

    <Bolum id="crm-hafta" soru="Bu hafta neyi tutturacağım?" alt="Haftalık hedef esastır. Bir gün eksik kalırsa ertesi gün tamamlayabilirsiniz.">
      <HedefKartlari hedefler={v.haftalik} />
      <h3>{v.huniBaslik}</h3>
      <p>Bu sayılar orta değerdir. Her gün aynı çıkmaz. Ortalamada böyle olur.</p>
      <ol className="crm-huni">{v.huni.map((h) => <HuniSatiri key={h.ad} {...h} />)}</ol>
      <p className="crm-not"><IconArrowDown aria-hidden="true" size={18} /> Yani her gün yaklaşık 2 randevu, her hafta yaklaşık 12 randevu çıkar.</p>
      <h3>İşe yeni başlarsanız</h3>
      <ol className="crm-baslangic">{V.ISE_BASLAMA.map((x) => <li key={x.donem}><strong>{x.donem}</strong><span>{x.ne}</span></li>)}</ol>
      <Acilir baslik="Sayılar nasıl sayılır?">
        <ol className="crm-liste">{V.SAYMA_KURALLARI.map((x) => <li key={x}>{x}</li>)}</ol>
      </Acilir>
      <Acilir baslik="Sayı düşerse ne yaparım?">
        <dl className="crm-dl">{V.SAYI_DUSERSE.map((x) => <div key={x.durum}><dt>{x.durum}</dt><dd>{x.yap}</dd></div>)}</dl>
      </Acilir>
    </Bolum>

    <Bolum id="crm-konusma" soru="Müşteriyi arayınca ne diyeceğim?" alt="Konuşma altı adımdır. Her adımda örnek cümle var. Kendi sözlerinizle söyleyebilirsiniz.">
      <ol className="crm-adimlar">
        {v.adimlar.map((a, i) => <li key={a.baslik}>
          <p className="crm-adim-baslik"><span className="crm-adim-no" aria-hidden="true">{i + 1}</span> {a.baslik}</p>
          <p>{a.ne}</p>
          <div className="crm-diyalog">
            {a.ornek.map((k) => <p key={k.soz} data-kim={k.kim === 'Siz' ? 'siz' : 'musteri'}><strong>{k.kim}:</strong> {k.soz}</p>)}
          </div>
        </li>)}
      </ol>
      <h3>Kime ne sorarım?</h3>
      <ul className="crm-kartlar">
        {v.alicilar.map((a) => <li key={a.alici}>
          <p className="crm-kart-ad">{a.alici}</p>
          <p><strong>Derdi:</strong> {a.dert}</p>
          <p><strong>Siz sorun:</strong> {a.soru}</p>
          <p><strong>Siz söyleyin:</strong> {a.fayda}</p>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-itiraz" soru="Müşteri şunu derse ne derim?">
      <ul className="crm-kartlar">
        {v.itirazlar.map((x) => <li key={x.der}>
          <p className="crm-itiraz-der"><strong>Müşteri:</strong> {x.der}</p>
          <p><strong>Siz:</strong> {x.soyle}</p>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-anlat" soru={`${v.urun} hakkında ne anlatacağım?`} alt="Hepsini birden anlatmayın. Müşterinin derdine uyan tek maddeyi seçin.">
      <ul className="crm-kartlar">{v.anlatilacaklar.map((x) => <li key={x.baslik}><p className="crm-kart-ad">{x.baslik}</p><p>{x.metin}</p></li>)}</ul>
      <p className="crm-not">{v.kanitNotu}</p>
      <h3>{v.fiyat.baslik}</h3>
      <div className="crm-tablo-kap" tabIndex={0} role="region" aria-label="Fiyat tablosu">
        <table className="crm-tablo"><tbody>{v.fiyat.satirlar.map(([a, b]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td></tr>)}</tbody></table>
      </div>
      <p className="crm-not">{v.fiyat.not}</p>
      <h3>CRM’e ne yazarım?</h3>
      <ul className="crm-liste">{v.crmKaydi.map((x) => <li key={x}>{x}</li>)}</ul>
    </Bolum>
  </div>;
}

/** Satış sonrası müşteri desteği (iStoc): hedefler, 14 günün yolu ve sık durumlar. */
function Destek({ d }: { d: V.DestekSureci }) {
  return <div className="crm-ic">
    <Bolum id="crm-destek" soru="Destekte ne yapacağım?" alt={d.ozet}>
      <HedefKartlari hedefler={d.hedefler} />
    </Bolum>
    <Bolum id="crm-yol" soru="Kayıttan sonraki 14 gün nasıl geçer?" alt="Her adımda CRM kartının durumunu değiştirin. Durum adı sağda yazar.">
      <ol className="crm-yol">{d.yol.map((y) => <li key={y.ad}>
        <p className="crm-yol-ust"><span className="crm-yol-gun">{y.gun}</span><span className="crm-hap">“{y.durum}”</span></p>
        <p className="crm-kart-ad">{y.ad}</p>
        <p>{y.ne}</p>
      </li>)}</ol>
      <p><a className="crm-bag" href={href('/onboarding/')}>Bütün adımlar “Onboarding” sayfasında</a></p>
    </Bolum>
    <Bolum id="crm-durum" soru="Satıcı şunu yaşarsa ne yaparım?">
      <ul className="crm-kartlar">{d.durumlar.map((x) => <li key={x.durum}><p className="crm-kart-ad">{x.durum}</p><ol className="crm-liste">{x.yap.map((y) => <li key={y}>{y}</li>)}</ol></li>)}</ul>
    </Bolum>
    <Bolum id="crm-destek-sinir" soru="Destekte nelere dikkat ederim?">
      <ul className="crm-sinirlar">{d.sinirlar.map((x) => <li key={x}><IconX aria-hidden="true" size={20} /><span>{x}</span></li>)}</ul>
    </Bolum>
  </div>;
}

export default function CrmMasasi({ proje }: { proje: CrmProje }) {
  const v = V.CRM_VERI[proje];
  // İki süreçli masada süreç bölümleri sekme içindedir. Dizin yalnız her zaman görünen bölümlere gider.
  const dizin: [string, string][] = v.destek
    ? [['crm-isler', 'İki işim'], ['crm-sinir', 'Sınırlarım'], ['crm-gun', 'Günüm'], ['crm-ilerle', 'İlerleme']]
    : [['crm-bugun', 'Bugün'], ['crm-hafta', 'Bu hafta'], ['crm-konusma', 'Ne diyeceğim'], ['crm-itiraz', 'Müşteri şunu derse'],
      ['crm-anlat', 'Ne anlatacağım'], ['crm-sinir', 'Sınırlarım'], ['crm-gun', 'Günüm'], ['crm-ilerle', 'İlerleme']];
  return <div className="crm">
    <header className="crm-gorev">
      <p className="crm-gorev-ust">{v.urun} CRM masası rehberi</p>
      <h2 className="crm-gorev-cumle">{v.gorev}</h2>
      <p className="crm-gorev-alt">{v.gorevAlt}</p>
      <p className="crm-gorev-kim"><IconPhone aria-hidden="true" size={20} /> {v.kimiAradiniz}</p>
    </header>

    <nav className="crm-dizin" aria-label="Bu rehberdeki bölümler">
      <ul>{dizin.map(([id, ad]) => <li key={id}><a href={`#${id}`}>{ad}</a></li>)}</ul>
    </nav>

    {v.destek ? <>
      <section className="crm-bolum" id="crm-isler" aria-labelledby="crm-isler-b">
        <h2 id="crm-isler-b">İki işiniz var</h2>
        <ol className="crm-surecler">{v.surecler!.map((x, i) => <li key={x.ad}><span className="crm-adim-no" aria-hidden="true">{i + 1}</span><div><p className="crm-kart-ad">{x.ad}</p><p>{x.ne}</p></div></li>)}</ol>
        <p>Aşağıdan işi seçin. Her işin hedefi ve adımları ayrıdır.</p>
      </section>
      <Tabs defaultValue="pazarlama" keepMounted={false} unstyled classNames={{ list: 'pol-sekme-listesi', tab: 'pol-sekme', panel: 'crm-surec-paneli' }}>
        <Tabs.List aria-label="CRM masasındaki iş">
          <Tabs.Tab value="pazarlama">{v.surecler![0].ad}</Tabs.Tab>
          <Tabs.Tab value="destek">{v.surecler![1].ad}</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="pazarlama"><Pazarlama v={v} /></Tabs.Panel>
        <Tabs.Panel value="destek"><Destek d={v.destek} /></Tabs.Panel>
      </Tabs>
    </> : <Pazarlama v={v} />}

    <Bolum id="crm-sinir" soru="Sınırlarım neler?" alt="Bu kurallar herkes içindir. Kurala uymak sizi ve müşteriyi korur.">
      <ul className="crm-sinirlar">
        {[...v.sinirlar, ...V.ORTAK_SINIRLAR].map((x) => <li key={x}><IconX aria-hidden="true" size={20} /><span>{x}</span></li>)}
      </ul>
    </Bolum>

    <Bolum id="crm-gun" soru="Günüm nasıl geçer?" alt="Hafta içi 08.30’da başlar, 18.30’da biter.">
      <ol className="crm-saatler">{(v.gunPlani ?? V.GUN_PLANI).map(([s, x]) => <li key={s}><span className="crm-saat"><IconClock aria-hidden="true" size={18} /> {s}</span><span>{x}</span></li>)}</ol>
      <Acilir baslik="Cumartesi nasıl geçer?">
        <ol className="crm-saatler">{V.CUMARTESI.map(([s, x]) => <li key={s}><span className="crm-saat"><IconClock aria-hidden="true" size={18} /> {s}</span><span>{x}</span></li>)}</ol>
      </Acilir>
    </Bolum>

    <Bolum id="crm-ilerle" soru="Nasıl ilerlerim?" alt="Beş seviye var. Her seviye bir önceki seviyenin üstüne kurulur.">
      <p className="crm-ornek">Örnek: 2. seviyedesiniz.</p>
      <ol className="crm-merdiven">
        {V.SEVIYELER.map((s) => {
          const durum = s.no < V.ORNEK_SEVIYE ? 'tamam' : s.no === V.ORNEK_SEVIYE ? 'simdi' : s.no === V.ORNEK_SEVIYE + 1 ? 'sonraki' : 'kilitli';
          return <li key={s.no} data-durum={durum}>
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
        <ol className="crm-liste">
          <li>Siz haftada {V.SEGIKA_SENARYO.demo} demo yaptırırsınız.</li>
          <li>Uzman ayda yaklaşık {V.SEGIKA_SENARYO.aylikSatis} satış kapatır.</li>
          <li>100 çalışanlık paketle bu her ay yaklaşık {num(V.SEGIKA_SENARYO.aylikGelir)} TL yeni gelir demektir.</li>
        </ol>
      </div>}
      <h3>İş koşulları</h3>
      <ul className="crm-liste">{V.IS_KOSULLARI.map((x) => <li key={x}>{x}</li>)}</ul>
    </Bolum>
  </div>;
}
