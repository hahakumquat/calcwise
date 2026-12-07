import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'rlc-series-impedance',
  title: 'RLC Series Impedance Calculator',
  category: 'construction',
  description: 'Calculate the impedance, reactances and phase angle of a series RLC circuit from frequency, inductance, capacitance and resistance.',
  keywords: ['rlc series impedance calculator', 'series rlc circuit', 'inductive reactance', 'capacitive reactance', 'impedance and phase angle', 'ac circuit impedance'],
  updated: '2026-12-07',
  inputs: [
    { id: 'f', label: 'Frequency (f)', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Hz', info: 'Frequency of the AC source in hertz.' },
    { id: 'l', label: 'Inductance (L)', type: 'number', default: 10, min: 0, step: 0.1, suffix: 'mH', info: 'Inductance in millihenries. 1 mH = 0.001 H.' },
    { id: 'c', label: 'Capacitance (C)', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'µF', info: 'Capacitance in microfarads. 1 µF = 0.000001 F.' },
    { id: 'r', label: 'Resistance (R)', type: 'number', default: 50, min: 0, step: 1, suffix: 'Ω', info: 'Series resistance in ohms. Can be 0.' },
  ],
  outputs: [
    { id: 'z', label: 'Impedance |Z|', suffix: 'Ω', format: 'number', precision: 2, primary: true, info: '√(R² + X²): the total opposition to AC current.' },
    { id: 'xl', label: 'Inductive reactance (X_L)', suffix: 'Ω', format: 'number', precision: 2, info: '2π f L. Grows with frequency.' },
    { id: 'xc', label: 'Capacitive reactance (X_C)', suffix: 'Ω', format: 'number', precision: 2, info: '1 ÷ (2π f C). Shrinks with frequency.' },
    { id: 'x', label: 'Net reactance (X)', suffix: 'Ω', format: 'number', precision: 2, info: 'X_L − X_C. Negative means the circuit is capacitive, positive means inductive.' },
    { id: 'phase', label: 'Phase angle', suffix: '°', format: 'number', precision: 2, info: 'atan2(X, R). Positive: current lags the voltage (inductive). Negative: current leads (capacitive).' },
  ],
  compute: (v) => {
    const f = num(v.f), lm = num(v.l), cu = num(v.c), r = num(v.r);
    if (f === null || lm === null || cu === null || r === null) return { z: null };
    if (f <= 0 || lm <= 0 || cu <= 0) return { z: null, error: 'Frequency, inductance and capacitance must be above 0.' };
    if (r < 0) return { z: null, error: 'Resistance cannot be negative.' };
    const L = lm * 1e-3, C = cu * 1e-6;
    const w = 2 * Math.PI * f;
    const xl = w * L;
    const xc = 1 / (w * C);
    const x = xl - xc;
    const z = Math.sqrt(r * r + x * x);
    const phase = (Math.atan2(x, r) * 180) / Math.PI;
    const kind = Math.abs(x) < 1e-9 ? 'Resonant (purely resistive)' : x > 0 ? 'Inductive' : 'Capacitive';
    return {
      z, xl, xc, x, phase,
      badge: kind,
      note: Math.abs(x) < 1e-9
        ? 'At this frequency the reactances cancel, so the impedance equals R.'
        : x > 0 ? 'Inductive reactance dominates, so the current lags the voltage.' : 'Capacitive reactance dominates, so the current leads the voltage.',
      chart: {
        type: 'bar',
        title: 'Resistance, reactances and impedance (Ω)',
        categories: ['R', 'X_L', 'X_C', '|Z|'],
        series: [{ name: 'Ohms', values: [r, xl, xc, z] }],
        highlight: 3,
        format: { format: 'number' },
      },
      steps: [
        `X_L = 2π × ${fmt(f)} × ${fmt(L)} = ${fmt(+xl.toFixed(6))} Ω`,
        `X_C = 1 ÷ (2π × ${fmt(f)} × ${fmt(C)}) = ${fmt(+xc.toFixed(6))} Ω`,
        `X = X_L − X_C = ${fmt(+x.toFixed(6))} Ω`,
        `|Z| = √(${fmt(r)}² + ${fmt(+x.toFixed(6))}²) = ${fmt(+z.toFixed(6))} Ω`,
        `Phase = atan2(${fmt(+x.toFixed(6))}, ${fmt(r)}) = ${fmt(+phase.toFixed(4))}°`,
      ],
    };
  },
  content: {
    formula: ['X_L = 2π f L, X_C = 1 ÷ (2π f C), X = X_L − X_C', '|Z| = √(R² + X²), φ = atan2(X, R)'],
    body: [
      'In a series RLC circuit the resistor, inductor and capacitor share the same current. The resistor opposes it equally at every frequency, while the inductor opposes it more as frequency rises and the capacitor opposes it less. Their opposition is called reactance.',
      'Inductive and capacitive reactance work in opposite directions, so they partly cancel into a net reactance X. The impedance combines that with the resistance as √(R² + X²), and the phase angle tells you whether the current lags (positive) or leads (negative) the voltage.',
      'Enter the frequency, inductance in millihenries, capacitance in microfarads and resistance in ohms. The model uses ideal parts and a steady sine-wave source.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['At 1,000 Hz with L = 10 mH, C = 1 µF and R = 50 Ω: X_L = 62.83 Ω and X_C = 159.15 Ω, so X = −96.32 Ω. Impedance = √(50² + 96.32²) = 108.53 Ω and the phase angle is −62.57°, a capacitive circuit.'],
      },
    ],
    faq: [
      { q: 'What is the impedance at 1,000 Hz with 10 mH, 1 µF and 50 Ω?', a: 'About 108.53 Ω, with X_L = 62.83 Ω, X_C = 159.15 Ω and a phase angle of −62.57° (capacitive).' },
      { q: 'What about 60 Hz, 100 mH, 100 µF and 20 Ω?', a: 'X_L = 37.70 Ω and X_C = 26.53 Ω, so X = 11.17 Ω, impedance 22.91 Ω and phase +29.19° (inductive).' },
      { q: 'What does a negative phase angle mean?', a: 'The capacitive reactance is larger than the inductive one, so the current leads the voltage.' },
      { q: 'When is the impedance smallest?', a: 'At resonance, where X_L = X_C. The impedance is then just R. See the LC resonant frequency calculator.' },
      { q: 'Can resistance be zero?', a: 'Yes. The impedance is then |X| and the phase angle is ±90°, unless X is also zero.' },
    ],
    sources: [
      { label: 'RLC circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RLC_circuit' },
      { label: 'Electrical impedance (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Electrical_impedance' },
    ],
  },
  related: ['rlc-resonant-frequency', 'rc-time-constant', 'ohms-law', 'capacitor-energy'],
  examples: [
    // XL=2*pi*1000*0.01=62.8319; XC=1/(2*pi*1000*1e-6)=159.1549; X=-96.3231; Z=sqrt(2500+9278.1)=108.527; atan2(-96.32,50)=-62.567
    { values: { f: 1000, l: 10, c: 1, r: 50 }, expect: { xl: 62.83185307179586, xc: 159.15494309189535, x: -96.32309002009949, z: 108.5271287329587, phase: -62.5667905006037 }, tolerance: 1e-6 },
    // XL=2*pi*60*0.1=37.6991; XC=1/(2*pi*60*1e-4)=26.5258; X=11.1733; Z=22.9094; phase=29.1905
    { values: { f: 60, l: 100, c: 100, r: 20 }, expect: { xl: 37.69911184307752, xc: 26.525823848649225, x: 11.173287994428293, z: 22.909438330226156, phase: 29.190537794534347 }, tolerance: 1e-6 },
  ],
});
