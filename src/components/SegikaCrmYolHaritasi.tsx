import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import {
  IconPhone, IconNotes, IconCalendarEvent, IconDeviceDesktop, IconCircleCheck, IconRocket, IconShieldCheck,
  IconHeartHandshake, IconFlame, IconBook, IconUsersGroup, IconBuilding, IconCalculator, IconUsers, IconMap2,
  IconTrophy, IconTarget, IconLock, IconAlertTriangle, IconStarFilled, IconMessage,
} from '@tabler/icons-react';
import { useMotionMs } from '../lib/motion';
import { num } from '../lib/format';
import * as V from '../data/segikaCrmYolHaritasi';
import '../styles/segikaCrm.css';

/* Segika CRM masası yol haritası (son plan, 13 Aralık 2026 Pazar). Bütün sonuçlar örnek veridir. */

const IKONLAR = {
  telefon: IconPhone, not: IconNotes, takvim: IconCalendarEvent, ekran: IconDeviceDesktop, onay: IconCircleCheck,
  roket: IconRocket, kalkan: IconShieldCheck, el: IconHeartHandshake, alev: IconFlame, kitap: IconBook,
  takim: IconUsersGroup, bina: IconBuilding, hesap: IconCalculator, kisiler: IconUsers, harita: IconMap2,
} as const;
type IkonAdi = keyof typeof IKONLAR;
function Ikon({ ad, boyut = 24 }: { ad: IkonAdi; boyut?: number }) {
  const C = IKONLAR[ad];
  return <C aria-hidden="true" size={boyut} stroke={1.75} />;
}

/** Simetrik Cubic eğri (ortak token eğrisinin karşılığı). Süre tokendan okunur. */
const kubik = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/** Örnek sayı açılışta sıfırdan değerine sayar. Ekran okuyucu her zaman son değeri okur. */
function Sayac({ deger }: { deger: number }) {
  const ms = useMotionMs('--motion-duration-theme') * 3;
  const [gorunen, setGorunen] = useState(deger);
  useEffect(() => {
    if (!ms) { setGorunen(deger); return; }
    let kare = 0;
    const basla = performance.now();
    const adim = (simdi: number) => {
      const t = Math.min(1, (simdi - basla) / ms);
      setGorunen(Math.round(deger * kubik(t)));
      if (t < 1) kare = requestAnimationFrame(adim);
    };
    kare = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(kare);
  }, [deger, ms]);
  return <><span aria-hidden="true">{num(gorunen)}</span><span className="visually-hidden">{num(deger)}</span></>;
}

/** Yatay çubuk. Doluluk CSS değişkeniyle verilir (satır içi stil yok). Açılışta soldan sağa dolar. */
function Cubuk({ ad, deger, hedef, ikon }: { ad: string; deger: number; hedef: number; ikon: IkonAdi }) {
  const iz = useRef<HTMLSpanElement>(null);
  const oran = Math.min(1, deger / hedef);
  useLayoutEffect(() => {
    const el = iz.current;
    if (!el) return;
    el.style.setProperty('--doluluk', '0');
    const kare = requestAnimationFrame(() => el.style.setProperty('--doluluk', String(oran)));
    return () => cancelAnimationFrame(kare);
  }, [oran]);
  return <div className="scrm-cubuk">
    <div className="scrm-cubuk-ust">
      <span className="scrm-cubuk-ad"><Ikon ad={ikon} boyut={20} /> {ad}</span>
      <span className="scrm-cubuk-deger"><strong>{deger}</strong> / {hedef}</span>
    </div>
    <div className="scrm-cubuk-iz" role="progressbar" aria-label={`${ad}: hedef ${hedef}`} aria-valuemin={0} aria-valuemax={hedef} aria-valuenow={deger}>
      <span ref={iz} />
    </div>
  </div>;
}

function Bolum({ id, baslik, alt, children }: { id: string; baslik: string; alt?: string; children: ReactNode }) {
  return <section className="scrm-bolum" id={id} aria-labelledby={`${id}-b`}>
    <h2 id={`${id}-b`}>{baslik}</h2>
    {alt && <p className="scrm-bolum-alt">{alt}</p>}
    {children}
  </section>;
}

function Acilir({ baslik, children }: { baslik: string; children: ReactNode }) {
  return <details className="scrm-acilir">
    <summary>{baslik}</summary>
    <div className="scrm-acilir-ic">{children}</div>
  </details>;
}

function OrnekEtiket({ metin = 'Örnek veriler' }: { metin?: string }) {
  return <p className="scrm-ornek">{metin}</p>;
}

const DIZIN = [
  ['scrm-kpi', 'Bu hafta'], ['scrm-akis', 'Bir randevunun yolu'], ['scrm-yol', 'Yol haritası'],
  ['scrm-rozet', 'Rozetler'], ['scrm-hedef', 'Hedefler'], ['scrm-deger', 'Segika ne sunar'],
  ['scrm-rehber', 'Konuşma rehberi'], ['scrm-senaryo', 'Randevularınızın değeri'], ['scrm-kosul', 'İş koşulları'],
] as const;

export default function SegikaCrmYolHaritasi() {
  const h = V.ORNEK_HAFTA;
  const oran = Math.round((h.yapilan / h.saatiGelen) * 100);
  const hedefTuttu = h.demo >= h.demoHedef;
  const rekorKirildi = V.ORNEK_REKOR.buHafta > V.ORNEK_REKOR.enIyiHafta;
  return <div className="scrm">
    {/* Görev: sayfanın açılış cümlesi. */}
    <header className="scrm-gorev">
      <p className="scrm-gorev-ust">Segika CRM masası: yol haritası ve KPI</p>
      <h2 className="scrm-gorev-cumle">{V.GOREV_CUMLESI}</h2>
      <p className="scrm-gorev-alt">{V.GOREV_ALT}</p>
      <ul className="scrm-roller">
        {V.ROLLER_DAGILIMI.map((r) => <li key={r.kim} data-siz={r.siz || undefined}>
          <strong>{r.kim}</strong>
          <span>{r.is}</span>
        </li>)}
      </ul>
    </header>

    <nav className="scrm-dizin" aria-label="Bu sayfadaki bölümler">
      <ul>{DIZIN.map(([id, ad]) => <li key={id}><a href={`#${id}`}>{ad}</a></li>)}</ul>
    </nav>

    <Bolum id="scrm-kpi" baslik="Bu hafta" alt="KPI, başarıyı ölçen sayıdır. Ekibin en önemli sayısı haftalık yapılan nitelikli demodur.">
      <OrnekEtiket />
      <div className="scrm-kpi">
        <div className="scrm-yildiz">
          <p className="scrm-yildiz-ad"><IconStarFilled aria-hidden="true" size={20} /> Kuzey yıldızı: yapılan nitelikli demo</p>
          <p className="scrm-yildiz-sayi"><Sayac deger={h.demo} /><span className="scrm-yildiz-hedef"> / hedef {h.demoHedef}</span></p>
          <p className="scrm-durum" data-durum={hedefTuttu ? 'iyi' : 'destek'}>
            {hedefTuttu ? <IconCircleCheck aria-hidden="true" size={20} /> : <IconAlertTriangle aria-hidden="true" size={20} />}
            {hedefTuttu ? 'Yolunda. Hedef tuttu.' : 'Destek gerekli.'}
          </p>
        </div>
        <div className="scrm-randevu">
          <p className="scrm-kart-ad"><IconCalendarEvent aria-hidden="true" size={20} /> Randevular</p>
          <p><strong className="scrm-orta-sayi"><Sayac deger={h.randevu} /></strong> randevu alındı. Hedef {h.randevuHedef}.</p>
          <p>Saati gelen {h.saatiGelen} randevunun {h.yapilan} tanesi yapıldı.</p>
          <p>Gerçekleşme <strong>yüzde {oran}</strong>. Eşik en az yüzde {h.gerceklesmeEsik}.</p>
        </div>
      </div>
      <h3>Bugün</h3>
      <div className="scrm-cubuklar">
        {V.ORNEK_BUGUN.map((b) => <Cubuk key={b.id} ad={b.ad} deger={b.deger} hedef={b.hedef} ikon={b.ikon} />)}
      </div>
      <div className="scrm-adim">
        <IconTarget aria-hidden="true" size={28} stroke={1.75} />
        <div>
          <p className="scrm-kart-ad">Bugünkü adım</p>
          <p className="scrm-adim-metin">{V.BUGUNKU_ADIM}</p>
        </div>
      </div>
      <Acilir baslik="Nasıl hesaplanır?">
        <ol className="scrm-liste">{V.SAYMA_KURALLARI.map((k) => <li key={k}>{k}</li>)}</ol>
      </Acilir>
      <Acilir baslik="Sayı düşerse ne yapılır?">
        <dl className="scrm-tablo-dl">
          {V.SAYI_DUSERSE.map((s) => <div key={s.durum}><dt>{s.durum}</dt><dd>{s.yap}</dd></div>)}
        </dl>
      </Acilir>
    </Bolum>

    <Bolum id="scrm-akis" baslik="Bir randevu nasıl işe dönüşür?" alt="Kurgu bir müşteriyle beş adım. Turuncu adımlar sizin işinizdir.">
      <ol className="scrm-akis">
        {V.AKIS.map((a, i) => <li key={a.baslik} data-siz={a.kim === 'Siz' || undefined}>
          <span className="scrm-akis-simge"><Ikon ad={a.ikon} boyut={28} /></span>
          <div>
            <p className="scrm-akis-ust"><span>{i + 1}. {a.baslik}</span><span className="scrm-kim">{a.kim}</span></p>
            <p>{a.metin}</p>
          </div>
        </li>)}
      </ol>
    </Bolum>

    <Bolum id="scrm-yol" baslik="Yol haritası: beş seviye" alt="Her seviyede bir sayı koşulu ve bir beceri koşulu var. Seviyenizi satış yöneticisi onaylar.">
      <OrnekEtiket metin="Örnek: 3. seviyedesiniz." />
      <ol className="scrm-merdiven">
        {V.SEVIYELER.map((s) => {
          const durum = s.no < V.ORNEK_SEVIYE ? 'tamam' : s.no === V.ORNEK_SEVIYE ? 'simdi' : s.no === V.ORNEK_SEVIYE + 1 ? 'sonraki' : 'kilitli';
          return <li key={s.no} data-durum={durum}>
            <span className="scrm-basamak-no" aria-hidden="true">
              {durum === 'tamam' ? <IconCircleCheck size={24} /> : durum === 'kilitli' ? <IconLock size={22} /> : s.no}
            </span>
            <div>
              <p className="scrm-basamak-ad">{s.no}. {s.ad}
                {durum === 'simdi' && <span className="scrm-hap">Şu an buradasınız</span>}
                {durum === 'sonraki' && <span className="scrm-hap">Sıradaki hedef</span>}
                {durum === 'tamam' && <span className="visually-hidden"> (tamamlandı)</span>}
              </p>
              <p><strong>Sayı:</strong> {s.sayi}</p>
              <p><strong>Beceri:</strong> {s.beceri}</p>
              <p className="scrm-mesaj">“{s.mesaj}”</p>
            </div>
          </li>;
        })}
      </ol>
      <div className="scrm-ikili">
        <div className="scrm-kucuk-kart">
          <p className="scrm-kart-ad"><IconTrophy aria-hidden="true" size={20} /> Kişisel rekorunuz</p>
          <p><strong className="scrm-orta-sayi">{V.ORNEK_REKOR.enIyiHafta}</strong> demo. En iyi haftanız.</p>
          <p>{rekorKirildi ? 'Yeni rekor! Tebrikler.' : `Bu hafta ${V.ORNEK_REKOR.buHafta} demo. Rekora ${V.ORNEK_REKOR.enIyiHafta - V.ORNEK_REKOR.buHafta + 1} demo kaldı.`}</p>
        </div>
        <div className="scrm-kucuk-kart">
          <p className="scrm-kart-ad"><IconUsersGroup aria-hidden="true" size={20} /> Takım haftası</p>
          <Cubuk ad="Takımın demosu" deger={V.ORNEK_TAKIM.toplam} hedef={V.ORNEK_TAKIM.hedef} ikon="takim" />
          <p>Takım çubuğunda isim ve sıra yazmaz.</p>
        </div>
      </div>
      <Acilir baslik="Oyunun kuralları">
        <ul className="scrm-liste">{V.OYUN_KURALLARI.map((k) => <li key={k}>{k}</li>)}</ul>
      </Acilir>
    </Bolum>

    <Bolum id="scrm-rozet" baslik="Rozetler" alt="Rozet, iyi yapılan işin işaretidir. Maaşı ve primi değiştirmez.">
      <OrnekEtiket />
      <ul className="scrm-rozetler">
        {V.ROZETLER.map((r) => <li key={r.id} data-kazanildi={r.kazanildi || undefined}>
          <span className="scrm-rozet-simge"><Ikon ad={r.ikon} boyut={28} /></span>
          <div>
            <p className="scrm-rozet-ad">{r.ad} <span className="scrm-rozet-durum">{r.kazanildi ? 'Kazanıldı' : 'Henüz yok'}</span></p>
            <p>{r.kosul}</p>
          </div>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="scrm-hedef" baslik="Hedefler dönem dönem" alt="Haftalık hedef esastır. Günlük sayılar yol gösterir.">
      <div className="scrm-tablo-kap" tabIndex={0} role="region" aria-label="Dönem hedefleri tablosu">
        <table className="scrm-tablo">
          <thead><tr><th scope="col">Dönem</th><th scope="col">Günlük arama</th><th scope="col">Günlük nitelikli görüşme</th><th scope="col">Haftalık randevu</th><th scope="col">Haftalık demo</th></tr></thead>
          <tbody>{V.DONEMLER.map((d) => <tr key={d.donem}><th scope="row">{d.donem}</th><td>{d.arama}</td><td>{d.gorusme}</td><td>{d.randevu}</td><td>{d.demo}</td></tr>)}</tbody>
        </table>
      </div>
      <Acilir baslik="Hedefler nereden geliyor?">
        <ul className="scrm-liste">{V.HEDEF_KAYNAKLARI.map((k) => <li key={k}>{k}</li>)}</ul>
      </Acilir>
      <h3>Her gün yapılan diğer işler</h3>
      <ul className="scrm-liste">{V.GUNLUK_ISLER.map((k) => <li key={k}>{k}</li>)}</ul>
    </Bolum>

    <Bolum id="scrm-deger" baslik="Segika ne sunar?" alt={V.DEGER_CUMLESI}>
      <p>{V.TESVIK_TANIMI}</p>
      <ul className="scrm-kanitlar">
        {V.KANITLAR.map((k) => <li key={k.ad}><strong>{k.deger}</strong><span>{k.ad}</span></li>)}
      </ul>
      <p className="scrm-not">{V.KANIT_NOTU}</p>
      <h3>Alıcıya göre anlatım</h3>
      <ul className="scrm-alicilar">
        {V.ALICILAR.map((a) => <li key={a.alici}>
          <p className="scrm-kart-ad"><Ikon ad={a.ikon} boyut={22} /> {a.alici}</p>
          <p><strong>Derdi:</strong> {a.dert}</p>
          <p><strong>Siz sorun:</strong> {a.soru}</p>
          <p><strong>Uzman gösterir:</strong> {a.uzman}</p>
        </li>)}
      </ul>
      <h3>Fiyat</h3>
      <div className="scrm-tablo-kap" tabIndex={0} role="region" aria-label="Fiyat tablosu">
        <table className="scrm-tablo">
          <thead><tr><th scope="col">Çalışan sayısı</th><th scope="col">Aylık fiyat</th></tr></thead>
          <tbody>{V.FIYATLAR.map((f) => <tr key={f.calisan}><th scope="row">{f.calisan}</th><td>{num(f.fiyat)} TL</td></tr>)}</tbody>
        </table>
      </div>
      <p className="scrm-not">{V.FIYAT_NOTU}</p>
      <div className="scrm-uyari">
        <p className="scrm-kart-ad"><IconAlertTriangle aria-hidden="true" size={20} /> Kırmızı çizgiler</p>
        <ul className="scrm-liste">{V.KIRMIZI_CIZGILER.map((k) => <li key={k}>{k}</li>)}</ul>
      </div>
    </Bolum>

    <Bolum id="scrm-rehber" baslik="Konuşma rehberi" alt="Satış ve pazarlama işleri ayrı açılır. Önce soğuk aramayı okuyun.">
      <Acilir baslik="Satış: soğuk arama, dört adım">
        <p>Soğuk arama, daha önce görüşülmemiş birini aramaktır.</p>
        <ol className="scrm-liste">{V.SOGUK_ARAMA.map((k) => <li key={k}>{k}</li>)}</ol>
      </Acilir>
      <Acilir baslik="Satış: itirazlara cevaplar">
        <dl className="scrm-tablo-dl">
          {V.ITIRAZLAR.map((i) => <div key={i.der}><dt>Müşteri: {i.der}</dt><dd>Siz: {i.soyle}</dd></div>)}
        </dl>
      </Acilir>
      <Acilir baslik="Pazarlama: mesaj ve bülten">
        <ol className="scrm-liste">{V.MESAJ_KURALLARI.map((k) => <li key={k}>{k}</li>)}</ol>
        <p className="scrm-not"><IconMessage aria-hidden="true" size={18} /> Toplu mesaj kurallarını hukuk danışmanı doğrular.</p>
      </Acilir>
      <Acilir baslik="CRM kaydı">
        <ul className="scrm-liste">{V.CRM_KAYDI.map((k) => <li key={k}>{k}</li>)}</ul>
      </Acilir>
    </Bolum>

    <Bolum id="scrm-senaryo" baslik="Randevularınız ekibe ne kazandırır?" alt="Senaryo, gerçek sonuç değildir. Demodan satışa dönüş oranı yüzde 20 varsayılmıştır.">
      <ol className="scrm-senaryo">
        <li><strong><Sayac deger={V.SENARYO.haftalikDemo} /></strong><span>haftalık demo yaptırırsınız.</span></li>
        <li><strong>yüzde {V.SENARYO.donusumYuzde}</strong><span>satışa dönerse haftada yaklaşık {num(V.SENARYO.haftalikSatis)} satış olur.</span></li>
        <li><strong>~{V.SENARYO.aylikSatis}</strong><span>satış ayda gerçekleşir.</span></li>
        <li><strong>~{num(V.SENARYO.aylikGelir)} TL</strong><span>yeni aylık gelir. Hesapta 100 çalışanlık paket ({num(V.SENARYO.paketFiyati)} TL) kullanıldı.</span></li>
      </ol>
    </Bolum>

    <Bolum id="scrm-kosul" baslik="İş koşulları">
      <ul className="scrm-liste">{V.IS_KOSULLARI.map((k) => <li key={k}>{k}</li>)}</ul>
    </Bolum>
  </div>;
}
