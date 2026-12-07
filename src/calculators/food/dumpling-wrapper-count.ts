import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'dumpling-wrapper-count',
  title: 'Dumpling Wrapper and Filling Calculator',
  category: 'food',
  description: 'Find how many dumplings, wrappers, wrapper packs and grams of filling you need for a dumpling party, with a spare share for tears and test folds.',
  keywords: ['how many dumpling wrappers per person', 'dumpling wrapper calculator', 'how many dumplings per person', 'dumpling filling amount', 'lunar new year dumplings'],
  updated: '2026-12-02',
  inputs: [
    { id: 'guests', label: 'Guests', type: 'number', default: 8, min: 1, max: 500, step: 1, info: 'How many people you are feeding.' },
    { id: 'each', label: 'Dumplings per guest', type: 'number', default: 12, min: 1, max: 100, step: 1, info: 'Ten to fifteen each is common when dumplings are the main dish.' },
    { id: 'fill', label: 'Filling per dumpling (editable)', type: 'number', default: 15, min: 1, max: 100, step: 1, suffix: 'g', info: 'Grams of filling in one dumpling. Depends on wrapper size, so change it to match yours.' },
    { id: 'spare', label: 'Spare wrappers', type: 'number', default: 10, min: 0, max: 100, step: 5, suffix: '%', info: 'Extra wrappers for tears and practice folds.' },
    { id: 'perPack', label: 'Wrappers per pack', type: 'number', default: 50, min: 1, max: 500, step: 1, info: 'Count printed on the pack.' },
  ],
  outputs: [
    { id: 'dumplings', label: 'Dumplings to make', format: 'integer', primary: true, info: 'Guests times dumplings per guest.' },
    { id: 'wrappers', label: 'Wrappers needed', format: 'integer', info: 'Dumplings times (1 + spare share), rounded up.' },
    { id: 'packs', label: 'Packs to buy', format: 'integer', info: 'Wrappers divided by wrappers per pack, rounded up.' },
    { id: 'fillingG', label: 'Filling', format: 'number', precision: 0, suffix: 'g', info: 'Dumplings times grams per dumpling.' },
  ],
  compute: (v) => {
    const g = num(v.guests), e = num(v.each), f = num(v.fill), s = num(v.spare), p = num(v.perPack);
    if (g === null || e === null || f === null || s === null || p === null) return { dumplings: null };
    if (g <= 0 || e <= 0 || f <= 0 || s < 0 || p <= 0) return { dumplings: null, error: 'Enter counts and filling above zero. Spare wrappers cannot be negative.' };
    if (g > 500 || e > 100 || f > 100 || s > 100 || p > 500) return { dumplings: null, error: 'One of the values is outside the usual range. Check guests, dumplings each and pack size.' };
    if (!Number.isInteger(g) || !Number.isInteger(e) || !Number.isInteger(p)) return { dumplings: null, error: 'Guests, dumplings each and wrappers per pack must be whole numbers.' };
    const dumplings = g * e;
    const wrappers = ceilSafe(dumplings * (1 + s / 100));
    const packs = ceilSafe(wrappers / p);
    const fillingG = dumplings * f;
    const kg = fillingG / 1000;
    return {
      dumplings, wrappers, packs, fillingG,
      tone: 'good',
      badge: `${packs} ${packs === 1 ? 'pack' : 'packs'} of wrappers`,
      note: `${packs} ${packs === 1 ? 'pack holds' : 'packs hold'} ${packs * p} wrappers, so ${packs * p - wrappers} are left over after your ${wrappers}. Filling is ${kg.toLocaleString('en-US', { maximumFractionDigits: 2 })} kg.`,
      chart: {
        type: 'bar',
        title: 'Wrappers',
        categories: ['Dumplings', 'Wrappers needed', 'Wrappers bought'],
        series: [{ name: 'Count', values: [dumplings, wrappers, packs * p] }],
        format: { format: 'integer' },
      },
      steps: [
        `Dumplings = ${g} × ${e} = ${dumplings}`,
        `Wrappers = ${dumplings} × ${+(1 + s / 100).toFixed(2)} = ${+(dumplings * (1 + s / 100)).toFixed(2)}, rounded up to ${wrappers}`,
        `Packs = ${wrappers} ÷ ${p}, rounded up to ${packs}; filling = ${dumplings} × ${f} g = ${fillingG} g`,
      ],
    };
  },
  content: {
    formula: ['Dumplings = guests × dumplings per guest', 'Wrappers = ceiling of dumplings × (1 + spare share)', 'Packs = ceiling of wrappers ÷ wrappers per pack', 'Filling (g) = dumplings × grams per dumpling'],
    body: [
      'Multiply guests by dumplings each to get the number to fold. Add a spare share of wrappers for tears and early practice folds, then round up, because you cannot buy part of a wrapper.',
      'Divide by the pack size and round up for the packs to buy, and multiply the dumplings by the grams of filling in each one for the total filling.',
      'Filling per dumpling depends on the wrapper size and your folding style, so the 15 gram default is editable. Fresh wrappers also keep best in the fridge for a few days, so plan to use them soon.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['8 guests at 12 each is 96 dumplings. With 10% spare, 96 × 1.1 = 105.6, rounded up to 106 wrappers. At 50 per pack that is 3 packs (150 wrappers). Filling at 15 grams each is 96 × 15 = 1,440 grams.'],
      },
    ],
    faq: [
      { q: 'How many dumplings per person?', a: 'The default is 12 each as a main dish. Use 5 to 8 if dumplings are one of several dishes.' },
      { q: 'How many wrappers for 8 guests?', a: 'At 12 dumplings each and 10% spare, 106 wrappers, which is 3 packs of 50.' },
      { q: 'How much filling do I need?', a: '96 dumplings at 15 grams each need 1,440 grams (1.44 kg) of filling.' },
      { q: 'Why add spare wrappers?', a: 'Wrappers tear and the first few folds are often practice. 10% is a cushion, and you can set it to 0.' },
    ],
  },
  related: ['party-food-quantity', 'tamale-batch', 'latke-potatoes-needed', 'lasagna-noodle-count'],
  examples: [
    // 8x12=96; ceil(96x1.1=105.6)=106; ceil(106/50)=3; 96x15=1440
    { values: { guests: 8, each: 12, fill: 15, spare: 10, perPack: 50 }, expect: { dumplings: 96, wrappers: 106, packs: 3, fillingG: 1440 } },
  ],
});
