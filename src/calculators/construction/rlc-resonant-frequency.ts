import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'rlc-resonant-frequency',
  title: 'LC Resonant Frequency Calculator',
  category: 'construction',
  description: 'Calculate the resonant frequency of an LC or series RLC circuit from inductance and capacitance, plus characteristic impedance and Q factor.',
  keywords: ['resonant frequency calculator', 'lc circuit resonance', 'rlc resonant frequency', 'q factor calculator', 'characteristic impedance lc', 'tank circuit frequency'],
  updated: '2026-12-06',
  inputs: [
    { id: 'l', label: 'Inductance (L)', type: 'number', suffix: 'mH', default: 10, min: 0, step: 0.1, info: 'Inductance in millihenries. 1 mH = 1,000 µH.' },
    { id: 'c', label: 'Capacitance (C)', type: 'number', suffix: 'nF', default: 100, min: 0, step: 1, info: 'Capacitance in nanofarads. 1,000 nF = 1 µF.' },
    { id: 'r', label: 'Series resistance (optional)', type: 'number', suffix: 'Ω', default: 10, min: 0, step: 1, optional: true, info: 'Total series resistance of the circuit, mostly the coil wire. Leave blank to skip the Q factor.' },
  ],
  outputs: [
    { id: 'f0', label: 'Resonant frequency', suffix: 'Hz', precision: 1, primary: true, info: '1 ÷ (2π√(LC)).' },
    { id: 'z0', label: 'Characteristic impedance', suffix: 'Ω', precision: 2, info: '√(L ÷ C): the reactance of either part at resonance.' },
    { id: 'q', label: 'Q factor (series)', precision: 2, info: 'Z₀ ÷ R. A higher Q means a sharper, narrower resonance.' },
  ],
  compute: (v) => {
    const lm = num(v.l), cn = num(v.c), r = num(v.r);
    if (lm === null || cn === null) return { f0: null };
    if (lm <= 0 || cn <= 0) return { f0: null, error: 'Inductance and capacitance must be above 0.' };
    if (r !== null && r < 0) return { f0: null, error: 'Resistance cannot be negative.' };
    const L = lm * 1e-3, C = cn * 1e-9;
    const f0 = 1 / (2 * Math.PI * Math.sqrt(L * C));
    const z0 = Math.sqrt(L / C);
    const q = r === null || r === 0 ? null : z0 / r;
    const ks = [0.5, 0.75, 1, 1.5, 2];
    return {
      f0,
      z0,
      q,
      note: 'Ideal components. Real coils and capacitors have extra resistance and stray capacitance, so measured resonance shifts.',
      chart: {
        type: 'bar',
        title: 'Resonant frequency for other capacitor values (Hz)',
        categories: ks.map((k) => `${(cn * k).toFixed(0)} nF`),
        series: [{ name: 'f₀', values: ks.map((k) => 1 / (2 * Math.PI * Math.sqrt(L * C * k))) }],
        highlight: 2,
        format: { format: 'integer' },
      },
      steps: [
        `f₀ = 1 ÷ (2π × √(${L} × ${C})) = ${f0.toFixed(1)} Hz`,
        `Z₀ = √(${L} ÷ ${C}) = ${z0.toFixed(2)} Ω`,
        ...(q === null ? [] : [`Q = ${z0.toFixed(2)} ÷ ${r} = ${q.toFixed(2)}`]),
      ],
    };
  },
  content: {
    formula: ['f₀ = 1 ÷ (2π × √(L × C))', 'Z₀ = √(L ÷ C), Q = Z₀ ÷ R (series)'],
    body: [
      'An inductor and a capacitor together resonate at one frequency, where the reactance of the coil exactly cancels the reactance of the capacitor. This is the basis of radio tuners, filters and oscillators.',
      'Enter the inductance in millihenries and the capacitance in nanofarads. The calculator gives the resonant frequency in hertz, the characteristic impedance and, if you add the series resistance, the Q factor.',
      'The result assumes ideal parts. Real inductors have resistance and capacitors have stray effects, so the measured frequency can differ a little.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['L = 10 mH and C = 100 nF: f₀ = 1 ÷ (2π × √(0.01 × 10⁻⁷)) = 5,032.9 Hz. Z₀ = √(0.01 ÷ 10⁻⁷) = 316.23 Ω. With 10 Ω of series resistance, Q = 31.62.'] },
    ],
    faq: [
      { q: 'What is the LC resonant frequency formula?', a: 'f₀ = 1 ÷ (2π√(LC)), with L in henries and C in farads.' },
      { q: 'What is the resonant frequency of 10 mH and 100 nF?', a: 'About 5,032.9 Hz.' },
      { q: 'What does Q factor mean?', a: 'It measures how sharp the resonance is. For a series circuit, Q = √(L ÷ C) ÷ R, so lower resistance gives a higher Q.' },
      { q: 'Is the resonance the same for series and parallel?', a: 'The ideal frequency formula is the same. The Q factor formula differs for a parallel circuit, so this calculator gives the series Q.' },
    ],
    sources: [
      { label: 'Horowitz, P., Hill, W. The Art of Electronics, chapter 1 (resonant circuits)' },
    ],
  },
  related: ['ohms-law', 'resistor-series-parallel', 'voltage-divider', 'led-resistor-value'],
  examples: [
    // 1/(2π√1e-9) = 5032.9212; Z0 = √1e5 = 316.2278; Q = 31.62278
    { values: { l: 10, c: 100, r: 10 }, expect: { f0: 5032.921210, z0: 316.227766, q: 31.622777 }, tolerance: 1e-4 },
    // L 1 mH, C 10 nF: 50329.2121; Z0 316.2278; Q = 63.24555
    { values: { l: 1, c: 10, r: 5 }, expect: { f0: 50329.212104, z0: 316.227766, q: 63.245553 }, tolerance: 1e-3 },
  ],
});
