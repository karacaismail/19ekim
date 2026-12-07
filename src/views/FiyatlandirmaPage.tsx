import { IconCheck, IconDoor, IconInfoCircle, IconStarFilled, IconUserCheck } from '@tabler/icons-react';
import { Fragment } from 'react';
import { AppFrame } from '../components/AppFrame';
import { Ipucu } from '../components/Ipucu';
import { PageHeader } from '../components/PageHeader';
import { DataTable, Section, type Column } from '../components/ui';
import { HAZIRLIK_ADI } from '../data/gelirModelleri';
import {
  BUGUNKU_SATIRLAR,
  DEGISIMLER,
  DENEME_BUGUN,
  DENEME_KANITLARI,
  DENEME_ONERI,
  DURUM_ADI,
  ELESTIRILER,
  EK_MODULLER,
  FIYAT_TABLOSU_NOTU,
  KAPSAM,
  KAPSAM_NOTU,
  KARARLAR,
  KAYNAK_GRUPLARI,
  KOTA_NOTU,
  MODUL_KURALI,
  ONERI,
  ONERI_PAKETLERI,
  SAYFA_NOTU,
  TL_NOTU,
  type BugunkuSatir,
  type Kaynak,
  type KapsamSatiri,
  type OneriPaketId,
} from '../data/fiyatlandirma';
import { OKUNDU } from '../data/hizmetler';
import {
  BASLANGIC,
  DEGER_GRUPLARI,
  DEGER_HAZIRLIK_ADI,
  DEGER_HAZIRLIK_TANIMI,
  DEGER_SATIRLARI,
  DEGER_TABLOSU_NOTU,
  DEGER_TURU_ADI,
  PAKET_KARTLARI,
  SEVIYE_ADI,
  SUNUM_ILKELERI,
  UCRETLI_PAKETLER,
  hucreHazirligi,
  paketAdi,
  type DegerHazirlik,
  type DegerSatiri,
  type Seviye,
  type UcretliPaketId,
} from '../data/paketDegeri';
import { href } from '../lib/paths';
import '../styles/pazar.css';

/**
 * Fiyatlandırma önerisi (kullanıcı isteği 2026-11-12, adres `/pricing/`). Sayfa fiyat tablosuyla başlar (7 Aralık 2026
 * Pazartesi): önerilen paketler (Ücretsiz başlangıç şeridi ve üç ücretli kart) → paket değer tablosu
 * (`src/data/paketDegeri.ts`, sözleşme `docs/fiyat-tablosu-sozlesmesi.md`) → öneri özeti (bugün ve öneri farkları) →
 * bugünkü istoc.com fiyat planları → eleştiri → paket kapsamı → deneme ve ödeme duvarı → paket dışı ek modüller → karar bekleyen sorular → kaynaklar. Bugünkü değerler canlı paket anlık görüntüsünden, önerilen fiyat sitenin
 * fiyat tablosundan (`paketler(params)`) gelir. Sayfa öneridir: fiyat tablosu, canlı paketler ve gelir planı değişmez.
 * Veri `src/data/fiyatlandirma.ts`, stil `src/styles/pazar.css`.
 */

// Sayfa fiyat tablosuyla başlar (kullanıcı isteği 7 Aralık 2026 Pazartesi). Fiyat bloğu: paketler, değer tablosu, kapsam
// (sayılarla sınırlar) ve ek modüller. Bugünkü durum, sorunlar, deneme ve sorular aşağıdadır.
const BOLUMLER = [
  { id: 'paketler', baslik: 'Önerilen paketler' },
  { id: 'deger', baslik: 'Paket değer tablosu' },
  { id: 'kapsam', baslik: 'Paket kapsamı' },
  { id: 'ek-moduller', baslik: 'Paket dışı ek modüller' },
  { id: 'oz', baslik: 'Öneri özeti' },
  { id: 'bugun', baslik: 'Bugünkü fiyat planları' },
  { id: 'elestiri', baslik: 'Bugünkü planların sorunları' },
  { id: 'deneme', baslik: 'Deneme ve ödeme duvarı' },
  { id: 'kararlar', baslik: 'Karar bekleyen sorular' },
  { id: 'kaynaklar', baslik: 'Kaynaklar' },
];

/** Tek başına duran kaynak bağlantısı (kaynak listesi): dokunma hedefi en az 44 px. */
function KaynakBaglantisi({ k }: { k: Kaynak }) {
  return (
    <span className="pz-kaynak">
      <a href={k.url} target="_blank" rel="noopener noreferrer" data-yalin="kunye">
        {k.ad}
      </a>
      {k.ikincil ? (
        <span className="chip pz-cip" data-ton="ikincil">
          İkincil kaynak
        </span>
      ) : null}
    </span>
  );
}

/** Cümlenin sonundaki kaynak: düzyazı içindeki bağlantıdır. */
function SatirIciKaynak({ kaynaklar }: { kaynaklar: Kaynak[] }) {
  if (!kaynaklar.length) return null;
  return (
    <>
      {' '}
      {kaynaklar.length > 1 ? 'Kaynaklar: ' : 'Kaynak: '}
      {kaynaklar.map((k, i) => (
        <Fragment key={k.url}>
          {i === 0 ? null : i === kaynaklar.length - 1 ? ' ve ' : ', '}
          <a className="text-link" href={k.url} target="_blank" rel="noopener noreferrer" data-yalin="kunye">
            {k.ad}
          </a>
          {k.ikincil ? ' (ikincil kaynak)' : null}
        </Fragment>
      ))}
      .
    </>
  );
}

function Notlar({ notlar }: { notlar: string[] }) {
  return (
    <div className="pz-notlar">
      <IconInfoCircle className="pz-simge" size={20} stroke={1.75} aria-hidden="true" />
      <div className="pz-notlar-metin">
        {notlar.map((n) => (
          <p key={n}>{n}</p>
        ))}
      </div>
    </div>
  );
}

/** Kapsam hücresi: değer ve bugüne göre durumu. Durum hapı nötrdür, metni durumu söyler. */
function Hucre({ s, p }: { s: KapsamSatiri; p: OneriPaketId }) {
  const h = s.hucre[p];
  return (
    <span className="pz-hucre">
      <span>{h.deger}</span>
      {h.durum === 'ayni' ? null : (
        <span className="chip pz-cip" data-durum={h.durum}>
          {DURUM_ADI[h.durum]}
        </span>
      )}
    </span>
  );
}
const hucreMetni = (s: KapsamSatiri, p: OneriPaketId) => {
  const h = s.hucre[p];
  return h.durum === 'ayni' ? h.deger : `${h.deger} (${DURUM_ADI[h.durum]})`;
};

/* ---------- Önerilen paketler ve paket değer tablosu (sözleşme: docs/fiyat-tablosu-sozlesmesi.md) ---------- */

/** Öne çıkan paket: ortadaki Platinium (merkez sahne etkisi, `SUNUM_ILKELERI`). */
const ONE_CIKAN: UcretliPaketId = 'pro';
const SATIRLAR = new Map(DEGER_SATIRLARI.map((s) => [s.id, s]));
const oneriPaketi = (id: OneriPaketId) => ONERI_PAKETLERI.find((p) => p.id === id)!;
const HAZIRLIKLAR = Object.keys(DEGER_HAZIRLIK_ADI) as DegerHazirlik[];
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
        <p className="pz-baslangic-baslik">{BASLANGIC.baslik}</p>
        <p className="pz-baslangic-metin">{BASLANGIC.metin}</p>
        <ul className="pz-baslangic-maddeler" aria-label={`${p.ad} pakette olanlar`}>
          {p.maddeler.map((m) => (
            <li key={m}>
              <IconCheck size={18} stroke={2} aria-hidden="true" />
              <span>{m}</span>
            </li>
          ))}
        </ul>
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
        {one ? (
          <span className="chip pz-cip pz-one-cip">
            <IconStarFilled size={16} aria-hidden="true" />
            Önerimiz
          </span>
        ) : null}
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
const DEGER_SUTUNLARI: Column<DegerSatiri>[] = [
  {
    key: 'ad',
    header: 'Değer',
    rowHeader: true,
    sticky: true,
    editor: true,
    minWidth: '12rem',
    text: (s) => s.ad,
    render: (s) => (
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
      <Notlar notlar={[DEGER_TABLOSU_NOTU]} />
      <div className="pz-lejantlar">
        <div className="pz-lejant-blok">
          <p className="pz-lejant-baslik">Hazırlık</p>
          <ul className="pz-lejant pz-hazirlik-lejanti" aria-label="Hazırlık etiketleri">
            {HAZIRLIKLAR.map((h) => (
              <li key={h}>
                <HazirlikCipi h={h} />
                <span>{DEGER_HAZIRLIK_TANIMI[h]}</span>
              </li>
            ))}
          </ul>
        </div>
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
          <div key={g.id} className="pz-deger-grup" id={`deger-grup-${g.id}`}>
            {/* Başlık satırı: grup adı (tablonun başlığı, görünür kopya), söz ve Kotler düzeyi ipucu. Tablonun kendi başlığı
                ekran okuyucu içindir ve görünmez (pazar.css). */}
            <div className="pz-deger-grup-ust">
              <p className="pz-deger-grup-ad" aria-hidden="true">
                {g.ad}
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
              title={g.ad}
              columns={[
                ...DEGER_SUTUNLARI,
                // Kapalı kaydın özeti satırın hazırlığıdır. Paket hücreleri ipucu düğmesi taşıdığı için yalnız paneldedir.
                { key: 'durum', header: 'Durum', summary: true, minWidth: '8rem', render: (s) => <HazirlikCipi h={s.hazirlik} />, text: (s) => DEGER_HAZIRLIK_ADI[s.hazirlik] },
              ] satisfies Column<DegerSatiri>[]}
              rows={g.satirlar}
              rowKey={(s) => s.id}
            />
          </div>
        ))}
      </div>
      <h3 className="pz-ilkeler-baslik">Tablonun dayandığı sunum ilkeleri</h3>
      <ul className="pz-ilkeler">
        {SUNUM_ILKELERI.map((i) => (
          <li key={i.id} className="pz-ilke" id={`ilke-${i.id}`}>
            <p className="pz-ilke-ad">{i.ad}</p>
            <p className="pz-ilke-yazar">{i.yazar}</p>
            <p className="pz-ilke-metin">{i.uygulama}</p>
          </li>
        ))}
      </ul>
    </>
  );
}

function Icerik() {
  return (
    <>
      <PageHeader
        title="Fiyatlandırma"
        purpose="Bugünkü satıcı paketlerini eleştirir. Paketlerin fiyatlarını, kapsamlarını ve ek modülleri önerir."
        meta={[
          { label: 'Bugünkü paketler', value: `istoc.com, ${OKUNDU}` },
          { label: 'Durum', value: 'Öneri, karar bekliyor' },
        ]}
      />
      <div className="pz-sayfa">
        <Section
          id="paketler"
          index={1}
          title={BOLUMLER[0].baslik}
          desc={`Öneri üç ücretli paket kurar. ${paketAdi('standart')} ve ${paketAdi('pro')} paketlerinin fiyatı sitenin fiyat tablosuyla aynıdır. Ücretsiz paket karşılaştırmaya girmez, giriş kapısıdır. Bu paket 13 Kasım 2026 Cuma günü kararlaştırıldı.`}
        >
          <Baslangic />
          <ul className="pz-paketler" data-sayi={UCRETLI_PAKETLER.length}>
            {UCRETLI_PAKETLER.map((id) => (
              <PaketKartiOgesi key={id} id={id} />
            ))}
          </ul>
          <p className="pz-not">{FIYAT_TABLOSU_NOTU}</p>
        </Section>

        <Section
          id="deger"
          index={2}
          title={BOLUMLER[1].baslik}
          desc={`Bu tablo üç ücretli paketin satıcıya verdiği değeri ${DEGER_GRUPLARI.length} başlıkta karşılaştırır. Değer yalnız yazılımdan gelmez. Ekibimizin hizmeti, iş akışı, güvence ve topluluk da pakete girer. Satır adının ya da ipuçlu hücrenin üzerine gelince veya basınca nedeni açılır.`}
        >
          <DegerTablosu />
        </Section>

        <Section id="kapsam" index={3} title={BOLUMLER[2].baslik} desc={KAPSAM_NOTU}>
          <Notlar notlar={[KOTA_NOTU]} />
          <ul className="pz-lejant" aria-label="Hücre etiketleri">
            {(['degisti', 'yeni', 'planlanan', 'vizyon'] as const).map((d) => (
              <li key={d}>
                <span className="chip pz-cip" data-durum={d}>
                  {DURUM_ADI[d]}
                </span>
                {d === 'degisti' ? 'Bugünkü pakettekinden farklı' : d === 'yeni' ? 'Bugün hiçbir pakette yok' : d === 'planlanan' ? 'Gelir modellerinde planlı' : 'Henüz planda yok'}
              </li>
            ))}
          </ul>
          <div className="pz-kapsam">
            {KAPSAM.map((g) => (
              <DataTable
              key={g.id}
              id={`kapsam-${g.id}`}
              title={g.ad}
              columns={[
                { key: 'ad', header: 'Özellik', rowHeader: true, minWidth: '12rem', render: (s) => s.ad, text: (s) => s.ad },
                ...ONERI_PAKETLERI.map(
                  (p): Column<KapsamSatiri> => ({
                    key: p.id,
                    header: p.ad,
                    minWidth: '9rem',
                    summary: p.id === 'standart',
                    render: (s) => <Hucre s={s} p={p.id} />,
                    text: (s) => hucreMetni(s, p.id),
                  }),
                ),
              ] satisfies Column<KapsamSatiri>[]}
              rows={g.satirlar}
              rowKey={(s) => s.id}
            />
            ))}
          </div>
        </Section>

        <Section id="ek-moduller" index={4} title={BOLUMLER[3].baslik} desc={MODUL_KURALI}>
          <ul className="pz-moduller">
            {EK_MODULLER.map((m) => (
              <li key={m.id} className="pz-modul" id={`modul-${m.id}`}>
                <div className="pz-modul-ust">
                  <h3 className="pz-modul-ad">{m.ad}</h3>
                  <span className="chip pz-cip">{HAZIRLIK_ADI[m.model.hazirlik]}</span>
                </div>
                <p className="pz-modul-verir">{m.verir}</p>
                <dl className="pz-modul-bilgi">
                  <div>
                    <dt>Fiyat birimi</dt>
                    <dd>{m.birim}</dd>
                  </div>
                  <div>
                    <dt>Eklenebildiği paketler</dt>
                    <dd>{m.paketler}</dd>
                  </div>
                  <div>
                    <dt>Örnek hesap</dt>
                    <dd>{m.model.ornek}</dd>
                  </div>
                </dl>
                {m.ornekler.length ? (
                  <ul className="pz-ornekler" aria-label={`${m.ad} için küresel örnekler`}>
                    {m.ornekler.map((o) => (
                      <li key={o.platform + o.metin} className="pz-ornek">
                        <p className="pz-ornek-platform">{o.platform}</p>
                        <p className="pz-ornek-metin">
                          {o.metin}
                          <SatirIciKaynak kaynaklar={o.kaynaklar} />
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : null}
                <a className="text-link pz-modul-bag" href={href(`/gelir-modelleri/#model-${m.model.id}`)}>
                  {m.model.ad} için gelir modeli kartı
                </a>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="oz" index={5} title={BOLUMLER[4].baslik} desc="Önerinin özü ve bugünkü durumla farkı. Ayrıntılar aşağıdaki bölümlerdedir.">
        <div className="pz-giris" data-edge="top">
          <div className="pz-giris-blok">
            <p className="pz-etiket">{ONERI.etiket}</p>
            <p className="pz-iddia">{ONERI.baslik}</p>
            <p className="pz-acilis">{ONERI.metin}</p>
          </div>
          <div className="pz-giris-blok">
            <p className="pz-etiket">Bugün ve öneri</p>
            <ul className="pz-degisimler" aria-label="Bugünkü durum ve öneri">
              {DEGISIMLER.map((d) => (
                <li key={d.id} className="pz-degisim">
                  <p className="pz-degisim-ad">{d.ad}</p>
                  <dl className="pz-degisim-satir">
                    <div>
                      <dt>Bugün</dt>
                      <dd className="pz-degisim-bugun">{d.bugun}</dd>
                    </div>
                    <div>
                      <dt>Öneri</dt>
                      <dd className="pz-degisim-oneri">{d.oneri}</dd>
                    </div>
                  </dl>
                </li>
              ))}
            </ul>
          </div>
          <p className="pz-kaynak-satiri">{SAYFA_NOTU}</p>
        </div>
        </Section>


        <Section id="bugun" index={6} title={BOLUMLER[5].baslik} desc={`Bu tablo istoc.com satıcı paketlerinden ${OKUNDU} günü okundu.`}>
          <DataTable
            id="bugunku-tablo"
            title="istoc.com fiyat planları bugün"
            columns={[
              { key: 'ad', header: 'Paket', rowHeader: true, minWidth: '8rem', render: (r) => r.ad, text: (r) => r.ad },
              { key: 'aylik', header: 'Aylık ücret', summary: true, minWidth: '8rem', render: (r) => r.aylik, text: (r) => r.aylik },
              { key: 'yillik', header: 'Yıllık peşin', minWidth: '8rem', render: (r) => r.yillik },
              { key: 'tl', header: 'Aylık ücretin ₺ karşılığı', minWidth: '10rem', render: (r) => r.tl },
              { key: 'urun', header: 'Aynı anda yayında ürün', minWidth: '9rem', render: (r) => r.urun },
              { key: 'yanit', header: 'Teklif isteğine yanıt', minWidth: '10rem', render: (r) => r.yanit },
            ] satisfies Column<BugunkuSatir>[]}
            rows={BUGUNKU_SATIRLAR}
            rowKey={(r) => r.id}
            altNot={TL_NOTU}
          />
          <p className="pz-not">
            Bütün özellikler{' '}
            <a className="text-link" href={href('/services/#karsilastirma')}>
              Hizmetler sayfasındaki paket karşılaştırmasında
            </a>{' '}
            yer alır.
          </p>
        </Section>

        <Section
          id="elestiri"
          index={7}
          title={BOLUMLER[6].baslik}
          desc={`Bugünkü fiyat planlarında ${ELESTIRILER.length} sorun var. Sorunlar önem sırasıyla yazıldı. Her sorunun altında bugünkü durum, sorunun neden önemli olduğu ve öneri yer alır.`}
        >
          <ol className="pz-elestiriler">
            {ELESTIRILER.map((e) => (
              <li key={e.id} className="pz-elestiri" id={`elestiri-${e.id}`}>
                <h3 className="pz-elestiri-ad">{e.baslik}</h3>
                <dl className="pz-elestiri-alanlar">
                  <div className="pz-alan">
                    <dt>Bugün</dt>
                    <dd>
                      <p>
                        {e.gozlem}
                        <SatirIciKaynak kaynaklar={e.gozlemKaynaklari} />
                      </p>
                    </dd>
                  </div>
                  <div className="pz-alan">
                    <dt>Neden önemli</dt>
                    <dd>
                      <p>
                        {e.neden}
                        <SatirIciKaynak kaynaklar={e.kaynaklar} />
                      </p>
                    </dd>
                  </div>
                  <div className="pz-alan" data-ton="oneri" data-edge="start">
                    <dt>Öneri</dt>
                    <dd>
                      <p>{e.oneri}</p>
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="deneme" index={8} title={BOLUMLER[7].baslik} desc={DENEME_ONERI.giris}>
          <div className="pz-yollar">
            <div className="pz-yol">
              <h3 className="pz-yol-ad">Bugün</h3>
              <ol className="pz-adimlar">
                {DENEME_BUGUN.map((a) => (
                  <li key={a.ad} className="pz-adim" data-ucret={a.ucret}>
                    <div className="pz-adim-govde">
                      <div className="pz-adim-ust">
                        <p className="pz-adim-ad">{a.ad}</p>
                        <span className="chip pz-cip" data-ton={a.ucret}>
                          {a.ucret === 'ucretsiz' ? 'Ücretsiz' : 'Ücretli'}
                        </span>
                      </div>
                      <p className="pz-adim-metin">{a.metin}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="pz-yol">
              <h3 className="pz-yol-ad">Öneri</h3>
              <ol className="pz-adimlar">
                {DENEME_ONERI.adimlar.map((a) => (
                  <li key={a.ad} className="pz-adim" data-ucret={a.ucret}>
                    <div className="pz-adim-govde">
                      <div className="pz-adim-ust">
                        <p className="pz-adim-ad">{a.ad}</p>
                        <span className="chip pz-cip" data-ton={a.ucret}>
                          {a.ucret === 'ucretsiz' ? 'Ücretsiz' : 'Ücretli'}
                        </span>
                      </div>
                      <p className="pz-adim-metin">{a.metin}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
          <aside className="pz-cikarim" data-edge="start" aria-label="Deneme önerisinin kuralı">
            <p className="pz-cikarim-ad">
              <IconDoor size={16} stroke={2} aria-hidden="true" /> Kural
            </p>
            <p className="pz-cikarim-metin">{DENEME_ONERI.kural}</p>
          </aside>
          <ul className="pz-kartlar" aria-label="Deneme ve ücretsiz paket üzerine kanıtlar">
            {DENEME_KANITLARI.map((k) => (
              <li key={k.id} className="pz-kart">
                <h3 className="pz-kart-ad">{k.ad}</h3>
                <p className="pz-kart-ozet">
                  {k.metin}
                  <SatirIciKaynak kaynaklar={k.kaynaklar} />
                </p>
              </li>
            ))}
          </ul>
        </Section>

        <Section id="kararlar" index={9} title={BOLUMLER[8].baslik} desc="Öneri uygulanmadan önce bu soruların cevabı gerekir. Her sorunun yanında bu sayfanın önerisi yazar.">
          <ol className="pz-kurallar" aria-label="Karar bekleyen sorular">
            {KARARLAR.map((k) => (
              <li key={k.id} className="pz-kural" id={`karar-${k.id}`}>
                <div>
                  <h3 className="pz-kural-ad">{k.soru}</h3>
                  <p className="pz-kural-metin">{k.oneri}</p>
                </div>
              </li>
            ))}
          </ol>
          <ul className="pz-ilgili" aria-label="İlgili sayfalar">
            <li>
              <a href={href('/services/')}>
                <span className="pz-ilgili-ad">Hizmetler</span>
                <span className="pz-ilgili-metin">Bugün neyin ücretsiz, neyin ücretli olduğunu paket paket gösterir.</span>
              </a>
            </li>
            <li>
              <a href={href('/gelir-modelleri/')}>
                <span className="pz-ilgili-ad">Gelir modelleri</span>
                <span className="pz-ilgili-metin">Ek modüllerin nasıl gelir getireceğini ve hazırlık durumunu anlatır.</span>
              </a>
            </li>
            <li>
              <a href={href('/kuresel-pazaryerleri/')}>
                <span className="pz-ilgili-ad">Küresel B2B pazaryerleri</span>
                <span className="pz-ilgili-metin">Önerinin dayandığı araştırmayı ve ödeme duvarı kuralını gösterir.</span>
              </a>
            </li>
          </ul>
        </Section>

        <Section
          id="kaynaklar"
          index={10}
          title={BOLUMLER[9].baslik}
          desc="Bu sayfadaki fiyatlar 12 Kasım 2026 Perşembe günü aşağıdaki sayfalardan okundu. Fiyatlar okunduğu güne aittir ve değişebilir."
        >
          <ul className="pz-kaynaklar">
            {KAYNAK_GRUPLARI.map((g) => (
              <li key={g.ad}>
                <p className="pz-kaynaklar-platform">{g.ad}</p>
                {g.kaynaklar.map((k) => (
                  <KaynakBaglantisi key={k.url} k={k} />
                ))}
              </li>
            ))}
          </ul>
        </Section>
      </div>
    </>
  );
}

export function FiyatlandirmaPage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname}>
      <Icerik />
    </AppFrame>
  );
}
