import { IconCheck, IconInfoCircle, IconStarFilled, IconUserCheck } from '@tabler/icons-react';
import type { ReactNode } from 'react';
import { AppFrame } from '../components/AppFrame';
import { Ipucu } from '../components/Ipucu';
import { PageHeader } from '../components/PageHeader';
import { DataTable, type Column } from '../components/ui';
import { EK_MODULLER, FIYAT_TABLOSU_NOTU, MODUL_KURALI, ONERI_PAKETLERI, type EkModul, type OneriPaketId } from '../data/fiyatlandirma';
import { CRM_EKI_AYLIK_EUR, ILK_FIYAT_EUR, UCRETSIZ_SINIRLAR, eur } from '../data/gelirModelleri';
import { OKUNDU } from '../data/hizmetler';
import {
  BASLANGIC,
  DEGER_GRUPLARI,
  DEGER_HAZIRLIK_ADI,
  DEGER_SATIRLARI,
  DEGER_TURU_ADI,
  PAKET_KARTLARI,
  SEVIYE_ADI,
  UCRETLI_PAKETLER,
  ekModulPaketleri,
  hucreHazirligi,
  paketAdi,
  type DegerHazirlik,
  type DegerSatiri,
  type Seviye,
  type UcretliPaketId,
} from '../data/paketDegeri';
import { href } from '../lib/paths';
import { kumeNitelikleri, motorKur, ozellikNitelikleri, paketOzellikSayisi, satirNitelikleri, type MotorSatiri } from '../lib/satirMotoru';
import '../styles/pazar.css';

/**
 * Fiyatlandırma önerisi (kullanıcı isteği 2026-11-12, adres `/pricing/`). 18 Aralık 2026 Cuma toplantı notu: fiyat sayfası
 * sadedir, yalnız paket kartları ve öne çıkanlar durur. Değer tablosu ve ek modüller “Paket ayrıntıları” sayfasındadır
 * (`/paket-ayrintilari/`, `PaketAyrintilariPage`). 8 Aralık 2026 Salı’dan beri sayfada yalnız fiyat
 * tablosu durur: karar bekleyen sorular → önerilen paketler (Ücretsiz başlangıç şeridi ve üç ücretli kart) → paket değer
 * tablosu (`src/data/paketDegeri.ts`, eski kapsam satırları ve ek modüller dahil). Bugünkü planlar, eleştiri, deneme, ek
 * modüllerin ayrıntısı, sunum ilkeleri ve kaynaklar gerekçe sayfasındadır (`src/views/GerekcePage.tsx`). Önerilen fiyat
 * sitenin fiyat tablosundan (`paketler(params)`) gelir. Sayfa öneridir. Sözleşme `docs/fiyat-tablosu-sozlesmesi.md`.
 */

// Sayfada yalnız fiyat tablosu durur (kullanıcı isteği 8 Aralık 2026 Salı): paketler ve değer tablosu (ek modüller dahil)
// başlıksız ve açıklamasız durur. Karar soruları cevaplandı (8 Aralık 2026 Salı), cevaplar gerekçe sayfasındadır. Gerekçe ayrı sayfadadır (`GerekcePage.tsx`, `/gerekce/`).
const BOLUMLER = [
  { id: 'paketler', baslik: 'Önerilen paketler' },
  { id: 'deger', baslik: 'Paket değer tablosu' },
];



/* ---------- Önerilen paketler ve paket değer tablosu (sözleşme: docs/fiyat-tablosu-sozlesmesi.md) ---------- */

/** Öne çıkan paket: ortadaki Platinium (merkez sahne etkisi, `SUNUM_ILKELERI`). */
const ONE_CIKAN: UcretliPaketId = 'pro';
const SATIRLAR = new Map(DEGER_SATIRLARI.map((s) => [s.id, s]));
/** Satır motoru: kümeleri sayar, satırları numaralandırır (`src/lib/satirMotoru.ts`). Ek modüller de bir kümedir. */
const EK_KUME = 'ek-moduller';
const MOTOR = motorKur([...DEGER_GRUPLARI, { id: EK_KUME, satirlar: EK_MODULLER }]);
const OZELLIK: Record<UcretliPaketId, number> = {
  standart: paketOzellikSayisi(DEGER_SATIRLARI, 'standart'),
  pro: paketOzellikSayisi(DEGER_SATIRLARI, 'pro'),
  kurumsal: paketOzellikSayisi(DEGER_SATIRLARI, 'kurumsal'),
};

/** Satır başlığının başı: motorun verdiği sıra numarası ve izleme işaretleri. */
function SatirBasi({ m, children }: { m: MotorSatiri; children: ReactNode }) {
  return (
    <span className="pz-satir-bas" {...satirNitelikleri(m)}>
      <span className="pz-satir-sira">{m.sira}.</span>
      {children}
    </span>
  );
}

/** Paketin toplam özellik sayısı (kartın üst köşesi ve sütun başlığı). */
function OzellikSayisi({ p }: { p: UcretliPaketId }) {
  return (
    <span className="pz-ozellik-sayisi" {...ozellikNitelikleri(p, OZELLIK[p])}>
      <span className="pz-ozellik-sayisi-deger">{OZELLIK[p]}</span> özellik
    </span>
  );
}
const oneriPaketi = (id: OneriPaketId) => ONERI_PAKETLERI.find((p) => p.id === id)!;
const SEVIYELER: Seviye[] = [0, 1, 2, 3];

function HazirlikCipi({ h }: { h: DegerHazirlik }) {
  return (
    <span className="chip pz-cip" data-hazirlik={h}>
      {DEGER_HAZIRLIK_ADI[h]}
    </span>
  );
}

/** Üç çubuklu seviye ölçüsü: dolu çubuk sayısı seviyedir. Yalnız görseldir, seviyenin adı hep yanında yazar. */
function SeviyeOlcusu({ seviye }: { seviye: Seviye }) {
  return (
    <span className="pz-seviye" data-seviye={seviye} aria-hidden="true">
      <span />
      <span />
      <span />
    </span>
  );
}

/** Ücretsiz paket: karşılaştırmaya girmeyen ince başlangıç şeridi. */
function Baslangic() {
  const p = oneriPaketi('ucretsiz');
  return (
    <div className="pz-baslangic" id="oneri-ucretsiz">
      <div className="pz-baslangic-ust">
        <h3 className="pz-paket-ad">{p.ad}</h3>
        <p className="pz-paket-fiyat">
          <span className="pz-paket-tutar">{p.fiyat}</span>
        </p>
      </div>
      <div className="pz-baslangic-govde">
        <p className="pz-baslangic-baslik">
          {BASLANGIC.baslik} <HazirlikCipi h={BASLANGIC.hazirlik} />
        </p>
        <p className="pz-baslangic-metin">{BASLANGIC.metin}</p>
        <dl className="pz-baslangic-sinirlar" aria-label={`${p.ad} paketin sınırları`}>
          {UCRETSIZ_SINIRLAR.map((s) => (
            <div key={s.ad}>
              <dt>{s.ad}</dt>
              <dd>{s.deger}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="pz-paket-gecis">{p.gecis}</p>
    </div>
  );
}

/** Ücretli paket kartı. Fiyat, kimin için ve geçiş fiyat tablosundan (`ONERI_PAKETLERI`), değer `PAKET_KARTLARI` kaydından gelir. */
function PaketKartiOgesi({ id }: { id: UcretliPaketId }) {
  const p = oneriPaketi(id);
  const k = PAKET_KARTLARI[id];
  const one = id === ONE_CIKAN;
  const maddeler = k.oneCikanlar.flatMap((sid) => {
    const s = SATIRLAR.get(sid);
    return s ? [s] : [];
  });
  return (
    <li className="pz-paket" id={`oneri-${id}`} data-seviye={k.seviye} data-one={one ? '' : undefined} data-edge={one ? 'top' : undefined}>
      <div className="pz-paket-ust">
        <p className="pz-paket-seviye">
          Seviye {k.seviye}: {k.seviyeAdi}
        </p>
        <span className="pz-paket-ust-sag">
          {one ? (
            <span className="chip pz-cip pz-one-cip">
              <IconStarFilled size={16} aria-hidden="true" />
              Önerimiz
            </span>
          ) : null}
          <OzellikSayisi p={id} />
        </span>
      </div>
      <h3 className="pz-paket-ad">{p.ad}</h3>
      <p className="pz-paket-baslik">{k.baslik}</p>
      <p className="pz-paket-kimin">{p.kimin}</p>
      <p className="pz-paket-fiyat">
        <span className="pz-paket-tutar">{p.fiyat}</span>
        {p.birim ? <span className="pz-paket-birim">{p.birim}</span> : null}
      </p>
      <p className="pz-paket-yillik">{p.yillik}</p>
      <p className="pz-paket-is">
        <span className="pz-paket-is-etiket">Bu paketin işi</span> {k.is}
      </p>
      <ul className="pz-paket-maddeler" aria-label={`${p.ad} paketinde öne çıkanlar`}>
        {maddeler.map((s) => {
          const h = hucreHazirligi(s, id);
          return (
            <li key={s.id}>
              <IconCheck size={18} stroke={2} aria-hidden="true" />
              <span className="pz-paket-madde">
                <span>{s.hucre[id].metin}</span>
                {h === 'hazir' ? null : (
                  <>
                    {' '}
                    <HazirlikCipi h={h} />
                  </>
                )}
              </span>
            </li>
          );
        })}
      </ul>
      <div className="pz-paket-ekip">
        <p className="pz-paket-alt-baslik">Ekibimiz sizin için</p>
        <ul aria-label={`${p.ad} paketinde ekibimizin işleri`}>
          {k.ekip.map((e) => (
            <li key={e}>
              <IconUserCheck size={18} stroke={1.75} aria-hidden="true" />
              <span>{e}</span>
            </li>
          ))}
        </ul>
      </div>
      {k.nedenler ? (
        <div className="pz-paket-nedenler">
          <p className="pz-paket-alt-baslik">Neden {p.ad}?</p>
          <ul aria-label={`${p.ad} paketini seçmenin nedenleri`}>
            {k.nedenler.map((n) => (
              <li key={n}>
                <IconCheck size={18} stroke={2} aria-hidden="true" />
                <span>{n}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <p className="pz-paket-gecis">{k.gecis ?? p.gecis}</p>
    </li>
  );
}

/** Değer tablosunun paket hücresi: seviye ölçüsü, seviye adı ve metin. Öne çıkan hücrenin bütün içeriği ipucu düğmesidir. */
function DegerHucresiGorunumu({ s, p }: { s: DegerSatiri; p: UcretliPaketId }) {
  const h = s.hucre[p];
  const hazirlik = hucreHazirligi(s, p);
  const icerik = (
    <>
      <span className="pz-seviye-satir">
        <SeviyeOlcusu seviye={h.seviye} />
        <span className="pz-seviye-ad">{SEVIYE_ADI[h.seviye]}</span>
        {h.vurgu ? <IconInfoCircle className="pz-ipucu-simge" size={18} stroke={1.75} aria-hidden="true" /> : null}
      </span>
      <span className="pz-deger-metin">{h.metin}</span>
      {hazirlik === s.hazirlik ? null : <HazirlikCipi h={hazirlik} />}
    </>
  );
  return (
    <span className="pz-deger-hucre" data-seviye={h.seviye}>
      {h.vurgu ? (
        <Ipucu
          tur="vurgu"
          ad={`${paketAdi(p)}, ${s.ad}: bu pakette neden önemli`}
          tanimla
          panel={
            <>
              <p className="pz-ipucu-baslik">{paketAdi(p)} paketinde neden önemli</p>
              <p className="pz-ipucu-metin">{h.vurgu}</p>
            </>
          }
        >
          {icerik}
        </Ipucu>
      ) : (
        icerik
      )}
    </span>
  );
}

/** Değer tablosunun ad ve paket sütunları. Özet sütunu (Durum) tablonun yanında, son sütundur. */
const degerSutunlari = (grupId: string): Column<DegerSatiri>[] => [
  {
    key: 'ad',
    header: 'Değer',
    rowHeader: true,
    sticky: true,
    editor: true,
    minWidth: '12rem',
    text: (s) => `${MOTOR.satir(grupId, s.id).sira}. ${s.ad}`,
    render: (s) => (
      <SatirBasi m={MOTOR.satir(grupId, s.id)}>
      <Ipucu
        tur="neden"
        ad={`${s.ad}: neden önemli`}
        panel={
          <>
            <p className="pz-ipucu-baslik">Neden önemli</p>
            <p className="pz-ipucu-metin">{s.neden}</p>
            <p className="pz-ipucu-dayanak">
              <span className="pz-ipucu-etiket">Dayanak</span>{' '}
              <cite data-yalin="kunye">
                {s.dayanak.yazar}, {s.dayanak.eser}
              </cite>
              . {s.dayanak.ilke}
            </p>
            <p className="pz-ipucu-tur">Değerin türü: {DEGER_TURU_ADI[s.tur]}</p>
          </>
        }
      >
        <span className="pz-satir-ad">{s.ad}</span>
        <IconInfoCircle className="pz-ipucu-simge" size={18} stroke={1.75} aria-hidden="true" />
      </Ipucu>
      </SatirBasi>
    ),
  },
  ...UCRETLI_PAKETLER.map(
    (p): Column<DegerSatiri> => ({
      key: p,
      header: (
        <span className="pz-sutun-baslik">
          <span className="pz-sutun-ad">{paketAdi(p)}</span>
          <span className="pz-sutun-seviye">
            Seviye {PAKET_KARTLARI[p].seviye}: {PAKET_KARTLARI[p].seviyeAdi}
          </span>
          <OzellikSayisi p={p} />
        </span>
      ),
      label: paketAdi(p),
      editor: true,
      minWidth: '11rem',
      render: (s) => <DegerHucresiGorunumu s={s} p={p} />,
    }),
  ),
];

function DegerTablosu() {
  return (
    <>
      <p className="pz-not">
        <a className="text-link pz-fiyat-bag" href={href('/pricing/')}>
          Paket fiyatları
        </a>{' '}
        Fiyatlandırma sayfasındadır.
      </p>
      <div className="pz-lejantlar">
        <div className="pz-lejant-blok">
          <p className="pz-lejant-baslik">Seviye</p>
          <ul className="pz-lejant pz-seviye-lejanti" aria-label="Seviye ölçüsü">
            {SEVIYELER.map((v) => (
              <li key={v}>
                <SeviyeOlcusu seviye={v} />
                <span className="pz-seviye-ad">{SEVIYE_ADI[v]}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="pz-deger-gruplar">
        {DEGER_GRUPLARI.map((g) => (
          <div key={g.id} className="pz-deger-grup" id={`deger-grup-${g.id}`} {...kumeNitelikleri(MOTOR.kume(g.id))}>
            {/* Başlık satırı: grup adı (tablonun başlığı, görünür kopya), söz ve Kotler düzeyi ipucu. Tablonun kendi başlığı
                ekran okuyucu içindir ve görünmez (pazar.css). */}
            <div className="pz-deger-grup-ust">
              <p className="pz-deger-grup-ad" aria-hidden="true">
                <span className="pz-grup-sayi">{MOTOR.kume(g.id).sayi}</span> {g.ad}
              </p>
              <p className="pz-deger-soz">{g.soz}</p>
              <Ipucu
                tur="grup"
                ad={`Ürün düzeyi: ${g.duzey}`}
                panel={
                  <>
                    <p className="pz-ipucu-baslik">Ürün düzeyi: {g.duzey}</p>
                    <p className="pz-ipucu-metin">{g.duzeyNeden}</p>
                  </>
                }
              >
                <span>Ürün düzeyi: {g.duzey}</span>
                <IconInfoCircle className="pz-ipucu-simge" size={18} stroke={1.75} aria-hidden="true" />
              </Ipucu>
            </div>
            <DataTable
              id={`deger-${g.id}`}
              title={`${g.ad}, ${MOTOR.kume(g.id).sayi} özellik`}
              columns={[
                ...degerSutunlari(g.id),
                // Kapalı kaydın özeti satırın hazırlığıdır. Paket hücreleri ipucu düğmesi taşıdığı için yalnız paneldedir.
                { key: 'durum', header: 'Durum', summary: true, minWidth: '8rem', render: (s) => <HazirlikCipi h={s.hazirlik} />, text: (s) => DEGER_HAZIRLIK_ADI[s.hazirlik] },
              ] satisfies Column<DegerSatiri>[]}
              rows={g.satirlar}
              rowKey={(s) => s.id}
            />
          </div>
        ))}
      </div>
      <EkModulTablosu />
      <p className="pz-not">
        <a className="text-link pz-gerekce-bag" href={href('/gerekce/')}>
          Fiyatlandırmanın gerekçesi
        </a>{' '}
        bugünkü planları, sorunlarını, deneme kuralını ve tablonun dayandığı ilkeleri anlatır.
      </p>
    </>
  );
}

/** Ek modülün onaylı ilk fiyatı (`ILK_FIYAT_EUR`, 13 Kasım 2026). Fiyatı olmayan modül “Belirlenmedi” yazar. */
const ILK_FIYAT: Record<string, string> = {
  'kurulum-egitim': `${eur(ILK_FIYAT_EUR.kurulum)} bir kez`,
  'dogrulanmis-tedarikci': `${eur(ILK_FIYAT_EUR.denetim)} yılda`,
  eklentiler: `${eur(ILK_FIYAT_EUR.ek)} ayda, ek başına`,
  'kategori-vitrini': `${eur(ILK_FIYAT_EUR.vitrin)} ayda`,
  'sponsorlu-urun': `${eur(ILK_FIYAT_EUR.oneCikarma)} ayda`,
  rfq: `${eur(ILK_FIYAT_EUR.teklif)} yanıt başına`,
};
const ilkFiyat = (id: string) => ILK_FIYAT[id] ?? 'Belirlenmedi';

/** Ek modüller fiyat tablosunun parçasıdır: hangi pakete eklenebildiği ve hazırlığı. Ayrıntı gerekçe sayfasındadır. */
function EkModulTablosu() {
  return (
    <div className="pz-ek-moduller" id="deger-ek-moduller" {...kumeNitelikleri(MOTOR.kume(EK_KUME))}>
      <DataTable
        id="deger-ek-moduller-tablo"
        title={`Paket dışı ek modüller (${MOTOR.kume(EK_KUME).sayi})`}
        note={MODUL_KURALI}
        columns={[
          {
            key: 'ad',
            header: 'Ek modül',
            rowHeader: true,
            sticky: true,
            editor: true,
            minWidth: '12rem',
            text: (m) => `${MOTOR.satir(EK_KUME, m.id).sira}. ${m.ad}`,
            render: (m) => (
              <SatirBasi m={MOTOR.satir(EK_KUME, m.id)}>
              <Ipucu
                tur="modul"
                ad={`${m.ad}: ne verir`}
                panel={
                  <>
                    <p className="pz-ipucu-baslik">Ne verir</p>
                    <p className="pz-ipucu-metin">{m.verir}</p>
                    <p className="pz-ipucu-tur">
                      <span className="pz-ipucu-etiket">Fiyat birimi</span> {m.birim}
                    </p>
                  </>
                }
              >
                <span className="pz-satir-ad">{m.ad}</span>
                <IconInfoCircle className="pz-ipucu-simge" size={18} stroke={1.75} aria-hidden="true" />
              </Ipucu>
              </SatirBasi>
            ),
          },
          ...UCRETLI_PAKETLER.map(
            (p): Column<EkModul> => ({
              key: p,
              header: paketAdi(p),
              minWidth: '9rem',
              render: (m) => (ekModulPaketleri(m).includes(p) ? 'Eklenebilir' : 'Yok'),
            }),
          ),
          { key: 'fiyat', header: 'İlk fiyat', minWidth: '10rem', render: (m) => ilkFiyat(m.id) },
          { key: 'durum', header: 'Durum', summary: true, minWidth: '8rem', render: (m) => <HazirlikCipi h={m.model.hazirlik} />, text: (m) => DEGER_HAZIRLIK_ADI[m.model.hazirlik] },
        ] satisfies Column<EkModul>[]}
        rows={EK_MODULLER}
        rowKey={(m) => m.id}
        altNot={`İlk fiyatlar 13 Kasım 2026 Cuma günü onaylandı. ${paketAdi('standart')} pakete CRM eki ayda ${eur(CRM_EKI_AYLIK_EUR)} ile eklenir. ${paketAdi('pro')} pakette CRM dahildir.`}
      />
      <p className="pz-not">
        <a className="text-link pz-gerekce-bag" href={href('/gerekce/#ek-moduller')}>
          Ek modüllerin örnek hesabı ve küresel örnekleri
        </a>{' '}
        gerekçe sayfasındadır.
      </p>
    </div>
  );
}

function Icerik() {
  return (
    <>
      <PageHeader
        title="Fiyatlandırma"
        purpose="Satıcı paketlerinin önerilen fiyat tablosudur. Neden böyle kurulduğu Fiyatlandırma gerekçesi sayfasındadır."
        meta={[
          { label: 'Bugünkü paketler', value: `istoc.com, ${OKUNDU}` },
          { label: 'Durum', value: 'Öneri, karar bekliyor' },
        ]}
      />
      <div className="pz-sayfa">
        {/* Kullanıcı isteği 8 Aralık 2026 Salı: paketler ve değer tablosu bölüm başlığı ve açıklaması olmadan durur. */}
        <section className="section" id="paketler" data-basliksiz="" aria-labelledby="paketler-baslik">
          <h2 className="visually-hidden" id="paketler-baslik">
            {BOLUMLER[0].baslik}
          </h2>
          <Baslangic />
          <ul className="pz-paketler" data-sayi={UCRETLI_PAKETLER.length}>
            {UCRETLI_PAKETLER.map((id) => (
              <PaketKartiOgesi key={id} id={id} />
            ))}
          </ul>
          <p className="pz-not">{FIYAT_TABLOSU_NOTU}</p>
          <p className="pz-not">
            <a className="text-link pz-ayrinti-bag" href={href('/paket-ayrintilari/')}>
              Bütün paket ayrıntıları
            </a>{' '}
            sayfası her özelliği pakete göre karşılaştırır.
          </p>
        </section>
      </div>
    </>
  );
}

/** Paket ayrıntıları (18 Aralık 2026 Cuma toplantı notu): değer tablosu ve ek modüller fiyat sayfasından ayrı durur. */
function AyrintiIcerigi() {
  return (
    <>
      <PageHeader
        title="Paket ayrıntıları"
        purpose="Satıcı paketlerinin bütün özelliklerini pakete göre karşılaştırır. Paket fiyatları Fiyatlandırma sayfasındadır."
        meta={[
          { label: 'Bugünkü paketler', value: `istoc.com, ${OKUNDU}` },
          { label: 'Durum', value: 'Öneri, karar bekliyor' },
        ]}
      />
      <div className="pz-sayfa">
        <section className="section" id="deger" data-basliksiz="" aria-labelledby="deger-baslik">
          <h2 className="visually-hidden" id="deger-baslik">
            {BOLUMLER[1].baslik}
          </h2>
          <DegerTablosu />
        </section>
      </div>
    </>
  );
}

/** Kullanıcı kararı 23 Aralık 2026 Çarşamba: Paket ayrıntıları sayfası giriş istemez. */
export function PaketAyrintilariPage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname} herkeseAcik>
      <AyrintiIcerigi />
    </AppFrame>
  );
}

/** Kullanıcı kararı 23 Aralık 2026 Çarşamba: Fiyatlandırma sayfası giriş istemez. */
export function FiyatlandirmaPage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname} herkeseAcik>
      <Icerik />
    </AppFrame>
  );
}
