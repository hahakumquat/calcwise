import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'toothpaste-tube-lasts',
  title: 'How Long Does a Toothpaste Tube Last?',
  category: 'everyday',
  description: 'Find how many days a tube of toothpaste lasts for your household, how many tubes you use in a year and what that costs, from tube size and amount used.',
  keywords: ['how long does a tube of toothpaste last', 'toothpaste cost per year', 'toothpaste tubes per year', 'household toothpaste usage', 'toothpaste cost calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'tube', label: 'Tube size', type: 'number', suffix: 'g', default: 100, min: 1, step: 5, info: 'Net weight on the tube, in grams.' },
    { id: 'perBrush', label: 'Toothpaste per brushing', type: 'number', suffix: 'g', default: 1, min: 0.1, step: 0.1, info: 'Weigh a typical amount once on a kitchen scale, or estimate.' },
    { id: 'brushes', label: 'Brushings per person per day', type: 'number', default: 2, min: 0.5, step: 0.5, info: 'How often each person brushes.' },
    { id: 'people', label: 'People sharing the tube', type: 'number', default: 1, min: 1, step: 1, info: 'Number of people using the same tube.' },
    { id: 'price', label: 'Price per tube', type: 'number', prefix: '$', default: 4, min: 0, step: 0.25, info: 'What you pay for one tube.' },
  ],
  outputs: [
    { id: 'days', label: 'Days per tube', format: 'number', precision: 1, suffix: 'days', primary: true, info: 'Tube grams ÷ (grams per brushing × brushings per day × people).' },
    { id: 'tubes', label: 'Tubes per year', format: 'number', precision: 2, info: '365 ÷ days per tube.' },
    { id: 'annual', label: 'Cost per year', format: 'currency', info: 'Tubes per year × price per tube.' },
  ],
  compute: (v) => {
    const t = num(v.tube), pb = num(v.perBrush), b = num(v.brushes), pe = num(v.people), pr = num(v.price);
    if ([t, pb, b, pe, pr].some((q) => q === null)) return { days: null };
    if (t! <= 0 || pb! <= 0 || b! <= 0 || pe! < 1 || pr! < 0) return { days: null, error: 'Enter a tube size, amount per brushing and brushings above 0, at least 1 person, and a price of 0 or more.' };
    const daily = pb! * b! * pe!;
    const days = t! / daily;
    const tubes = 365 / days;
    const annual = tubes * pr!;
    return {
      days,
      tubes,
      annual,
      chart: {
        type: 'bar',
        title: 'Cost over time',
        categories: ['Per tube', 'Per month (30 days)', 'Per year'],
        series: [{ name: 'Cost', values: [+pr!.toFixed(2), +((30 / days) * pr!).toFixed(2), +annual.toFixed(2)] }],
        format: { format: 'currency' },
      },
      tone: 'good',
      badge: `${fmt(+days.toFixed(1))} days per tube, $${fmt(+annual.toFixed(2))} a year`,
      steps: [
        `Used per day = ${fmt(pb!)} g × ${fmt(b!)} × ${fmt(pe!)} = ${fmt(+daily.toFixed(2))} g`,
        `Days per tube = ${fmt(t!)} ÷ ${fmt(+daily.toFixed(2))} = ${fmt(+days.toFixed(1))}`,
        `Per year = 365 ÷ ${fmt(+days.toFixed(2))} = ${fmt(+tubes.toFixed(2))} tubes × $${fmt(pr!)} = $${fmt(+annual.toFixed(2))}`,
      ],
      note: 'Tubes per year is an average. In real life you buy whole tubes, so a given year may be a little higher or lower.',
    };
  },
  content: {
    formula: [
      'Used per day = grams per brushing × brushings per day × people',
      'Days per tube = tube grams ÷ used per day',
      'Cost per year = 365 ÷ days per tube × price per tube',
    ],
    body: [
      'A tube lasts as long as the amount you squeeze out allows. This tool divides the net weight on the tube by what your household uses each day.',
      'The amount per brushing is the biggest unknown. Weigh a typical squeeze once on a kitchen scale for a more honest number than the label gives.',
      'Everything runs in your browser and nothing is stored. See also the shampoo cost per wash and razor cost per shave calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How long does a 100 g tube last at 1 g twice a day?', a: 'You use 1 × 2 = 2 g a day, so 100 ÷ 2 = 50 days.' },
      { q: 'How many tubes is that per year?', a: '365 ÷ 50 = 7.3 tubes.' },
      { q: 'What does that cost at $4 per tube?', a: '7.3 × $4 = $29.20 per year.' },
      { q: 'What if two people share a tube?', a: 'Set people to 2. You use 4 g a day, so the same tube lasts 25 days.' },
    ],
    sources: [],
  },
  related: ['shampoo-cost-per-wash', 'razor-cost-per-shave', 'laundry-cost'],
  examples: [
    // 1*2*1 = 2 g/day; 100/2 = 50 days; 365/50 = 7.3 tubes; 7.3*4 = 29.2
    { values: { tube: 100, perBrush: 1, brushes: 2, people: 1, price: 4 }, expect: { days: 50, tubes: 7.3, annual: 29.2 }, tolerance: 1e-6 },
    // 0.75*2*2 = 3 g/day; 120/3 = 40 days; 365/40 = 9.125 tubes; 9.125*3.2 = 29.2
    { values: { tube: 120, perBrush: 0.75, brushes: 2, people: 2, price: 3.2 }, expect: { days: 40, tubes: 9.125, annual: 29.2 }, tolerance: 1e-6 },
  ],
});
