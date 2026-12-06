import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'ph-hydrogen-ion-concentration',
  title: 'pH to Hydrogen Ion Concentration Calculator',
  category: 'other',
  description: 'Convert a pH value to hydrogen ion concentration [H⁺], pOH and [OH⁻] in mol/L at 25 °C, and see how many times more acidic or basic it is than neutral water.',
  keywords: ['ph to h+ concentration', 'ph calculator', 'poh calculator', 'hydroxide concentration from ph', '[h+] = 10^-ph'],
  updated: '2026-12-06',
  inputs: [
    { id: 'ph', label: 'pH', type: 'number', default: 3.5, min: 0, max: 14, step: 0.1, info: 'A value from 0 to 14 on the usual scale at 25 °C.' },
  ],
  outputs: [
    { id: 'h', label: 'Hydrogen ion concentration [H⁺]', format: 'text', primary: true, info: '10 raised to the power of −pH, in mol/L.' },
    { id: 'poh', label: 'pOH', format: 'number', precision: 2, info: '14 − pH at 25 °C.' },
    { id: 'oh', label: 'Hydroxide concentration [OH⁻]', format: 'text', info: '10 raised to the power of −pOH, in mol/L.' },
    { id: 'rel', label: 'Hydrogen ions vs neutral water (7)', format: 'number', precision: 4, suffix: '×', info: '10^(7 − pH). Above 1 is more acidic than neutral, below 1 is more basic.' },
  ],
  compute: (x) => {
    const ph = num(x.ph);
    if (ph === null) return { h: null };
    if (ph < 0 || ph > 14) return { h: null, error: 'Enter a pH between 0 and 14.' };
    const h = 10 ** -ph;
    const poh = 14 - ph;
    const oh = 10 ** -poh;
    const rel = 10 ** (7 - ph);
    const word = ph < 6.95 ? 'acidic' : ph > 7.05 ? 'basic' : 'neutral';
    return {
      h: `${h.toExponential(3)} mol/L`,
      poh,
      oh: `${oh.toExponential(3)} mol/L`,
      rel,
      tone: word === 'neutral' ? 'good' : 'ok',
      badge: `pH ${ph} (${word})`,
      chart: {
        type: 'bar',
        title: 'pH and pOH',
        categories: ['pH', 'pOH'],
        series: [{ name: 'value', values: [ph, +poh.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [`[H⁺] = 10^−${ph} = ${h.toExponential(4)} mol/L`, `pOH = 14 − ${ph} = ${+poh.toFixed(2)}`, `[OH⁻] = 10^−${+poh.toFixed(2)} = ${oh.toExponential(4)} mol/L`],
      note: 'Assumes 25 °C, where pH + pOH = 14. The scale shifts slightly at other temperatures.',
    };
  },
  content: {
    formula: ['[H⁺] = 10^(−pH)', 'pOH = 14 − pH (at 25 °C)', '[OH⁻] = 10^(−pOH)'],
    body: [
      'The pH scale is logarithmic: each whole step is a tenfold change in hydrogen ion concentration. Water at pH 7 has 0.0000001 mol/L of H⁺, and a pH 3 solution has ten thousand times more.',
      'At pH 3.5, [H⁺] = 10^−3.5 = 3.162 × 10⁻⁴ mol/L. That is 3162 times the concentration found in neutral water. The pOH is 14 − 3.5 = 10.5.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['For pH 9: [H⁺] = 10⁻⁹ mol/L, pOH = 5, [OH⁻] = 10⁻⁵ mol/L, and the hydrogen ion concentration is 10^(7 − 9) = 0.01 times that of neutral water.'] },
    ],
    faq: [
      { q: 'How do I convert pH to hydrogen ion concentration?', a: 'Raise 10 to the power of negative pH. For pH 3.5 that is 3.162 × 10⁻⁴ mol/L.' },
      { q: 'What is the pOH when pH is 3.5?', a: '14 − 3.5 = 10.5 at 25 °C.' },
      { q: 'How much more acidic is pH 3.5 than pH 7?', a: '10^(7 − 3.5) = 3162 times higher hydrogen ion concentration.' },
      { q: 'Why does pH 9 give 0.01?', a: 'It has 10^(7 − 9) = 0.01 times the hydrogen ions of neutral water, so it is basic.' },
    ],
    sources: [{ label: 'Standard chemistry: definition of pH = −log10[H⁺] and pH + pOH = 14 at 25 °C (any general chemistry text)' }],
  },
  related: ['solution-dilution', 'log', 'exponent', 'scientific-notation'],
  examples: [
    // 14 - 3.5 = 10.5; 10^(7-3.5) = 3162.2777
    { values: { ph: 3.5 }, expect: { poh: 10.5, rel: 3162.2776601683795 }, tolerance: 1e-6 },
    // 14 - 9 = 5; 10^(7-9) = 0.01
    { values: { ph: 9 }, expect: { poh: 5, rel: 0.01 }, tolerance: 1e-9 },
  ],
});
