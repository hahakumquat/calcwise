import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'utilities-included-rent-compare',
  title: 'Utilities Included Rent Compare',
  category: 'finance',
  description: 'Compare an all-bills-paid apartment with one where you pay electric, gas and internet yourself, and see which costs less per month and per year.',
  keywords: ['utilities included rent calculator', 'all bills paid apartment worth it', 'rent with utilities vs without', 'compare two apartments'],
  updated: '2026-12-04',
  inputs: [
    { id: 'rentA', label: 'Rent A (utilities included)', type: 'number', prefix: '$', default: 1850, min: 0, step: 25, info: 'Monthly rent where bills are covered.' },
    { id: 'rentB', label: 'Rent B (you pay utilities)', type: 'number', prefix: '$', default: 1500, min: 0, step: 25, info: 'Monthly rent only.' },
    { id: 'elec', label: 'B electric per month', type: 'number', prefix: '$', default: 95, min: 0, step: 5, info: 'Use last winter\'s bills if you can.' },
    { id: 'gas', label: 'B gas per month', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Heating and cooking gas.' },
    { id: 'net', label: 'B internet per month', type: 'number', prefix: '$', default: 70, min: 0, step: 5, info: 'Internet, plus any other bill you would pay.' },
  ],
  outputs: [
    { id: 'diff', label: 'Difference per month', format: 'currency', primary: true, info: 'A minus B all-in. Positive means B is cheaper.' },
    { id: 'diffYear', label: 'Difference per year', format: 'currency', info: 'Monthly difference × 12.' },
    { id: 'allB', label: 'B all-in per month', format: 'currency', info: 'Rent B plus the three bills.' },
  ],
  compute: (v) => {
    const ra = num(v.rentA), rb = num(v.rentB), e = num(v.elec), g = num(v.gas), n = num(v.net);
    if ([ra, rb, e, g, n].some((x) => x === null)) return { diff: null };
    if ([ra, rb, e, g, n].some((x) => (x as number) < 0)) return { diff: null, error: 'Values cannot be negative.' };
    const allB = (rb as number) + (e as number) + (g as number) + (n as number);
    const diff = (ra as number) - allB;
    const winner = diff > 0 ? 'B is cheaper' : diff < 0 ? 'A is cheaper' : 'They cost the same';
    return {
      diff,
      diffYear: diff * 12,
      allB,
      tone: 'ok',
      badge: winner,
      note: `${winner} by $${fmt(Math.abs(diff))} a month ($${fmt(Math.abs(diff) * 12)} a year). B all-in is $${fmt(allB)} against A at $${fmt(ra as number)}.`,
      chart: {
        type: 'bar' as const,
        title: 'All-in cost per month',
        categories: ['A (included)', 'B (all-in)'],
        series: [{ name: 'Per month', values: [ra as number, allB] }],
        format: { format: 'currency' as const },
        highlight: diff > 0 ? 1 : 0,
      },
      steps: [
        `B all-in = $${fmt(rb as number)} + $${fmt(e as number)} + $${fmt(g as number)} + $${fmt(n as number)} = $${fmt(allB)}`,
        `Difference = $${fmt(ra as number)} − $${fmt(allB)} = $${fmt(diff)} a month`,
        `Per year = $${fmt(diff)} × 12 = $${fmt(diff * 12)}`,
      ],
    };
  },
  content: {
    formula: [
      'B all-in = rent B + electric + gas + internet',
      'Difference per month = rent A − B all-in',
      'Difference per year = difference × 12',
    ],
    body: [
      'A listing with utilities included looks pricier, but the fair comparison is the total you pay each month. Add the bills you would cover yourself to the lower rent and compare.',
      'Bills swing with the seasons, so use last winter\'s and summer\'s statements for the apartment if you can. A flat included price also removes surprise spikes, which this calculator does not price in.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Which is cheaper at $1,850 included or $1,500 plus bills?', a: 'With $95 electric, $60 gas and $70 internet, B costs $1,725 all-in. A costs $125 more a month, or $1,500 a year.' },
      { q: 'Which bills should I include?', a: 'Electric, gas, water, internet and any trash or parking fees the other place bundles in. Use the three fields as buckets.' },
      { q: 'Are bills predictable?', a: 'Not always. Use a full year of past bills if the landlord or previous tenant will share them.' },
      { q: 'Does this include deposits or fees?', a: 'No. It compares monthly running cost only.' },
    ],
  },
  related: ['rent-affordability', 'rent-increase-impact', 'rent-split', 'utility-days-split'],
  examples: [
    // allB 1500+95+60+70=1725; diff 1850-1725=125; year 1500
    { values: { rentA: 1850, rentB: 1500, elec: 95, gas: 60, net: 70 }, expect: { allB: 1725, diff: 125, diffYear: 1500 }, tolerance: 1e-6 },
  ],
});
