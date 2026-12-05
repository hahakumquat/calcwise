import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'oil-change-diy-vs-shop',
  title: 'Oil Change: DIY vs Shop Cost Calculator',
  category: 'everyday',
  description: 'Compare paying a shop for oil changes with doing them yourself, including the ramps and tools you buy once and any tip, and see when they pay back.',
  keywords: ['diy oil change vs shop', 'is it cheaper to change my own oil', 'oil change cost per year', 'oil change tools payback', 'how much does an oil change cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'proPrice', label: 'Shop price per oil change', type: 'number', prefix: '$', default: 80, min: 0, step: 5, info: 'The price of one oil change at a shop or dealer before any tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 0, min: 0, step: 1, info: 'Tip as a percent of the price. Use 0 if you do not tip.' },
    { id: 'cleanings', label: 'Oil changes per year', type: 'number', default: 2, min: 1, step: 1, info: 'Many drivers change oil once or twice a year, or every 5,000 to 7,500 miles.' },
    { id: 'machine', label: 'Ramps, wrench and drain pan bought once', type: 'number', prefix: '$', default: 60, min: 0, step: 10, info: 'Ramps or jack stands, filter wrench, drain pan and funnel. Use 0 if you already own them.' },
    { id: 'solution', label: 'Oil and filter per DIY change', type: 'number', prefix: '$', default: 35, min: 0, step: 1, info: 'Oil, a new filter and a drain plug washer, used up each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving doing it yourself (before the tools)', format: 'currency', primary: true, info: 'Shop cost a year − DIY oil and filters a year. The tools are shown separately.' },
    { id: 'proYear', label: 'Shop cost per year', format: 'currency', info: 'Price × (1 + tip) × oil changes.' },
    { id: 'diyYear', label: 'DIY oil and filters per year', format: 'currency', info: 'Oil and filter per change × oil changes.' },
    { id: 'firstYear', label: 'First-year saving including the tools', format: 'currency', info: 'Shop cost a year − (oil and filters a year + tools).' },
    { id: 'payDetails', label: 'DIY oil changes to pay back the tools', format: 'integer', info: 'Tools ÷ (shop cost per change with tip − oil and filter per change), rounded up. Blank if DIY does not save money.' },
  ],
  compute: (v) => {
    const p = num(v.proPrice), t = num(v.tip), n = num(v.cleanings), k = num(v.machine), sp = num(v.solution);
    if ([p, t, n, k, sp].some((x) => x === null)) return { saving: null };
    const P = p as number, T = t as number, N = n as number, K = k as number, SP = sp as number;
    if (P < 0 || T < 0 || K < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Oil changes per year must be at least 1.' };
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
      chart: { type: 'bar' as const, title: 'Cost in year one', categories: ['Shop', 'DIY'], series: [{ name: 'Cost', values: [+proYear.toFixed(2), +(diyYear + K).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Your time is not counted. Check your car manual for the oil type and interval, and dispose of used oil at a recycling drop-off. Never work under a car held only by a jack.',
      steps: [
        `Cost per oil change = $${fmt(P)} × (1 + ${fmt(T, 0)}%) = $${fmt(perDetail)}`,
        `Shop a year = $${fmt(perDetail)} × ${fmt(N, 0)} = $${fmt(proYear)}`,
        `DIY oil and filters a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payDetails === null ? 'DIY oil and filter costs as much as the shop, so the tools never pay back' : `Tools pay back after $${fmt(K)} ÷ $${fmt(perSaving)} = ${payDetails} DIY changes`,
      ],
    };
  },
  content: {
    formula: [
      'Shop per year = price × (1 + tip %) × oil changes',
      'DIY per year = oil and filter per change × oil changes',
      'Payback changes = tools ÷ (shop price with tip − oil and filter per change), rounded up',
    ],
    body: [
      'Changing your own oil costs a set of tools once and then only oil and a filter. This calculator compares that with paying a shop every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to change my own oil?', a: 'Usually, once the tools are paid for. With the defaults, an $80 oil change with no tip means 2 changes cost $160 a year against $70 in oil and filters, a saving of $90.' },
      { q: 'How long until the DIY tools pay for themselves?', a: 'With the defaults, $60 of tools ÷ ($80 − $35) = 1.33, so the second DIY change covers them (2 changes).' },
      { q: 'What is not counted?', a: 'Your time, the mess, and used-oil disposal effort. Some newer cars also need special filters or a warranty-recorded service.' },
    ],
  },
  related: ['oil-change-cost-per-mile', 'winter-tire-cost', 'tool-rent-vs-buy'],
  examples: [
    // perDetail 80; shop 160; diy 70; saving 90; first 30; perSaving 45; 60/45=1.33 -> 2
    { values: { proPrice: 80, tip: 0, cleanings: 2, machine: 60, solution: 35 }, expect: { saving: 90, proYear: 160, diyYear: 70, firstYear: 30, payDetails: 2 }, tolerance: 1e-6 },
    // perDetail 110; shop 330; diy 120; saving 210; first 110; perSaving 70; 100/70=1.43 -> 2
    { values: { proPrice: 100, tip: 10, cleanings: 3, machine: 100, solution: 40 }, expect: { saving: 210, firstYear: 110, payDetails: 2 }, tolerance: 1e-6 },
  ],
});
