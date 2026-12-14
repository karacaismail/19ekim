import { IconArrowDown, IconCircleCheck, IconX } from '@tabler/icons-react';
import * as V from '../data/crmMasasi';
import type { CrmProje } from '../data/crmMasasi';
import { KIYAS, KIYAS_NOTU, SOGUK_ARAMA } from '../data/sogukArama';
import { Acilir, Bolum, Pikto } from './crmParcalar';

/*
 * CRM masası rehberinin “Soğuk arama” sekmesi (kullanıcı kararı 14 Aralık 2026 Pazartesi). Rehberin mevcut parçalarını
 * ve CSS sınıflarını kullanır. Yeni stil eklenmedi.
 */
export default function SogukArama({ proje }: { proje: CrmProje }) {
  const s = SOGUK_ARAMA[proje];
  return <div className="crm-ic">
    <Bolum id="sa-akis" soru="Arama nasıl akar?" ikon="telefon" ton="seftali" alt="Bu yedi adım iki öneri setinin birleşimidir. Kendi sözlerinizle söyleyebilirsiniz.">
      <ol className="crm-adimlar">
        {s.akis.map((a, i) => <li key={a.ad} data-ton={V.ton(i)}>
          <p className="crm-adim-baslik"><span>{i + 1}. adım: {a.ad}</span></p>
          <div className="crm-diyalog">
            <p data-kim="siz"><strong>Siz:</strong> {a.soz}</p>
            {a.musteri && <p data-kim="musteri"><strong>Müşteri:</strong> {a.musteri}</p>}
          </div>
        </li>)}
      </ol>
      {s.akisNotu && <p className="crm-not">{s.akisNotu}</p>}
    </Bolum>

    <Bolum id="sa-fomo" soru="Kaçırma korkusunu nasıl kurarım?" ikon="kum" ton="nane" alt="Yalnız gerçek bir olguyla kurun. Müşterinin derdine uyan tek cümleyi seçin.">
      <ul className="crm-kartlar">
        {s.olgular.map((o, i) => <li key={o.olgu} data-ton={V.ton(i + 1)}>
          <p className="crm-kart-ad">{o.olgu}</p>
          <div className="crm-diyalog"><p data-kim="siz"><strong>Siz:</strong> {o.soz}</p></div>
          {o.not && <p className="crm-not">{o.not}</p>}
        </li>)}
      </ul>
      <h3>Bu cümleleri söylemeyin</h3>
      <ul className="crm-sinirlar">{s.soylemeyin.map((x) => <li key={x}><IconX aria-hidden="true" size={20} /><span>{x}</span></li>)}</ul>
    </Bolum>

    <Bolum id="sa-ret" soru="Müşteri “İlgilenmiyorum” derse ne yaparım?" ikon="kulak" ton="lavanta" alt="Tek soru için izin isteyin. Kişi yine “hayır” derse nazikçe kapatın.">
      <ol className="crm-numarali">
        {[
          ['Kişinin sözünü kabul edin.', 'Anlıyorum.'],
          ['Tek soru için izin isteyin.', 'Kapatmadan önce tek bir soru sorabilir miyim?'],
          ['Kişi “evet” derse sorun.', s.retSoru],
          ['Cevaba uyan tek cümleyi söyleyin.', s.retCevap],
          ['Kişi “hayır” derse kapatın.', s.retKapanis],
        ].map(([ne, soz], i) => <li key={ne} data-ton={V.ton(i)}>
          <span className="crm-numara" aria-hidden="true">{i + 1}</span>
          <span><strong>{ne}</strong> “{soz}”</span>
        </li>)}
      </ol>
      <p className="crm-not"><IconArrowDown aria-hidden="true" size={18} /> Kişi “Beni aramayın” derse hemen kapatın. “Talebinizi kaydettim. Sizi bir daha aramayacağız.” deyin ve CRM’e yazın.</p>
    </Bolum>

    <Bolum id="sa-yaklasim" soru="Başka hangi yaklaşımları kullanırım?" ikon="ampul" ton="gok" alt="Her yaklaşımın kısa anlatımı ve örnek cümlesi var.">
      <ul className="crm-kartlar">
        {s.yaklasimlar.map((y, i) => <li key={y.ad} data-ton={V.ton(i + 2)}>
          <p className="crm-kart-ad"><Pikto ikon="parilti" ton={V.ton(i + 2)} /> {y.ad}</p>
          <p>{y.ne}</p>
          <div className="crm-diyalog"><p data-kim="siz"><strong>Siz:</strong> {y.soz}</p></div>
        </li>)}
      </ul>
    </Bolum>

    <Bolum id="sa-durum" soru="Hangi durumda ne derim?" ikon="soru" ton="limon" alt="On bir durum var. Her durumda bir ideal metin ve iki alternatif var.">
      {s.durumlar.map((d) => <Acilir key={d.ad} baslik={d.ad}>
        <ul className="crm-itirazlar">
          <li><p data-kim="siz"><strong>İdeal:</strong> {d.ideal}</p></li>
          <li><p data-kim="musteri"><strong>Alternatif 1:</strong> {d.alt[0]}</p></li>
          <li><p data-kim="musteri"><strong>Alternatif 2:</strong> {d.alt[1]}</p></li>
        </ul>
        {d.not && <p className="crm-not">{d.not}</p>}
      </Acilir>)}
    </Bolum>

    <Bolum id="sa-ekle" soru="Aramaya ne eklerim?" ikon="liste" ton="pembe" alt="Bu yedi iş aramayı kısa ve güvenilir yapar.">
      <ol className="crm-numarali">{s.eklenecekler.map((x, i) => <li key={x.ad} data-ton={V.ton(i)}>
        <span className="crm-numara" aria-hidden="true">{i + 1}</span>
        <span><strong>{x.ad}.</strong> {x.ne}</span>
      </li>)}</ol>
    </Bolum>

    <Bolum id="sa-kiyas" soru="Opus ve Codex setlerinden hangisi daha iyi?" ikon="kupa" ton="seftali" alt="İki set ayrı yazıldı. Her konuda daha iyi olan seçildi.">
      <ul className="crm-kartlar">
        {KIYAS.map((k, i) => <li key={k.konu} data-ton={V.ton(i)}>
          <p className="crm-kart-ad">{k.konu}</p>
          <p><strong>Opus:</strong> {k.opus}</p>
          <p><strong>Codex:</strong> {k.codex}</p>
          <p className="crm-not"><IconCircleCheck aria-hidden="true" size={18} /> {k.karar}</p>
        </li>)}
      </ul>
      <h3>Açık noktalar</h3>
      <ul className="crm-tikler">{s.acikNoktalar.map((x) => <li key={x}><IconCircleCheck aria-hidden="true" size={22} /><span>{x}</span></li>)}</ul>
      <p className="crm-not">{KIYAS_NOTU}</p>
    </Bolum>
  </div>;
}
