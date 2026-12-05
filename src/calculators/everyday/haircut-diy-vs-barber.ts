import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'haircut-diy-vs-barber',
  title: 'Haircut: DIY vs Barber Cost Calculator',
  category: 'everyday',
  description: 'Compare paying a barber for every cut with cutting your own hair at home, including the clippers you buy once and an optional tip.',
  keywords: ['diy haircut vs barber', 'cost of cutting your own hair', 'are clippers cheaper than a barber', 'barber cost per year', 'home clippers payback'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Barber price per haircut', type: 'number', prefix: '$', default: 35, min: 0, step: 10, info: 'What the barber charges for one cut, before any tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 20, min: 0, step: 1, info: 'Tip as a percent of the haircut price. Use 0 if you do not tip.' },
    { id: 'washings', label: 'Haircuts per year', type: 'number', default: 12, min: 1, step: 1, info: 'How many cuts you get in a year.' },
    { id: 'machine', label: 'Clippers and tools bought once', type: 'number', prefix: '$', default: 40, min: 0, step: 5, info: 'Clippers, guards and scissors. Use 0 if you already own them.' },
    { id: 'solution', label: 'Supplies per DIY cut', type: 'number', prefix: '$', default: 1, min: 0, step: 0.25, info: 'Blade oil, cape and replacement guards, averaged per cut.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving cutting your own hair (before the clippers)', format: 'currency', primary: true, info: 'Barber cost − DIY supplies. The tools are shown separately.' },
    { id: 'proYear', label: 'Barber cost for the year', format: 'currency', info: 'Haircut price × (1 + tip) × haircuts.' },
    { id: 'diyYear', label: 'DIY supplies for the year', format: 'currency', info: 'Supplies per cut × haircuts.' },
    { id: 'firstYear', label: 'Saving including the tools', format: 'currency', info: 'Barber cost − (supplies + tools).' },
    { id: 'payDetails', label: 'DIY cuts to pay back the clippers', format: 'integer', info: 'Tools ÷ (barber price with tip − supplies per cut), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.washings), k = num(v.machine), sp = num(v.solution);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Haircuts must be at least 1.' };
    const perDetail = P * (1 + T / 100);
    const proYear = perDetail * N;
    const diyYear = SP * N;
    const saving = proYear - diyYear;
    const firstYear = saving - K;
    const perSaving = perDetail - SP;
    const payDetails = perSaving > 0 ? Math.ceil(K / perSaving - 1e-9) : null;
    return {
      saving, proYear, diyYear, firstYear, payDetails,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `DIY saves $${fmt(saving)} a year` : 'DIY does not save money',
      chart: { type: 'bar' as const, title: 'Total cost', categories: ['Professional', 'DIY'], series: [{ name: 'Cost', values: [+proYear.toFixed(2), +(diyYear + K).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Your time is not counted, and a barber does fades, the back of your head and clean lines far better than most people can on their own.',
      steps: [
        `Cost per cut = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Barber total = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY supplies total = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY supplies cost as much as a barber cut, so the clippers never pay back' : `Tools pay back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY cuts`,
      ],
    };
  },
  content: {
    formula: [
      'Barber total = haircut price × (1 + tip %) × haircuts',
      'DIY total = supplies per cut × haircuts',
      'Payback cuts = clippers ÷ (haircut price with tip − supplies per cut), rounded up',
    ],
    body: [
      'Cutting your own hair costs a set of clippers once and then almost nothing per cut. This calculator compares that with paying a barber for every haircut.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to cut your own hair than go to a barber?', a: 'Usually, by a wide margin. With the defaults, a $35 cut with a 20% tip is $42, so 12 cuts cost $504 against $12 in supplies, a saving of $492.' },
      { q: 'How soon do the clippers pay for themselves?', a: 'With the defaults, $40 of clippers ÷ ($42 − $1) = 0.98, so the first DIY cut covers them (1 cut).' },
      { q: 'What is not counted?', a: 'Your time, cleanup, and the quality gap on styles that need a skilled hand, such as fades or layered cuts.' },
    ],
  },
  related: ['hair-color-diy-vs-salon', 'pet-grooming-diy-vs-salon', 'cost-per-wear'],
  examples: [
    // perCut 35*1.2=42; pro 504; diy 12; saving 492; first 452; perSaving 41; 40/41=0.98 -> 1
    { values: { proPrice: 35, tip: 20, washings: 12, machine: 40, solution: 1 }, expect: { saving: 492, proYear: 504, diyYear: 12, firstYear: 452, payDetails: 1 }, tolerance: 1e-6 },
    // perCut 27.5; pro 165; diy 12; saving 153; first 93; perSaving 25.5; 60/25.5=2.35 -> 3
    { values: { proPrice: 25, tip: 10, washings: 6, machine: 60, solution: 2 }, expect: { saving: 153, firstYear: 93, payDetails: 3 }, tolerance: 1e-6 },
  ],
});
