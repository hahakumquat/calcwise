import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6 };

export default defineCalculator({
  slug: 'rc-filter-cutoff',
  title: 'RC Filter Cutoff Frequency Calculator',
  category: 'construction',
  description: 'Find the -3 dB cutoff frequency of a resistor and capacitor filter, plus the gain and phase shift at any frequency you choose.',
  keywords: ['rc filter calculator', 'cutoff frequency calculator', 'low pass filter calculator', 'high pass filter calculator', 'rc low pass cutoff', '-3db frequency'],
  updated: '2026-12-09',
  inputs: [
    { id: 'r', label: 'Resistance', type: 'number', default: 1, min: 0, step: 0.1, info: 'The resistor value. Pick the unit in the next field.' },
    { id: 'rUnit', label: 'Resistance unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'c', label: 'Capacitance', type: 'number', default: 100, min: 0, step: 0.1, info: 'The capacitor value. Pick the unit in the next field.' },
    { id: 'cUnit', label: 'Capacitance unit', type: 'select', default: 'nF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F.' },
    { id: 'f', label: 'Test frequency', type: 'number', default: 1000, min: 0, step: 10, suffix: 'Hz', info: 'The signal frequency at which to check gain and phase.' },
  ],
  outputs: [
    { id: 'fc', label: 'Cutoff frequency', format: 'number', precision: 2, suffix: ' Hz', primary: true, info: 'fc = 1 / (2π·R·C). The gain here is -3 dB, or 70.7% of the input amplitude.' },
    { id: 'gain', label: 'Gain at test frequency', format: 'number', precision: 4, info: 'Low-pass output ÷ input amplitude: 1 / √(1 + (f / fc)²).' },
    { id: 'db', label: 'Gain in dB', format: 'number', precision: 2, suffix: ' dB', info: '20·log10(gain). Negative means the signal is reduced.' },
    { id: 'phase', label: 'Phase shift (low-pass)', format: 'number', precision: 2, suffix: '°', info: '-arctan(f / fc). A high-pass filter has the same gain at the mirrored ratio and a phase of +90° minus this angle.' },
  ],
  compute: (v) => {
    const r = num(v.r), c = num(v.c), f = num(v.f);
    if (r === null || c === null || f === null) return { fc: null };
    if (r <= 0 || c <= 0) return { fc: null, error: 'Resistance and capacitance must be above 0.' };
    if (f < 0) return { fc: null, error: 'Test frequency cannot be negative.' };
    const R = r * (R_UNITS[String(v.rUnit)] ?? 1e3);
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-9);
    const fc = 1 / (2 * Math.PI * R * C);
    const ratio = f / fc;
    const gain = 1 / Math.sqrt(1 + ratio * ratio);
    const db = 20 * Math.log10(gain);
    const phase = -Math.atan(ratio) * 180 / Math.PI;
    const pts = [0.1, 0.25, 0.5, 1, 2, 4, 10];
    return {
      fc, gain, db, phase,
      note: 'Below the cutoff a low-pass filter passes the signal; above it, the signal falls by 20 dB for every tenfold rise in frequency.',
      chart: {
        type: 'bar',
        title: 'Low-pass gain (dB) at multiples of the cutoff',
        categories: pts.map((x) => `${x}× fc`),
        series: [{ name: 'Gain (dB)', values: pts.map((x) => -10 * Math.log10(1 + x * x)) }],
        format: { format: 'number' },
      },
      steps: [
        `R = ${fmt(R)} Ω, C = ${fmt(C)} F`,
        `fc = 1 / (2π × ${fmt(R)} × ${fmt(C)}) = ${fmt(fc, 2)} Hz`,
        `Gain at ${fmt(f)} Hz = 1 / √(1 + (${fmt(ratio, 4)})²) = ${fmt(gain, 4)} (${fmt(db, 2)} dB)`,
      ],
    };
  },
  content: {
    formula: ['fc = 1 / (2π·R·C)', 'Low-pass gain = 1 / √(1 + (f / fc)²)', 'Phase = −arctan(f / fc)'],
    body: [
      'A resistor and capacitor make the simplest filter. The cutoff frequency is where the output has dropped to 70.7% of the input, which is −3 dB. Put the capacitor to ground and you get a low-pass filter; swap the two parts and you get a high-pass filter with the same cutoff.',
      'Doubling either the resistor or the capacitor halves the cutoff. A 1 kΩ resistor with a 100 nF capacitor gives about 1.59 kHz, a common starting point for audio and sensor smoothing.',
      'This is a single first-order stage with no load on the output. Real circuits shift slightly when the next stage draws current.',
    ],
    faq: [
      { q: 'What is the cutoff of a 1 kΩ resistor and 100 nF capacitor?', a: 'fc = 1 / (2π × 1,000 × 100e-9) ≈ 1,591.55 Hz.' },
      { q: 'What is the gain at 1,000 Hz for that filter?', a: 'The ratio f / fc is 0.628, so gain = 1 / √(1.3948) ≈ 0.8467, which is about −1.45 dB with a −32.1° phase shift.' },
      { q: 'Why is the cutoff called the −3 dB point?', a: 'At fc the power is halved, and 10·log10(0.5) is about −3.01 dB. The amplitude is 1/√2 ≈ 0.707.' },
      { q: 'Does a high-pass filter use the same formula?', a: 'The cutoff uses the same 1 / (2πRC). Its gain is (f / fc) / √(1 + (f / fc)²) instead.' },
      { q: 'How steep is the roll-off?', a: 'A first-order filter falls 20 dB per decade, or about 6 dB per octave, above the cutoff.' },
    ],
    sources: [
      { label: 'RC circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RC_circuit' },
      { label: 'Low-pass filter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Low-pass_filter' },
    ],
  },
  related: ['rc-time-constant', 'rlc-resonant-frequency', 'resistor-series-parallel', 'decibel-sum'],
  examples: [
    // fc=1/(2π·1e3·1e-7)=1591.5494; ratio .628319; gain .846733; -1.445070 dB; -32.141908°
    { values: { r: 1, rUnit: 'kohm', c: 100, cUnit: 'nF', f: 1000 }, expect: { fc: 1591.5494, gain: 0.846733, db: -1.44507, phase: -32.141908 }, tolerance: 1e-4 },
    // 10 kohm x 1 uF: fc=15.9155 Hz; f=10 Hz gives the same ratio
    { values: { r: 10, rUnit: 'kohm', c: 1, cUnit: 'uF', f: 10 }, expect: { fc: 15.915494, gain: 0.846733, db: -1.44507 }, tolerance: 1e-4 },
    // test at fc exactly: gain 1/√2, -3.0103 dB, -45°
    { values: { r: 1, rUnit: 'kohm', c: 100, cUnit: 'nF', f: 1591.5494309189537 }, expect: { gain: 0.707107, db: -3.0103, phase: -45 }, tolerance: 1e-4 },
  ],
});
