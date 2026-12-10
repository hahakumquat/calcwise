import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const EPS0 = 8.8541878128e-12;

export default defineCalculator({
  slug: 'parallel-plate-capacitor',
  title: 'Parallel Plate Capacitor Calculator',
  category: 'construction',
  description: 'Find the capacitance of a parallel plate capacitor from the plate area, the gap between the plates and the dielectric constant, in pF, nF and farads.',
  keywords: ['parallel plate capacitor calculator', 'capacitance of parallel plates', 'capacitor plate area gap', 'dielectric constant capacitance', 'c = epsilon a / d'],
  updated: '2026-12-10',
  inputs: [
    { id: 'area', label: 'Plate area', type: 'number', suffix: 'cm²', default: 100, min: 0, step: 1, info: 'The overlapping area of one plate facing the other, in square centimetres.' },
    { id: 'gap', label: 'Gap between plates', type: 'number', suffix: 'mm', default: 1, min: 0, step: 0.01, info: 'The distance between the plates, in millimetres.' },
    { id: 'er', label: 'Relative permittivity (dielectric constant)', type: 'number', default: 1, min: 0, step: 0.1, info: 'About 1 for air, 2.2 for PTFE, 4.7 for typical FR-4 board. Check your material.' },
  ],
  outputs: [
    { id: 'cpf', label: 'Capacitance', format: 'number', precision: 4, suffix: ' pF', primary: true, info: 'C = ε0 × εr × A / d.' },
    { id: 'cnf', label: 'Capacitance in nF', format: 'number', precision: 6, suffix: ' nF', info: 'The same capacitance in nanofarads, which is the picofarad value divided by 1000.' },
    { id: 'cf', label: 'Capacitance in farads', format: 'number', precision: 4, suffix: ' F', info: 'The same capacitance in farads, which is the picofarad value times 1e-12.' },
  ],
  compute: (v) => {
    const a = num(v.area), d = num(v.gap), er = num(v.er);
    if (a === null || d === null || er === null) return { cpf: null };
    if (a <= 0) return { cpf: null, error: 'The plate area must be above 0.' };
    if (d <= 0) return { cpf: null, error: 'The gap must be above 0 mm.' };
    if (er < 1) return { cpf: null, error: 'Relative permittivity cannot be below 1.' };
    const A = a * 1e-4;
    const D = d * 1e-3;
    const c = (EPS0 * er * A) / D;
    const cpf = c * 1e12;
    const gaps: number[] = [];
    const caps: number[] = [];
    for (let i = 1; i <= 20; i++) {
      const g = (d * i) / 10;
      gaps.push(Math.round(g * 1000) / 1000);
      caps.push(((EPS0 * er * A) / (g * 1e-3)) * 1e12);
    }
    return {
      cpf, cnf: cpf / 1000, cf: c,
      tone: 'good',
      badge: `${fmt(cpf, 4)} pF`,
      note: 'Ideal formula: it ignores fringing at the plate edges, so it works best when the gap is much smaller than the plate size.',
      chart: {
        type: 'line',
        title: 'Capacitance as the gap changes (pF)',
        x: gaps, xLabel: 'Gap (mm)', yLabel: 'pF',
        series: [{ name: 'Capacitance', values: caps }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `Area = ${fmt(a)} cm² = ${fmt(A, 6)} m², gap = ${fmt(d)} mm = ${fmt(D, 6)} m`,
        `C = 8.8541878128e-12 × ${fmt(er)} × ${fmt(A, 6)} / ${fmt(D, 6)}`,
        `C = ${fmt(c, 6)} F = ${fmt(cpf, 5)} pF`,
      ],
    };
  },
  content: {
    formula: ['C = ε0 × εr × A / d', 'ε0 = 8.8541878128e-12 F/m'],
    body: [
      'Two flat conductive plates separated by an insulator form a capacitor. Its capacitance grows with plate area and with the dielectric constant of the material between them, and shrinks as the gap widens.',
      'This calculator uses the ideal formula C = ε0 × εr × A / d. It suits PCB pads, touch sensors, homemade capacitors and physics homework. Halve the gap and you double the capacitance.',
      'Example: two 100 cm² plates 1 mm apart in air (εr = 1) give 8.8542e-12 × 0.01 / 0.001 = 88.54 pF. Fill the gap with a material of εr = 4.7 and the capacitance rises 4.7 times, to 416 pF.',
    ],
    faq: [
      { q: 'How do you calculate the capacitance of parallel plates?', a: 'Use C = ε0 × εr × A / d, with area in m², gap in metres and ε0 = 8.8541878128e-12 F/m. This calculator converts cm² and mm for you.' },
      { q: 'What is the result with the default values?', a: 'Two 100 cm² plates 1 mm apart in air give about 88.54 pF.' },
      { q: 'What does the dielectric constant do?', a: 'It multiplies the capacitance. Air is about 1, PTFE about 2.2 and FR-4 circuit board about 4.7, though real values vary with frequency and grade.' },
      { q: 'Why is the real value a bit higher?', a: 'Electric field lines bulge out at the plate edges (fringing), which adds a little capacitance. The effect is small when the gap is much smaller than the plate size.' },
      { q: 'What happens if I double the gap?', a: 'The capacitance halves. It is inversely proportional to the gap.' },
    ],
    sources: [
      { label: 'Capacitor (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Capacitor' },
      { label: 'Vacuum permittivity (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Vacuum_permittivity' },
    ],
  },
  related: ['capacitor-charge-time', 'capacitor-discharge-time', 'rc-time-constant', 'inductor-energy'],
  examples: [
    { values: { area: 100, gap: 1, er: 1 }, expect: { cpf: 88.541878, cnf: 0.088541878 }, tolerance: 1e-5 },
    { values: { area: 25, gap: 0.5, er: 4.7 }, expect: { cpf: 208.073414 }, tolerance: 1e-5 },
    { values: { area: 10, gap: 0.1, er: 2.2 }, expect: { cpf: 194.792132 }, tolerance: 1e-5 },
  ],
});
