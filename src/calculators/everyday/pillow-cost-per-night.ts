import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pillow-cost-per-night',
  title: 'Pillow Cost Per Night Calculator',
  category: 'everyday',
  description: 'Compare a cheap pillow you replace often with a pricier one that lasts longer, by cost per year and per night, and find the lifespan where they break even.',
  keywords: ['pillow cost per night', 'how often to replace pillows', 'cheap vs expensive pillow', 'is an expensive pillow worth it', 'pillow cost per year'],
  updated: '2026-12-04',
  inputs: [
    { id: 'priceA', label: 'Cheap pillow price', type: 'number', prefix: '$', default: 20, min: 0, step: 1, info: 'Price of one pillow.' },
    { id: 'lifeA', label: 'Cheap pillow lasts', type: 'number', suffix: 'years', default: 1.5, min: 0.1, step: 0.5, info: 'How long before you replace it.' },
    { id: 'priceB', label: 'Premium pillow price', type: 'number', prefix: '$', default: 80, min: 0, step: 5, info: 'Price of one pillow.' },
    { id: 'lifeB', label: 'Premium pillow lasts', type: 'number', suffix: 'years', default: 5, min: 0.1, step: 0.5, info: 'How long before you replace it.' },
  ],
  outputs: [
    { id: 'diff', label: 'Premium costs this much more per year', format: 'currency', primary: true, info: 'Premium per year − cheap per year. Negative means premium is cheaper.' },
    { id: 'yearA', label: 'Cheap pillow per year', format: 'currency', info: 'Price ÷ years it lasts.' },
    { id: 'yearB', label: 'Premium pillow per year', format: 'currency', info: 'Price ÷ years it lasts.' },
    { id: 'nightA', label: 'Cheap pillow per night', format: 'currency', info: 'Cost per year ÷ 365.' },
    { id: 'nightB', label: 'Premium pillow per night', format: 'currency', info: 'Cost per year ÷ 365.' },
    { id: 'breakEven', label: 'Premium must last this many years to break even', format: 'number', info: 'Premium price ÷ cheap pillow cost per year. Blank if the cheap pillow is free.' },
  ],
  compute: (v) => {
    const a = num(v.priceA), la = num(v.lifeA), b = num(v.priceB), lb = num(v.lifeB);
    if ([a, la, b, lb].some((x) => x === null)) return { diff: null };
    const A = a as number, LA = la as number, B = b as number, LB = lb as number;
    if (A < 0 || B < 0) return { diff: null, error: 'Enter prices of zero or more.' };
    if (LA <= 0 || LB <= 0) return { diff: null, error: 'Lifespans must be more than 0 years.' };
    const yearA = A / LA, yearB = B / LB;
    const diff = yearB - yearA;
    const breakEven = yearA > 0 ? B / yearA : null;
    return {
      diff, yearA, yearB, nightA: yearA / 365, nightB: yearB / 365, breakEven,
      tone: diff <= 0 ? 'good' : 'warn',
      badge: diff <= 0 ? `Premium is $${fmt(-diff)} a year cheaper` : `Premium costs $${fmt(diff)} more a year`,
      chart: { type: 'bar' as const, title: 'Cost per year', categories: ['Cheap', 'Premium'], series: [{ name: 'Per year', values: [+yearA.toFixed(2), +yearB.toFixed(2)] }], format: { format: 'currency' as const } },
      note: 'This is cost only. Comfort, allergies and neck support matter too, and real lifespans vary.',
      steps: [
        `Cheap per year = $${fmt(A)} ÷ ${fmt(LA, 1)} = $${fmt(yearA)}`,
        `Premium per year = $${fmt(B)} ÷ ${fmt(LB, 1)} = $${fmt(yearB)}`,
        `Per night = cost per year ÷ 365: $${fmt(yearA / 365, 3)} vs $${fmt(yearB / 365, 3)}`,
        breakEven === null ? 'The cheap pillow is free, so no lifespan breaks even' : `Break even = $${fmt(B)} ÷ $${fmt(yearA)} = ${fmt(breakEven, 1)} years`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per year = price ÷ years the pillow lasts',
      'Cost per night = cost per year ÷ 365',
      'Break-even lifespan = premium price ÷ cheap pillow cost per year',
    ],
    body: [
      'A pillow is cheap per night either way, so the real question is whether paying more up front pays off in a longer life. This calculator spreads each price over its lifespan.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is an expensive pillow worth it?', a: 'Only if it lasts long enough. With the defaults, a $20 pillow lasting 1.5 years costs $13.33 a year and an $80 pillow lasting 5 years costs $16.00, so the premium one costs $2.67 more a year.' },
      { q: 'How long must the premium pillow last to break even?', a: 'With the defaults, $80 ÷ $13.33 a year = 6.0 years.' },
      { q: 'What does a pillow cost per night?', a: 'With the defaults, $13.33 ÷ 365 is about $0.037 for the cheap pillow and $16.00 ÷ 365 is about $0.044 for the premium one.' },
    ],
  },
  related: ['mattress-cost-per-night', 'cost-per-wear', 'electric-vs-manual-toothbrush'],
  examples: [
    // yearA 13.3333; yearB 16; diff 2.66667; breakEven 80/13.3333 = 6
    { values: { priceA: 20, lifeA: 1.5, priceB: 80, lifeB: 5 }, expect: { diff: 8 / 3, yearA: 40 / 3, yearB: 16, nightA: 40 / 3 / 365, nightB: 16 / 365, breakEven: 6 }, tolerance: 1e-6 },
    // yearA 15; yearB 15; diff 0; breakEven 90/15 = 6
    { values: { priceA: 30, lifeA: 2, priceB: 90, lifeB: 6 }, expect: { diff: 0, yearA: 15, yearB: 15, breakEven: 6 }, tolerance: 1e-6 },
  ],
});
