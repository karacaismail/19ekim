import { useEffect, useRef, useState } from 'react';

/**
 * Rehberin sonradan yüklenen parçaları (ayrıntı bileşeni ve belge verisi) için yükleme ve kurtarma.
 *
 * Bazı tarayıcılar başarısız modül yüklemesini sayfa açık kaldıkça önbellekte tutar (whatwg/html#10327 öncesi
 * davranış; Chromium'da `ModuleMapDoNotCacheFailedFetch` kapalıyken de böyledir). O tarayıcıda aynı adresi yeniden
 * `import()` etmek ağa gitmeden aynı hatayı verir. Yeni yayında eski parça adresi de kalkar. Bu yüzden ilk yeniden
 * deneme yerinde yapılır. O da başarısız olursa sayfa yeniden açılır ve açık bölüm geri açılır.
 * Adım yanıtları zaten bu cihazda saklıdır (`PolitikaAkisi`). Saklanamıyorsa sayfa yeniden açılmaz.
 */
const ANAHTAR = 'turksab-rehber-acik-bolum-v1';

export type AcikBolum = { proje: string; rol: string; bolum: string };

/** Yeniden açılan sayfada geri açılacak bölümü okur. Kayıt yalnız aynı proje ve rol için geçerlidir. */
export function acilacakBolum(proje: string, rol: string): string | null {
  try {
    const kayit: unknown = JSON.parse(sessionStorage.getItem(ANAHTAR) ?? 'null');
    if (kayit && typeof kayit === 'object' && 'proje' in kayit && 'rol' in kayit && 'bolum' in kayit
      && kayit.proje === proje && kayit.rol === rol && typeof kayit.bolum === 'string') return kayit.bolum;
  } catch { /* Kayıt okunamazsa bölümler kapalı açılır. */ }
  return null;
}

/** Bölüm geri açıldıktan sonra kayıt silinir. Sonraki yenileme bölümü kapalı açar. */
export function acilacakBolumuSil() {
  try { sessionStorage.removeItem(ANAHTAR); } catch { /* Kayıt yoksa iş yok. */ }
}

/** Sunucuya ulaşılabiliyorsa açık bölümü kaydedip sayfayı yeniden açar. Bağlantı yoksa sayfa olduğu gibi kalır. */
async function sayfayiYenidenAc(acik: AcikBolum): Promise<boolean> {
  try {
    const yanit = await fetch(window.location.href, { method: 'HEAD', cache: 'no-store' });
    if (!yanit.ok) return false;
    sessionStorage.setItem(ANAHTAR, JSON.stringify(acik));
  } catch { return false; }
  window.location.reload();
  return true;
}

export type ParcaDurumu<T> = { deger: T | null; durum: 'yukleniyor' | 'hazir' | 'hata' | 'yenileniyor'; yenidenDene: () => void };

/**
 * `yukle` bir `import()` çağrısıdır. `anahtar` değişince parça yeniden yüklenir; eski anahtarın sonucu gösterilmez.
 * `yenidenDene` önce yerinde dener. Yerinde deneme de başarısız olursa sayfa yeniden açılır.
 */
export function useParca<T>(yukle: () => Promise<T>, anahtar: string, acik: AcikBolum): ParcaDurumu<T> {
  const [sonuc, setSonuc] = useState<{ anahtar: string; deger: T } | null>(null);
  const [durum, setDurum] = useState<'yukleniyor' | 'hata' | 'yenileniyor'>('yukleniyor');
  // Deneme sayısı anahtara bağlıdır. Yeni proje veya rol ilk denemeyle başlar.
  const [denemeKaydi, setDenemeKaydi] = useState({ anahtar, sayi: 0 });
  const deneme = denemeKaydi.anahtar === anahtar ? denemeKaydi.sayi : 0;
  const son = useRef({ yukle, acik });
  useEffect(() => { son.current = { yukle, acik }; });
  useEffect(() => {
    let etkin = true;
    setDurum('yukleniyor');
    son.current.yukle().then((deger) => { if (etkin) setSonuc({ anahtar, deger }); }, () => {
      if (!etkin) return;
      if (deneme === 0) { setDurum('hata'); return; }
      setDurum('yenileniyor');
      void sayfayiYenidenAc(son.current.acik).then((yenilendi) => { if (etkin && !yenilendi) setDurum('hata'); });
    });
    return () => { etkin = false; };
  }, [anahtar, deneme]);
  const deger = sonuc?.anahtar === anahtar ? sonuc.deger : null;
  return { deger, durum: deger !== null ? 'hazir' : durum, yenidenDene: () => setDenemeKaydi({ anahtar, sayi: deneme + 1 }) };
}
