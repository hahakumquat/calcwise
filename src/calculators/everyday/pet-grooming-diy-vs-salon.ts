import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pet-grooming-diy-vs-salon',
  title: 'Pet Grooming: DIY vs Groomer Cost Calculator',
  category: 'everyday',
  description: 'Compare a professional groomer with grooming your dog or cat at home, including the clippers and supplies, and see how long the tools take to pay back.',
  keywords: ['dog grooming cost per year', 'diy dog grooming vs groomer', 'is it cheaper to groom my dog at home', 'dog clippers payback', 'pet groomer cost calculator'],
  updated: '2026-12-04',
  inputs: [
    { id: 'salonPrice', label: 'Groomer price per visit', type: 'number', prefix: '$', default: 75, min: 0, step: 5, info: 'The price of one visit.' },
    { id: 'tip', label: 'Tip', type: 'number', suffix: '%', default: 15, min: 0, step: 1, info: 'Tip as a percent of the visit price. Use 0 if you do not tip.' },
    { id: 'visits', label: 'Visits per year', type: 'number', default: 8, min: 1, step: 1, info: 'Many dogs go every 6 to 8 weeks.' },
    { id: 'tools', label: 'Tools bought once', type: 'number', prefix: '$', default: 150, min: 0, step: 10, info: 'Clippers, brushes, a tub or table, towels.' },
    { id: 'supplies', label: 'Supplies per home groom', type: 'number', prefix: '$', default: 6, min: 0, step: 1, info: 'Shampoo, blade oil, treats.' },
  ],
  outputs: [
    { id: 'saving', label: 'Yearly saving from DIY (after the first-year tools)', format: 'currency', primary: true, info: 'Salon cost a year − home supplies a year. Tools are shown separately.' },
    { id: 'salonYear', label: 'Groomer cost per year', format: 'currency', info: 'Visit price × (1 + tip) × visits.' },
    { id: 'diyYear', label: 'Home supplies per year', format: 'currency', info: 'Supplies per groom × visits.' },
    { id: 'firstYear', label: 'First-year saving including tools', format: 'currency', info: 'Salon cost a year − (supplies a year + tools).' },
    { id: 'payVisits', label: 'Home grooms to pay back the tools', format: 'integer', info: 'Tools ÷ (cost per salon visit − supplies per groom), rounded up. Blank if home grooming does not save money.' },
  ],
  compute: (v) => {
    const s = num(v.salonPrice), t = num(v.tip), n = num(v.visits), tl = num(v.tools), sp = num(v.supplies);
    if ([s, t, n, tl, sp].some((x) => x === null)) return { saving: null };
    const S = s as number, T = t as number, N = n as number, TL = tl as number, SP = sp as number;
    if (S < 0 || T < 0 || TL < 0 || SP < 0) return { saving: null, error: 'Enter amounts of zero or more.' };
    if (N < 1) return { saving: null, error: 'Visits per year must be at least 1.' };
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
      badge: saving > 0 ? `DIY saves $${fmt(saving)} a year` : 'DIY does not save money',
      chart: { type: 'bar' as const, title: 'Cost in year one', categories: ['Groomer', 'DIY'], series: [{ name: 'Cost', values: [+salonYear.toFixed(2), +(diyYear + TL).toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Some pets need a professional for matted coats or hard cuts, and your time is not counted.',
      steps: [
        `Cost per visit = $${fmt(S)} × (1 + ${fmt(T, 0)}%) = $${fmt(perVisit)}`,
        `Groomer a year = $${fmt(perVisit)} × ${fmt(N, 0)} = $${fmt(salonYear)}`,
        `Home supplies a year = $${fmt(SP)} × ${fmt(N, 0)} = $${fmt(diyYear)}`,
        payVisits === null ? 'Supplies cost as much as a visit, so the tools never pay back' : `Tools pay back after $${fmt(TL)} ÷ $${fmt(perGroom)} = ${payVisits} home grooms`,
      ],
    };
  },
  content: {
    formula: [
      'Groomer per year = visit price × (1 + tip %) × visits',
      'Home per year = supplies per groom × visits',
      'Payback grooms = tools ÷ (visit price with tip − supplies per groom), rounded up',
    ],
    body: [
      'Grooming a pet at home costs a one-time pile of tools and then only supplies. This calculator compares that to a groomer visit after visit.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to groom my dog at home?', a: 'Usually, after the tools are paid for. With the defaults, a $75 visit plus 15% tip is $86.25, so 8 visits cost $690 a year against $48 in home supplies, a saving of $642.' },
      { q: 'How long until the clippers pay for themselves?', a: 'With the defaults, $150 of tools ÷ ($86.25 − $6) = 1.87, so 2 home grooms.' },
      { q: 'What is not counted?', a: 'Your time, any mistakes, and cases where a professional is the safer choice, such as heavy matting.' },
    ],
  },
  related: ['pet-lifetime-cost', 'dog-walker-cost-per-year', 'pet-boarding-vs-sitter'],
  examples: [
    // perVisit 86.25; salon 690; diy 48; saving 642; first 492; perGroom 80.25; 150/80.25=1.87 -> 2
    { values: { salonPrice: 75, tip: 15, visits: 8, tools: 150, supplies: 6 }, expect: { saving: 642, salonYear: 690, diyYear: 48, firstYear: 492, payVisits: 2 }, tolerance: 1e-6 },
    // perVisit 50; salon 300; diy 60; saving 240; first 40; perGroom 40; 200/40 = 5
    { values: { salonPrice: 50, tip: 0, visits: 6, tools: 200, supplies: 10 }, expect: { saving: 240, firstYear: 40, payVisits: 5 }, tolerance: 1e-6 },
  ],
});
