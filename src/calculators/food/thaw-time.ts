import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const LB_PER_KG = 1 / 0.45359237;
const f1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 1 });

export default defineCalculator({
  slug: 'thaw-time',
  title: 'How Long to Thaw Frozen Meat (Fridge, Water)',
  category: 'food',
  description: 'Work out how long frozen chicken, beef, pork or a roast takes to thaw in the fridge or in cold water, from its weight, following USDA safe-thawing guidance.',
  keywords: ['how long to thaw meat', 'thaw time calculator', 'defrost chicken in fridge', 'thaw frozen meat in cold water', 'how long to defrost beef', 'safe thawing time'],
  updated: '2026-12-10',
  inputs: [
    { id: 'weight', label: 'Weight of the frozen meat', type: 'number', unit: 'mass', units: ['lb', 'kg'], defaultUnit: 'lb', default: 4, info: 'The weight on the package. For a bigger or thicker cut, use the heaviest piece.' },
    { id: 'rate', label: 'Fridge thaw rate', type: 'number', default: 4, min: 1, step: 0.5, suffix: 'lb per 24 h', info: 'USDA says allow about 24 hours for every 4 to 5 pounds in the refrigerator. 4 is the cautious end.' },
  ],
  outputs: [
    { id: 'fridgeHours', label: 'Refrigerator thaw time', primary: true, format: 'number', precision: 1, suffix: 'hours', info: 'Weight divided by the fridge rate, times 24 hours.' },
    { id: 'fridgeDays', label: 'Fridge days to plan for', format: 'integer', suffix: 'days', info: 'The fridge time rounded up to whole days.' },
    { id: 'waterHours', label: 'Cold water thaw time', format: 'number', precision: 1, suffix: 'hours', info: '30 minutes per pound, changing the water every 30 minutes. Cook right after.' },
  ],
  compute: (v) => {
    const kg = num(v.weight);
    const rate = num(v.rate);
    if (kg === null || rate === null) return { fridgeHours: null };
    if (kg <= 0) return { fridgeHours: null, error: 'Weight must be above 0.' };
    if (rate <= 0) return { fridgeHours: null, error: 'The fridge rate must be above 0.' };
    const lb = kg * LB_PER_KG;
    const fridgeHours = (lb / rate) * 24;
    const fridgeDays = Math.ceil(fridgeHours / 24 - 1e-9);
    const waterHours = lb * 0.5;
    return {
      fridgeHours,
      fridgeDays,
      waterHours,
      chart: {
        type: 'bar' as const,
        title: 'Thaw time by method (hours)',
        categories: ['Refrigerator', 'Cold water'],
        series: [{ name: 'Hours', values: [fridgeHours, waterHours] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 0,
      },
      tone: 'ok',
      badge: `Fridge: plan ${fridgeDays} day${fridgeDays === 1 ? '' : 's'}`,
      steps: [
        `Weight = ${f1(lb)} lb.`,
        `Fridge: ${f1(lb)} / ${f1(rate)} x 24 = ${f1(fridgeHours)} hours, so plan ${fridgeDays} day${fridgeDays === 1 ? '' : 's'}.`,
        `Cold water: ${f1(lb)} x 0.5 = ${f1(waterHours)} hours, changing the water every 30 minutes.`,
      ],
      note: 'Food thawed in cold water must be cooked right away. Food thawed in the fridge can wait 1 to 2 days (ground meat, poultry) before cooking. Never thaw on the counter.',
    };
  },
  content: {
    formula: [
      'Fridge hours = pounds / (pounds per 24 hours) x 24',
      'Cold water hours = pounds x 0.5',
    ],
    body: [
      'The USDA recommends three safe ways to thaw meat: in the refrigerator, in cold water, or in the microwave. This calculator covers the two that take planning. The fridge is the easiest and the safest, but it is slow: allow about 24 hours for every 4 to 5 pounds.',
      'Cold water is much faster. Keep the meat in a leakproof bag, submerge it in cold tap water and change the water every 30 minutes. Allow about 30 minutes per pound, and cook it immediately after.',
      'Thicker cuts and tightly packed ground meat thaw more slowly than thin flat ones, so round up. For whole turkeys, use the turkey tools linked below.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A 4 lb chicken at 4 lb per day: 4 / 4 x 24 = 24 hours in the fridge, or 4 x 0.5 = 2 hours in cold water.',
          'A 10 lb roast: 10 / 4 x 24 = 60 hours, which is 2.5 days, so plan 3. In cold water it takes 5 hours.',
        ],
      },
    ],
    faq: [
      { q: 'How long does it take to thaw meat in the fridge?', a: 'About 24 hours per 4 to 5 pounds. A 4 lb package takes about 24 hours and a 10 lb roast about 60 hours at the 4 lb rate.' },
      { q: 'How long does it take to thaw meat in cold water?', a: 'About 30 minutes per pound, changing the water every 30 minutes. A 4 lb package takes about 2 hours.' },
      { q: 'Can I thaw meat on the counter?', a: 'No. Room temperature lets bacteria grow on the outside while the middle is still frozen.' },
      { q: 'How long can thawed meat stay in the fridge?', a: 'USDA guidance is 1 to 2 days for ground meat and poultry thawed in the fridge, and 3 to 5 days for beef, pork and lamb cuts. Meat thawed in cold water should be cooked right away.' },
    ],
    sources: [
      { label: 'USDA Food Safety and Inspection Service, "Safe Defrosting Methods" (fsis.usda.gov).' },
    ],
  },
  related: ['turkey-size', 'turkey-cooking-time', 'freezer-power-outage-food'],
  examples: [
    // 4 lb = 1.81436948 kg: 4/4*24 = 24 h, 1 day, 2 h in water
    { values: { weight: 1.81436948, rate: 4 }, expect: { fridgeHours: 24, fridgeDays: 1, waterHours: 2 }, tolerance: 1e-4 },
    // 10 lb = 4.5359237 kg: 60 h, 3 days, 5 h
    { values: { weight: 4.5359237, rate: 4 }, expect: { fridgeHours: 60, fridgeDays: 3, waterHours: 5 }, tolerance: 1e-4 },
    { values: { weight: 0, rate: 4 }, expect: { error: 'Weight must be above 0.' } },
  ],
});
