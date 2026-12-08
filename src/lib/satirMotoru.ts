/**
 * Satır motoru (kullanıcı isteği 8 Aralık 2026 Salı). Fiyat tablosunun kümelerini sayar ve satırlarını numaralandırır.
 *
 * Motor elle yazılmış sayı tutmaz. Kümeyi ve satırlarını veriden okur (`DEGER_GRUPLARI`, `EK_MODULLER`). Veriye sonradan
 * eklenen satır bir sonraki derlemede kendiliğinden sayılır ve sıra numarası alır. Satırın yeri değişirse numarası da
 * değişir. Aynı kümede iki satır aynı kimliği taşırsa motor derlemeyi durdurur, çünkü kod artık tek satırı göstermez.
 *
 * Sayfada motorun izlediği işaretler:
 * - Küme kutusu: `data-grup-kodu` (küme kimliği) ve `data-satir-sayisi` (kümedeki satır sayısı).
 * - Satır başlığı: `data-satir-kodu` (`<küme>.<satır>`), `data-satir-sira` (1’den başlayan sıra) ve `data-grup-kodu`.
 * Testler ve ileride eklenecek araçlar satırı bu işaretlerle bulur, sınıf adına ya da metne bağlanmaz.
 */

export interface MotorSatiri {
  /** Sayfadaki satır kodu: `<küme kimliği>.<satır kimliği>`. */
  kod: string;
  /** Kümedeki sıra, 1’den başlar. */
  sira: number;
  grupKodu: string;
}

export interface MotorKumesi {
  kod: string;
  /** Kümedeki satır sayısı. */
  sayi: number;
  satirlar: ReadonlyMap<string, MotorSatiri>;
}

export const satirKodu = (grupKodu: string, satirId: string) => `${grupKodu}.${satirId}`;

/** Bir kümeyi kurar: satırları veri sırasıyla numaralandırır ve sayar. */
export function kumeKur(grupKodu: string, satirlar: readonly { id: string }[]): MotorKumesi {
  const harita = new Map<string, MotorSatiri>();
  satirlar.forEach((s, i) => {
    if (harita.has(s.id)) throw new Error(`Satır motoru: “${grupKodu}” kümesinde “${s.id}” kimliği iki kez geçiyor.`);
    harita.set(s.id, { kod: satirKodu(grupKodu, s.id), sira: i + 1, grupKodu });
  });
  return { kod: grupKodu, sayi: harita.size, satirlar: harita };
}

/** Bütün kümeleri kurar. Küme kimliği de tek olmalıdır. */
export function motorKur(kumeler: readonly { id: string; satirlar: readonly { id: string }[] }[]) {
  const harita = new Map<string, MotorKumesi>();
  for (const k of kumeler) {
    if (harita.has(k.id)) throw new Error(`Satır motoru: “${k.id}” küme kimliği iki kez geçiyor.`);
    harita.set(k.id, kumeKur(k.id, k.satirlar));
  }
  const toplam = [...harita.values()].reduce((t, k) => t + k.sayi, 0);
  /** Kümeyi verir. Kayıtlı olmayan küme hatadır. */
  const kume = (id: string) => {
    const k = harita.get(id);
    if (!k) throw new Error(`Satır motoru: “${id}” kümesi kurulmadı.`);
    return k;
  };
  /** Satırı verir. Kayıtlı olmayan satır hatadır. */
  const satir = (grupId: string, satirId: string) => {
    const s = kume(grupId).satirlar.get(satirId);
    if (!s) throw new Error(`Satır motoru: “${grupId}” kümesinde “${satirId}” satırı yok.`);
    return s;
  };
  return { kumeler: harita, toplam, kume, satir };
}

/** Küme kutusunun işaretleri. */
export const kumeNitelikleri = (k: MotorKumesi) => ({ 'data-grup-kodu': k.kod, 'data-satir-sayisi': k.sayi });

/** Satır başlığının işaretleri. */
export const satirNitelikleri = (s: MotorSatiri) => ({ 'data-satir-kodu': s.kod, 'data-satir-sira': s.sira, 'data-grup-kodu': s.grupKodu });

/**
 * Paketin toplam özellik sayısı: kümelerdeki satırlardan pakette seviyesi 0’dan büyük olanların sayısı (kullanıcı isteği
 * 8 Aralık 2026 Salı). Satır eklenince sayı kendiliğinden değişir.
 */
export function paketOzellikSayisi<P extends string>(satirlar: readonly { hucre: Record<P, { seviye: number }> }[], paket: P) {
  return satirlar.filter((s) => s.hucre[paket].seviye > 0).length;
}

/** Paket kartının ve sütun başlığının işareti. */
export const ozellikNitelikleri = (paket: string, sayi: number) => ({ 'data-paket': paket, 'data-ozellik-sayisi': sayi });
