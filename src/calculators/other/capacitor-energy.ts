import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'capacitor-energy',
  title: 'Capacitor Energy and Charge Calculator',
  category: 'other',
  description: 'Find the energy stored in a capacitor and its charge from capacitance and voltage. Uses E = ½CV² and Q = CV, with a chart showing how energy grows with voltage.',
  keywords: ['capacitor energy calculator', 'energy stored in a capacitor', '1/2 cv squared', 'capacitor charge calculator', 'joules in a capacitor'],
  updated: '2026-12-06',
  inputs: [
    { id: 'c', label: 'Capacitance', type: 'number', suffix: 'µF', default: 470, min: 0, step: 1, info: 'The value printed on the capacitor, in microfarads (µF).' },
    { id: 'v', label: 'Voltage across it', type: 'number', suffix: 'V', default: 25, min: 0, step: 0.5, info: 'The voltage the capacitor is charged to.' },
  ],
  outputs: [
    { id: 'e', label: 'Stored energy', format: 'number', precision: 4, suffix: ' J', primary: true, info: 'E = ½ × C × V², with C in farads.' },
    { id: 'q', label: 'Stored charge', format: 'number', precision: 2, suffix: ' mC', info: 'Q = C × V, shown in millicoulombs.' },
  ],
  compute: (x) => {
    const c = num(x.c), v = num(x.v);
    if (c === null || v === null) return { e: null };
    if (c <= 0) return { e: null, error: 'Enter a capacitance above 0.' };
    if (v < 0) return { e: null, error: 'Enter a voltage of 0 or more.' };
    const farads = c * 1e-6;
    const e = 0.5 * farads * v * v;
    const q = farads * v * 1000;
    return {
      e,
      q,
      tone: 'ok',
      badge: `${+e.toPrecision(4)} J`,
      chart: {
        type: 'bar',
        title: 'Stored energy (J) at different voltages',
        categories: ['Half voltage', 'This voltage', 'Double voltage'],
        series: [{ name: 'J', values: [0.5 * farads * (v / 2) ** 2, e, 0.5 * farads * (2 * v) ** 2].map((n) => +n.toPrecision(6)) }],
        format: { format: 'number' },
      },
      steps: [`C = ${c} µF = ${farads} F`, `E = ½ × ${farads} × ${v}² = ${+e.toPrecision(6)} J`, `Q = ${farads} × ${v} = ${+q.toPrecision(6)} mC`],
      note: 'This is arithmetic only. Large capacitors can hold a dangerous charge after power is removed, so treat any high-voltage capacitor with care.',
    };
  },
  content: {
    formula: ['E = ½ × C × V²', 'Q = C × V', 'C in farads (1 µF = 0.000001 F)'],
    body: [
      'A capacitor stores energy in the electric field between its plates. The energy depends on the capacitance and on the square of the voltage, so doubling the voltage stores four times as much energy.',
      'The charge is simply capacitance times voltage. A 470 µF capacitor at 25 V holds 0.01175 coulombs (11.75 mC) and 0.1469 J of energy.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['470 µF is 0.00047 F. Energy = 0.5 × 0.00047 × 25² = 0.5 × 0.00047 × 625 = 0.146875 J. Charge = 0.00047 × 25 = 0.01175 C = 11.75 mC.'] },
    ],
    faq: [
      { q: 'How much energy is stored in a 470 µF capacitor at 25 V?', a: 'E = ½ × 0.00047 × 25² = 0.1469 J (0.146875 J exactly), with a charge of 11.75 mC.' },
      { q: 'Why does voltage matter more than capacitance?', a: 'Energy grows with the square of voltage but only linearly with capacitance. Doubling the voltage quadruples the energy.' },
      { q: 'What is the charge on a 1000 µF capacitor at 12 V?', a: 'Q = 0.001 × 12 = 0.012 C, or 12 mC, and the energy is 0.072 J.' },
      { q: 'Is the stored energy the same as energy you can use?', a: 'This is the energy held at the voltage you enter. How much a circuit can draw out as the voltage falls depends on the circuit.' },
    ],
    sources: [{ label: 'Standard physics: energy stored in a capacitor, E = ½CV² (any introductory electromagnetism text)' }],
  },
  related: ['rc-time-constant', 'ohms-law', 'rlc-resonant-frequency', 'voltage-divider'],
  examples: [
    // 0.5 * 470e-6 * 625 = 0.146875 J; 470e-6 * 25 = 0.01175 C = 11.75 mC
    { values: { c: 470, v: 25 }, expect: { e: 0.146875, q: 11.75 }, tolerance: 1e-9 },
    // 0.5 * 1000e-6 * 144 = 0.072 J; 1000e-6 * 12 = 12 mC
    { values: { c: 1000, v: 12 }, expect: { e: 0.072, q: 12 }, tolerance: 1e-9 },
  ],
});
