/* Meta reklam planını sitenin public/meta-reklam klasörüne kopyalar.
   Sitede adres /19ekim/meta-reklam/ olur. Yazı tipi dosyaları planın yanına konur.
   Çalıştırma: node brosur/meta-reklam/siteye-kopyala.mjs */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const burasi = dirname(fileURLToPath(import.meta.url));
const hedef = resolve(burasi, '../../public/meta-reklam');
rmSync(hedef, { recursive: true, force: true });
mkdirSync(resolve(hedef, 'veri'), { recursive: true });
mkdirSync(resolve(hedef, 'yazi-tipi'), { recursive: true });

for (const ad of ['index.html', 'motor.js']) copyFileSync(resolve(burasi, ad), resolve(hedef, ad));
const stil = readFileSync(resolve(burasi, 'stil.css'), 'utf8');
const yazilar = [...stil.matchAll(/url\("\.\.\/segika\/yazi-tipi\/([^"]+)"\)/g)].map((m) => m[1]);
writeFileSync(resolve(hedef, 'stil.css'), stil.replaceAll('../segika/yazi-tipi/', 'yazi-tipi/'));
for (const ad of [...yazilar, 'OFL.txt']) copyFileSync(resolve(burasi, '../segika/yazi-tipi', ad), resolve(hedef, 'yazi-tipi', ad));
const plan = JSON.parse(readFileSync(resolve(burasi, 'veri/plan.json'), 'utf8'));
for (const ad of ['plan.json', ...plan.dosyalar]) copyFileSync(resolve(burasi, 'veri', ad), resolve(hedef, 'veri', ad));
console.log(`public/meta-reklam: ${plan.dosyalar.length} kampanya, ${yazilar.length} yazı tipi kopyalandı.`);
