// İki markanın görsel tokenları. Renkler markaların kendi broşür token dosyalarından alınır:
//   Segika: brosur/segika/tokens.json
//   iStoc (Thoptan): brosur/istoc/tokenlar.mjs
// Belgeler bu tokenlardan başka renk kullanmaz.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { renk as thoptan } from '../istoc/tokenlar.mjs';

const BROSUR = resolve(import.meta.dirname, '..');
const segika = JSON.parse(readFileSync(resolve(BROSUR, 'segika/tokens.json'), 'utf8')).renk;

/**
 * Anlamlı roller:
 *   koyu: koyu zemin. koyuMetin ve koyuIkincil bu zeminde okunur.
 *   metin: açık zeminde ana metin. baslik: açık zeminde başlık.
 *   vurguMetin: açık zeminde vurgulu kısa metin. vurguSekil: yalnız şekil ve koyu zeminde metin.
 *   yuzey: açık zemin üstünde ikinci yüzey. cizgi: tablo ve ayırıcı çizgisi.
 */
export const TEMA = {
  segika: {
    koyu: segika.lacivert, koyuMetin: segika.beyaz, koyuIkincil: segika.griLacivertUstu,
    metin: segika.murekkep, baslik: segika.lacivert, ikincil: segika.gri,
    vurguMetin: segika.yesilMetin, vurguSekil: segika.yesil, vurguSekilMetin: segika.murekkep,
    kagit: segika.beyaz, yuzey: segika.sisAcik, yuzeyKoyu: segika.sis, cizgi: segika.cizgi,
  },
  istoc: {
    koyu: thoptan.murekkep, koyuMetin: thoptan.kagit, koyuIkincil: thoptan.solukKoyu,
    metin: thoptan.murekkep, baslik: thoptan.murekkep, ikincil: thoptan.soluk,
    vurguMetin: thoptan.lacivert, vurguSekil: thoptan.sari, vurguSekilMetin: thoptan.murekkep,
    kagit: thoptan.beyaz, yuzey: thoptan.kum, yuzeyKoyu: thoptan.kumKoyu, cizgi: thoptan.cizgi,
  },
};

export const YAZI_TIPI_KLASORU = resolve(BROSUR, 'segika/yazi-tipi');
export const GORSEL = {
  segikaKapak: resolve(BROSUR, 'segika/gorsel/kapak-dikey.jpg'),
  segikaSunumKapak: resolve(BROSUR, 'segika/gorsel/kapak-sunum.jpg'),
  thoptanLogo: resolve(BROSUR, 'istoc/gorsel/thoptan-logo.png'),
  thoptanLogoKoyu: resolve(BROSUR, 'istoc/gorsel/thoptan-logo-beyaz.png'),
};
