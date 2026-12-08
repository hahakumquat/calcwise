import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'buffer-ph-henderson-hasselbalch',
  title: 'Buffer pH Calculator (Henderson-Hasselbalch)',
  category: 'other',
  description: 'Find the pH of a buffer from its pKa and the concentrations of the weak acid and its conjugate base, using the Henderson-Hasselbalch equation.',
  keywords: ['henderson hasselbalch calculator', 'buffer ph calculator', 'buffer ph', 'pka to ph', 'conjugate base ratio'],
  updated: '2026-12-08',
  inputs: [
    { id: 'pka', label: 'pKa of the weak acid', type: 'number', default: 4.76, step: 0.01, info: 'Acetic acid is 4.76 at 25 °C.' },
    { id: 'base', label: 'Conjugate base concentration', type: 'number', suffix: 'M', default: 0.2, min: 0.000001, step: 0.01, info: 'Concentration of A⁻, for example acetate.' },
    { id: 'acid', label: 'Weak acid concentration', type: 'number', suffix: 'M', default: 0.1, min: 0.000001, step: 0.01, info: 'Concentration of HA, for example acetic acid.' },
  ],
  outputs: [
    { id: 'ph', label: 'Buffer pH', format: 'number', precision: 2, primary: true, info: 'pKa + log10([A⁻] ÷ [HA]).' },
    { id: 'ratio', label: 'Base to acid ratio', format: 'number', precision: 3, info: '[A⁻] ÷ [HA].' },
  ],
  compute: (x) => {
    const pka = num(x.pka);
    const base = num(x.base);
    const acid = num(x.acid);
    if (pka === null || base === null || acid === null) return { ph: null };
    if (base <= 0 || acid <= 0) return { ph: null, error: 'Both concentrations must be greater than zero.' };
    const ratio = base / acid;
    const ph = pka + Math.log10(ratio);
    return {
      ph,
      ratio,
      chart: { type: 'bar', title: 'Concentration (M)', categories: ['Conjugate base', 'Weak acid'], series: [{ name: 'M', values: [base, acid] }], format: { format: 'number' } },
      note: ratio < 0.1 || ratio > 10 ? 'A ratio outside 0.1 to 10 is a weak buffer, and the equation is less reliable.' : 'A ratio between 0.1 and 10 keeps the pH within one unit of the pKa, where a buffer works best.',
      steps: [`pH = ${pka} + log10(${base} ÷ ${acid}) = ${pka} + ${Math.log10(ratio).toFixed(4)} = ${ph.toFixed(2)}`],
    };
  },
  content: {
    formula: ['pH = pKa + log10([A⁻] ÷ [HA])'],
    body: [
      'A buffer is a weak acid mixed with its conjugate base. It resists changes in pH because the acid neutralises added base and the base neutralises added acid.',
      'The Henderson-Hasselbalch equation gives the pH from the pKa and the ratio of base to acid. Equal amounts give a pH equal to the pKa.',
      'It is an approximation that works best for moderate concentrations and ratios between 0.1 and 10.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['An acetate buffer with 0.2 M acetate and 0.1 M acetic acid (pKa 4.76) has a ratio of 2. log10(2) = 0.301, so pH = 4.76 + 0.301 = 5.06.'] }],
    faq: [
      { q: 'What is the Henderson-Hasselbalch equation?', a: 'pH = pKa + log10([A⁻] ÷ [HA]), where A⁻ is the conjugate base and HA the weak acid.' },
      { q: 'What pH do equal concentrations give?', a: 'The pH equals the pKa, because the ratio is 1 and log10(1) = 0.' },
      { q: 'Can I use moles instead of molarity?', a: 'Yes, if both are in the same volume, the volume cancels in the ratio.' },
      { q: 'When does it fail?', a: 'For very dilute solutions, very strong acids, or ratios far from 1.' },
    ],
    sources: [{ label: 'Standard general chemistry textbook, acid-base equilibria chapter: Henderson-Hasselbalch equation' }],
  },
  related: ['ph-hydrogen-ion-concentration', 'solution-dilution', 'molarity-calculator'],
  examples: [
    // log10(2) = 0.30103; 4.76 + 0.30103 = 5.06103
    { values: { pka: 4.76, base: 0.2, acid: 0.1 }, expect: { ph: 5.06103, ratio: 2 }, tolerance: 1e-4 },
    { values: { pka: 7.21, base: 0.1, acid: 0.1 }, expect: { ph: 7.21, ratio: 1 }, tolerance: 1e-9 },
  ],
});
