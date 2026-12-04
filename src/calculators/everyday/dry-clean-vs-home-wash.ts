import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'dry-clean-vs-home-wash',
  title: 'Dry Cleaning vs Washing at Home Calculator',
  category: 'everyday',
  description: 'Compare what you spend on dry cleaning with caring for the same items at home, including a steamer or kit, and see your yearly saving and payback.',
  keywords: ['dry clean or wash at home cost', 'dry cleaning cost per year', 'home dry cleaning savings', 'steamer vs dry cleaner'],
  updated: '2026-12-04',
  inputs: [
    { id: 'items', label: 'Items per month', type: 'number', default: 4, min: 0, step: 1, info: 'Items you would send to the dry cleaner each month.' },
    { id: 'dc', label: 'Dry-clean price per item', type: 'number', prefix: '$', default: 9, min: 0, step: 0.5, info: 'Average price per item.' },
    { id: 'home', label: 'Home care cost per item', type: 'number', prefix: '$', default: 1.5, min: 0, step: 0.25, info: 'Detergent, sheets or steam per item.' },
    { id: 'kit', label: 'Steamer or kit, bought once', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'One-off equipment cost.' },
  ],
  outputs: [
    { id: 'yearSaving', label: 'Saving per year', format: 'currency', primary: true, info: 'Yearly dry cleaning − yearly home care.' },
    { id: 'monthSaving', label: 'Saving per month', format: 'currency', info: 'Items × (dry-clean price − home cost).' },
    { id: 'payback', label: 'Payback of the kit', format: 'number', precision: 1, suffix: 'months', info: 'Kit ÷ monthly saving.' },
    { id: 'netOne', label: 'Year-one net', format: 'currency', info: 'Yearly saving − kit.' },
  ],
  compute: (v) => {
    const i = num(v.items), d = num(v.dc), h = num(v.home), k = num(v.kit);
    if ([i, d, h, k].some((x) => x === null)) return { yearSaving: null };
    if ((i as number) < 0 || (d as number) < 0 || (h as number) < 0 || (k as number) < 0) return { yearSaving: null, error: 'Values cannot be negative.' };
    const I = i as number, D = d as number, H = h as number, K = k as number;
    const dcYear = 12 * I * D, homeYear = 12 * I * H;
    const monthSaving = I * (D - H);
    const yearSaving = dcYear - homeYear;
    const payback = monthSaving > 0 ? K / monthSaving : null;
    const netOne = yearSaving - K;
    return {
      yearSaving, monthSaving, payback, netOne,
      tone: yearSaving > 0 ? 'good' : 'warn',
      badge: yearSaving > 0 ? `Home care saves $${fmt(yearSaving)} a year` : 'No saving at these numbers',
      note: 'Always follow the care label. Some items must still go to a professional.',
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Dry cleaner', 'At home'], series: [{ name: 'Per year', values: [dcYear, homeYear] }], format: { format: 'currency' as const }, highlight: 1 },
      steps: [
        `Dry cleaner = 12 × ${fmt(I, 0)} × $${fmt(D)} = $${fmt(dcYear)}; home = 12 × ${fmt(I, 0)} × $${fmt(H)} = $${fmt(homeYear)}`,
        `Saving = $${fmt(yearSaving)} a year ($${fmt(monthSaving)} a month)`,
        `Year-one net = $${fmt(yearSaving)} − $${fmt(K)} = $${fmt(netOne)}`,
      ],
    };
  },
  content: {
    formula: ['Dry cleaning per year = 12 × items × price', 'Home per year = 12 × items × home cost', 'Payback months = kit ÷ monthly saving'],
    body: [
      'Winter coats and sweaters push dry cleaning bills up. Many items can be steamed or hand washed at home for a fraction of the price.',
      'Check each label first. A "dry clean only" tag on a structured jacket usually means leave it to a professional. This calculator only does the arithmetic on the items you choose.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it cheaper to wash at home than dry clean?', a: 'Usually, for items the label allows. With the defaults it is $432 against $72 a year.' },
      { q: 'How much do I save?', a: '$432 − $72 = $360 a year, or $30 a month.' },
      { q: 'When does the steamer pay back?', a: '$60 ÷ $30 = 2 months.' },
      { q: 'What about year one?', a: '$360 saved minus the $60 kit leaves $300.' },
    ],
  },
  related: ['laundry-cost', 'cold-wash-savings', 'laundromat-vs-own-washer', 'diy-vs-hire'],
  examples: [
    // dc 12*4*9=432; home 12*4*1.5=72; year 360; month 30; payback 2; net 300
    { values: { items: 4, dc: 9, home: 1.5, kit: 60 }, expect: { yearSaving: 360, monthSaving: 30, payback: 2, netOne: 300 }, tolerance: 1e-6 },
  ],
});
