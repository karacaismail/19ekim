import { addDays, daysBetween, longDate, monthName, nextMonth, shiftText, shortDate } from '../lib/dates';
import { int, num, pct, tl, tlExact } from '../lib/format';
import { DEFAULT_PARAMS, yillikAySayisi, type Params } from './params';
import type { PlanRow, RoleKey, Status } from './types';

export const meta = {
  planDate: '19 Ekim 2026 Pazartesi',
  siteTitle: 'iStoc Satış ve Pazarlama Planı',
  shortTitle: 'Satış ve Pazarlama Planı',
  description: 'iStoc’un 90 günlük satış ve pazarlama planı. Kimin ne zaman ne yapacağını, hedefleri ve eylem planını gösterir.',
};

/* ---------- Tipler ---------- */

export interface TargetRow {
  source: string;
  short: string;
  role: RoleKey;
  kayit: number[];
  aktif: number[];
}

export interface CalendarEvent {
  date: string;
  title: string;
  role: RoleKey;
  detail: string;
  status: Status;
}

export interface HiringStep {
  no: number;
  title: string;
  role: RoleKey;
  date: string;
  count: string;
  note: string;
  status: Status;
}

export interface GovNode {
  name: string;
  role?: RoleKey;
  children?: GovNode[];
}

export interface Checkpoint {
  day: string;
  date: string;
  aktif: number;
  kayit: number;
  ciro: number;
  rule: string;
}

export interface PayRule {
  who: string;
  role: RoleKey;
  status: string;
  fixed: string;
  cost: string;
  commission: string;
}

/**
 * CRM aşamaları (Frappe CRM). Prim kazanım kabul kriterleri aşamalarla aynıdır: satış ancak Onboarding, Mağaza,
 * İlk ürünler ve Ödeme aşamalarının hepsi tamamlanınca prim doğurur. Her aşamadan “Kayıp”a geçiş neden alanıyla.
 */
export interface CrmStage {
  stage: string;
  rule: string;
  owner: string;
  commission: boolean;
}

export interface WorkPeriod {
  name: string;
  from: string;
  to: string;
  weeks: number;
  weekday: string;
  saturday: string;
  weekly: number;
  overtimePerWeek: number;
  organizer: string;
  organizerOvertimePerWeek: number;
}

export interface Decision {
  topic: string;
  decision: string;
}

/** owner: karar veren (yalnız İsmail Karaca veya yatırımcı); preparer: seçenekleri hazırlayan. */
export interface OpenDecision {
  topic: string;
  proposal: string;
  owner: RoleKey;
  preparer?: RoleKey;
  deadline: string;
}

/* ---------- Sabit içerik ---------- */

/**
 * Kaynak × ay: kayıt (üye + aktif) ve yeni aktif satıcı, varsayılan hedeflerle (600 kayıt, 100 aktif).
 * Saha satırı Aralık’ta eklenen saha personelini içerir: kapasite açığı (Aralık 15 kayıt · 2 aktif, Ocak 30 · 6) onun hedefidir.
 */
const BASE_TARGET_PLAN: TargetRow[] = [
  { source: 'Saha ekibi ve ekip lideri', short: 'Saha ekibi', role: 'saha-uzmani', kayit: [80, 145, 195], aktif: [10, 22, 31] },
  { source: 'Çok katmanlı pazarlama ağı', short: 'MLM ağı', role: 'ekip-lideri', kayit: [0, 15, 30], aktif: [0, 3, 6] },
  { source: 'Organizatör eğitimleri (Aralık’tan)', short: 'Organizatör', role: 'organizator', kayit: [0, 20, 40], aktif: [0, 4, 8] },
  { source: 'İstoç Pazarlama CRM uzmanı ve dijital pazarlama uzmanı (uzaktan)', short: 'CRM uzmanı ve dijital', role: 'pazarlamaci', kayit: [15, 25, 35], aktif: [2, 6, 8] },
];

export const crmStages: CrmStage[] = [
  { stage: 'Aday', rule: 'Adayın iletişim bilgisi ve geldiği kanal kayda yazıldı', owner: 'İstoç Pazarlama CRM uzmanı, dijital pazarlama uzmanı ya da temsilci', commission: false },
  { stage: 'Randevu', rule: 'Saha personelinin ya da temsilcinin ziyaret tarihi belli oldu', owner: 'İstoç Pazarlama CRM uzmanı', commission: false },
  { stage: 'Kayıt', rule: 'Satıcı istoc.com’da üye hesabı açtı', owner: 'Saha ekibi veya temsilci', commission: false },
  { stage: 'Onboarding', rule: 'Müşterinin başlangıç (onboarding) kontrol listesi 48 saat içinde tamamlandı', owner: 'Saha ekibi veya temsilci', commission: true },
  { stage: 'Mağaza açıldı', rule: 'istoc.com mağazası yayında', owner: 'Saha ekibi veya temsilci', commission: true },
  { stage: 'İlk ürünler', rule: 'İlk ürünler mağazaya yüklendi', owner: 'Saha ekibi veya temsilci', commission: true },
  { stage: 'Ödeme', rule: 'İlk ödeme tahsil edildi, satıcı aktif sayılır ve prim hak edilir', owner: 'Saha ekibi veya temsilci', commission: true },
  { stage: 'Yenileme', rule: 'Satıcı aylık ödemeye devam ediyor. Ödeme durursa saha ekibi kaydı “Kayıp” aşamasına taşır. Saha ekibi durma nedenini de kayda yazar.', owner: 'Saha ekibi', commission: false },
];

/* ---------- Yardımcılar ---------- */

/** Tam sayıları toplamı `total` olacak biçimde orantılı ölçekler (en büyük kalan yöntemi). */
export function scaleInts(values: number[], total: number) {
  const sum = values.reduce((a, b) => a + b, 0);
  if (!sum) return values.map(() => 0);
  const raw = values.map((v) => (v * total) / sum);
  const out = raw.map(Math.floor);
  let rest = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((v, i) => [v - Math.floor(v), i] as const).sort((a, b) => b[0] - a[0]);
  for (const [, i] of order) {
    if (rest <= 0) break;
    out[i] += 1;
    rest -= 1;
  }
  return out;
}

function scalePlan(rows: TargetRow[], aktif: number, kayit: number): TargetRow[] {
  const a = scaleInts(rows.flatMap((r) => r.aktif), aktif);
  const k = scaleInts(rows.flatMap((r) => r.kayit), kayit);
  return rows.map((r, i) => ({ ...r, aktif: a.slice(i * 3, i * 3 + 3), kayit: k.slice(i * 3, i * 3 + 3) }));
}

/** Pazar günü ve 1 Ocak iş günü değildir (Cumartesi çalışılır). */
function firstWorkday(iso: string) {
  let day = iso;
  for (let i = 0; i < 3; i++) {
    const weekday = new Date(`${day}T00:00:00Z`).getUTCDay();
    if (weekday === 0 || day.endsWith('-01-01')) day = addDays(day, 1);
    else break;
  }
  return day;
}

const millions = (value: number) => `${num(Math.round(value / 100_000) / 10)} milyon ₺`;

/* ---------- Fabrika ---------- */

export function makeProgram(p: Params) {
  const d1 = daysBetween(DEFAULT_PARAMS.startDate, p.startDate);
  const d2 = daysBetween(DEFAULT_PARAMS.decStartDate, p.decStartDate);
  const s1 = (iso: string) => addDays(iso, d1);
  const t1 = (text: string) => shiftText(text, d1);
  const t2 = (text: string) => shiftText(text, d2);

  const start = p.startDate;
  const dec = p.decStartDate;
  /** Tek kural: başlangıç günü 0. gündür, “N. gün” başlangıçtan N gün sonradır (kullanıcı kararı 16 Kasım 2026, 3.4). */
  const day30 = addDays(start, 30);
  const day60 = addDays(start, 60);
  const day90 = addDays(start, 90);
  const gunSirasi = `Gün sırası ${longDate(start)} gününden sayılır`;
  const period2Start = addDays(day90, 2);
  const firstDay = firstWorkday(start);
  const MONTHS = [monthName(start), monthName(nextMonth(start)), monthName(nextMonth(nextMonth(start)))];

  /* Hedefler ve ciro */
  const CIRO_TARGET = p.ciroTarget;
  const SUBSCRIPTION_EUR = p.subscriptionEur;
  const EUR_TRY = p.eurTry;
  const SUBSCRIPTION_TRY = p.subscriptionEur * p.eurTry;
  /** Yıllık peşin ücret: 12 ayın ücreti, %15 indirimle 10,2 ay (kullanıcı kararı 20 Aralık 2026 Pazar). */
  const ANNUAL_TRY = SUBSCRIPTION_TRY * yillikAySayisi(p);
  const planRetention = p.planRetention / 100;
  const targetPlan = scalePlan(BASE_TARGET_PLAN, p.activeTarget, p.activeTarget + p.memberTarget).map((r) =>
    r.role === 'saha-uzmani' ? { ...r, source: `Saha ekibi (${int(p.sahaCount + p.sahaDecCount)} kişi) ve ekip lideri` } : r,
  );
  const NEW_ACTIVE = [0, 1, 2].map((m) => targetPlan.reduce((sum, t) => sum + t.aktif[m], 0));
  const NEW_KAYIT = [0, 1, 2].map((m) => targetPlan.reduce((sum, t) => sum + t.kayit[m], 0));

  /** Aylık elde tutma r ile 90 günde ödeme (satıcı-ay): her ay yeni gelenler + önceki ayların yenilemeleri. */
  const payments = (r: number) => {
    const [a, b, c] = NEW_ACTIVE;
    const monthly = [a, b + a * r, c + b * r + a * r * r];
    return { monthly, renewals: [0, a * r, b * r + a * r * r], total: monthly[0] + monthly[1] + monthly[2] };
  };
  const reaches = (r: number) => payments(r).total * SUBSCRIPTION_TRY >= CIRO_TARGET;
  /** Hedef için gereken en düşük aylık elde tutma (tam yüzde); %100 de yetmezse null. */
  const retentionThreshold = (() => {
    if (!reaches(1)) return null;
    for (let r = 0; r <= 100; r++) if (reaches(r / 100)) return r / 100;
    return 1;
  })();
  const RETENTION_SCENARIOS = [...new Set([0, 0.5, retentionThreshold ?? 1, planRetention, 1])].sort((a, b) => a - b);
  const worstCiro = payments(0).total * SUBSCRIPTION_TRY;
  const gap = Math.max(0, CIRO_TARGET - worstCiro);

  const targets = [
    { label: 'Aktif satıcı', value: int(p.activeTarget), note: `Ayda ${num(p.subscriptionEur)} € öder. Hedef günü ${longDate(day90)}.` },
    { label: 'Üye satıcı', value: int(p.memberTarget), note: `Kayıtlı ama ödeme yapmayan satıcı. Hedef günü ${longDate(day90)}.` },
    { label: 'Ciro', value: `En az ${tl(CIRO_TARGET)}`, note: `${longDate(start)} ile ${longDate(day90)} arası` },
    {
      label: 'Aylık elde tutma',
      value: retentionThreshold === null ? 'Yetmez' : `En az ${pct(retentionThreshold)}`,
      note: retentionThreshold === null ? 'Hedefe yalnız abonelikle ulaşılamaz' : 'Oran bunun altına düşerse ciro hedefin altında kalır',
    },
  ];

  /* Kontrol noktaları (plan senaryosu) */
  const plan = payments(planRetention);
  let cumAktif = 0;
  let cumKayit = 0;
  let cumPaid = 0;
  const cumulative = [0, 1, 2].map((m) => {
    cumAktif += NEW_ACTIVE[m];
    cumKayit += NEW_KAYIT[m];
    cumPaid += plan.monthly[m];
    return { aktif: cumAktif, kayit: cumKayit, ciro: Math.round(cumPaid * SUBSCRIPTION_TRY) };
  });
  const checkpoints: Checkpoint[] = [
    { day: '30. gün', date: day30, ...cumulative[0], rule: t1('Ekip lideri seçildi mi (27 Kasım Cuma)? Başarı ölçütleri (KPI) gerçek sonuçlara göre yeniden ayarlanır.') },
    { day: '60. gün', date: day60, ...cumulative[1], rule: 'Planı sürdür, iyileştir veya durdur.' },
    { day: '90. gün', date: day90, ...cumulative[2], rule: `2. çeyrek planı hazırlanır. Dönem 2 mesai düzeni ${longDate(period2Start)} gününden itibaren geçerlidir.` },
  ];

  /* Kadro */
  const sahaDecLabel =
    p.sahaDecCount === 0
      ? ''
      : p.sahaDecCount === 1
        ? `${int(p.sahaCount + 1)}. saha personeli`
        : `${int(p.sahaCount + 1)}.–${int(p.sahaCount + p.sahaDecCount)}. saha personeli`;
  const initialCount = p.asistanCount + p.masaCount + p.segikaCount + p.sahaCount + p.dijitalCount;
  const decStarters = [p.organizatorCount ? 'organizatör' : '', 'ekip lideri', sahaDecLabel].filter(Boolean);
  const decTitle = `${decStarters.join(', ').replace(/^./, (c) => c.toUpperCase())} başlar`;

  /* Ücret, prim ve kota */
  const salaries = {
    saha: p.sahaSalary,
    lead: p.sahaSalary + p.leadUplift,
    masa: p.masaSalary,
    segika: p.segikaSalary,
    dijital: p.minWage * p.dijitalMultiplier,
    asistan: p.minWage * p.asistanMultiplier,
    organizator: p.organizatorSalary,
  };
  const cost = (salary: number) => salary * p.costFactor;
  /** Saha kotası: ay içinde kendi işveren maliyeti kadar satış; sonrasında her satış prim doğurur. */
  const quota = cost(p.sahaSalary);
  const decMonths = Math.max(0, Math.round(daysBetween(dec, day90) / 30));
  const dijitalStart = p.asistanCount ? start : p.dijitalAltDate;
  const dijitalMonths = Math.max(0, Math.round(daysBetween(dijitalStart, day90) / 30));
  /** 90 günde işveren maliyeti (kişi-ay × aylık maliyet). Ekip lideri saha kadrosundan çıkar; farkı Aralık’tan. */
  const staffCost90 = [
    [p.sahaCount * 3 + p.sahaDecCount * decMonths, salaries.saha],
    [decMonths, p.leadUplift],
    [p.masaCount * 3, salaries.masa],
    [p.segikaCount * 3, salaries.segika],
    [p.dijitalCount * dijitalMonths, salaries.dijital],
    [p.asistanCount * 3, salaries.asistan],
    [p.organizatorCount * decMonths, salaries.organizator],
  ].reduce((sum, [months, salary]) => sum + cost(months * salary), 0);
  const sahaCost90 = cost((p.sahaCount * 3 + p.sahaDecCount * decMonths) * p.sahaSalary);
  const maxPayout = p.commission + p.sponsorShare + p.sponsorShare2 + p.leadTeamShare;

  /** Çarpan verilirse asgari ücret çarpanı yazılır; verilmezse net ₺ karar (kullanıcı kararı 2026-10-27). */
  const sgk = (who: string, role: RoleKey, salary: number, multiplier?: number): PayRule => ({
    who,
    role,
    status: 'SGK’lı çalışan',
    fixed: multiplier ? `Ayda ${tl(salary)} maaş (asgari ücretin ${num(multiplier)} katı)` : `Ayda ${tl(salary)} net maaş`,
    cost: `Ayda ${tl(cost(salary))}`,
    commission: 'Yok (yalnız maaş)',
  });

  const payRules: PayRule[] = [
    {
      who: 'Saha satış personeli',
      role: 'saha-uzmani',
      status: 'SGK’lı çalışan',
      fixed: `Ayda ${tl(p.sahaSalary)} maaş`,
      cost: `Ayda ${tl(cost(p.sahaSalary))} (maaşın ${num(p.costFactor)} katı)`,
      commission: `Kota ay içinde ${tl(quota)} satıştır. Kotadan sonra satış başına ${tl(p.commission)} prim ödenir.`,
    },
    {
      who: `Ekip lideri (saha ekibinden seçilir, ${shortDate(dec)} günü başlar)`,
      role: 'ekip-lideri',
      status: 'SGK’lı çalışan',
      fixed: `Ayda ${tl(salaries.lead)} maaş (saha maaşı ve ${tl(p.leadUplift)} liderlik farkı)`,
      cost: `Ayda ${tl(cost(salaries.lead))}`,
      commission: `Kendi kotası ayda ${tl(cost(salaries.lead))} satıştır. Kotayı aşınca her satış için ${tl(p.commission)} prim alır. Ayrıca ekibin her satışından ${tl(p.leadTeamShare)} alır.`,
    },
    {
      who: 'Çok katmanlı pazarlama (MLM) temsilcisi',
      role: 'ekip-lideri',
      status: 'Çalışan değildir, kendi şirketi üzerinden hizmet faturası keser',
      fixed: 'Yok',
      cost: '0 ₺ sabit',
      commission: `İlk satıştan başlayarak her satış için ${tl(p.commission)} alır. Getirdiği temsilcinin her satışından ${tl(p.sponsorShare)} sponsor payı da alır. Pay en çok 2 kademe yukarı gider. Sponsorun sponsoru aynı satıştan ${tl(p.sponsorShare2)} alır.`,
    },
    sgk('İstoç Pazarlama CRM uzmanı', 'pazarlamaci', salaries.masa),
    sgk('Segika CRM', 'segika', salaries.segika),
    sgk('Dijital pazarlama', 'dijital-pazarlama', salaries.dijital, p.dijitalMultiplier),
    sgk('Asistan', 'asistan', salaries.asistan, p.asistanMultiplier),
    sgk('Organizatör', 'organizator', salaries.organizator),
  ];

  /* Takvim */
  const calendarEvents: CalendarEvent[] = [
    { date: p.metaStartDate, title: 'Meta reklamları başlar', role: 'yonetici', detail: `${tl(p.metaWeekly)} / hafta, sürekli. Sorumlu İsmail Karaca.`, status: 'karar' },
    { date: s1('2026-10-28'), title: 'Teklifler', role: 'yonetici', detail: `${initialCount} kişi: asistan, İstoç Pazarlama CRM uzmanı, Segika CRM, ${int(p.sahaCount)} saha satış uzmanı, dijital pazarlama uzmanı`, status: 'karar' },
    { date: s1('2026-10-30'), title: 'Sözleşme ve SGK', role: 'yonetici', detail: 'Fazla çalışma için yazılı onay dahil', status: 'karar' },
    {
      date: start,
      title: `${initialCount} kişi başlar`,
      role: 'saha-uzmani',
      detail: `Asistan, İstoç Pazarlama CRM uzmanı, Segika CRM, saha satış uzmanı (${int(p.sahaCount)}), dijital pazarlama uzmanı. İlk iş günü ${shortDate(firstDay)}.`,
      status: 'karar',
    },
    { date: s1('2026-11-16'), title: 'Temsilci reklamları başlar', role: 'dijital-pazarlama', detail: `Haftada en fazla ~${int(p.applicationsWeekly)} başvuru`, status: 'karar' },
    { date: s1('2026-11-23'), title: 'İlk MLM bilgilendirme', role: 'ekip-lideri', detail: 'Ofis toplantı salonu', status: 'oneri' },
    { date: s1('2026-11-27'), title: 'Ekip lideri kararı', role: 'ekip-lideri', detail: 'Puan tablosuyla, mevcut ekipten seçilir', status: 'karar' },
    { date: dec, title: decTitle, role: 'organizator', detail: t2('Eğitimler 7 Aralık Pazartesi gününden itibaren her iş günü 17:00'), status: 'karar' },
    { date: day60, title: '60. gün kontrolü', role: 'yatirimci', detail: `≥ ${cumulative[1].aktif} aktif satıcı, ≥ ${millions(cumulative[1].ciro)}`, status: 'karar' },
    { date: p.dijitalAltDate, title: 'Asistan yoksa: dijital başlar', role: 'dijital-pazarlama', detail: `İlk iş günü ${shortDate(firstWorkday(p.dijitalAltDate))}`, status: 'bekliyor' },
    { date: day90, title: '90. gün değerlendirmesi', role: 'yatirimci', detail: `${int(p.activeTarget)} aktif, ${int(p.memberTarget)} üye, ≥ ${tl(CIRO_TARGET)}`, status: 'karar' },
  ].sort((a, b) => a.date.localeCompare(b.date)) as CalendarEvent[];

  /** İstihdam sırası (kararınız); Segika sonradan eklendi. */
  const hiringOrder: HiringStep[] = [
    { no: 1, title: 'İsmail Karaca', role: 'yonetici', date: 'Şimdi', count: '—', note: 'Strateji ve operasyonu yönetir. Dijital pazarlama uzmanı gelene kadar Meta reklamlarını da yürütür', status: 'karar' },
    { no: 2, title: 'Asistan', role: 'asistan', date: longDate(start), count: String(p.asistanCount), note: `Onay bekliyor. Asistan alınmazsa dijital pazarlama ${longDate(p.dijitalAltDate)} günü başlar`, status: 'bekliyor' },
    { no: 3, title: 'İstoç Pazarlama CRM uzmanı', role: 'pazarlamaci', date: longDate(start), count: String(p.masaCount), note: 'Günde 100 arama, 2 randevu', status: 'karar' },
    { no: 4, title: 'Saha satış uzmanı', role: 'saha-uzmani', date: longDate(start), count: String(p.sahaCount), note: 'Kayıt, onboarding ve abonelik işlerini yürütür, sonra ağla büyür', status: 'karar' },
    { no: 5, title: 'Dijital pazarlama', role: 'dijital-pazarlama', date: `${longDate(start)} (asistan yoksa ${longDate(p.dijitalAltDate)})`, count: String(p.dijitalCount), note: t1('Ölçüm araçları Google Analytics 4 (GA4), Yandex Metrica ve Google Tag Manager (GTM) 13 Kasım Cuma günü kurulur. Ocak’ta günde 3 video, %80 otomatik paylaşım'), status: 'karar' },
    { no: 6, title: 'Organizatör', role: 'organizator', date: longDate(dec), count: String(p.organizatorCount), note: 'Haftada 5 eğitim, ≥ 50 katılımcı', status: 'karar' },
    { no: 7, title: 'Saha satış uzmanı: Aralık takviyesi', role: 'saha-uzmani', date: longDate(dec), count: String(p.sahaDecCount), note: 'Kapasite açığını kapatır: 45 kayıt, 8 aktif satıcı', status: 'karar' },
    { no: 8, title: 'Segika CRM', role: 'segika', date: longDate(start), count: String(p.segikaCount), note: 'SGK teşvik yazılımını satar. Görevleri İstoç Pazarlama CRM uzmanının görevleriyle aynıdır', status: 'karar' },
  ];

  /* İsmail Karaca’nın eylem planı */
  const managerPlan: PlanRow[] = [
    { from: s1('2026-10-19'), to: s1('2026-10-31'), action: `${longDate(p.metaStartDate)} günü Meta reklamlarını başlatır. ${initialCount} kişiyi işe alır. CRM’i kurar`, target: t1('Sözleşmeler 30 Ekim 2026 Cuma gününe kadar imzalanır. CRM 31 Ekim 2026 Cumartesi gününe kadar kurulur'), milestone: true },
    { from: s1('2026-11-02'), to: s1('2026-11-27'), action: `Kazanç planını hukuk açısından kontrol ettirir. Organizatör ve ${sahaDecLabel || 'saha personeli'} için işe alım yapar. Ekip liderini seçer`, target: t1('Hukuk kontrolü 14 Kasım 2026 Cumartesi gününe kadar biter. Ekip lideri 27 Kasım 2026 Cuma gününe kadar seçilir') },
    { from: s1('2026-11-30'), to: day60, action: `${decTitle} (${longDate(dec)}). 60. gün kontrolünü yapar. ${gunSirasi}`, target: `${longDate(day60)} gününe kadar en az ${cumulative[1].aktif} aktif satıcı olur`, milestone: true },
    { from: s1('2027-01-04'), to: day90, action: `90. gün değerlendirmesini yapar. ${gunSirasi}. 2. çeyrek planını hazırlar. ${longDate(period2Start)} günü yeni çalışma düzeni başlar. Bu düzende haftada 45 saat çalışılır`, target: `Karar ${longDate(day90)} günü verilir`, milestone: true },
  ];

  /** Planlama panosundaki karar şeması (ağaç). */
  const governanceTree: GovNode = {
    name: 'Yatırımcı (ürün, bütçe, zarar sınırı)',
    role: 'yatirimci',
    children: [
      {
        name: 'İsmail Karaca (maliyet, kanıt, kapasite)',
        role: 'yonetici',
        children: [
          {
            name: 'Harcama yetki sınırı (tutar henüz belirlenmedi)',
            role: 'yonetici',
            children: [
              { name: 'Sınır içindeyse İsmail Karaca karar verir', role: 'yonetici' },
              { name: 'Sınır aşılırsa yatırımcı karar verir (planlama toplantısı)', role: 'yatirimci' },
            ],
          },
          {
            name: 'Kanal seçimi (yalnız A veya B)',
            role: 'yatirimci',
            children: [
              { name: 'A kanalı (iç satış ve saha, seçili)', role: 'saha-uzmani' },
              { name: 'B kanalı (dijital yoldan müşteri bulma)', role: 'dijital-pazarlama' },
            ],
          },
          {
            name: `Kontroller (${shortDate(day60)} ve ${shortDate(day90)})`,
            role: 'yatirimci',
            children: [
              { name: 'Sınır içinde, kanıt yeterliyse sürdür', role: 'saha-uzmani' },
              { name: 'Sınır içinde, kanıt yetersizse iyileştir', role: 'organizator' },
              { name: 'Sınır dolarsa durdur (yükümlülük, yatırımcı kararı)', role: 'yonetici' },
            ],
          },
        ],
      },
    ],
  };

  /* Mesai modeli (4857 sayılı İş Kanunu tavanları) */
  const OVERTIME_CAP = p.overtimeCap;
  const LEGAL_LIMITS = [
    { rule: 'Haftalık normal çalışma', limit: 'En çok 45 saat', source: 'İş Kanunu, 63. madde' },
    { rule: 'Günlük çalışma (fazla çalışma dahil)', limit: 'En çok 11 saat', source: 'İş Kanunu, 63. madde ve Fazla Çalışma Yönetmeliği' },
    { rule: 'Yıllık fazla çalışma', limit: `En çok ${int(OVERTIME_CAP)} saat`, source: 'İş Kanunu, 41. madde' },
    { rule: 'Fazla çalışma ücreti', limit: 'Saat ücretinin %50 fazlası', source: 'İş Kanunu, 41. madde' },
    { rule: 'Fazla çalışma onayı', limit: `İşçi yazılı onay verir. Onay, ${shortDate(s1('2026-10-30'))} tarihli iş sözleşmesiyle alınır.`, source: 'Fazla Çalışma Yönetmeliği' },
    { rule: 'Ara dinlenme', limit: '7,5 saatten uzun süren günde 1 saat ara verilir. 4 saatten 7,5 saate kadar süren günde 30 dakika ara verilir.', source: 'İş Kanunu, 68. madde' },
    { rule: 'Hafta tatili', limit: '7 günde kesintisiz en az 24 saat (Pazar)', source: 'İş Kanunu, 46. madde' },
  ];
  const period1Weeks = Math.round((daysBetween(firstDay, day90) + 1) / 7);
  const decWeeks = Math.max(0, Math.round((daysBetween(dec, day90) + 1) / 7));
  /** Sayım işe girişten itibaren 12 ay (en temkinli yorum). */
  const workPeriods: WorkPeriod[] = [
    {
      name: 'Dönem 1: açılış (90 gün)',
      from: firstDay,
      to: day90,
      weeks: period1Weeks,
      weekday: 'Pzt–Cum 08:00–20:00, 60 dk ara, 11 sa net',
      saturday: 'Cmt 08:00–13:30, 30 dk ara, 5 sa net',
      weekly: 60,
      overtimePerWeek: 15,
      organizer: 'Cmt 08:00–15:30 (7 sa net): haftada 62 sa',
      organizerOvertimePerWeek: 17,
    },
    {
      name: 'Dönem 2: kalıcı düzen',
      from: period2Start,
      to: addDays(firstDay, 363),
      weeks: 52 - period1Weeks,
      weekday: 'Pzt–Cum 08:30–17:30, 60 dk ara, 8 sa net',
      saturday: 'Cmt 08:00–13:30, 30 dk ara, 5 sa net',
      weekly: 45,
      overtimePerWeek: 0,
      organizer: 'Pzt–Cum 10:30–19:30 (17:00 eğitimi dahil), Cmt 10:00–15:30: haftada 45 sa',
      organizerOvertimePerWeek: 0,
    },
  ];
  /** Dönem 1’de kişi başı kullanılan fazla çalışma; kalan hak yalnız kampanya haftalarında, yazılı onayla. */
  const overtimeUsed = {
    kasim: period1Weeks * workPeriods[0].overtimePerWeek,
    aralik: decWeeks * workPeriods[0].overtimePerWeek,
    organizator: decWeeks * workPeriods[0].organizerOvertimePerWeek,
  };
  /** Fazla çalışma saat ücreti: maaş / 225 saat, %50 zamlı (saha maaşı üzerinden). */
  const overtimeHourly = (p.sahaSalary / 225) * 1.5;

  /* Kesinleşen kararlar (19 Ekim 2026) */
  const decisions: Decision[] = [
    {
      topic: 'Ücret, prim ve kota',
      decision: `İşveren maliyeti maaşın ${num(p.costFactor)} katıdır. Saha satış personelinin maaşı ${tl(p.sahaSalary)}. Kota ay içinde ${tl(quota)} satıştır, kotadan sonra satış başına ${tl(p.commission)} prim ödenir. Çok katmanlı pazarlama (MLM) temsilcisi maaş almaz. Her satış için ${tl(p.commission)} kazanır. Temsilci bu tutar için hizmet faturası keser.`,
    },
    {
      topic: 'Diğer rollerin maaşları',
      decision: `Net maaşlar 27 Ekim 2026 Salı tarihli kullanıcı kararıyla belirlendi. İstoç Pazarlama CRM uzmanı ${tl(salaries.masa)}, Segika ${tl(salaries.segika)}, organizatör ${tl(salaries.organizator)} alır. Net asgari ücret ${tlExact(p.minWage)} tutarındadır. Dijital pazarlama uzmanı bunun ${num(p.dijitalMultiplier)} katını alır. Bu tutar ${tl(salaries.dijital)} eder. Asistan asgari ücretin ${num(p.asistanMultiplier)} katını alır. Bu tutar ${tl(salaries.asistan)} eder.`,
    },
    {
      topic: 'CRM aracı ve aşamaları',
      decision: t1('Frappe CRM kullanılır. Araç açık kaynaktır. Yani programın kodu herkese açıktır. Program şirketin kendi sunucusunda çalışır. Kullanıcı başına lisans ücreti ödenmez. Bu yüzden temsilciler ek maliyet getirmez. CRM aşamaları prim koşullarıyla aynıdır. Segika satışları CRM’de ayrı bir listede izlenir. CRM 31 Ekim Cumartesi günü kurulur. 1 Kasım Pazar günü bütün ekip CRM’i kullanır.'),
    },
    {
      topic: 'Yapay zekâ ve otomasyon araç bütçesi',
      decision: `Aylık bütçe en çok ${tl(p.aiToolsMonthly)}. Otomasyon için açık kaynak n8n kendi sunucumuzda çalışır. Ücretli araçlar Claude, ElevenLabs, CapCut Pro, Canva Pro ve Metricool’dur. Bütçe tavanı yalnız İsmail Karaca’nın onayıyla aşılabilir. Bütçe, ${shortDate(day60)} kontrolünde ölçüm sonuçlarına göre yeniden değerlendirilir.`,
    },
    {
      topic: 'Kazanç planı (MLM)',
      decision: `Temsilci her satış için ${tl(p.commission)} kazanır. Bir temsilciyi ağa getiren kişiye sponsor denir. Sponsor, getirdiği temsilcinin her satışından ${tl(p.sponsorShare)} alır. Sponsorun sponsoru aynı satıştan ${tl(p.sponsorShare2)} alır. Daha üstteki kişi o satıştan pay almaz. Giriş ücreti, zorunlu alım, kayıt primi veya getirme primi yoktur. Bir satışta ödenen toplam pay en çok ${tl(maxPayout)} olur. ${t1('Sözleşmenin ve hukuki onayın tarihi 14 Kasım Cumartesi.')}`,
    },
    {
      topic: 'Ekip lideri primi',
      decision: `Maaş, saha maaşına ${tl(p.leadUplift)} liderlik farkı eklenerek ${tl(salaries.lead)} olur. Ekip lideri, ekibin (saha ve temsilci) her satışından ${tl(p.leadTeamShare)} alır. Ekip liderinin kendi kotası ayda ${tl(cost(salaries.lead))} satıştır. Kotayı aşınca her satış için ${tl(p.commission)} prim alır.`,
    },
    {
      topic: 'Kapasite açığı 45 kayıt ve 8 aktif satıcı',
      decision: `${sahaDecLabel ? `${sahaDecLabel.replace(/^./, (c) => c.toUpperCase())} ${longDate(dec)} günü başlar` : 'Aralık takviyesi yok'}. Ücret ve prim kuralı aynıdır. Bu takviyenin hedefi ekipteki açığı kapatmaktır. Açık, 45 kayıt ve 8 aktif satıcıdır. Aralık’ta 15 kayıt ve 2 aktif satıcı hedeflenir. Ocak’ta 30 kayıt ve 6 aktif satıcı hedeflenir. Bu takviye ${decMonths} ayda ${tl(cost(p.sahaDecCount * decMonths * p.sahaSalary))} ek sabit maliyet getirir.`,
    },
    {
      topic: 'Programın ilk 3 ayında ve sonrasında mesai düzeni',
      decision: `Dönem 1, ${longDate(firstDay)} günü başlar ve ${longDate(day90)} günü biter. Bu dönemde pazartesiden cumaya kadar günde 11 saat çalışılır. Cumartesi 5 saat çalışılır. Haftada toplam 60 saat eder. Bunun 15 saati fazla çalışmadır. Program başında başlayanlar ${overtimeUsed.kasim} saat fazla çalışma kullanır. Aralık’ta başlayanlar ${overtimeUsed.aralik} saat kullanır. Aralık’ta başlayan organizatör ${overtimeUsed.organizator} saat kullanır. Dönem 2, ${longDate(period2Start)} günü başlar. Bu dönemde pazartesiden cumaya kadar günde 8 saat çalışılır. Cumartesi 5 saat çalışılır. Haftada toplam 45 saat eder. Planlı fazla çalışma yoktur. Kalan fazla çalışma hakkı en az ${int(Math.max(0, OVERTIME_CAP - overtimeUsed.kasim))} saattir. Bu hak yalnız kampanya haftalarında ve yazılı onayla kullanılır.`,
    },
    {
      topic: 'Segika SGK teşvik yazılımı için satış planı (tahtadaki “istoç SGK” notu)',
      decision: `Segika markalı SGK teşvik yazılımını satmak için bir pazarlama planı hazırlanır. Bu iş, İstoç Pazarlama CRM uzmanının işiyle aynıdır. Görevler, başarı ölçütleri (KPI), günlük düzen ve ücret de aynıdır. ${int(p.segikaCount)} kişi ${longDate(start)} günü başlar.`,
    },
  ];

  const openDecisions: OpenDecision[] = [
    { topic: 'Asistan alınacak mı?', proposal: `Asistan alınmazsa dijital pazarlama ${longDate(p.dijitalAltDate)} günü başlar.`, owner: 'yatirimci', deadline: s1('2026-10-26') },
    {
      topic: 'İlk pazarlama işi teklif isteği (RFQ) reklamı olsun mu?',
      proposal:
        'Alıcılara teklif isteği (RFQ) reklamı verilir. Bu reklam alıcıların alım isteklerini toplar. Aynı anda satıcılara “talebe teklif ver” reklamı verilir. Alıcı, satıcı az diye platforma gelmez. Satıcı da alıcı az diye gelmez. Bu iki reklam bu sorunu çözmek için birlikte verilir. Saha ekibi de esnafa şunu söyleyebilir: “istoc.com’da şu an gerçek alıcı talebi var.” Bu reklam, müşteri bulmak için verilen ilk ücretli reklam olur. Bugün ücretli reklam yalnız işe alım için kullanılıyor. Bu karar B kanalıyla ilgilidir. B kanalı, dijital yoldan müşteri bulmaktır.',
      owner: 'yatirimci',
      deadline: s1('2026-10-26'),
    },
  ];

  return {
    MONTHS,
    CIRO_TARGET,
    SUBSCRIPTION_EUR,
    EUR_TRY,
    SUBSCRIPTION_TRY,
    ANNUAL_TRY,
    planRetention,
    targets,
    targetPlan,
    NEW_ACTIVE,
    NEW_KAYIT,
    payments,
    retentionThreshold,
    RETENTION_SCENARIOS,
    worstCiro,
    gap,
    checkpoints,
    calendarEvents,
    hiringOrder,
    managerPlan,
    governanceTree,
    salaries,
    quota,
    staffCost90,
    sahaCost90,
    maxPayout,
    decMonths,
    payRules,
    crmStages,
    OVERTIME_CAP,
    LEGAL_LIMITS,
    workPeriods,
    overtimeUsed,
    overtimeHourly,
    decisions,
    openDecisions,
    dates: { start, dec, day30, day60, day90, period2Start, firstDay },
    labels: { sahaDecLabel, decTitle, initialCount },
  };
}

export type Program = ReturnType<typeof makeProgram>;
