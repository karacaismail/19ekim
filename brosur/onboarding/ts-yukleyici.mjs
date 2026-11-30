// Sitedeki TypeScript veri dosyalarını Node ile okumak için küçük bir çözümleyici.
// Node 24 tür bilgisini kendisi siler. Bu dosya yalnız uzantısız göreli içe aktarmalara `.ts` ekler.
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

export async function resolve(belirtec, baglam, sonraki) {
  if (belirtec.startsWith('.') && !/\.[cm]?[jt]sx?$|\.json$/.test(belirtec)) {
    const adres = new URL(`${belirtec}.ts`, baglam.parentURL);
    if (existsSync(fileURLToPath(adres))) return sonraki(adres.href, baglam);
  }
  if (belirtec.endsWith('.json')) return sonraki(belirtec, { ...baglam, importAttributes: { type: 'json' } });
  return sonraki(belirtec, baglam);
}
