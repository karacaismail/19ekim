import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { Accordion } from '@mantine/core';
import { Choice, Section } from '../components/ui';
import { PersonaSyncStatus } from '../components/PersonaSyncStatus';
import { ParcaDurumu } from '../components/ParcaDurumu';
import { Sec } from '../components/sadeKit';
import { rehberKosulListesi, seciliKosul } from '../data/kosullar';
import { SEVIYE_ADI, type Marka, type RolId, type Seviye } from '../data/satisOrtakligi';
import type { AkisOlustur, AkisYaniti } from '../data/politikaAkislari/types';
import { akisGorunumu, olasiSonrakiler, sonucSatiri, sorumluCumlesi } from '../data/politikaAkislari/motor';
import { usePersonaAyar } from '../lib/personaStore';
import { useKazancPlani } from '../components/KazancPlaniBolumu';
import { planliAyar } from '../data/kazancPlani';
import { useMotionMs } from '../lib/motion';
import { acilacakBolum, acilacakBolumuSil, useParca } from '../lib/parcaYukleme';
import { acikAd } from '../data/politikalar/terimler';
import '../styles/politikalar.css';

type AyrintiProps = ComponentProps<typeof import('./PolitikaAkisAyrinti').default>;
const ayrintiYukle = () => import('./PolitikaAkisAyrinti').then((m) => m.default);
// Ayrıntı parçası gelmezse adımlar korunur. Yeniden deneme de olmazsa sayfa açık bölümle yeniden açılır (`useParca`).
function Ayrinti(props: AyrintiProps) {
  const { deger: Component, durum, yenidenDene } = useParca(ayrintiYukle, 'ayrinti', { proje: props.proje, rol: props.rol, bolum: props.bolum });
  return Component ? <Component {...props} /> : <ParcaDurumu durum={durum} yenidenDene={yenidenDene} />;
}
const EK_ADI = { kitle: 'Hedef kitleyi ve ilk mesajı görün', kazanc: 'Hesabı ve ödeme koşullarını görün', anlasma: 'Anlaşmada yazılacakları görün', sinir: 'Yetkinizin sınırlarını görün', plan: 'İş planını görün' };

export function PolitikaAkisi({ proje, rol, olustur }: { proje: Marka; rol: RolId; olustur: AkisOlustur }) {
  const { ayar: ortakAyar, guncelle, sync, store, hazir, inputError } = usePersonaAyar(proje);
  // Kâğıttaki kazanç planı (16 Kasım 2026) oranları, maaşı ve kotayı belirler. Ortak kayıttaki eski oranlar burada kullanılmaz.
  const { plan } = useKazancPlani(proje);
  const ayar = useMemo(() => planliAyar(ortakAyar, plan), [ortakAyar, plan]);
  const akis = useMemo(() => olustur(ayar), [ayar, olustur]);
  const kimlik = useId();
  // Yalnız akışın yapısı değişince ilerleme sıfırlanır. Kur gibi metindeki sayıyı değiştiren alan ilerlemeyi silmez.
  const fingerprint = useMemo(() => JSON.stringify([akis.ilk, akis.adimlar.map((a) => [a.id, a.secenekler.map((s) => [s.id, s.tur, s.tur === 'devam' ? s.sonraki : ''])])]), [akis]);
  const cacheKey = `turksab-rehber-adim-v1-${proje}-${rol}`;
  const [record, setRecord] = useState<{ fingerprint: string; answers: AkisYaniti[] }>({ fingerprint, answers: [] });
  const [notice, setNotice] = useState('');
  // Ayrıntı yüklenemediği için sayfa yeniden açıldıysa aynı bölüm açık gelir (`useParca`).
  const [acilacak] = useState(() => acilacakBolum(proje, rol));
  const [full, setFull] = useState<string | null>(() => window.location.hash || acilacak === 'full' ? 'belge' : null);
  const [detail, setDetail] = useState<string | null>(() => acilacak && acilacak !== 'full' && acilacak !== 'bosluk' ? 'ek' : null);
  const [bosluk, setBosluk] = useState<string | null>(() => acilacak === 'bosluk' ? 'bosluk' : null);
  useEffect(() => { if (acilacak) acilacakBolumuSil(); }, [acilacak]);
  const focusNext = useRef(false);
  const restored = useRef(false);
  const heading = useRef<HTMLHeadingElement>(null);
  const resultHeading = useRef<HTMLHeadingElement>(null);
  const motion = useMotionMs('--motion-duration-base');
  const gorunum = akisGorunumu(akis, record.fingerprint === fingerprint ? record.answers : []);
  const { etkin, gecmis, sonuc } = gorunum;
  // Bekleme veya bitiş yanıtında ileriki adımlar gösterilmez. Okur önce koşulun değişmesini bekler.
  const sonrakiler = sonuc ? [] : olasiSonrakiler(akis, etkin, gecmis.map((g) => g.adim.id));
  useEffect(() => {
    if (!hazir) return;
    if (restored.current) {
      if (record.fingerprint === fingerprint) return;
      if (record.answers.length) setNotice('Koşullar değişti. İş sırasını yeniden kontrol edin.');
      setRecord({ fingerprint, answers: [] }); setDetail(null);
      try { localStorage.removeItem(cacheKey); sessionStorage.removeItem(cacheKey); } catch { /* Bellekte sıfırlandı. */ }
      return;
    }
    restored.current = true;
    let answers: AkisYaniti[] = [];
    try {
      // İlerleme bu cihazda saklanır. Eski sürümün sekme kaydı da okunur.
      const cached: unknown = JSON.parse(localStorage.getItem(cacheKey) ?? sessionStorage.getItem(cacheKey) ?? 'null');
      if (cached && typeof cached === 'object' && 'fingerprint' in cached && cached.fingerprint === fingerprint && 'answers' in cached && Array.isArray(cached.answers)) {
        answers = akisGorunumu(akis, cached.answers.filter((a): a is AkisYaniti => a && typeof a.adim === 'string' && typeof a.secenek === 'string')).yanitlar;
      }
    } catch { /* Kayıt yoksa ilk adım açılır. */ }
    setRecord({ fingerprint, answers });
  }, [hazir, cacheKey, fingerprint, akis, record]);
  useLayoutEffect(() => { if (focusNext.current) { (resultHeading.current ?? heading.current)?.focus(); focusNext.current = false; } }, [record]);
  function yanitla(answers: AkisYaniti[]) {
    const next = { fingerprint, answers };
    focusNext.current = true; setRecord(next); setDetail(null); setNotice('');
    try { localStorage.setItem(cacheKey, JSON.stringify(next)); } catch {
      // Sekme kaydı da okunur. Ayrıntı yüklenemeyip sayfa yeniden açılırsa yanıtlar buradan gelir.
      try { sessionStorage.setItem(cacheKey, JSON.stringify(next)); } catch { /* Yanıtlar yalnız bellekte kalır. */ }
      setNotice('Adımlar yalnız bu sekmede tutuluyor. Tarayıcı kaydı yapılamadı.');
    }
  }
  const seviyeKey = rol === 'oncu' ? 'oncuSeviye' : rol === 'cozum' ? 'cozumSeviye' : rol === 'elci' ? 'elciSeviye' : null;
  const katkili = seciliKosul(ayar, rol).id === 'ana' && seviyeKey && !(rol === 'cozum' && proje === 'segika');
  const accordionClasses = { item: 'pol-ayrinti', control: 'pol-ac', label: 'pol-ac-etiket', chevron: 'pol-ok', content: 'pol-panel' };
  return <div className="pol-yol" data-proje={proje} data-rol={rol}><Section id="rehber-akisi" title={akis.baslik}>
    {notice && <p className="pol-yol-not" role="status">{notice}</p>}
    <ol className="pol-zaman" aria-label="İş sırası">
      {gecmis.map(({ adim, yanit }, index) => <li key={adim.id} className="pol-zaman-gecmis" data-akis-gecmis>
        <span className="pol-zaman-sayi" aria-hidden="true">{index + 1}</span>
        <div className="pol-gecmis-icerik"><div><h3>{adim.ad}</h3><p>{yanit.metin}</p></div>
          <button type="button" className="pol-yol-link" aria-label={`${adim.ad} yanıtını değiştir`} onClick={() => yanitla(gorunum.yanitlar.slice(0, index))}>Yanıtı değiştir</button>
        </div>
      </li>)}
      <li className="pol-zaman-etkin" data-akis-etkin data-step={etkin.id}>
        <span className="pol-zaman-sayi" aria-hidden="true">{gecmis.length + 1}</span>
        <div className="pol-yapilacak">
          <div className="pol-adim-basligi">
            <p className="pol-yol-ust">{sonuc ? 'Yanıtınızı değerlendirin' : 'Sıradaki karar'}</p>
            <h3 className="pol-etkin-baslik" ref={heading} tabIndex={-1}>{etkin.ad}</h3>
          </div>
          {etkin.dikkat && <p className="pol-yol-not">{etkin.dikkat}</p>}
          <div className="pol-adim-duzeni">
            <div className="pol-is-aciklamasi">
              <h4>Bu adımda yapılacaklar</h4>
              <p className="pol-sorumlu">{sorumluCumlesi(etkin.sorumlu)}</p>
              {/* Kullanıcı kararı 17 Kasım 2026: kelime açıklamaları yapılacak işlerden ayrı bölümde durur. */}
              {etkin.terimler?.length ? <section className="pol-terimler" aria-labelledby={`${kimlik}-terimler`}>
                <h5 id={`${kimlik}-terimler`}>Bu adımdaki kelimeler</h5>
                <ul>{etkin.terimler.map((t) => <li key={t}>{t}</li>)}</ul>
              </section> : null}
              <ol className="pol-yap">{etkin.yap.map((line) => <li key={line}>{line}</li>)}</ol>
              {etkin.ek && <Accordion key={etkin.id} value={detail} onChange={setDetail} classNames={accordionClasses} transitionDuration={motion}>
                <Accordion.Item value="ek"><Accordion.Control>{EK_ADI[etkin.ek]}</Accordion.Control>
                  <Accordion.Panel {...({ transitionTimingFunction: 'var(--motion-ease-standard)' } as object)}>
                    {detail && <Ayrinti proje={proje} rol={rol} ayar={ayar} bolum={etkin.ek} />}
                  </Accordion.Panel>
                </Accordion.Item>
              </Accordion>}
            </div>
            <div className="pol-karar-alani">
              {/* Kullanıcı kararı 17 Kasım 2026: kutuların üstünde kısa açıklama, her kutunun altında seçimin sonucu vardır. */}
              <fieldset className="pol-karar" aria-describedby={`${kimlik}-aciklama`}><legend>{etkin.soru}</legend>
                <p className="pol-karar-aciklama" id={`${kimlik}-aciklama`}>Ne olduğunu seçin. Sayfa size sonraki adımı gösterir.</p>
                <ul className="pol-yanitlar">
                  {etkin.secenekler.map((s) => <li key={s.id} className="pol-yanit-satiri">
                    <button type="button" className="pol-yanit" aria-pressed={sonuc?.id === s.id} aria-describedby={`${kimlik}-${s.id}`}
                      onClick={() => yanitla([...gorunum.yanitlar.slice(0, gecmis.length), { adim: etkin.id, secenek: s.id }])}>{s.metin}</button>
                    <p className="pol-yanit-sonucu" id={`${kimlik}-${s.id}`}>{sonucSatiri(s, akis)}</p>
                  </li>)}
                </ul>
              </fieldset>
              {sonuc && <div className="pol-sonuc" data-akis-sonuc={sonuc.tur} role="status">
                <h4 className="pol-sonuc-baslik" ref={resultHeading} tabIndex={-1}>{sonuc.sonuc.baslik}</h4>{sonuc.sonuc.metin.map((line) => <p key={line}>{line}</p>)}
                {sonuc.tur === 'bekle' && <p>Koşul değişince bu soruyu yeniden yanıtlayın.</p>}
              </div>}
            </div>
          </div>
        </div>
      </li>
      {sonrakiler.length > 0 && <li className="pol-zaman-sonraki" data-akis-sonraki>
        <span className="pol-zaman-sayi" aria-hidden="true" />
        <div>
          <p className="pol-yol-ust">Sonraki olası adımlar</p>
          <ol className="pol-sonraki-liste" start={gecmis.length + 2}>{sonrakiler.map((a) => <li key={a.id}>{a.ad}</li>)}</ol>
          <p className="pol-yol-aciklama">Yanıtınız bu sırayı değiştirebilir.</p>
        </div>
      </li>}
    </ol>
    <p className="pol-yol-aciklama">Adımlarda verdiğiniz yanıtlar yalnız bu cihazda kalır. Bu yanıtlar müşteri kaydı açmaz. İmza yerine de geçmez.</p>
    <div className="pol-rehber-ekleri">
      <Accordion classNames={accordionClasses} transitionDuration={motion}>
        <Accordion.Item value="ayar"><Accordion.Control>Görevi ve çalışma koşullarını görün</Accordion.Control>
          <Accordion.Panel {...({ transitionTimingFunction: 'var(--motion-ease-standard)' } as object)}>
            <p>{akis.ozet}</p><p>{akis.hedef}</p>
            <p>Aşağıdaki seçimler bu cihazda kalmaz. “Satış ortaklığı programı” sayfasını ve bu rehberi açan herkes yeni değeri görür.</p>
            <p>Seçim iş sırasını değiştirirse önceki adım yanıtları sıfırlanır.</p>
            <Sec label="Hangi programla çalışırsınız?" value={seciliKosul(ayar, rol).id} options={rehberKosulListesi(ayar, rol).map((k) => ({ id: k.id, name: acikAd(k.ad) }))}
              onChange={(id) => guncelle({ kosul: { ...ayar.kosul, [rol]: id } })} />
            {katkili && <Choice<Seviye> label="Satışta katkınız" value={ayar[seviyeKey]} options={(['A', 'C'] as Seviye[]).map((id) => ({ id, name: SEVIYE_ADI[id].replace('Demo da', 'Ürün gösterimi de') }))}
              onChange={(value) => guncelle({ [seviyeKey]: value })} />}
            {/* Kullanıcı kararı 20 Kasım 2026 Cuma: iStoc mevcut müşteri sekmesinde kazanç planı yoktur. */}
            {(rol !== 'tavsiye' || proje === 'segika') && <a className="pol-belge-baglanti" href="#kazanc-plani">Kazanç planının değerlerini görün</a>}
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      <Accordion value={bosluk} onChange={setBosluk} classNames={accordionClasses} transitionDuration={motion}>
        <Accordion.Item value="bosluk"><Accordion.Control>Açık konuları, riskleri ve fırsatları görün</Accordion.Control>
          <Accordion.Panel {...({ transitionTimingFunction: 'var(--motion-ease-standard)' } as object)}>
            {bosluk && <Ayrinti proje={proje} rol={rol} ayar={ayar} bolum="bosluk" />}
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
      <PersonaSyncStatus sync={sync} store={store} inputError={inputError} />
      <Accordion value={full} onChange={setFull} classNames={accordionClasses} transitionDuration={motion}>
        <Accordion.Item value="belge"><Accordion.Control>Bütün çalışma koşullarını açın</Accordion.Control>
          <Accordion.Panel {...({ transitionTimingFunction: 'var(--motion-ease-standard)' } as object)}>
            {full && <Ayrinti proje={proje} rol={rol} ayar={ayar} bolum="full" />}
          </Accordion.Panel>
        </Accordion.Item>
      </Accordion>
    </div>
  </Section></div>;
}
