# Onboarding belgeleri

Onboarding, işe başlangıç eğitimi demektir. Bu klasör 12 belge üretir.

Segika belgeleri ile iStoc belgeleri ayrıdır. Her proje için üç belge vardır:

1. İş ortakları için satış uzmanlığı belgesi.
2. Kadrolu satış uzmanı belgesi.
3. Pazarlama CRM masası belgesi.

Her belgenin iki dosyası olur. Birincisi A4 dikey el kitapçığıdır (PDF). İkincisi eğitim sunumudur (PPTX).

## Nasıl üretilir?

Önce kök klasörde `npm ci` çalışmış olmalıdır. PDF için kökteki Playwright Chromium kullanılır.

```bash
cd brosur/onboarding && npm ci && npm run uret
```

Dosyalar `public/indir/segika/` ve `public/indir/istoc/` klasörlerine yazılır. Önizlemeler `onizleme/` klasörüne yazılır. Önizlemeler depoya girmez.

## Metin nereden gelir?

Metin sitedeki kaynak dosyalardan okunur. Bu klasörde yeniden yazılmaz.

- İş ortağı ve kadrolu satış uzmanı metni `src/data/politikalar/` klasöründen gelir.
- CRM masasının görevleri `src/data/roles.ts` dosyasından gelir.
- iStoc CRM masasının kayıt adımları `src/data/onboarding.ts` dosyasından gelir.

Kaynaktan ayrılan her yer `kaynak.mjs` dosyasında gerekçesiyle yazılıdır. Örneğin iStoc mevcut müşterinin ödülü 25 Kasım 2026 kararına göre yazılır. Kaynak metin değişirse ve düzeltilecek satır bulunamazsa üretim durur.

## Kullanıcı kararları

Kullanıcı bu kararları 30 Kasım 2026 Pazartesi günü verdi:

- Kadrolu satış uzmanı ve CRM masası çalışanı SGK’lıdır.
- Öteki roller iş ortaklığı programındandır.
- Hafta içi 08:30 ile 18:30 arası çalışılır.
- Cumartesi 08:30 ile 13:30 arası çalışılır.
- Yasayla belirlenen resmi tatiller tatil olarak uygulanır.
- İş ortağı belgeleri dört ortak türünü anlatır.

## Denetimler

Üretim şu durumlarda durur:

- Outfit yazı tipi yüklenmezse.
- El kitapçığında 11 pt altında gövde yazısı varsa.
- Bir öğe sayfa genişliğini aşarsa.
- Bir slaytta metin kutusundan taşarsa. Taşma Arial ile ölçülür, çünkü sunumun yazı tipi Arial’dir.

## Persona dosyaları

Rehber sayfasında her proje ve persona kendi dosyalarını indirtir. Bu iş AJA-6956 kaydıdır.

Persona beş tanedir: çözüm ortağı, kadrolu uzman, mevcut müşteri, marka elçisi ve CRM masası. Her persona için beş dosya üretilir:

1. Tanıtım sunumu (PPTX).
2. Tanıtım kılavuzu (PDF, A4 dikey).
3. Tanıtım sunumu (PDF, A4 yatay).
4. Onboarding el kitapçığı (PDF, A4 dikey).
5. Onboarding eğitim sunumu (PPTX).

İki projede toplam 50 dosya vardır. Dosyaları şu komut üretir:

```bash
cd brosur/onboarding && npm ci && npm run uret:persona
```

Tanıtım dosyaları işi, kazancı ve şartları anlatır. Onboarding dosyaları iş adımlarını, hedef kitleleri ve sorunları anlatır.

Belgeler `persona.mjs` dosyasında kurulur. Kazanç metni `src/data/kazancPlani.ts` dosyasındaki başlangıç değerlerinden gelir. CRM masasının maaşı `src/data/model.ts` modelinden gelir.

Kaynakta olmayan bilgi yazılmaz. Örneğin CRM masasının prim kuralı yazılı değildir. Belge bunu "henüz belirlenmedi" diye söyler.

A4 yatay PDF, PPTX ile aynı slayt yerleşiminden çizilir. Slayt sayfa genişliğine ölçeklenir.
