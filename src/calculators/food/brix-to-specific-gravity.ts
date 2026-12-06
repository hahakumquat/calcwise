import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'brix-to-specific-gravity',
  title: 'Brix to Specific Gravity Converter',
  category: 'food',
  description: 'Convert degrees Brix or Plato to specific gravity for brewing, winemaking and cider, and estimate the potential ABV when fermented to a target final gravity.',
  keywords: ['brix to specific gravity', 'brix to sg converter', 'plato to specific gravity', 'refractometer brix to gravity', 'wort gravity from brix', 'potential abv from brix'],
  updated: '2026-12-06',
  inputs: [
    { id: 'brix', label: 'Degrees Brix (or Plato)', type: 'number', default: 12, min: 0, max: 40, step: 0.1, info: 'Sugar content from a refractometer reading, in °Brix. For brewing, Brix and Plato are treated as the same.' },
    { id: 'fg', label: 'Target final gravity', type: 'number', default: 1.01, min: 0.98, max: 1.1, step: 0.001, info: 'The specific gravity you expect when fermentation ends, such as 1.010.' },
  ],
  outputs: [
    { id: 'sg', label: 'Specific gravity', precision: 4, primary: true, info: '1 + P ÷ (258.6 − (P ÷ 258.2) × 227.1), the standard Plato-to-SG polynomial.' },
    { id: 'abv', label: 'Potential ABV', suffix: '%', precision: 2, info: '(SG − target FG) × 131.25, the simple homebrew formula.' },
  ],
  compute: (v) => {
    const p = num(v.brix), fg = num(v.fg);
    if (p === null || fg === null) return { sg: null };
    if (p < 0 || p > 40) return { sg: null, error: 'Brix must be between 0 and 40.' };
    const sg = 1 + p / (258.6 - (p / 258.2) * 227.1);
    const abv = sg > fg ? (sg - fg) * 131.25 : 0;
    const pts = [4, 8, 12, 16, 20];
    return {
      sg,
      abv,
      note: 'A refractometer reading taken after fermentation has started is distorted by alcohol, so this converts only unfermented wort or juice.',
      chart: {
        type: 'bar',
        title: 'Specific gravity by Brix',
        categories: pts.map((x) => `${x} °Bx`),
        series: [{ name: 'SG', values: pts.map((x) => 1 + x / (258.6 - (x / 258.2) * 227.1)) }],
        format: { format: 'number' },
      },
      steps: [`SG = 1 + ${p} ÷ (258.6 − (${p} ÷ 258.2) × 227.1) = ${sg.toFixed(4)}`, `ABV = (${sg.toFixed(4)} − ${fg}) × 131.25 = ${abv.toFixed(2)}%`],
    };
  },
  content: {
    formula: ['SG = 1 + P ÷ (258.6 − (P ÷ 258.2) × 227.1)', 'Potential ABV = (SG − FG) × 131.25'],
    body: [
      'A refractometer reads sugar in degrees Brix, while brewers and winemakers often work in specific gravity. For unfermented liquid the two are linked by the standard Plato polynomial, which this calculator uses.',
      'Enter the Brix reading and a target final gravity. The calculator gives the specific gravity and the alcohol you would get if fermentation finished at that target, using the common 131.25 factor.',
      'Only use it for unfermented wort or juice. Once alcohol is present, a refractometer reading needs a different correction.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['12 °Brix gives SG = 1 + 12 ÷ (258.6 − 0.04648 × 227.1) = 1.0484. Fermented to 1.010, the potential ABV is (1.0484 − 1.010) × 131.25 = 5.04%.'] },
    ],
    faq: [
      { q: 'How do I convert Brix to specific gravity?', a: 'SG = 1 + Brix ÷ (258.6 − (Brix ÷ 258.2) × 227.1). 12 °Brix is about 1.048.' },
      { q: 'Is Brix the same as Plato?', a: 'For brewing purposes yes. Both express sugar as a percentage by weight.' },
      { q: 'Can I use a refractometer after fermentation starts?', a: 'Not with this conversion. Alcohol changes the reading, so a corrected formula is needed.' },
      { q: 'How is ABV estimated?', a: 'By multiplying the drop from original to final gravity by 131.25.' },
    ],
    sources: [
      { label: 'Standard Plato-to-specific-gravity polynomial (ASBC), as used in brewing references such as Palmer, How to Brew' },
    ],
  },
  related: ['homebrew-abv', 'batch-drink-abv', 'keg-servings'],
  examples: [
    // 12 → 1.0483782; ABV (1.0483782 − 1.010) × 131.25 = 5.0371
    { values: { brix: 12, fg: 1.01 }, expect: { sg: 1.0483782, abv: 5.0371443 }, tolerance: 1e-6 },
    // 20 → 1.0829845; ABV 9.5792
    { values: { brix: 20, fg: 1.01 }, expect: { sg: 1.0829845, abv: 9.5792101 }, tolerance: 1e-6 },
  ],
});
