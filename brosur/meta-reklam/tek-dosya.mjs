// Sunucusuz açılan tek dosyalı sürümü üretir: meta-reklam-plani.html
// Stil, motor, kampanya verisi ve Outfit yazı tipi dosyanın içine gömülür.
import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
const burasi = import.meta.dirname;
const oku = (y) => readFileSync(resolve(burasi, y), 'utf8');
const plan = JSON.parse(oku('veri/plan.json'));
const veri = plan.dosyalar.map((ad) => JSON.parse(oku(`veri/${ad}`)));
const yaziTipi = (ad) => `url(data:font/ttf;base64,${readFileSync(resolve(burasi, '../segika/yazi-tipi', ad)).toString('base64')})`;
let stil = oku('stil.css').replace(/url\("\.\.\/segika\/yazi-tipi\/([^"]+)"\)/g, (_, ad) => yaziTipi(ad));
// Gömülü veri `</script>` dizisini içermemeli.
const json = JSON.stringify(veri).replace(/</g, '\\u003c');
const sayfa = oku('index.html')
  .replace('<link rel="stylesheet" href="stil.css">', `<style>\n${stil}\n</style>`)
  // Gömülü betik ertelenemez. Bu yüzden betik gövdenin sonuna konur.
  .replace('<script src="motor.js" defer></script>\n', '')
  .replace('</body>', `<script>window.META_PLANI = ${json};</script>\n<script>\n${oku('motor.js')}\n</script>\n</body>`);
writeFileSync(resolve(burasi, 'meta-reklam-plani.html'), sayfa);
console.log(`meta-reklam-plani.html (${Math.round(sayfa.length / 1024)} KB, ${veri.length} kampanya)`);
