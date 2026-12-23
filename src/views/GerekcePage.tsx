import { IconDoor } from '@tabler/icons-react';
import { AppFrame } from '../components/AppFrame';
import { PageHeader } from '../components/PageHeader';
import { KaynakBaglantisi, Notlar, SatirIciKaynak } from '../components/pazarKit';
import { BolumDizini, DataTable, Section, type Column } from '../components/ui';
import { HAZIRLIK_ADI } from '../data/gelirModelleri';
import {
  BUGUNKU_SATIRLAR,
  DEGISIMLER,
  DENEME_BUGUN,
  DENEME_KANITLARI,
  DENEME_ONERI,
  ELESTIRILER,
  EK_MODULLER,
  KARARLAR,
  KAYNAK_GRUPLARI,
  KOTA_NOTU,
  MODUL_KURALI,
  ONERI,
  SAYFA_NOTU,
  TL_NOTU,
  type BugunkuSatir,
} from '../data/fiyatlandirma';
import { BULGU_DURUMU_ADI, DENETIM_BULGULARI, DENETIM_NOTU } from '../data/denetimBulgulari';
import { OKUNDU } from '../data/hizmetler';
import { SUNUM_ILKELERI } from '../data/paketDegeri';
import { href } from '../lib/paths';
import '../styles/pazar.css';

/**
 * Fiyatlandırma gerekçesi (kullanıcı isteği 8 Aralık 2026 Salı, adres `/gerekce/`). Fiyatlandırma sayfasında yalnız fiyat
 * tablosu durur. Fiyat tablosuna girmeyen bilgi buradadır: önerinin özü ve bugünle farkı, bugünkü istoc.com fiyat
 * planları, eleştiri, deneme ve ödeme duvarı, ek modüllerin ayrıntısı (örnek hesap, küresel örnekler), tablonun dayandığı
 * sunum ilkeleri, denetim bulguları ve kaynaklar. Sözleşme `docs/fiyat-tablosu-sozlesmesi.md`, stil `src/styles/pazar.css`.
 */

const BOLUMLER = [
  { id: 'bugun', baslik: 'Bugünkü fiyat planları' },
  { id: 'elestiri', baslik: 'Bugünkü planların sorunları' },
  { id: 'deneme', baslik: 'Deneme ve ödeme duvarı' },
  { id: 'ek-moduller', baslik: 'Ek modüllerin ayrıntısı' },
  { id: 'ilkeler', baslik: 'Tablonun dayandığı sunum ilkeleri' },
  { id: 'kararlar', baslik: 'Verilen kararlar' },
  { id: 'denetim', baslik: 'Denetim bulguları' },
  { id: 'kaynaklar', baslik: 'Kaynaklar' },
];

function Icerik() {
  return (
    <>
      <PageHeader
        title="Fiyatlandırma gerekçesi"
        purpose="Fiyat tablosunun neden böyle kurulduğunu anlatır: bugünkü planlar, sorunları, deneme kuralı ve ek modüllerin ayrıntısı."
        meta={[
          { label: 'Bugünkü paketler', value: `istoc.com, ${OKUNDU}` },
          { label: 'Fiyat tablosu', value: 'Fiyatlandırma sayfasında' },
        ]}
      />
      <div className="pz-sayfa">
        <div className="pz-giris" data-edge="top" data-ust-kutu="">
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

        <BolumDizini bolumler={BOLUMLER} />

        <Section id="bugun" index={1} title={BOLUMLER[0].baslik} desc={`Bu tablo istoc.com satıcı paketlerinden ${OKUNDU} günü okundu.`} dizin>
          <Notlar notlar={[KOTA_NOTU]} />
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
          index={2}
          title={BOLUMLER[1].baslik}
          desc={`Bugünkü fiyat planlarında ${ELESTIRILER.length} sorun var. Sorunlar önem sırasıyla yazıldı. Her sorunun altında bugünkü durum, sorunun neden önemli olduğu ve öneri yer alır.`}
          dizin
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

        <Section id="deneme" index={3} title={BOLUMLER[2].baslik} desc={DENEME_ONERI.giris} dizin>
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

        <Section id="ek-moduller" index={4} title={BOLUMLER[3].baslik} desc={`${MODUL_KURALI} Fiyat tablosunda her modülün hangi pakete eklenebildiği yazar. Burada ne verdiği, örnek hesabı ve küresel örnekleri durur.`} dizin>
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

        <Section id="ilkeler" index={5} title={BOLUMLER[4].baslik} desc="Fiyat tablosunun düzeni ve vurguları bu ilkelere dayanır. Her ilkenin yanında tabloya nasıl uygulandığı yazar." dizin>
          <ul className="pz-ilkeler">
            {SUNUM_ILKELERI.map((i) => (
              <li key={i.id} className="pz-ilke" id={`ilke-${i.id}`}>
                <p className="pz-ilke-ad">{i.ad}</p>
                <p className="pz-ilke-yazar">{i.yazar}</p>
                <p className="pz-ilke-metin">{i.uygulama}</p>
              </li>
            ))}
          </ul>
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

        <Section id="kararlar" index={6} title={BOLUMLER[5].baslik} desc="Fiyatlandırma sayfasındaki karar soruları 8 Aralık 2026 Salı günü cevaplandı. Fiyat tablosu bu cevaplara göre güncellendi." dizin>
          <ol className="pz-kurallar" aria-label="Verilen kararlar">
            {KARARLAR.map((k) => (
              <li key={k.id} className="pz-kural" id={`karar-${k.id}`}>
                <div>
                  <h3 className="pz-kural-ad">{k.soru}</h3>
                  <p className="pz-kural-metin">{k.cevap}</p>
                </div>
              </li>
            ))}
          </ol>
        </Section>

        <Section id="denetim" index={7} title={BOLUMLER[6].baslik} desc={DENETIM_NOTU} dizin>
          <ul className="pz-ilkeler pz-bulgular">
            {DENETIM_BULGULARI.map((b) => (
              <li key={b.id} className="pz-ilke" id={`bulgu-${b.id}`} data-durum={b.durum}>
                <p className="pz-ilke-ad">{b.ad}</p>
                <p className="pz-ilke-yazar">{BULGU_DURUMU_ADI[b.durum]}</p>
                <p className="pz-ilke-metin">{b.metin}</p>
              </li>
            ))}
          </ul>
        </Section>

        <Section
          id="kaynaklar"
          index={8}
          title={BOLUMLER[7].baslik}
          desc="Fiyatlandırma ve gerekçe sayfalarındaki fiyatlar 12 Kasım 2026 Perşembe günü aşağıdaki sayfalardan okundu. Fiyatlar okunduğu güne aittir ve değişebilir."
          dizin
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

/** Kullanıcı kararı 23 Aralık 2026 Çarşamba: Fiyatlandırma gerekçesi sayfası giriş istemez. */
export function GerekcePage({ pathname }: { pathname: string }) {
  return (
    <AppFrame pathname={pathname} herkeseAcik>
      <Icerik />
    </AppFrame>
  );
}
