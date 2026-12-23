// /mailing/ sayfası: formu okur, önizlemeyi çizer, e-postayı kopyalar ya da indirir.
// Segika sitesindeki mailing.ts dosyasının kopyasıdır. Yalnız alan adları ve metinler değişti.
// Alıcı bilgisi yalnız bellekte durur. Adres çubuğuna, sunucuya ve tarayıcı deposuna yazılmaz.
// Yalnız gönderenin kendi bilgisi, kutu işaretliyse tarayıcı deposunda saklanır.
import { epostaEml, epostaHtml, epostaMetin, guvenliBaglanti, guvenliEposta, randevuMetni, LOGO_ADRESI, type Girdi } from '../lib/mailingSablonu';
import { EN_COK_KART, kitleler, type KitleKodu } from '../data/mailing';

const DEPO_ANAHTARI = 'thoptan-mailing-gonderen';
const KONU_SINIRI = 60;
// Sıra önemli değildir. İki seçim aynı kodları taşıyorsa eşittir.
const esit = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x));

export function mailingiBagla(form: HTMLFormElement) {
  const sayfa = form.closest('.ml') ?? document;
  const bul = <T extends HTMLElement>(secici: string) => sayfa.querySelector<T>(secici)!;
  const alan = (ad: string) => form.elements.namedItem(ad) as HTMLInputElement | HTMLTextAreaElement;
  const kutular = (ad: string) => [...form.querySelectorAll<HTMLInputElement>(`input[name="${ad}"]`)];
  const secili = (ad: string) => kutular(ad).filter((k) => k.checked).map((k) => k.value);
  const sec = (ad: string, degerler: string[]) => kutular(ad).forEach((k) => (k.checked = degerler.includes(k.value)));

  const onizleme = bul<HTMLElement>('[data-onizleme]');
  const golge = onizleme.attachShadow({ mode: 'open' });
  const durum = bul<HTMLElement>('[data-durum]');
  const randevuKutusu = bul<HTMLInputElement>('[data-randevu-ac]');
  const hatirla = bul<HTMLInputElement>('[data-hatirla]');
  let kitle = secili('kitle')[0] as KitleKodu;
  let genislik: 'telefon' | 'bilgisayar' = matchMedia('(min-width: 72rem)').matches ? 'bilgisayar' : 'telefon';
  let gorselsiz = false;
  let sonKopya = ''; // son kopyalanan içeriğin imzası. İçerik değişince adım geri alınır.
  const imzaAl = (g: Girdi) => JSON.stringify(g);

  const oku = (): Girdi => ({
    alici: { ad: alan('ad').value, soyad: alan('soyad').value, unvan: alan('unvan').value, firma: alan('firma').value },
    konu: alan('konu').value,
    talep: bul<HTMLInputElement>('[data-talep]').checked,
    giris: alan('giris').value,
    kapanis: alan('kapanis').value,
    randevu: randevuKutusu.checked ? { tarih: alan('tarih').value, saat: alan('saat').value, tur: secili('tur')[0] ?? '', baglanti: alan('baglanti').value } : null,
    kartlar: secili('kart'),
    platformlar: secili('platform'),
    gonderen: { ad: alan('gAd').value, unvan: alan('gUnvan').value, telefon: alan('gTelefon').value, eposta: alan('gEposta').value, sirket: alan('gSirket').value },
  });

  const onizlemeyiCiz = (g: Girdi) => {
    // Önizlemede logo bu siteden gelir. Adres HTML yazılmadan önce değişir.
    // Böylece tarayıcı önizleme için uzak adrese hiç istek atmaz.
    golge.innerHTML = epostaHtml(g).replaceAll(`src="${LOGO_ADRESI}"`, `src="${onizleme.dataset.logo}"`); // şablon bütün kullanıcı metnini kaçışlar
    if (gorselsiz) {
      for (const img of golge.querySelectorAll('img')) {
        const yerine = document.createElement('span');
        yerine.textContent = img.alt;
        yerine.setAttribute('style', `${img.getAttribute('style') ?? ''};display:inline-block;width:auto;padding:8px 12px;border:1px dashed #4a5a78`);
        img.replaceWith(yerine);
      }
    }
    // Önizlemedeki bağlantılar iş yapmaz. Klavye durağı da olmazlar.
    for (const a of golge.querySelectorAll('a')) a.tabIndex = -1;
    onizleme.style.width = genislik === 'bilgisayar' ? '600px' : 'min(360px, 100%)';
  };

  const ilerlemeyiYaz = (g: Girdi) => {
    const tamam: Record<string, boolean> = {
      alici: !!(g.alici.ad.trim() || g.alici.soyad.trim()),
      konu: !!g.konu.trim(),
      kart: g.kartlar.length > 0,
      gonderen: !!g.gonderen.ad.trim(),
      kopya: sonKopya === imzaAl(g),
    };
    const ogeler = [...sayfa.querySelectorAll<HTMLElement>('[data-kontrol]')];
    for (const oge of ogeler) {
      const bitti = tamam[oge.dataset.kontrol!];
      oge.toggleAttribute('data-tamam', bitti);
      oge.querySelector('[data-kontrol-durum]')!.textContent = bitti ? 'Tamam' : 'Eksik';
    }
    const sayi = Object.values(tamam).filter(Boolean).length;
    const cubuk = bul<HTMLElement>('[data-cubuk]');
    cubuk.setAttribute('aria-valuenow', String(sayi));
    cubuk.style.setProperty('--oran', String(sayi / ogeler.length));
    const yazi = sayi === ogeler.length ? 'Bütün adımlar tamam. E-postanız hazır.' : `${ogeler.length} adımın ${sayi} tanesi tamam.`;
    const yaziAlani = bul<HTMLElement>('[data-ilerleme-yazi]');
    if (yaziAlani.textContent !== yazi) yaziAlani.textContent = yazi;
  };

  // Mesaj yalnız değiştiyse yazılır. Böylece ekran okuyucu aynı cümleyi yeniden okumaz.
  const yaz = (secici: string, yazi: string) => {
    const hedef = bul(secici);
    if (hedef.textContent !== yazi) hedef.textContent = yazi;
  };

  const yardimcilariYaz = (g: Girdi) => {
    const uzunluk = g.konu.trim().length;
    bul('[data-konu-sayac]').textContent = uzunluk > KONU_SINIRI ? `Konu ${uzunluk} karakter. Konuyu ${KONU_SINIRI} karaktere indirin.` : `Konu ${uzunluk} karakter.`;
    bul('[data-konu-yazi]').textContent = g.konu.trim() || 'Konu satırı boş.';

    const doldu = g.kartlar.length >= EN_COK_KART;
    for (const k of kutular('kart')) k.disabled = doldu && !k.checked;
    yaz('[data-kart-sayac]', doldu ? `${EN_COK_KART} kart seçtiniz. Başka kart için önce birini kaldırın.` : `${g.kartlar.length} kart seçtiniz. En çok ${EN_COK_KART} kart seçebilirsiniz.`);

    bul('[data-randevu]').hidden = !randevuKutusu.checked;
    const baglanti = alan('baglanti');
    const yazilan = baglanti.value.trim();
    // Kullanıcı adresi yazarken hata gösterilmez. Örneğin "htt" henüz hata değildir.
    const gecersiz = randevuKutusu.checked && !!yazilan && !'https://'.startsWith(yazilan) && !guvenliBaglanti(yazilan);
    baglanti.setAttribute('aria-invalid', String(gecersiz));
    yaz('[data-baglanti-hata]', gecersiz ? 'Bağlantı https:// ile başlamalı. Bu bağlantı e-postaya eklenmedi.' : '');
    yaz('[data-randevu-uyari]', randevuKutusu.checked && !randevuMetni(g.randevu) ? 'Tarih seçin. Randevu e-postaya henüz eklenmedi.' : '');

    // E-posta adresi yazılırken hata gösterilmez. Hata, adreste @ işareti varken ve adres bitmemişken çıkar.
    const eposta = alan('gEposta');
    const adres = eposta.value.trim();
    const epostaGecersiz = adres.includes('@') && !guvenliEposta(adres) && document.activeElement !== eposta;
    eposta.setAttribute('aria-invalid', String(epostaGecersiz));
    yaz('[data-eposta-hata]', epostaGecersiz ? 'E-posta adresi eksik görünüyor. Adres e-postada bağlantı olmadan yazıldı.' : '');

    for (const d of sayfa.querySelectorAll<HTMLElement>('[data-genislik]')) d.setAttribute('aria-pressed', String(d.dataset.genislik === genislik));
    bul('[data-gorselsiz]').setAttribute('aria-pressed', String(gorselsiz));
  };

  const guncelle = () => {
    const g = oku();
    yardimcilariYaz(g);
    onizlemeyiCiz(g);
    ilerlemeyiYaz(g);
    // İçerik değiştiyse eski "kopyalandı" mesajı artık doğru değildir.
    if (durum.textContent && mesajImzasi !== imzaAl(g)) bildir('');
  };

  let mesajImzasi = '';
  const bildir = (yazi: string, hata = false) => {
    durum.toggleAttribute('data-hata', hata);
    durum.textContent = yazi;
    mesajImzasi = yazi ? imzaAl(oku()) : '';
  };

  // Kitle değişince yalnız el değmemiş hazır metinler ve seçimler değişir.
  const kitleyiUygula = (yeni: KitleKodu, zorla = false) => {
    const eski = kitleler[kitle];
    const k = kitleler[yeni];
    for (const ad of ['konu', 'giris', 'kapanis'] as const) if (zorla || alan(ad).value === eski[ad]) alan(ad).value = k[ad];
    if (!zorla && esit(secili('kart'), eski.kartlar)) sec('kart', k.kartlar);
    if (!zorla && esit(secili('platform'), eski.platformlar)) sec('platform', k.platformlar);
    kitle = yeni;
  };

  // --- Gönderen bilgisi: yalnız kutu işaretliyse saklanır ---
  const gonderenAlanlari = ['gAd', 'gUnvan', 'gTelefon', 'gEposta', 'gSirket'] as const;
  const depo = () => {
    try {
      return window.localStorage;
    } catch {
      return null;
    }
  };
  const gondereniSakla = () => {
    try {
      if (hatirla.checked) depo()?.setItem(DEPO_ANAHTARI, JSON.stringify(Object.fromEntries(gonderenAlanlari.map((a) => [a, alan(a).value]))));
      else depo()?.removeItem(DEPO_ANAHTARI);
    } catch {
      /* depo kapalıysa bilgi saklanmaz */
    }
  };
  try {
    const kayit = JSON.parse(depo()?.getItem(DEPO_ANAHTARI) ?? 'null');
    if (kayit && typeof kayit === 'object') {
      for (const a of gonderenAlanlari) if (typeof kayit[a] === 'string') alan(a).value = kayit[a].slice(0, 200);
      hatirla.checked = true;
    }
  } catch {
    /* bozuk kayıt yok sayılır */
  }

  // --- Kopyalama ve indirme ---
  // Pano izni yoksa eski yol denenir. İçerik sayfaya yazılmaz, doğrudan kopyalama olayına verilir.
  const yedekKopya = (html: string | null, metin: string) => {
    let yazildi = false;
    const dinle = (olay: ClipboardEvent) => {
      if (!olay.clipboardData) return;
      if (html !== null) olay.clipboardData.setData('text/html', html);
      olay.clipboardData.setData('text/plain', metin);
      olay.preventDefault();
      yazildi = true;
    };
    document.addEventListener('copy', dinle);
    try {
      document.execCommand('copy');
    } finally {
      document.removeEventListener('copy', dinle);
    }
    if (!yazildi) throw new Error('kopyalanamadı');
  };
  const kopyala = async (html: string | null, metin: string) => {
    try {
      if (html === null) await navigator.clipboard.writeText(metin);
      else await navigator.clipboard.write([new ClipboardItem({ 'text/html': new Blob([html], { type: 'text/html' }), 'text/plain': new Blob([metin], { type: 'text/plain' }) })]);
    } catch {
      yedekKopya(html, metin);
    }
  };
  const kopyaIsleri: Record<string, (g: Girdi) => [string | null, string, string]> = {
    gorunum: (g) => [epostaHtml(g), epostaMetin(g), 'E-posta kopyalandı. Şimdi posta ekranına yapıştırın.'],
    html: (g) => [null, epostaHtml(g), 'HTML kodu kopyalandı. Kodu posta ekranının kaynak görünümüne yapıştırın.'],
    metin: (g) => [null, epostaMetin(g), 'Düz metin kopyalandı.'],
    konu: (g) => [null, g.konu.trim(), 'Konu kopyalandı. Şimdi konu alanına yapıştırın.'],
  };

  sayfa.addEventListener('click', async (olay) => {
    const dugme = (olay.target as HTMLElement).closest<HTMLElement>('button');
    if (!dugme) return;
    if (dugme.dataset.genislik) {
      genislik = dugme.dataset.genislik as typeof genislik;
      return guncelle();
    }
    if ('gorselsiz' in dugme.dataset) {
      gorselsiz = !gorselsiz;
      return guncelle();
    }
    if ('hazirMetin' in dugme.dataset) {
      kitleyiUygula(kitle, true);
      guncelle();
      return bildir('Hazır metin geri geldi.');
    }
    const g = oku();
    if (dugme.dataset.kopya) {
      const [html, metin, mesaj] = kopyaIsleri[dugme.dataset.kopya](g);
      if (!metin) return bildir('Konu satırı boş. Önce konuyu yazın.', true);
      try {
        await kopyala(html, metin);
        if (dugme.dataset.kopya !== 'konu') sonKopya = imzaAl(g);
        bildir(mesaj);
      } catch {
        bildir('Kopyalama olmadı. Tarayıcınız panoya izin vermedi. Taslak dosyasını indirin.', true);
      }
      return ilerlemeyiYaz(g);
    }
    if ('indir' in dugme.dataset) {
      const adres = URL.createObjectURL(new Blob([epostaEml(g)], { type: 'message/rfc822' }));
      const bag = Object.assign(document.createElement('a'), { href: adres, download: 'thoptan-istoc-eposta.eml' });
      document.body.append(bag);
      bag.click();
      bag.remove();
      setTimeout(() => URL.revokeObjectURL(adres), 1000);
      sonKopya = imzaAl(g);
      bildir('Taslak dosyası indi. Dosyayı posta programınızla açın.');
      ilerlemeyiYaz(g);
    }
  });

  const degisti = (olay: Event) => {
    const hedef = olay.target as HTMLInputElement;
    if (hedef.name === 'kitle' && hedef.checked) kitleyiUygula(hedef.value as KitleKodu);
    if (hedef === hatirla || gonderenAlanlari.includes(hedef.name as (typeof gonderenAlanlari)[number])) gondereniSakla();
    guncelle();
  };
  form.addEventListener('input', degisti);
  form.addEventListener('change', degisti);
  // Alan bırakılınca e-posta adresi uyarısı yeniden hesaplanır.
  form.addEventListener('focusout', () => yardimcilariYaz(oku()));
  form.addEventListener('submit', (olay) => olay.preventDefault());
  // Önizlemedeki bağlantılar sayfadan çıkarmaz.
  golge.addEventListener('click', (olay) => {
    if ((olay.target as HTMLElement).closest('a')) olay.preventDefault();
  });

  guncelle();
}
