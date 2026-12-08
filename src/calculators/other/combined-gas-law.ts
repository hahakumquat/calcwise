import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'combined-gas-law',
  title: 'Combined Gas Law Calculator: Find Final Volume',
  category: 'other',
  description: 'Find the final volume of a gas when pressure and temperature change, using the combined gas law P1V1/T1 = P2V2/T2. Temperatures in Celsius.',
  keywords: ['combined gas law calculator', 'p1v1/t1 = p2v2/t2', 'gas law final volume', 'boyle charles gay-lussac combined'],
  updated: '2026-12-08',
  inputs: [
    { id: 'p1', label: 'Initial pressure (P1)', type: 'number', suffix: 'atm', default: 1, min: 0.0001, step: 0.1, info: 'Any pressure unit works if P2 uses the same one.' },
    { id: 'v1', label: 'Initial volume (V1)', type: 'number', suffix: 'L', default: 2, min: 0.0001, step: 0.1, info: 'Any volume unit works; the answer uses the same unit.' },
    { id: 't1', label: 'Initial temperature (T1)', type: 'number', suffix: '°C', default: 20, min: -273, step: 1, info: 'Converted to kelvin by adding 273.15.' },
    { id: 'p2', label: 'Final pressure (P2)', type: 'number', suffix: 'atm', default: 2, min: 0.0001, step: 0.1, info: 'Same unit as P1.' },
    { id: 't2', label: 'Final temperature (T2)', type: 'number', suffix: '°C', default: 80, min: -273, step: 1, info: 'Converted to kelvin by adding 273.15.' },
  ],
  outputs: [
    { id: 'v2', label: 'Final volume (V2)', format: 'number', precision: 4, primary: true, suffix: 'L', info: 'V2 = P1 × V1 × T2 / (T1 × P2).' },
    { id: 'ratio', label: 'Volume ratio (V2 / V1)', format: 'number', precision: 4, info: 'Above 1 means the gas expanded; below 1 means it was compressed.' },
  ],
  compute: (x) => {
    const p1 = num(x.p1), v1 = num(x.v1), t1 = num(x.t1), p2 = num(x.p2), t2 = num(x.t2);
    if (p1 === null || v1 === null || t1 === null || p2 === null || t2 === null) return { v2: null };
    if (p1 <= 0 || v1 <= 0 || p2 <= 0) return { v2: null, error: 'Pressures and volume must be greater than zero.' };
    const k1 = t1 + 273.15, k2 = t2 + 273.15;
    if (k1 <= 0 || k2 <= 0) return { v2: null, error: 'Temperatures must be above absolute zero (−273.15 °C).' };
    const v2 = (p1 * v1 * k2) / (k1 * p2);
    return {
      v2,
      ratio: v2 / v1,
      chart: { type: 'bar', title: 'Gas volume before and after (L)', categories: ['Initial', 'Final'], series: [{ name: 'Volume', values: [v1, v2] }], format: { format: 'number' } },
      steps: [`T1 = ${t1} + 273.15 = ${k1.toFixed(2)} K, T2 = ${t2} + 273.15 = ${k2.toFixed(2)} K`, `V2 = (${p1} × ${v1} × ${k2.toFixed(2)}) / (${k1.toFixed(2)} × ${p2}) = ${v2.toFixed(4)}`],
    };
  },
  content: {
    formula: ['P1 × V1 / T1 = P2 × V2 / T2', 'V2 = P1 × V1 × T2 / (T1 × P2)'],
    body: [
      'The combined gas law joins Boyle\'s, Charles\'s and Gay-Lussac\'s laws for a fixed amount of gas. If pressure, volume and temperature all change, the quantity P × V / T stays the same.',
      'Temperature must be in kelvin. Add 273.15 to a Celsius reading before using the formula; this calculator does that for you.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['2 L of gas at 1 atm and 20 °C is heated to 80 °C at 2 atm. T1 = 293.15 K, T2 = 353.15 K. V2 = 1 × 2 × 353.15 / (293.15 × 2) = 1.2047 L.'] }],
    faq: [
      { q: 'What is the combined gas law?', a: 'P1V1/T1 = P2V2/T2 for a fixed amount of gas, with temperature in kelvin.' },
      { q: 'Why use kelvin?', a: 'Gas volume is proportional to absolute temperature, so Celsius would give wrong ratios. Add 273.15 to degrees Celsius.' },
      { q: 'Do the pressure units matter?', a: 'Only that P1 and P2 use the same unit. The volume answer is in whatever unit you used for V1.' },
      { q: 'Does this work if gas is added or removed?', a: 'No. It assumes the amount of gas stays constant. Use the ideal gas law if moles change.' },
    ],
    sources: [{ label: 'IUPAC Gold Book: gas laws' }],
  },
  related: ['ideal-gas-law', 'ph-hydrogen-ion-concentration', 'molarity-calculator'],
  examples: [
    // 1*2*353.15/(293.15*2) = 1.20468
    { values: { p1: 1, v1: 2, t1: 20, p2: 2, t2: 80 }, expect: { v2: 1.2047 }, tolerance: 0.001 },
    // same T, double pressure halves volume (Boyle)
    { values: { p1: 1, v1: 4, t1: 25, p2: 2, t2: 25 }, expect: { v2: 2, ratio: 0.5 }, tolerance: 1e-9 },
  ],
});
