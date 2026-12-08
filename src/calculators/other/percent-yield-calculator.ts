import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'percent-yield-calculator',
  title: 'Percent Yield Calculator: Actual vs Theoretical',
  category: 'other',
  description: 'Work out percent yield from the actual and theoretical yield of a chemical reaction, with the percent lost and the mass lost. Runs in your browser.',
  keywords: ['percent yield calculator', 'actual vs theoretical yield', 'percent yield formula', 'reaction yield calculator', 'chemistry yield'],
  updated: '2026-12-08',
  inputs: [
    { id: 'actual', label: 'Actual yield', type: 'number', suffix: 'g', default: 8.2, min: 0, step: 0.01, info: 'The mass of product you actually collected after the reaction, dried and weighed, in grams.' },
    { id: 'theoretical', label: 'Theoretical yield', type: 'number', suffix: 'g', default: 10, min: 0.0001, step: 0.01, info: 'The most product the reaction could make, worked out from the limiting reactant and the balanced equation, in grams.' },
  ],
  outputs: [
    { id: 'percent', label: 'Percent yield', format: 'number', precision: 1, suffix: '%', primary: true, info: 'Actual yield ÷ theoretical yield × 100.' },
    { id: 'lost', label: 'Percent lost', format: 'number', precision: 1, suffix: '%', info: '100 minus the percent yield. Negative when the yield is above 100 percent.' },
    { id: 'massLost', label: 'Mass lost', format: 'number', precision: 2, suffix: ' g', info: 'Theoretical minus actual yield. Negative when the actual yield is above the theoretical yield.' },
  ],
  compute: (x) => {
    const actual = num(x.actual);
    const theo = num(x.theoretical);
    if (actual === null || theo === null) return { percent: null };
    if (actual < 0) return { percent: null, error: 'Actual yield cannot be negative.' };
    if (theo <= 0) return { percent: null, error: 'Theoretical yield must be greater than zero.' };
    const percent = (actual / theo) * 100;
    const lost = 100 - percent;
    const massLost = theo - actual;
    const over = percent > 100;
    return {
      percent,
      lost,
      massLost,
      tone: percent >= 70 && !over ? 'good' : 'ok',
      badge: over ? 'Above 100%' : `${percent.toFixed(1)}% yield`,
      chart: {
        type: 'bar',
        title: 'Actual and theoretical yield (g)',
        categories: ['Actual', 'Theoretical'],
        series: [{ name: 'grams', values: [actual, theo] }],
        format: { format: 'number' },
      },
      steps: [
        `Percent yield = ${actual} g ÷ ${theo} g × 100 = ${percent.toFixed(2)}%`,
        `Mass lost = ${theo} g − ${actual} g = ${massLost.toFixed(2)} g`,
      ],
      note: over
        ? 'A yield above 100 percent usually means the product was not fully dried or contains impurities. Check the weighing before trusting it.'
        : 'Percent yield tells you how efficiently the reaction and its workup recovered product. It is not the same as the reaction’s own conversion.',
    };
  },
  content: {
    formula: [
      'Percent yield = actual yield ÷ theoretical yield × 100',
      'Percent lost = 100 − percent yield',
      'Mass lost = theoretical yield − actual yield',
    ],
    body: [
      'Percent yield compares what you collected in the lab with the most product the reaction could have made. The theoretical yield comes from the balanced equation and the limiting reactant, so it is a calculated number, while the actual yield is measured by weighing.',
      'Real reactions rarely reach 100 percent. Product is lost during transfers, filtration and recrystallisation, and side reactions take some reactant elsewhere. What counts as a good yield depends on the reaction and the workup.',
      'Both masses must be in the same unit and refer to the same substance. If the theoretical yield uses the wrong molar mass or the wrong reactant, the percentage will be wrong even when the lab work was perfect.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'A synthesis should make 10.0 g of product (the theoretical yield). After drying, 8.2 g is collected. Percent yield = 8.2 ÷ 10.0 × 100 = 82.0 percent. The percent lost is 18.0 percent, and the mass lost is 10.0 − 8.2 = 1.8 g.',
        ],
      },
    ],
    faq: [
      { q: 'What is the percent yield formula?', a: 'Percent yield = actual yield ÷ theoretical yield × 100. With 8.2 g actual and 10.0 g theoretical, that is 82.0 percent.' },
      { q: 'How do I find the theoretical yield?', a: 'Convert the reactant masses to moles, find the limiting reactant from the balanced equation, and convert its moles to moles of product, then to grams using the product molar mass.' },
      { q: 'Can percent yield be over 100 percent?', a: 'It should not be, so a value above 100 usually means the product is still wet or impure, or the weighing or theoretical calculation was wrong. The calculator flags it.' },
      { q: 'Is percent yield the same as the conversion?', a: 'No. Conversion is the fraction of reactant that reacted, and yield is the product recovered compared with the maximum possible. A reaction can convert most of its reactant and still lose product during workup.' },
      { q: 'Does this calculator need the molar mass?', a: 'No. Enter the two masses in grams. The molar mass is only needed to get the theoretical yield from moles in the first place.' },
    ],
    sources: [
      { label: 'Standard general chemistry textbook, stoichiometry chapter: percent yield = actual yield ÷ theoretical yield × 100' },
    ],
  },
  related: ['molarity-calculator', 'solution-dilution', 'ph-hydrogen-ion-concentration'],
  examples: [
    // 8.2 / 10 * 100 = 82.0; lost 18.0; mass lost 1.8 g
    { values: { actual: 8.2, theoretical: 10 }, expect: { percent: 82, lost: 18, massLost: 1.8 }, tolerance: 1e-9 },
    // 12.5 / 10 * 100 = 125; lost -25; mass lost -2.5 g (over 100 percent, flagged)
    { values: { actual: 12.5, theoretical: 10 }, expect: { percent: 125, lost: -25, massLost: -2.5 }, tolerance: 1e-9 },
    // 0 / 10 * 100 = 0; lost 100; mass lost 10 g
    { values: { actual: 0, theoretical: 10 }, expect: { percent: 0, lost: 100, massLost: 10 }, tolerance: 1e-9 },
  ],
});
