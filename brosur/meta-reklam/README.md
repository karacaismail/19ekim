# Meta reklam planı

Bu klasör Facebook ve Instagram reklam planını tutar. Plan dört kampanyadır. Her kampanya ayrı bir JSON dosyasıdır.

## Dosyalar

- `veri/istoc-istihdam.json`: iStoc saha satış ve CRM ekibi. 1. önceliktir.
- `veri/segika-istihdam.json`: Segika masa başı CRM uzmanı. 1. önceliktir.
- `veri/istoc-is-ortakligi.json`: iStoc iş ortakları. 2. önceliktir.
- `veri/segika-is-ortakligi.json`: Segika iş ortakları. 2. önceliktir.
- `veri/plan.json`: Sayfanın okuyacağı dosyaların listesi.
- `index.html`, `motor.js`, `stil.css`: JSON dosyalarını okuyan sayfa.

## Sayfa nasıl açılır?

En kolay yol `meta-reklam-plani.html` dosyasını açmaktır. Bu dosyada veri ve yazı tipi içindedir. Sunucu gerekmez.

JSON dosyalarını değiştirirseniz tek dosyayı yeniden üretin:

```bash
cd brosur/meta-reklam && node tek-dosya.mjs
```

Sayfayı sunucuyla da açabilirsiniz.

Sayfa dosyaları internet adresinden okur. Bu yüzden sayfayı bir sunucuyla açın:

```bash
cd brosur && python3 -m http.server 4399 --bind 127.0.0.1
```

Sonra tarayıcıda `http://127.0.0.1:4399/meta-reklam/` adresini açın. Sayfayı dosyadan açarsanız sayfa sizden JSON dosyalarını seçmenizi ister.

## JSON yapısı

Her dosyada şu bölümler vardır:

1. `kampanya`: Kampanya düzeyindeki Ads Manager alanları.
2. `reklamSetleri`: Her persona için bir set. Her sette kitle, alanlar ve reklamlar vardır.
3. `uyarilar`: Yayından önce bilinmesi gerekenler.
4. `kaynaklar`: Her bilginin kaynağı. Alanlar kaynağa `kaynak` kimliğiyle bağlanır.

Her alanda şu bilgiler vardır: ekrandaki Türkçe adı, İngilizce adı, yazılacak değer ve nedeni.

Bazı alanlarda `durum` bilgisi de vardır. Durum üç değer alır:

- `kural`: Meta veya yasa bu değeri belirler.
- `oneri`: Araştırmaya dayanan öneridir.
- `hesapta-kontrol`: Ads Manager'da doğrulanmalıdır.

## Doğrulanmayan bilgiler

- Meta'nın iş kategorisi kısıtları Türkiye için zorunlu mu, doğrulanamadı.
- İlgi alanı adları önerilerdir. Her adı Ads Manager'da arayın.
- Bütçeler başlangıç varsayımıdır. İlk 7 günden sonra gerçek maliyete göre değişir.
- İlçe uzaklıkları kuş uçuşudur. Yol süresi ölçülmedi.

## CRM setlerindeki ek bilgiler

İki CRM setinde ölçüm ve deneme planı vardır. Bu setler Segika'nın `crm-cagri` ve iStoc'un `crm-masasi` setidir.
Bu bilgileri `crm-ek-veri.mjs` betiği ekler. Betik formlara yeni sorular da ekler.
Betiği değiştirdikten sonra şu komutları çalıştırın:

```bash
node brosur/meta-reklam/crm-ek-veri.mjs && node brosur/meta-reklam/siteye-kopyala.mjs
```

`tests/meta-reklam-crm.spec.ts` bu bölümleri denetler.

## Sitede yayın

Plan sitede `/19ekim/meta-reklam/` adresindedir. Rehber sayfasındaki "Reklam planı" bağlantısı bu adrese gider.

Bu klasörde bir dosya değişince siteyi güncelleyin. Şu komutu çalıştırın:

```bash
node brosur/meta-reklam/siteye-kopyala.mjs
```

Komut dosyaları `public/meta-reklam/` klasörüne kopyalar. Yazı tipi dosyalarını da planın yanına koyar.

## Görsel yönergesi

Her reklamda “Görsel nasıl olmalı?” bölümü vardır. Bölümde kitle, görselin neden ilgi çektiği ve promptlar yazar.
Prompt, görsel üreten yapay zekâya verilen metindir. Promptlar İngilizcedir.

Yönergeleri `gorsel-veri.mjs` dosyası yazar. Yönergeyi değiştirmek için bu dosyayı düzenleyin. Sonra iki komutu sırayla çalıştırın:

```bash
node brosur/meta-reklam/gorsel-veri.mjs
```

```bash
node brosur/meta-reklam/siteye-kopyala.mjs
```
