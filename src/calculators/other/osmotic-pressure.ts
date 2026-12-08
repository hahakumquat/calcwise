import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'osmotic-pressure',
  title: 'Osmotic Pressure Calculator (van\'t Hoff)',
  category: 'other',
  description: 'Find the osmotic pressure of a solution: π = i × M × R × T. Enter molarity, van\'t Hoff factor and temperature; get atm, kPa and mmHg.',
  keywords: ['osmotic pressure calculator', 'van\'t Hoff equation calculator', 'colligative properties calculator', 'osmosis pressure formula'],
  updated: '2026-12-08',
  inputs: [
    { id: 'M', label: 'Molarity (M)', type: 'number', suffix: 'mol/L', default: 0.15, min: 0, step: 0.01, info: 'Moles of solute per litre of solution. Saline is about 0.154 mol/L NaCl.' },
    { id: 'i', label: 'Van\'t Hoff factor (i)', type: 'number', default: 2, min: 1, step: 0.1, info: '1 for sugar, about 2 for NaCl (ideal values).' },
    { id: 'T', label: 'Temperature', type: 'number', suffix: '°C', default: 37, min: -273, step: 1, info: 'Converted to kelvin internally (T = °C + 273.15).' },
  ],
  outputs: [
    { id: 'atm', label: 'Osmotic pressure', format: 'number', precision: 3, primary: true, suffix: 'atm', info: 'π = i × M × R × T with R = 0.082057 L·atm/(mol·K).' },
    { id: 'kpa', label: 'In kilopascals', format: 'number', precision: 1, suffix: 'kPa', info: '1 atm = 101.325 kPa.' },
    { id: 'mmhg', label: 'In mmHg', format: 'number', precision: 0, suffix: 'mmHg', info: '1 atm = 760 mmHg.' },
  ],
  compute: (x) => {
    const M = num(x.M), i = num(x.i), C = num(x.T);
    if (M === null || i === null || C === null) return { atm: null };
    if (M < 0 || i < 1) return { atm: null, error: 'Molarity cannot be negative and the van\'t Hoff factor must be at least 1.' };
    if (C <= -273.15) return { atm: null, error: 'Temperature must be above absolute zero (−273.15 °C).' };
    const R = 0.082057366, K = C + 273.15;
    const p = i * M * R * K;
    return {
      atm: p,
      kpa: p * 101.325,
      mmhg: p * 760,
      chart: { type: 'bar', title: 'Osmotic pressure at fractions of the molarity (atm)', categories: ['25%', '50%', '75%', '100%'], series: [{ name: 'π', values: [0.25, 0.5, 0.75, 1].map((f) => p * f) }], format: { format: 'number' } },
      steps: [`T = ${C} + 273.15 = ${K.toFixed(2)} K`, `π = ${i} × ${M} × ${R} × ${K.toFixed(2)} = ${p.toFixed(3)} atm`],
    };
  },
  content: {
    formula: ['π = i × M × R × T', 'R = 0.082057 L·atm/(mol·K), T in kelvin'],
    body: [
      'Osmotic pressure is the pressure needed to stop water flowing through a semipermeable membrane into a more concentrated solution. It depends on how many dissolved particles there are, not on what they are.',
      'The van\'t Hoff equation is accurate for dilute solutions. In concentrated solutions the effective factor falls below the ideal value, so measured pressures are somewhat lower.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['A 0.15 mol/L NaCl solution (i = 2) at 37 °C (310.15 K): π = 2 × 0.15 × 0.082057 × 310.15 = 7.635 atm, about 773.6 kPa.'] }],
    faq: [
      { q: 'What is the osmotic pressure formula?', a: 'π = i × M × R × T, the van\'t Hoff equation, where M is molarity and T is in kelvin.' },
      { q: 'Why is the temperature in kelvin?', a: 'The equation is proportional to absolute temperature. This page adds 273.15 to your °C value for you.' },
      { q: 'What is the pressure of a 1 mol/L ideal solution at 0 °C?', a: 'With i = 1 it is 0.082057 × 273.15 = 22.414 atm, the same as the molar volume of an ideal gas.' },
      { q: 'Does this work for strong solutions?', a: 'Only roughly. It assumes ideal behaviour, which holds best for dilute solutions.' },
    ],
    sources: [{ label: 'IUPAC Gold Book: osmotic pressure' }, { label: 'General chemistry textbook: colligative properties' }],
  },
  related: ['freezing-point-depression', 'molarity-calculator', 'ideal-gas-law'],
  examples: [
    // 2*0.15*0.082057366*310.15 = 7.63503 atm; *101.325 = 773.62 kPa; *760 = 5802.6
    { values: { M: 0.15, i: 2, T: 37 }, expect: { atm: 7.635, kpa: 773.62, mmhg: 5802.6 }, tolerance: 0.01 },
    // 1*1*0.082057366*273.15 = 22.414 atm
    { values: { M: 1, i: 1, T: 0 }, expect: { atm: 22.414 }, tolerance: 0.001 },
  ],
});
