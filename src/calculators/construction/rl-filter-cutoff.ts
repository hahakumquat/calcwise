import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const L_UNITS: Record<string, number> = { uH: 1e-6, mH: 1e-3, H: 1 };

export default defineCalculator({
  slug: 'rl-filter-cutoff',
  title: 'RL Filter Cutoff Frequency Calculator',
  category: 'construction',
  description: 'Find the -3 dB cutoff frequency of a resistor and inductor filter, plus the gain and phase shift at any test frequency you choose.',
  keywords: ['rl filter calculator', 'rl circuit cutoff frequency', 'inductor resistor low pass filter', 'rl high pass filter', 'r/(2 pi l)', '-3db frequency'],
  updated: '2026-12-10',
  inputs: [
    { id: 'r', label: 'Resistance', type: 'number', default: 1, min: 0, step: 0.1, info: 'The resistor value. Pick the unit in the next field.' },
    { id: 'rUnit', label: 'Resistance unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'l', label: 'Inductance', type: 'number', default: 10, min: 0, step: 0.1, info: 'The inductor value. Pick the unit in the next field.' },
    { id: 'lUnit', label: 'Inductance unit', type: 'select', default: 'mH', segmented: true, options: [{ value: 'uH', label: 'uH' }, { value: 'mH', label: 'mH' }, { value: 'H', label: 'H' }], info: 'uH = 1e-6 H, mH = 1e-3 H.' },
    { id: 'f', label: 'Test frequency', type: 'number', default: 10000, min: 0, step: 100, suffix: 'Hz', info: 'The signal frequency at which to check gain and phase.' },
  ],
  outputs: [
    { id: 'fc', label: 'Cutoff frequency', format: 'number', precision: 2, suffix: ' Hz', primary: true, info: 'fc = R / (2π·L). The gain here is -3 dB, or 70.7% of the input amplitude.' },
    { id: 'gain', label: 'Gain at test frequency', format: 'number', precision: 4, info: 'Low-pass output ÷ input amplitude: 1 / √(1 + (f / fc)²).' },
    { id: 'db', label: 'Gain in dB', format: 'number', precision: 2, suffix: ' dB', info: '20·log10(gain). Negative means the signal is reduced.' },
    { id: 'phase', label: 'Phase shift (low-pass)', format: 'number', precision: 2, suffix: '°', info: '-arctan(f / fc), for the inductor in series and the output across the resistor.' },
  ],
  compute: (v) => {
    const r = num(v.r), l = num(v.l), f = num(v.f);
    if (r === null || l === null || f === null) return { fc: null };
    if (r <= 0 || l <= 0) return { fc: null, error: 'Resistance and inductance must be above 0.' };
    if (f < 0) return { fc: null, error: 'Test frequency cannot be negative.' };
    const R = r * (R_UNITS[String(v.rUnit)] ?? 1e3);
    const L = l * (L_UNITS[String(v.lUnit)] ?? 1e-3);
    const fc = R / (2 * Math.PI * L);
    const ratio = f / fc;
    const gain = 1 / Math.sqrt(1 + ratio * ratio);
    const db = 20 * Math.log10(gain);
    const phase = -Math.atan(ratio) * 180 / Math.PI;
    const pts = [0.1, 0.25, 0.5, 1, 2, 4, 10];
    return {
      fc, gain, db, phase,
      note: 'Below the cutoff the signal passes; above it, it falls by 20 dB for every tenfold rise in frequency. Real inductors add winding resistance, which shifts the result slightly.',
      chart: {
        type: 'bar',
        title: 'Low-pass gain (dB) at multiples of the cutoff',
        categories: pts.map((x) => `${x}× fc`),
        series: [{ name: 'Gain (dB)', values: pts.map((x) => -10 * Math.log10(1 + x * x)) }],
        format: { format: 'number' },
      },
      steps: [
        `R = ${fmt(R)} Ω, L = ${fmt(L)} H`,
        `fc = ${fmt(R)} / (2π × ${fmt(L)}) = ${fmt(fc, 2)} Hz`,
        `Gain at ${fmt(f)} Hz = 1 / √(1 + (${fmt(ratio, 4)})²) = ${fmt(gain, 4)} (${fmt(db, 2)} dB)`,
      ],
    };
  },
  content: {
    formula: ['fc = R / (2π·L)', 'Low-pass gain = 1 / √(1 + (f / fc)²)', 'Phase = −arctan(f / fc)'],
    body: [
      'A resistor and an inductor make a first-order filter. The cutoff frequency is where the output has dropped to 70.7% of the input, which is −3 dB. With the inductor in series and the output taken across the resistor, you get a low-pass filter; swap the two parts and you get a high-pass filter with the same cutoff.',
      'Unlike an RC filter, a bigger resistor raises the cutoff and a bigger inductor lowers it. A 1 kΩ resistor with a 10 mH inductor gives about 15.9 kHz.',
      'This is a single first-order stage with no load on the output and an ideal inductor. A real coil has winding resistance and the filter shifts slightly when the next stage draws current.',
    ],
    faq: [
      { q: 'What is the cutoff of a 1 kΩ resistor and a 10 mH inductor?', a: 'fc = 1,000 / (2π × 0.01) ≈ 15,915.49 Hz.' },
      { q: 'What is the gain at 10,000 Hz for that filter?', a: 'The ratio f / fc is 0.628, so gain = 1 / √(1.3948) ≈ 0.8467, which is about −1.45 dB with a −32.1° phase shift.' },
      { q: 'Why does a larger inductor lower the cutoff?', a: 'The inductor’s reactance 2πfL grows with L, so it blocks high frequencies sooner. The cutoff is where that reactance equals the resistance.' },
      { q: 'Does a high-pass filter use the same formula?', a: 'The cutoff uses the same R / (2πL). Its gain is (f / fc) / √(1 + (f / fc)²) instead.' },
      { q: 'How steep is the roll-off?', a: 'A first-order filter falls 20 dB per decade, or about 6 dB per octave, above the cutoff.' },
    ],
    sources: [
      { label: 'RL circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RL_circuit' },
      { label: 'Low-pass filter (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Low-pass_filter' },
    ],
  },
  related: ['rc-filter-cutoff', 'rl-current-rise-time', 'rlc-resonant-frequency', 'inductor-capacitor-reactance'],
  examples: [
    // fc=1000/(2π·0.01)=15915.4943; ratio .628319; gain .846733; -1.445070 dB; -32.141908°
    { values: { r: 1, rUnit: 'kohm', l: 10, lUnit: 'mH', f: 10000 }, expect: { fc: 15915.4943, gain: 0.846733, db: -1.44507, phase: -32.141908 }, tolerance: 1e-4 },
    // 100 ohm / 1 mH: same fc and same ratio at 10 kHz
    { values: { r: 100, rUnit: 'ohm', l: 1, lUnit: 'mH', f: 10000 }, expect: { fc: 15915.4943, gain: 0.846733, db: -1.44507 }, tolerance: 1e-4 },
    // test at fc exactly: gain 1/√2, -3.0103 dB, -45°
    { values: { r: 1, rUnit: 'kohm', l: 10, lUnit: 'mH', f: 15915.494309189533 }, expect: { gain: 0.707107, db: -3.0103, phase: -45 }, tolerance: 1e-4 },
  ],
});
