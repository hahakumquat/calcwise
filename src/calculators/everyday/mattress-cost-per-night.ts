import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => '$' + x.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'mattress-cost-per-night',
  title: 'Mattress Cost Per Night Calculator',
  category: 'everyday',
  description: 'Compare two mattresses by what they cost per night and per year over the years you expect to keep them, with an optional resale or trade-in value.',
  keywords: ['mattress cost per night', 'mattress cost per year', 'is an expensive mattress worth it', 'mattress price comparison', 'cost per night of sleep'],
  updated: '2026-11-29',
  inputs: [
    { id: 'priceA', label: 'Mattress A price', type: 'number', prefix: '$', default: 1200, min: 0, step: 10, info: 'The total you pay, including delivery and tax, in dollars.' },
    { id: 'yearsA', label: 'Mattress A years of use', type: 'number', suffix: 'years', default: 8, min: 0, step: 0.5, info: 'How long you expect to sleep on it. This is your own estimate; warranties are not a guide to real life.' },
    { id: 'resaleA', label: 'Mattress A resale or trade-in', type: 'number', prefix: '$', min: 0, step: 10, optional: true, info: 'Optional. Money you expect to get back at the end. Leave blank for none, which is usual for mattresses.' },
    { id: 'priceB', label: 'Mattress B price', type: 'number', prefix: '$', default: 2000, min: 0, step: 10, info: 'The total you pay, including delivery and tax, in dollars.' },
    { id: 'yearsB', label: 'Mattress B years of use', type: 'number', suffix: 'years', default: 12, min: 0, step: 0.5, info: 'How long you expect to sleep on it.' },
    { id: 'resaleB', label: 'Mattress B resale or trade-in', type: 'number', prefix: '$', min: 0, step: 10, optional: true, info: 'Optional. Money you expect to get back at the end.' },
  ],
  outputs: [
    { id: 'verdict', label: 'Cheaper per night', format: 'text', primary: true, info: 'Which mattress costs less for each night you sleep on it, and by how much.' },
    { id: 'nightA', label: 'A: cost per night', format: 'currency', precision: 3, info: '(Price - resale) / (years x 365).' },
    { id: 'nightB', label: 'B: cost per night', format: 'currency', precision: 3, info: '(Price - resale) / (years x 365).' },
    { id: 'yearA', label: 'A: cost per year', format: 'currency', precision: 2, info: '(Price - resale) / years.' },
    { id: 'yearB', label: 'B: cost per year', format: 'currency', precision: 2, info: '(Price - resale) / years.' },
    { id: 'pct', label: 'Cheaper by', format: 'percent', precision: 1, info: 'The gap in cost per night as a share of the dearer mattress: (higher - lower) / higher.' },
  ],
  compute: (v) => {
    const pA = num(v.priceA), yA = num(v.yearsA), pB = num(v.priceB), yB = num(v.yearsB);
    if (pA === null || yA === null || pB === null || yB === null) return { verdict: null };
    const rA = num(v.resaleA) ?? 0, rB = num(v.resaleB) ?? 0;
    if (pA < 0 || pB < 0 || rA < 0 || rB < 0) return { verdict: null, error: 'Prices and resale values cannot be negative.' };
    if (yA <= 0 || yB <= 0) return { verdict: null, error: 'Years of use must be above 0 for both mattresses.' };
    if (rA > pA || rB > pB) return { verdict: null, error: 'Resale value cannot be more than the price.' };
    const netA = pA - rA, netB = pB - rB;
    const yearA = netA / yA, yearB = netB / yB;
    const nightA = netA / (yA * 365), nightB = netB / (yB * 365);
    const hi = Math.max(nightA, nightB), lo = Math.min(nightA, nightB);
    const pct = hi > 0 ? (hi - lo) / hi : 0;
    const tie = Math.abs(nightA - nightB) < 1e-12;
    const winner = tie ? 'Tie' : nightA < nightB ? 'A' : 'B';
    const verdict = tie ? 'Same cost per night' : `Mattress ${winner} by ${(pct * 100).toLocaleString('en-US', { maximumFractionDigits: 1 })}%`;
    return {
      verdict,
      nightA, nightB, yearA, yearB, pct,
      tone: 'ok',
      badge: tie ? 'Tie' : `${winner} is cheaper`,
      chart: {
        type: 'bar',
        title: 'Cost per night',
        categories: ['Mattress A', 'Mattress B'],
        series: [{ name: 'Cost per night', values: [nightA, nightB] }],
        format: { format: 'currency' },
        ...(tie ? {} : { highlight: winner === 'A' ? 0 : 1 }),
      },
      steps: [
        `A: (${money(pA)} - ${money(rA)}) / (${yA} x 365) = ${money(nightA)} a night, ${money(yearA)} a year.`,
        `B: (${money(pB)} - ${money(rB)}) / (${yB} x 365) = ${money(nightB)} a night, ${money(yearB)} a year.`,
        `Gap: (${nightPrint(hi)} - ${nightPrint(lo)}) / ${nightPrint(hi)} = ${(pct * 100).toFixed(1)}%.`,
      ],
      note: 'Cost per night ignores comfort, sleep quality, warranty terms and how long a mattress really lasts. Years of use is your estimate, so try a few values.',
    };
  },
  content: {
    formula: [
      'Cost per night = (price - resale) / (years of use x 365)',
      'Cost per year = (price - resale) / years of use',
      'Cheaper by = (higher per night - lower per night) / higher per night',
    ],
    body: [
      'A mattress is one of the few big purchases you use every single night. Spreading the price over the nights you expect to sleep on it shows what it really costs, and makes a dearer mattress easier to judge against a cheaper one that may wear out sooner.',
      'Enter the price and the number of years you expect to keep each mattress. Add a resale or trade-in value if you expect one. The years are your own estimate: the comparison is only as good as that guess, so try a shorter life for the cheaper option and a longer one for the premium option and see where they cross.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Mattress A costs $1,200 and you expect 8 years: 8 x 365 = 2,920 nights, so $1,200 / 2,920 = $0.411 a night, or $150 a year.',
          'Mattress B costs $2,000 and you expect 12 years: 4,380 nights, so $0.457 a night, or $166.67 a year. A is cheaper by (0.4566 - 0.4110) / 0.4566 = 10.0%.',
        ],
      },
    ],
    faq: [
      { q: 'What is the cost per night of a $1,200 mattress over 8 years?', a: '8 years is 2,920 nights, so $1,200 / 2,920 = $0.41 a night, which is $150 a year.' },
      { q: 'Is a $2,000 mattress over 12 years worth it against a $1,200 one over 8?', a: 'On price alone, no: $2,000 / 4,380 nights = $0.457 a night against $0.411, so the cheaper one costs 10.0% less per night. The dearer one wins only if you expect it to last more than about 13.3 years ($2,000 / $150 a year), or if it sleeps better for you, or if it sleeps better for you.' },
      { q: 'Do I need to enter a resale value?', a: 'No. It is optional and usually zero for mattresses. If you enter one it is taken off the price before dividing.' },
      { q: 'How long does a mattress last?', a: 'It varies by type, weight and care, so this calculator does not assume a figure. Enter the number of years you honestly expect and compare a few scenarios.' },
    ],
    sources: [],
  },
  related: ['cost-per-use', 'unit-price', 'subscription-cost'],
  examples: [
    // A: 1200 / (8*365=2920) = 0.410959; B: 2000 / 4380 = 0.456621; (0.456621-0.410959)/0.456621 = 0.1 exactly (5,256,000 / 5,840,000 = 0.9).
    { values: { priceA: 1200, yearsA: 8, priceB: 2000, yearsB: 12 }, expect: { nightA: 0.410959, nightB: 0.456621, yearA: 150, yearB: 166.6667, pct: 0.1, verdict: 'Mattress A by 10%' }, tolerance: 0.001 },
    // Resale: (1000-200)/(5*365=1825) = 0.438356; B: 800/(4*365=1460) = 0.547945.
    { values: { priceA: 1000, yearsA: 5, resaleA: 200, priceB: 800, yearsB: 4 }, expect: { nightA: 0.438356, nightB: 0.547945, yearA: 160 }, tolerance: 0.001 },
    { values: { priceA: 1000, yearsA: 5, priceB: 1000, yearsB: 5 }, expect: { pct: 0, verdict: 'Same cost per night' } },
    { values: { priceA: 1000, yearsA: 0, priceB: 1000, yearsB: 5 }, expect: { error: 'Years of use must be above 0 for both mattresses.' } },
  ],
});

function nightPrint(x: number) {
  return '$' + x.toFixed(4);
}
