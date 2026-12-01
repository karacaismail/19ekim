/*
 * Meta reklam planı motoru. `veri/plan.json` dosyasındaki listeyi okur.
 * Her kampanya ayrı bir JSON dosyasıdır. Motor dosyaları HTML'e çevirir.
 * Dış kütüphane kullanılmaz. Bütün metin textContent ile yazılır.
 */
(() => {
  'use strict';
  const ana = document.getElementById('icerik');
  const kirinti = document.getElementById('kirinti');
  const kampanyalar = [];
  let kaynakHaritasi = new Map();

  /* ---------- Yardımcılar ---------- */
  const el = (etiket, ozellik = {}, ...cocuklar) => {
    const d = document.createElement(etiket);
    for (const [k, v] of Object.entries(ozellik)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'sinif') d.className = v;
      else if (k === 'metin') d.textContent = v;
      else if (k.startsWith('on')) d.addEventListener(k.slice(2), v);
      else d.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of cocuklar.flat()) if (c !== null && c !== undefined && c !== false) d.append(c instanceof Node ? c : document.createTextNode(String(c)));
    return d;
  };
  const svg = (etiket, ozellik = {}) => {
    const d = document.createElementNS('http://www.w3.org/2000/svg', etiket);
    for (const [k, v] of Object.entries(ozellik)) d.setAttribute(k, String(v));
    return d;
  };
  const depo = {
    oku(anahtar) { try { return localStorage.getItem(anahtar); } catch { return null; } },
    yaz(anahtar, deger) { try { if (deger === null) localStorage.removeItem(anahtar); else localStorage.setItem(anahtar, deger); } catch { /* Tarayıcı izin vermezse işaret yalnız bu açılışta kalır. */ } },
  };
  const gecici = new Map();
  const isaretOku = (k) => depo.oku(k) ?? gecici.get(k) ?? null;
  const isaretYaz = (k, v) => { gecici.set(k, v); depo.yaz(k, v); };

  let bildirimZamani;
  function bildir(metin) {
    let b = document.querySelector('.bildirim');
    if (!b) { b = el('div', { sinif: 'bildirim', role: 'status', 'aria-live': 'polite' }); document.body.append(b); }
    b.textContent = metin;
    b.dataset.acik = 'evet';
    clearTimeout(bildirimZamani);
    bildirimZamani = setTimeout(() => { b.dataset.acik = 'hayir'; }, 2200);
  }
  async function kopyala(metin) {
    try { await navigator.clipboard.writeText(metin); bildir('Metin kopyalandı.'); return; } catch { /* Aşağıdaki yol denenir. */ }
    const t = el('textarea', { 'aria-hidden': 'true', style: 'position:fixed;opacity:0' });
    t.value = metin; document.body.append(t); t.select();
    const tamam = document.execCommand && document.execCommand('copy');
    t.remove();
    bildir(tamam ? 'Metin kopyalandı.' : 'Kopyalanamadı. Metni elle seçin.');
  }
  const duzMetin = (deger) => Array.isArray(deger) ? deger.join('\n') : typeof deger === 'object' && deger ? Object.entries(deger).map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`).join('\n') : String(deger ?? '');

  /* ---------- Odak modu: yalnız Tab ve Shift+Tab açar ---------- */
  document.addEventListener('keydown', (e) => { if (e.key === 'Tab') document.documentElement.dataset.odak = 'klavye'; });
  const fareyle = () => { delete document.documentElement.dataset.odak; };
  document.addEventListener('pointerdown', fareyle, { passive: true });
  document.addEventListener('touchstart', fareyle, { passive: true });

  /* ---------- Veri yükleme ---------- */
  async function yukle() {
    // Tek dosyalı sürümde veri sayfanın içindedir. Sunucu gerekmez.
    if (Array.isArray(window.META_PLANI)) { kampanyalar.push(...window.META_PLANI); basla(); return; }
    try {
      const liste = await (await fetch('veri/plan.json', { cache: 'no-cache' })).json();
      const dosyalar = await Promise.all(liste.dosyalar.map(async (ad) => (await fetch(`veri/${ad}`, { cache: 'no-cache' })).json()));
      kampanyalar.push(...dosyalar);
      basla();
    } catch {
      dosyaSecGoster();
    }
  }
  function dosyaSecGoster() {
    ana.replaceChildren(el('section', { sinif: 'dosya-sec', 'aria-labelledby': 'ds-b' },
      el('h1', { id: 'ds-b', metin: 'Plan dosyalarını seçin' }),
      el('p', { metin: 'Sayfa dosyaları kendisi okuyamadı. Bu durum sayfa doğrudan bilgisayardan açılınca olur.' }),
      el('p', { metin: '“veri” klasöründeki kampanya dosyalarını seçin. “plan.json” dosyasını seçmeyin.' }),
      el('label', { sinif: 'dugme dugme-ana' }, 'Dosyaları seçin',
        el('input', { type: 'file', accept: '.json,application/json', multiple: true, sinif: 'gizli', onchange: async (e) => {
          for (const f of e.target.files) {
            try { const v = JSON.parse(await f.text()); if (v.kampanya) kampanyalar.push(v); } catch { bildir(`${f.name} okunamadı.`); }
          }
          if (kampanyalar.length) basla(); else bildir('Kampanya dosyası bulunamadı.');
        } })),
    ));
  }

  /* ---------- Yönlendirme ---------- */
  const adresOku = () => Object.fromEntries(new URLSearchParams(location.hash.slice(1)));
  const adresYaz = (d) => { const s = new URLSearchParams(d).toString(); if (location.hash.slice(1) !== s) history.pushState(null, '', s ? `#${s}` : location.pathname); };
  window.addEventListener('popstate', () => ciz());
  function basla() {
    kampanyalar.sort((a, b) => a.kampanya.oncelik - b.kampanya.oncelik);
    ciz();
  }
  function git(d) { adresYaz(d); ciz(); ana.focus({ preventScroll: true }); window.scrollTo({ top: 0 }); }

  function ciz() {
    const { k, s } = adresOku();
    const kampanya = kampanyalar.find((x) => x.kampanya.id === k);
    if (kampanya) kampanyaCiz(kampanya, s);
    else girisCiz();
  }

  function kirintiYaz(parcalar) {
    kirinti.replaceChildren(...parcalar.map(([ad, hedef], i) => el('li', {},
      hedef && i < parcalar.length - 1 ? el('button', { type: 'button', onclick: () => git(hedef), metin: ad }) : el('span', { 'aria-current': 'page', metin: ad }))));
  }

  /* ---------- Giriş ekranı ---------- */
  function girisCiz() {
    delete document.documentElement.dataset.proje;
    document.title = 'Meta reklam planı';
    kirintiYaz([['Bütün kampanyalar']]);
    const projeler = [...new Set(kampanyalar.map((x) => x.proje.id))];
    ana.replaceChildren(
      el('section', { sinif: 'giris', 'aria-labelledby': 'g-b' },
        el('h1', { id: 'g-b', metin: 'Facebook ve Instagram reklam planı' }),
        el('p', { sinif: 'giris-aciklama', metin: 'Bu sayfa reklamları Meta Ads Manager’da nasıl kuracağınızı gösterir. Ads Manager, Meta’nın reklam yönetim ekranıdır. Her kampanya için alanları sırayla doldurun.' }),
        el('ol', { sinif: 'adimlar-ozet' },
          el('li', {}, el('span', {}, el('strong', { metin: 'Kampanyayı seçin. ' }), 'Önce 1. öncelikli kampanyayla başlayın.')),
          el('li', {}, el('span', {}, el('strong', { metin: 'Alanları sırayla doldurun. ' }), 'Her alanda yazacağınız değer ve nedeni vardır.')),
          el('li', {}, el('span', {}, el('strong', { metin: 'Doldurduğunuz alanı işaretleyin. ' }), 'Sayfa ilerlemenizi bu tarayıcıda saklar.')),
        )),
      ...projeler.map((pid) => {
        const grup = kampanyalar.filter((x) => x.proje.id === pid);
        return el('section', { sinif: 'proje-grup', 'aria-labelledby': `p-${pid}` },
          el('h2', { id: `p-${pid}`, metin: grup[0].proje.ad }),
          el('div', { sinif: 'kartlar' }, grup.map((x) => {
            const t = ilerlemeSay(x);
            return el('button', { type: 'button', sinif: 'kart', 'data-proje': pid, onclick: () => git({ k: x.kampanya.id }) },
              el('span', { sinif: 'kart-ust' },
                el('span', { sinif: 'hap hap-oncelik', metin: `${x.kampanya.oncelik}. öncelik` }),
                el('span', { sinif: 'hap', metin: `${x.reklamSetleri.length} reklam seti` }),
                t.tamam ? el('span', { sinif: 'hap hap-iyi', metin: `${t.tamam} / ${t.toplam} alan dolduruldu` }) : null),
              el('h3', { metin: x.kampanya.baslik }),
              el('p', { metin: x.kampanya.ozet }),
              el('span', { sinif: 'kart-dugme', metin: 'Kampanyayı açın' }));
          })));
      }),
    );
  }

  /* ---------- İlerleme ---------- */
  function tumAlanlar(x) {
    const liste = x.kampanya.alanlar.map((a, i) => `kampanya:${i}`);
    for (const s of x.reklamSetleri) {
      s.alanlar.forEach((a, i) => liste.push(`set:${s.id}:${i}`));
      for (const r of s.reklamlar) r.alanlar.forEach((a, i) => liste.push(`reklam:${s.id}:${r.id}:${i}`));
    }
    return liste.map((yol) => `meta-plan:${x.kampanya.id}:${yol}`);
  }
  function ilerlemeSay(x) {
    const hepsi = tumAlanlar(x);
    return { toplam: hepsi.length, tamam: hepsi.filter((k) => isaretOku(k) === '1').length };
  }
  function ilerlemeGuncelle(x) {
    const { toplam, tamam } = ilerlemeSay(x);
    const dolu = document.querySelector('.ilerleme-dolu');
    const metin = document.querySelector('.ilerleme-metin');
    const cubuk = document.querySelector('.ilerleme-cubuk');
    if (!dolu) return;
    dolu.style.inlineSize = `${toplam ? (tamam / toplam) * 100 : 0}%`;
    cubuk.setAttribute('aria-valuenow', String(tamam));
    metin.textContent = `${toplam} alanın ${tamam} tanesini doldurdunuz.`;
  }

  /* ---------- Bilginin durumu ---------- */
  const DURUMLAR = {
    kural: { ad: 'Kural', sinif: 'hap-iyi', aciklama: 'Meta veya yasa bu değeri belirler.' },
    oneri: { ad: 'Öneri', sinif: '', aciklama: 'Araştırmaya dayanan öneridir. Sonuca göre değiştirin.' },
    'hesapta-kontrol': { ad: 'Hesapta kontrol edin', sinif: 'hap-uyari', aciklama: 'Ads Manager’da göründüğü gibi doğrulayın.' },
  };
  const durumHapi = (d) => DURUMLAR[d] ? el('span', { sinif: `hap ${DURUMLAR[d].sinif}`, metin: DURUMLAR[d].ad }) : null;
  const durumAciklamasi = () => el('dl', { sinif: 'durumlar' }, Object.values(DURUMLAR).map((d) => el('div', {}, el('dt', {}, el('span', { sinif: `hap ${d.sinif}`, metin: d.ad })), el('dd', { metin: d.aciklama }))));

  /* ---------- Alan satırı ---------- */
  function alanCiz(x, alan, anahtar, no) {
    const tamam = isaretOku(anahtar) === '1';
    const deger = Array.isArray(alan.deger)
      ? el('ul', {}, alan.deger.map((d) => el('li', { metin: d })))
      : el('p', { metin: duzMetin(alan.deger) });
    const li = el('li', { sinif: 'alan', 'data-tamam': tamam ? 'evet' : 'hayir' },
      el('div', { sinif: 'alan-bas' },
        el('h4', { sinif: 'alan-ad' }, `${no}. ${alan.ekran} `, durumHapi(alan.durum)),
        alan.ingilizce ? el('span', { sinif: 'alan-ing', lang: 'en', metin: `İngilizce ekranda: ${alan.ingilizce}` }) : null),
      el('div', { sinif: 'alan-deger' }, deger),
      alan.neden ? el('p', { sinif: 'alan-neden' }, el('strong', { metin: 'Neden? ' }), alan.neden) : null,
      alan.secenekler?.length ? el('p', { sinif: 'alan-secenek', metin: `Öteki seçenekler: ${alan.secenekler.join(', ')}` }) : null,
      el('div', { sinif: 'alan-araclar' },
        alan.kopyala ? el('button', { type: 'button', sinif: 'dugme', onclick: () => kopyala(duzMetin(alan.deger)) }, 'Değeri kopyalayın') : null,
        el('label', { sinif: 'isaret' },
          el('input', { type: 'checkbox', checked: tamam, onchange: (e) => {
            isaretYaz(anahtar, e.target.checked ? '1' : null);
            li.dataset.tamam = e.target.checked ? 'evet' : 'hayir';
            ilerlemeGuncelle(x);
          } }), 'Bu alanı doldurdum'),
        ...(alan.kaynak ?? []).map((id) => kaynakHaritasi.has(id)
          ? el('a', { sinif: 'kaynak-bag', href: `#kaynak-${id}`, onclick: (e) => { e.preventDefault(); document.getElementById(`kaynak-${id}`)?.scrollIntoView({ behavior: 'smooth' }); } }, `Kaynak ${kaynakHaritasi.get(id)}`)
          : null)));
    return li;
  }
  const alanListesi = (x, alanlar, onek) => el('ol', { sinif: 'alanlar', role: 'list' }, alanlar.map((a, i) => alanCiz(x, a, `meta-plan:${x.kampanya.id}:${onek}:${i}`, i + 1)));

  /* ---------- Kampanya ekranı ---------- */
  function kampanyaCiz(x, secilenSet) {
    document.documentElement.dataset.proje = x.proje.id;
    document.title = `${x.kampanya.baslik} · Meta reklam planı`;
    kaynakHaritasi = new Map((x.kaynaklar ?? []).map((k, i) => [k.id, i + 1]));
    kirintiYaz([['Bütün kampanyalar', {}], [x.kampanya.baslik]]);
    const set = x.reklamSetleri.find((s) => s.id === secilenSet) ?? x.reklamSetleri[0];
    const adimlar = [['kampanya', 'Kampanya'], ['setler', 'Reklam setleri'], ['reklamlar', 'Reklamlar'], ['uyarilar', 'Dikkat edin']];

    const yolculuk = el('nav', { sinif: 'yolculuk', 'aria-label': 'Kampanya adımları' },
      el('ol', {}, adimlar.map(([id, ad], i) => el('li', {},
        el('a', { href: `#${id}`, 'data-hedef': id, onclick: (e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); } },
          el('span', { sinif: 'no', metin: `${i + 1}.` }), ad)))));

    ana.replaceChildren(
      el('section', { sinif: 'kampanya-bas', 'aria-labelledby': 'kb' },
        el('div', { sinif: 'kart-ust' },
          el('span', { sinif: 'hap hap-oncelik', metin: `${x.kampanya.oncelik}. öncelik` }),
          el('span', { sinif: 'hap', metin: x.proje.ad }),
          el('span', { sinif: 'hap', metin: `Hazırlanma: ${x.hazirlanma}` })),
        el('h1', { id: 'kb', metin: x.kampanya.baslik }),
        el('p', { sinif: 'ozet', metin: x.kampanya.ozet }),
        el('div', { sinif: 'ilerleme' },
          el('div', { sinif: 'ilerleme-cubuk', role: 'progressbar', 'aria-label': 'Doldurulan alanlar', 'aria-valuemin': '0', 'aria-valuemax': String(ilerlemeSay(x).toplam) }, el('div', { sinif: 'ilerleme-dolu' })),
          el('p', { sinif: 'ilerleme-metin' }))),
      yolculuk,
      el('section', { sinif: 'bolum', id: 'kampanya', 'aria-labelledby': 'b1' },
        el('h2', { id: 'b1' }, el('span', { sinif: 'no', metin: '1.' }), 'Kampanya alanları'),
        el('p', { sinif: 'bolum-aciklama', metin: 'Ads Manager’da “Oluştur” düğmesine basın. Sonra aşağıdaki alanları sırayla doldurun. Bazı alanlarda bilginin durumunu gösteren bir etiket vardır.' }),
        durumAciklamasi(),
        alanListesi(x, x.kampanya.alanlar, 'kampanya')),
      setBolumu(x, set),
      reklamBolumu(x, set),
      el('section', { sinif: 'bolum', id: 'uyarilar', 'aria-labelledby': 'b4' },
        el('h2', { id: 'b4' }, el('span', { sinif: 'no', metin: '4.' }), 'Dikkat edin'),
        el('ul', { sinif: 'uyarilar' }, (x.uyarilar ?? []).map((u) => el('li', { sinif: 'uyari' }, el('strong', { metin: u.baslik }), el('span', { metin: u.metin })))),
        el('h3', { metin: 'Kaynaklar' }),
        el('ol', { sinif: 'kaynaklar' }, (x.kaynaklar ?? []).map((k) => el('li', { id: `kaynak-${k.id}` },
          el('a', { href: k.url, rel: 'noopener', target: '_blank', metin: k.ad }), k.bakildi ? ` (bakıldı: ${k.bakildi})` : '')))),
    );
    ilerlemeGuncelle(x);
    yolculukIzle();
  }

  function yolculukIzle() {
    const baglar = [...document.querySelectorAll('.yolculuk a')];
    const gozcu = new IntersectionObserver((girdiler) => {
      for (const g of girdiler) if (g.isIntersecting) {
        for (const b of baglar) b.toggleAttribute('aria-current', false);
        const b = baglar.find((x) => x.dataset.hedef === g.target.id);
        b?.setAttribute('aria-current', 'step');
      }
    }, { rootMargin: '-30% 0px -60% 0px' });
    for (const b of baglar) { const h = document.getElementById(b.dataset.hedef); if (h) gozcu.observe(h); }
  }

  /* ---------- Reklam setleri: APG sekme deseni ---------- */
  function setBolumu(x, set) {
    const sekmeler = x.reklamSetleri.map((s) => el('button', {
      type: 'button', role: 'tab', sinif: 'sekme', id: `sekme-${s.id}`, 'aria-selected': String(s.id === set.id), 'aria-controls': 'set-panel', tabindex: s.id === set.id ? '0' : '-1',
      onclick: () => setSec(s.id), onkeydown: sekmeTusu,
    }, el('span', { sinif: 'sekme-ust', metin: `${s.oncelik}. öncelik` }), el('span', { metin: s.baslik })));
    function setSec(id) {
      const { k } = adresOku();
      history.replaceState(null, '', `#${new URLSearchParams({ k, s: id })}`);
      const y = window.scrollY;
      kampanyaCiz(x, id);
      window.scrollTo({ top: y });
      document.getElementById(`sekme-${id}`)?.focus({ preventScroll: true });
    }
    function sekmeTusu(e) {
      const i = sekmeler.indexOf(e.currentTarget);
      const hedef = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: sekmeler.length - 1 }[e.key];
      if (hedef === undefined) return;
      e.preventDefault();
      const s = x.reklamSetleri[(hedef + sekmeler.length) % sekmeler.length];
      setSec(s.id);
    }
    return el('section', { sinif: 'bolum', id: 'setler', 'aria-labelledby': 'b2' },
      el('h2', { id: 'b2' }, el('span', { sinif: 'no', metin: '2.' }), 'Reklam setleri'),
      el('p', { sinif: 'bolum-aciklama', metin: 'Her persona için ayrı bir reklam seti açın. Persona, reklamın hedeflediği kişi tipidir. Bir sekme seçin ve o setin alanlarını doldurun.' }),
      el('div', { sinif: 'sekmeler', role: 'tablist', 'aria-label': 'Reklam setleri' }, sekmeler),
      el('div', { sinif: 'sekme-panel', id: 'set-panel', role: 'tabpanel', 'aria-labelledby': `sekme-${set.id}` },
        el('p', { metin: set.ozet }),
        set.kitle ? kitleCiz(set.kitle) : null,
        alanListesi(x, set.alanlar, `set:${set.id}`),
        olcumCiz(set.olcum)));
  }

  /* ---------- Ölçüm ve deneme planı (yalnız verisi olan setlerde) ---------- */
  function olcumCiz(o) {
    if (!o) return null;
    const liste = (ad, ogeler, numarali) => el(numarali ? 'ol' : 'ul', { 'aria-label': ad }, ogeler);
    return el('section', { sinif: 'olcum', 'aria-labelledby': 'olcum-b' },
      el('h3', { id: 'olcum-b', metin: o.baslik }),
      el('p', { metin: o.anaOlcu }),
      el('p', { metin: o.uygunBasvuru }),
      el('p', { metin: o.sifirKurali }),
      el('h4', { metin: 'Karar kuralları' }),
      liste('Karar kuralları', o.kararlar.map((k) => el('li', { metin: k }))),
      el('h4', { metin: '7 günlük deneme' }),
      el('p', { metin: o.deneme }),
      liste('Deneme takvimi', o.takvim.map((t) => el('li', { metin: t })), true),
      el('p', { metin: o.ornekNotu }),
      el('h4', { metin: 'Yayından önce bitecek işler' }),
      liste('Yayından önce bitecek işler', o.isler.map((i) => el('li', {}, el('span', { sinif: 'sorumlu', metin: `Sorumlu: ${i.sorumlu}. ` }), i.is)), true));
  }

  /* ---------- Kitle paneli ve yarıçap çizimi ---------- */
  function kitleCiz(kitle) {
    const halkalar = [...(kitle.konum?.halkalar ?? [])].sort((a, b) => a.km - b.km);
    const enBuyuk = Math.max(...halkalar.map((h) => h.km), kitle.konum?.yaricapKm ?? 1);
    let secili = kitle.konum?.yaricapKm ?? halkalar.at(-1)?.km;
    const cizim = svg('svg', { viewBox: '0 0 300 300', class: 'harita', role: 'img', 'aria-label': `Merkez ${kitle.konum?.pin?.ad ?? ''}. Seçili yarıçap ${secili} kilometre.` });
    const ilceListesi = el('ul', { sinif: 'haplar', 'aria-live': 'polite' });
    const dugmeler = el('div', { sinif: 'halka-sec', role: 'group', 'aria-label': 'Yarıçap halkası' });
    function guncelle() {
      cizim.replaceChildren();
      cizim.setAttribute('aria-label', `Merkez ${kitle.konum?.pin?.ad ?? ''}. Seçili yarıçap ${secili} kilometre.`);
      for (const h of [...halkalar].reverse()) {
        const r = 20 + (h.km / enBuyuk) * 118;
        cizim.append(svg('circle', { cx: 150, cy: 150, r, class: h.km === secili ? 'halka halka-secili' : 'halka' }));
        const t = svg('text', { x: 150 + r * 0.71 + 4, y: 150 - r * 0.71, 'text-anchor': 'start' });
        t.textContent = `${h.km} km`;
        cizim.append(t);
      }
      cizim.append(svg('circle', { cx: 150, cy: 150, r: 8, class: 'pin' }));
      const ad = svg('text', { x: 150, y: 176, 'text-anchor': 'middle', class: 'ilce' });
      ad.textContent = kitle.konum?.pin?.kisaAd ?? 'Merkez';
      cizim.append(ad);
      const halka = halkalar.find((h) => h.km === secili);
      ilceListesi.replaceChildren(...(halka?.ilceler ?? []).map((i) => el('li', { sinif: 'hap', metin: i })));
      for (const d of dugmeler.children) d.setAttribute('aria-pressed', String(Number(d.dataset.km) === secili));
    }
    for (const h of halkalar) dugmeler.append(el('button', { type: 'button', sinif: 'dugme', 'data-km': h.km, onclick: () => { secili = h.km; guncelle(); } }, `${h.km} km`));
    guncelle();
    const satir = (ad, deger) => deger ? el('div', {}, el('dt', { metin: ad }), el('dd', { metin: Array.isArray(deger) ? deger.join(', ') : deger })) : null;
    return el('div', { sinif: 'kitle' },
      cizim,
      el('div', { sinif: 'kitle-bilgi' },
        el('h3', { metin: 'Kitle özeti' }),
        el('dl', { sinif: 'tanim' },
          satir('Merkez nokta', kitle.konum?.pin ? `${kitle.konum.pin.ad} (${kitle.konum.pin.enlem}, ${kitle.konum.pin.boylam})` : null),
          satir('Önerilen yarıçap', kitle.konum?.yaricapKm ? `${kitle.konum.yaricapKm} km` : null),
          satir('Yaş', kitle.yas), satir('Cinsiyet', kitle.cinsiyet), satir('Dil', kitle.diller),
          satir('İlgi alanları ve davranışlar', kitle.dahil), satir('Daraltma', kitle.daralt), satir('Hariç tutulanlar', kitle.haric)),
        halkalar.length ? el('div', {}, el('p', { metin: 'Bir halka seçin. O halkanın içindeki ilçeler aşağıda görünür.' }), dugmeler) : null,
        ilceListesi));
  }

  /* ---------- Reklamlar ---------- */
  function reklamBolumu(x, set) {
    return el('section', { sinif: 'bolum', id: 'reklamlar', 'aria-labelledby': 'b3' },
      el('h2', { id: 'b3' }, el('span', { sinif: 'no', metin: '3.' }), `Reklamlar: ${set.baslik}`),
      el('p', { sinif: 'bolum-aciklama', metin: 'Bu reklamlar seçili reklam setinin içindedir. Başka bir setin reklamları için 2. adımda o seti seçin.' }),
      gorselKurallari(x.gorselYonergesi),
      el('div', { sinif: 'reklamlar' }, set.reklamlar.map((r) => el('article', { sinif: 'reklam', 'aria-labelledby': `r-${r.id}` },
        el('h3', { id: `r-${r.id}`, metin: r.baslik }),
        onizleme(x, r.onizleme),
        el('div', { sinif: 'sekme-panel' },
          gorselCiz(r.gorsel),
          alanListesi(x, r.alanlar, `reklam:${set.id}:${r.id}`),
          r.form ? formCiz(r.form) : null)))));
  }
  /* ---------- Görsel yönergesi ---------- */
  const promptKutusu = (ad, metin, dugme) => el('div', { sinif: 'prompt' },
    el('p', { sinif: 'prompt-ad', metin: ad }),
    el('pre', { lang: 'en', metin }),
    el('button', { type: 'button', sinif: 'dugme', onclick: () => kopyala(metin) }, dugme));
  function gorselKurallari(g) {
    if (!g) return null;
    return el('details', { sinif: 'gorsel-kurallar' },
      el('summary', { metin: g.baslik }),
      el('p', { metin: g.aciklama }),
      el('ol', {}, g.kurallar.map((k) => el('li', { metin: k }))),
      el('p', { metin: g.promptNotu }),
      el('p', { metin: g.negatifNotu }),
      promptKutusu('Negatif prompt (bütün görseller için aynı)', g.negatif, 'Negatif promptu kopyalayın'));
  }
  function gorselCiz(g) {
    if (!g) return null;
    return el('section', { sinif: 'gorsel', 'aria-label': 'Görsel nasıl olmalı?' },
      el('h4', { metin: 'Görsel nasıl olmalı?' }),
      el('p', {}, el('strong', { metin: 'Kim görür? ' }), g.kitle),
      el('p', {}, el('strong', { metin: 'Neden ilgisini çeker? ' }), g.cekim),
      el('ul', {}, g.maddeler.map((m) => el('li', { metin: m }))),
      ...g.istemler.map((i) => promptKutusu(`Prompt: ${i.ad}`, i.prompt, 'Promptu kopyalayın')));
  }

  function onizleme(x, o) {
    if (!o) return el('div');
    return el('figure', { sinif: 'onizleme', 'aria-label': 'Reklamın telefondaki görünümü' },
      el('div', { sinif: 'oz-bas' },
        el('span', { sinif: 'oz-logo', 'aria-hidden': 'true', metin: (x.proje.marka ?? x.proje.ad).slice(0, 1) }),
        el('span', {}, el('span', { sinif: 'oz-ad', metin: x.proje.marka ?? x.proje.ad }), el('br'), el('span', { sinif: 'oz-sponsor', metin: 'Sponsorlu' }))),
      el('p', { sinif: 'oz-metin', metin: o.birincilMetin }),
      el('div', { sinif: 'oz-gorsel' }, el('strong', { metin: o.gorselYazisi ?? o.baslik }), el('span', { metin: `Görsel fikri: ${o.gorselFikri}` })),
      el('div', { sinif: 'oz-cta' },
        el('span', { sinif: 'oz-cta-metin' }, el('b', { metin: o.baslik }), o.aciklama ?? ''),
        el('span', { sinif: 'dugme-kucuk', metin: o.dugme })));
  }
  function formCiz(f) {
    return el('div', { sinif: 'form' },
      el('h4', { metin: `Başvuru formu: ${f.ad}` }),
      el('p', { metin: `Form türü: ${f.tur}` }),
      f.giris ? el('p', { metin: `Giriş metni: ${f.giris}` }) : null,
      el('ol', {}, (f.sorular ?? []).map((s) => el('li', {}, el('span', { metin: s.soru }), s.secenekler ? el('span', { sinif: 'secenekler', metin: ` Seçenekler: ${s.secenekler.join(', ')}.` }) : el('span', { sinif: 'secenekler', metin: ` Yanıt türü: ${s.tur}.` }), s.istegeBagli ? el('span', { sinif: 'secenekler', metin: ' Bu soru isteğe bağlıdır.' }) : null))),
      f.sormayin ? el('div', {}, el('p', { metin: 'Formda şu bilgileri sormayın. Bu bilgiler ilk başvuru için gerekmez. Kişisel verileri koruma kanunu gereksiz bilgi toplamayı yasaklar.' }),
        el('ul', { 'aria-label': 'Formda sormayın' }, f.sormayin.map((m) => el('li', { metin: m })))) : null,
      f.gizlilik ? el('p', { metin: `Gizlilik: ${f.gizlilik}` }) : null,
      f.onay ? el('p', { metin: f.onay }) : null,
      f.bitis ? el('p', { metin: `Bitiş ekranı: ${f.bitis}` }) : null);
  }

  yukle();
})();
