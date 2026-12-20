import { expect, test } from '@playwright/test';
import { DEFAULT_PARAMS, PARAM_GROUPS } from '../src/data/params';
import { DEFAULT_MODEL } from '../src/data/model';
import { paketKararlari, paketler } from '../src/data/gelirModelleri';
import { ASAMALAR, HER_DURUMDA, durumlar, sablonlar } from '../src/data/onboarding';
import { CRM_VERI } from '../src/data/crmMasasi';
import * as v1 from '../src/data/satisOrtakligi';
import * as v2 from '../src/data/satisOrtakligiV2';
import { rehberHesabi } from '../src/data/politikalar/hesap';
import { akisOlustur as oncu } from '../src/data/politikaAkislari/istoc/oncu';
import { akisOlustur as kadrolu } from '../src/data/politikaAkislari/istoc/kadrolu';
import { akisOlustur as cozum } from '../src/data/politikaAkislari/istoc/cozum';
import { akisOlustur as tavsiye } from '../src/data/politikaAkislari/istoc/tavsiye';
import { akisOlustur as elci } from '../src/data/politikaAkislari/istoc/elci';
import istihdam from '../src/data/istihdamV2.json' with { type: 'json' };

/**
 * Yıllık peşin ödeme kuralı (kullanıcı kararı 20 Aralık 2026 Pazar, 18 Aralık 2026 Cuma toplantı notu): yıllık peşin
 * ödeyen satıcı 12 ayın ücretini %15 indirimle öder. Yıllık tutar 12 × 0,85 = 10,2 aylık ücrettir. Eski “10 aylık ücret,
 * 2 ay bedava” kuralı hiçbir metinde kalmaz. Beklenen tutarlar burada elle hesaplanır, sayfadan kopyalanmaz.
 *
 * Kapsam dışı: fiyatlandırma sayfası (paketDegeri.ts, fiyatlandirma.ts), istoc.com’un bugünkü paket görüntüsü
 * (canliPaketler.ts, hizmetler.ts) ve 100 ₺ örnekli affilate modeli. Tavsiye ödülündeki ücretsiz aylar ayrı bir kuraldır.
 */
const ESKI_KURAL = /10 ay(lık)? (ücret|bedel)|10 ayın ücreti|10 ay ücreti|aylık bedeldir|2 ay (bedava|ücretsizdir)|\b3\.990\b|\b5\.990\b|\b3990\b|\b5990\b/i;
const ISTOC_AKISLARI = { oncu, kadrolu, cozum, tavsiye, elci };

test.describe('yıllık peşin ödeme: %15 indirim', () => {
  test.skip(({ browserName }) => browserName !== 'chromium', 'Veri denetimi bir kez çalışır.');

  test('eski ay sayısı parametresi yoktur, yalnız indirim oranı vardır', () => {
    expect(Object.keys(DEFAULT_PARAMS)).not.toContain('annualMonths');
    expect(PARAM_GROUPS.flatMap((g) => g.fields.map((f) => f.key as string))).not.toContain('annualMonths');
    expect(DEFAULT_PARAMS.annualDiscountPct).toBe(15);
  });

  test('yıllık tutarlar 12 ayın %85’idir', () => {
    // 399 € × 55,31 ₺ × 12 × 0,85 = 225.100,638 ₺.
    expect(DEFAULT_MODEL.ANNUAL_TRY).toBeCloseTo(225_100.638, 2);
    const yillik = paketler(DEFAULT_PARAMS).map((p) => p.yillikEur);
    expect(yillik[0]).toBeCloseTo(4_069.8, 6);
    expect(yillik[1]).toBeCloseTo(6_109.8, 6);
    expect(yillik[2]).toBeNull();
    // Satış ortaklığı hesapları da aynı kuralı kullanır: 10,2 aylık bedel.
    expect(v1.VARSAYILAN_AYAR.istocYilAy).toBeCloseTo(10.2, 6);
    expect(v2.VARSAYILAN_AYAR.istocYilAy).toBeCloseTo(10.2, 6);
    expect(v1.yillikFiyat({ ...v1.VARSAYILAN_AYAR, marka: 'istoc' })).toBeCloseTo(225_100.638, 2);
  });

  test('gelir planı ve nakit akışı indirimi yazar', () => {
    const satir = DEFAULT_MODEL.revenue.pricing.find((x) => x.paket === 'Yıllık peşin')!;
    expect(satir.fiyat).toBe('4.069,8 € / yıl');
    expect(satir.note).toContain('%15 indirim');
    expect(DEFAULT_MODEL.revenue.assumptions.join(' ')).toContain('Yıllık peşin ödemede %15 indirim vardır.');
    expect(DEFAULT_MODEL.cashflow.varsayimlar.join(' ')).toContain('Yıllık peşin ödemede %15 indirim vardır.');
  });

  test('rehberler yıllık paketteki indirimi söyler', () => {
    const a = { ...v1.VARSAYILAN_AYAR, marka: 'istoc' as const };
    for (const [rol, olustur] of Object.entries(ISTOC_AKISLARI)) {
      expect(JSON.stringify(olustur(a)), rol).toContain('Yıllık pakette %15 indirim vardır.');
    }
    expect(rehberHesabi('cozum', 'istoc').ornekler[0].aciklama).toContain('Yıllık pakette %15 indirim vardır.');
  });

  test('hiçbir metin eski “10 aylık ücret, 2 ay bedava” kuralını söylemez', () => {
    const a = { ...v1.VARSAYILAN_AYAR, marka: 'istoc' as const };
    const kaynaklar: Record<string, unknown> = {
      'gelir planı': [DEFAULT_MODEL.revenue.pricing, DEFAULT_MODEL.revenue.assumptions],
      'nakit akışı': DEFAULT_MODEL.cashflow.varsayimlar,
      'karar defteri': DEFAULT_MODEL.kararlar,
      'gelir modelleri': [paketler(DEFAULT_PARAMS), paketKararlari(DEFAULT_PARAMS)],
      'yeni kayıtlar': [HER_DURUMDA, ASAMALAR, durumlar(DEFAULT_PARAMS), sablonlar(DEFAULT_PARAMS)],
      'CRM masası': CRM_VERI,
      parametreler: PARAM_GROUPS,
      'istihdam v2': istihdam.varsayimlar.gelirHedefleri,
      rehberler: [Object.values(ISTOC_AKISLARI).map((f) => f(a)), (['oncu', 'kadrolu', 'cozum', 'tavsiye', 'elci'] as const).map((r) => rehberHesabi(r, 'istoc'))],
    };
    for (const [ad, veri] of Object.entries(kaynaklar)) {
      const metin = JSON.stringify(veri);
      expect(metin.match(ESKI_KURAL)?.[0] ?? null, ad).toBeNull();
    }
  });
});
