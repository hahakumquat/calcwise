import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hair-color-diy-vs-salon',
  title: 'Hair Color: Box Dye vs Salon Cost Calculator',
  category: 'everyday',
  description: 'Compare salon hair color with box dye at home, including a one-time kit and the tip, and see how many touch-ups it takes to pay the kit back.',
  keywords: ['hair color cost per year', 'box dye vs salon cost', 'is it cheaper to dye my hair at home', 'salon hair color cost calculator', 'root touch up cost'],
  updated: '2026-12-05',
  inputs: [
    { id: 'salonPrice', label: 'Salon price per visit', type: 'number', prefix: '$', default: 120, min: 0, step: 5, info: 'The price of one color appointment before the tip.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 20, min: 0, step: 1, info: 'Tip as a percent of the visit price. Use 0 if you do not tip.' },
    { id: 'visits', label: 'Colorings per year', type: 'number', default: 6, min: 1, step: 1, info: 'Root touch-ups are often every 6 to 8 weeks.' },
    { id: 'tools', label: 'Home kit bought once', type: 'number', prefix: '$', default: 20, min: 0, step: 5, info: 'Bowl, brush, gloves, cape, clips.' },
    { id: 'supplies', label: 'Box dye per home coloring', type: 'number', prefix: '$', default: 12, min: 0, step: 1, info: 'Dye, plus toner or gloss if you use it.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving at home (before the kit)', format: 'currency', primary: true, info: 'Salon cost a year − home supplies a year. The kit is shown separately.' },
    { id: 'salonYear', label: 'Salon cost per year', format: 'currency', info: 'Visit price × (1 + tip) × colorings.' },
    { id: 'diyYear', label: 'Box dye per year', format: 'currency', info: 'Dye per coloring × colorings.' },
    { id: 'firstYear', label: 'First-year saving including tools', format: 'currency', info: 'Salon cost a year − (dye a year + kit).' },
    { id: 'payVisits', label: 'Home colorings to pay back the kit', format: 'integer', info: 'Kit ÷ (cost per salon visit − dye per coloring), rounded up. Blank if home coloring does not save money.' },
  ],
  compute: (v) => {
    const s = num(v.salonPrice), t = num(v.tip), n = num(v.visits), tl = num(v.tools), sp = num(v.supplies);
    if ([s, t, n, tl, sp].some((x) => x === null)) return { saving: null };
    const S = s as number, T = t as number, N = n as number, TL = tl as number, SP = sp as number;
    if (S < 0 || T < 0 || TL < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Colorings per year must be at least 1.' };
    const perVisit = S * (1 + T / 100);
    const salonYear = perVisit * N;
    const diyYear = SP * N;
    const saving = salonYear - diyYear;
    const firstYear = saving - TL;
    const perGroom = perVisit - SP;
    const payVisits = perGroom > 0 ? Math.ceil(TL / perGroom - 1e-9) : null;
    return {
      saving, salonYear, diyYear, firstYear, payVisits,
      tone: saving > 0 ? 'good' : 'warn',
      badge: saving > 0 ? `Home color saves $${fmt(saving)} a year` : 'Home color does not save money',
      chart: { type: 'bar' as const, title: 'Cost in year one', categories: ['Salon', 'Home'], series: [{ name: 'Cost', values: [+salonYear.toFixed(2), +(diyYear + TL).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Big color changes, bleaching and fixing a home mistake are often best left to a pro, and your time is not counted.',
      steps: [
        `Cost per visit = $${fmt(S)} × (1 + ${fmt(T, 0)}%) = $${fmt(perVisit)}`,
        `Salon a year = $${fmt(perVisit)} × ${fmt(N, 0)} = $${fmt(salonYear)}`,
        `Box dye a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payVisits === null ? 'Box dye costs as much as a salon visit, so the kit never pays back' : `Kit pays back after $${fmt(TL)} ÷ $${fmt(perGroom)} = ${payVisits} home colorings`,
      ],
    };
  },
  content: {
    formula: [
      'Salon per year = visit price × (1 + tip %) × colorings',
      'Home per year = dye per coloring × colorings',
      'Payback colorings = kit ÷ (visit price with tip − dye per coloring), rounded up',
    ],
    body: [
      'Coloring your hair at home costs a small kit once and then only the dye. This calculator compares that to a salon appointment every time.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to dye my hair at home?', a: 'Usually, once the kit is paid for. With the defaults, a $120 visit plus 20% tip is $144.00, so 6 colorings cost $864 a year against $72 in box dye, a saving of $792.' },
      { q: 'How long until the home kit pays for itself?', a: 'With the defaults, $20 of kit ÷ ($144.00 − $12) = 0.15, so the first home coloring covers it (1 coloring).' },
      { q: 'What is not counted?', a: 'Your time, any color corrections, and jobs where a professional is the safer choice, such as bleaching.' },
    ],
  },
  related: ['manicure-diy-vs-salon', 'clippers-vs-barber', 'cost-per-wear'],
  examples: [
    // perVisit 144; salon 864; diy 72; saving 792; first 772; perGroom 132; 20/132=0.15 -> 1
    { values: { salonPrice: 120, tip: 20, visits: 6, tools: 20, supplies: 12 }, expect: { saving: 792, salonYear: 864, diyYear: 72, firstYear: 772, payVisits: 1 }, tolerance: 1e-6 },
    // perVisit 100; salon 400; diy 100; saving 300; first 150; perGroom 75; 150/75 = 2
    { values: { salonPrice: 100, tip: 0, visits: 4, tools: 150, supplies: 25 }, expect: { saving: 300, firstYear: 150, payVisits: 2 }, tolerance: 1e-6 },
  ],
});
