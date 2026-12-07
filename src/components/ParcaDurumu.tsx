import type { ParcaDurumu as Durum } from '../lib/parcaYukleme';

/** Rehber ayrıntısının yükleme, hata ve yeniden açılma durumu. Ayrıntı bileşeni ve belge verisi aynı metni kullanır. */
export function ParcaDurumu({ durum, yenidenDene }: Pick<Durum<unknown>, 'durum' | 'yenidenDene'>) {
  if (durum === 'hata') return <div role="alert">
    <p>Ayrıntılar yüklenemedi. İş adımlarınız korunuyor.</p>
    <button type="button" className="pol-sekme" onClick={yenidenDene}>Ayrıntıları yeniden yükle</button>
  </div>;
  if (durum === 'yenileniyor') return <p role="status">Sayfa yeniden açılıyor. Açık bölüm ve iş adımlarınız korunuyor.</p>;
  return <p role="status">Ayrıntılar yükleniyor.</p>;
}
