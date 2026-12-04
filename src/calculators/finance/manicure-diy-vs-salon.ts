import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'manicure-diy-vs-salon',
  title: 'DIY vs Salon Manicure Cost Calculator',
  category: 'finance',
  description: 'Compare a yearly salon manicure bill with doing your nails at home, including the starter kit, and see your saving and how many visits it takes to break even.',
  keywords: ['salon nails vs at home cost', 'diy manicure savings', 'how much do nails cost per year', 'gel manicure at home vs salon'],
  updated: '2026-12-04',
  inputs: [
    { id: 'salon', label: 'Salon price incl. tip', type: 'number', prefix: '$', default: 48, min: 0, step: 1, info: 'What one visit costs you, tip included.' },
    { id: 'weeks', label: 'Weeks between visits', type: 'number', default: 3, min: 0.5, step: 0.5, info: 'How often you get them done.' },
    { id: 'kit', label: 'DIY starter kit', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'One-off cost of lamp, tools and basics.' },
    { id: 'sup', label: 'DIY supplies per session', type: 'number', prefix: '$', default: 8, min: 0, step: 1, info: 'Polish, remover and extras used each time.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving in year one', format: 'currency', primary: true, info: 'Salon per year − DIY per year (kit included).' },
    { id: 'salonYear', label: 'Salon per year', format: 'currency', info: 'Visits per year × salon price.' },
    { id: 'diyYear', label: 'DIY per year', format: 'currency', info: 'Kit + visits × supplies.' },
    { id: 'visits', label: 'Visits per year', format: 'number', precision: 2, info: '52 ÷ weeks between visits.' },
    { id: 'breakEven', label: 'Break-even sessions', format: 'integer', info: 'Kit ÷ (salon − supplies), rounded up.' },
  ],
  compute: (v) => {
    const s = num(v.salon), w = num(v.weeks), k = num(v.kit), u = num(v.sup);
    if ([s, w, k, u].some((x) => x === null)) return { saving: null };
    if ((s as number) < 0 || (w as number) <= 0 || (k as number) < 0 || (u as number) < 0) return { saving: null, error: 'Weeks must be above zero and costs cannot be negative.' };
    const S = s as number, W = w as number, K = k as number, U = u as number;
    const visits = 52 / W;
    const salonYear = visits * S;
    const diyYear = K + visits * U;
    const saving = salonYear - diyYear;
    const per = S - U;
    const breakEven = per > 0 ? Math.ceil(K / per - 1e-9) : null;
    return {
      saving, salonYear, diyYear, visits, breakEven,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `DIY saves $${fmt(saving)} in year one` : 'Salon is cheaper in year one',
      note: breakEven === null ? 'Supplies cost as much as the salon, so the kit never pays back.' : `The kit pays for itself after ${breakEven} session${breakEven === 1 ? '' : 's'}. This ignores your time.`,
      chart: { type: 'bar' as const, title: 'Cost in year one', categories: ['Salon', 'DIY'], series: [{ name: 'Per year', values: [salonYear, diyYear] }], format: { format: 'currency' as const }, highlight: 1 },
      steps: [
        `Visits = 52 ÷ ${fmt(W, 1)} = ${fmt(visits)}`,
        `Salon = ${fmt(visits)} × $${fmt(S)} = $${fmt(salonYear)}; DIY = $${fmt(K)} + ${fmt(visits)} × $${fmt(U)} = $${fmt(diyYear)}`,
        `Saving = $${fmt(salonYear)} − $${fmt(diyYear)} = $${fmt(saving)}`,
      ],
    };
  },
  content: {
    formula: ['Visits per year = 52 ÷ weeks between visits', 'Salon per year = visits × price', 'DIY per year = kit + visits × supplies', 'Break-even sessions = kit ÷ (salon price − supplies)'],
    body: [
      'A salon manicure is a small cost that repeats all year. Doing them yourself swaps that for a one-off kit plus cheap supplies each time.',
      'The saving here covers money only. It leaves out the time you spend and the finish you prefer, which are personal choices.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does a manicure cost per year?', a: 'With the defaults, 17.33 visits at $48 is $832.00 a year.' },
      { q: 'What does DIY cost?', a: '$60 for the kit plus 17.33 sessions at $8 is $198.67 in year one.' },
      { q: 'How much do I save?', a: '$832.00 − $198.67 = $633.33 in year one.' },
      { q: 'When does the kit pay back?', a: '$60 ÷ ($48 − $8) = 1.5, so after 2 sessions.' },
    ],
  },
  related: ['clippers-vs-barber', 'latte-factor', 'subscription-cost', 'diy-vs-hire'],
  examples: [
    // visits 17.3333; salon 832; diy 60+138.6667=198.6667; saving 633.3333; breakeven ceil(1.5)=2
    { values: { salon: 48, weeks: 3, kit: 60, sup: 8 }, expect: { visits: 17.3333, salonYear: 832, diyYear: 198.6667, saving: 633.3333, breakEven: 2 }, tolerance: 1e-3 },
  ],
});
