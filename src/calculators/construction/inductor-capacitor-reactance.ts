import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const L_UNITS: Record<string, number> = { uH: 1e-6, mH: 1e-3, H: 1 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6 };

export default defineCalculator({
  slug: 'inductor-capacitor-reactance',
  title: 'Inductive and Capacitive Reactance Calculator',
  category: 'construction',
  description: 'Find the reactance of an inductor and a capacitor at one frequency, plus the net reactance when they are in series.',
  keywords: ['reactance calculator', 'inductive reactance calculator', 'capacitive reactance calculator', 'xl xc calculator', 'inductor impedance', 'capacitor impedance'],
  updated: '2026-12-09',
  inputs: [
    { id: 'l', label: 'Inductance', type: 'number', default: 10, min: 0, step: 0.1, info: 'The inductor value. Pick the unit in the next field.' },
    { id: 'lUnit', label: 'Inductance unit', type: 'select', default: 'mH', segmented: true, options: [{ value: 'uH', label: 'uH' }, { value: 'mH', label: 'mH' }, { value: 'H', label: 'H' }], info: 'uH = 1e-6 H, mH = 1e-3 H, H = henry.' },
    { id: 'c', label: 'Capacitance', type: 'number', default: 1, min: 0, step: 0.1, info: 'The capacitor value. Pick the unit in the next field.' },
    { id: 'cUnit', label: 'Capacitance unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F.' },
    { id: 'f', label: 'Frequency', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Hz', info: 'The signal frequency. Must be above 0.' },
  ],
  outputs: [
    { id: 'xl', label: 'Inductive reactance (XL)', format: 'number', precision: 2, suffix: ' Ω', primary: true, info: 'XL = 2π·f·L. Rises with frequency.' },
    { id: 'xc', label: 'Capacitive reactance (XC)', format: 'number', precision: 2, suffix: ' Ω', info: 'XC = 1 / (2π·f·C). Falls with frequency.' },
    { id: 'net', label: 'Net series reactance (XL − XC)', format: 'number', precision: 2, suffix: ' Ω', info: 'Positive means the pair acts inductive; negative means capacitive.' },
    { id: 'fres', label: 'Resonant frequency', format: 'number', precision: 2, suffix: ' Hz', info: 'Where XL = XC: 1 / (2π·√(L·C)).' },
  ],
  compute: (v) => {
    const l = num(v.l), c = num(v.c), f = num(v.f);
    if (l === null || c === null || f === null) return { xl: null };
    if (l <= 0 || c <= 0 || f <= 0) return { xl: null, error: 'Inductance, capacitance and frequency must all be above 0.' };
    const L = l * (L_UNITS[String(v.lUnit)] ?? 1e-3);
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-6);
    const w = 2 * Math.PI * f;
    const xl = w * L;
    const xc = 1 / (w * C);
    const net = xl - xc;
    const fres = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const mult = [0.25, 0.5, 1, 2, 4];
    return {
      xl, xc, net, fres,
      note: net > 0 ? 'Net reactance is positive, so this pair acts like an inductor at this frequency.' : net < 0 ? 'Net reactance is negative, so this pair acts like a capacitor at this frequency.' : 'XL equals XC: the pair is at resonance.',
      chart: {
        type: 'bar',
        title: 'Reactance (Ω) at multiples of your frequency',
        categories: mult.map((m) => `${m}× f`),
        series: [
          { name: 'XL', values: mult.map((m) => xl * m) },
          { name: 'XC', values: mult.map((m) => xc / m) },
        ],
        format: { format: 'number' },
      },
      steps: [
        `L = ${fmt(L)} H, C = ${fmt(C)} F, f = ${fmt(f)} Hz`,
        `XL = 2π × ${fmt(f)} × ${fmt(L)} = ${fmt(xl, 2)} Ω`,
        `XC = 1 / (2π × ${fmt(f)} × ${fmt(C)}) = ${fmt(xc, 2)} Ω`,
        `Net = ${fmt(xl, 2)} − ${fmt(xc, 2)} = ${fmt(net, 2)} Ω`,
      ],
    };
  },
  content: {
    formula: ['XL = 2π·f·L', 'XC = 1 / (2π·f·C)', 'Net X = XL − XC'],
    body: [
      'Reactance is how much an inductor or capacitor resists alternating current, measured in ohms. Unlike a resistor, it changes with frequency: an inductor blocks high frequencies more, a capacitor blocks low frequencies more.',
      'In series, the two reactances oppose each other, so you subtract them. When XL equals XC the net reactance is zero and the circuit is at resonance.',
      'This calculator uses ideal parts. Real inductors have winding resistance and real capacitors have leakage and series inductance, which matter at high frequency.',
    ],
    faq: [
      { q: 'What is the reactance of a 10 mH inductor at 1 kHz?', a: 'XL = 2π × 1,000 × 0.01 ≈ 62.83 Ω.' },
      { q: 'What is the reactance of a 1 µF capacitor at 1 kHz?', a: 'XC = 1 / (2π × 1,000 × 1e-6) ≈ 159.15 Ω.' },
      { q: 'What is the net reactance of those two in series?', a: '62.83 − 159.15 ≈ −96.32 Ω, so the pair acts capacitive at 1 kHz.' },
      { q: 'Why does a capacitor have lower reactance at higher frequency?', a: 'XC = 1 / (2π·f·C), so doubling the frequency halves it.' },
      { q: 'Is reactance the same as impedance?', a: 'No. Impedance combines resistance and reactance. For a pure inductor or capacitor with no resistance, impedance equals the reactance in size.' },
    ],
    sources: [
      { label: 'Electrical reactance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Electrical_reactance' },
      { label: 'LC circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/LC_circuit' },
    ],
  },
  related: ['rlc-resonant-frequency', 'rlc-series-impedance', 'rc-filter-cutoff', 'rc-time-constant'],
  examples: [
    // XL=2π·1000·0.01=62.831853; XC=159.154943; net=-96.323090; fres=1/(2π√(1e-8))=1591.549431
    { values: { l: 10, lUnit: 'mH', c: 1, cUnit: 'uF', f: 1000 }, expect: { xl: 62.831853, xc: 159.154943, net: -96.32309, fres: 1591.549431 }, tolerance: 1e-4 },
    // 1 H, 10 uF at 50 Hz: 314.159265, 318.309886, -4.150621
    { values: { l: 1, lUnit: 'H', c: 10, cUnit: 'uF', f: 50 }, expect: { xl: 314.159265, xc: 318.309886, net: -4.150621 }, tolerance: 1e-4 },
    // 2 mH, 100 nF at 500 Hz: 6.283185, 3183.098862, -3176.815677
    { values: { l: 2, lUnit: 'mH', c: 100, cUnit: 'nF', f: 500 }, expect: { xl: 6.283185, xc: 3183.098862, net: -3176.815677 }, tolerance: 1e-4 },
  ],
});
