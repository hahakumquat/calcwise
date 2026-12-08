import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'beer-lambert-law',
  title: 'Beer-Lambert Law Calculator: Absorbance',
  category: 'other',
  description: 'Calculate absorbance, transmittance and concentration with the Beer-Lambert law A = ε × l × c from molar absorptivity and path length.',
  keywords: ['beer lambert law calculator', 'absorbance calculator', 'beer law concentration', 'transmittance from absorbance', 'molar absorptivity'],
  updated: '2026-12-08',
  inputs: [
    { id: 'epsilon', label: 'Molar absorptivity (ε)', type: 'number', suffix: 'L/(mol·cm)', default: 6220, min: 0.0001, step: 1, info: 'NADH at 340 nm is 6220 L/(mol·cm).' },
    { id: 'path', label: 'Path length (l)', type: 'number', suffix: 'cm', default: 1, min: 0.0001, step: 0.1, info: 'A standard cuvette is 1 cm.' },
    { id: 'conc', label: 'Concentration (c)', type: 'number', suffix: 'mol/L', default: 0.0001, min: 0, step: 0.00001, info: 'The concentration of the absorbing species.' },
  ],
  outputs: [
    { id: 'absorbance', label: 'Absorbance', format: 'number', precision: 4, primary: true, info: 'A = ε × l × c (no units).' },
    { id: 'transmittance', label: 'Transmittance', format: 'number', precision: 2, suffix: '%', info: '%T = 100 × 10^(−A).' },
  ],
  compute: (x) => {
    const e = num(x.epsilon);
    const l = num(x.path);
    const c = num(x.conc);
    if (e === null || l === null || c === null) return { absorbance: null };
    if (e <= 0 || l <= 0) return { absorbance: null, error: 'Absorptivity and path length must be greater than zero.' };
    if (c < 0) return { absorbance: null, error: 'Concentration cannot be negative.' };
    const a = e * l * c;
    return {
      absorbance: a,
      transmittance: 100 * Math.pow(10, -a),
      chart: { type: 'bar', title: 'Light absorbed and transmitted (%)', categories: ['Transmitted', 'Absorbed'], series: [{ name: '%', values: [100 * Math.pow(10, -a), 100 - 100 * Math.pow(10, -a)] }], format: { format: 'number' } },
      note: a > 1 ? 'Absorbance above about 1 is outside the range where most spectrophotometers are accurate. Dilute the sample.' : 'Readings between about 0.1 and 1 are generally the most reliable.',
      steps: [`A = ${e} × ${l} × ${c} = ${a.toFixed(4)}`, `%T = 100 × 10^(−${a.toFixed(4)}) = ${(100 * Math.pow(10, -a)).toFixed(2)}%`],
    };
  },
  content: {
    formula: ['A = ε × l × c', '%T = 100 × 10^(−A)'],
    body: [
      'The Beer-Lambert law says the light a solution absorbs is proportional to the path length and the concentration of the absorbing species. The constant ε, the molar absorptivity, depends on the substance and the wavelength.',
      'Absorbance is a logarithmic measure. An absorbance of 1 means 10 percent of the light gets through, and 2 means 1 percent.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['For ε = 6220 L/(mol·cm), a 1 cm cuvette and 0.0001 mol/L: A = 6220 × 1 × 0.0001 = 0.622, so transmittance = 10^(−0.622) = 23.9 percent.'] }],
    faq: [
      { q: 'What is the Beer-Lambert law?', a: 'A = ε × l × c: absorbance equals molar absorptivity times path length times concentration.' },
      { q: 'How do I find concentration from absorbance?', a: 'Divide absorbance by ε × l. An absorbance of 0.622 with ε = 6220 and 1 cm gives 0.0001 mol/L.' },
      { q: 'How is absorbance related to transmittance?', a: 'A = −log10(T), where T is the fraction of light transmitted.' },
      { q: 'When does the law break down?', a: 'At high concentrations, with scattering samples, or when absorbance is above about 1 to 2.' },
    ],
    sources: [{ label: 'IUPAC Gold Book: Beer-Lambert law' }],
  },
  related: ['molarity-calculator', 'solution-dilution', 'buffer-ph-henderson-hasselbalch'],
  examples: [
    // 6220*1*0.0001 = 0.622; 100*10^-0.622 = 23.9
    { values: { epsilon: 6220, path: 1, conc: 0.0001 }, expect: { absorbance: 0.622, transmittance: 23.9 }, tolerance: 0.05 },
    // A=1 -> 10 %T
    { values: { epsilon: 1000, path: 1, conc: 0.001 }, expect: { absorbance: 1, transmittance: 10 }, tolerance: 1e-9 },
  ],
});
