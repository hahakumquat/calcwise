import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6 };

export default defineCalculator({
  slug: '555-timer-monostable',
  title: '555 Timer Monostable Calculator',
  category: 'construction',
  description: 'Find the output pulse width of a 555 timer in monostable (one-shot) mode from the timing resistor and capacitor.',
  keywords: ['555 monostable calculator', '555 one shot calculator', '555 timer delay calculator', '555 pulse width', 'ne555 monostable', '1.1 rc'],
  updated: '2026-12-10',
  inputs: [
    { id: 'r', label: 'Timing resistor', type: 'number', default: 100, min: 0, step: 0.1, info: 'The resistor between supply and the threshold and discharge pins. Pick its unit in the next field.' },
    { id: 'rUnit', label: 'Resistor unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'c', label: 'Timing capacitor', type: 'number', default: 10, min: 0, step: 0.1, info: 'The capacitor from the threshold pin to ground. Pick its unit in the next field.' },
    { id: 'cUnit', label: 'Capacitor unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F.' },
  ],
  outputs: [
    { id: 'tSec', label: 'Pulse width', format: 'number', precision: 5, suffix: ' s', primary: true, info: 't = ln3 × R × C, about 1.1 × R × C.' },
    { id: 'tMs', label: 'Pulse width in milliseconds', format: 'number', precision: 4, suffix: ' ms', info: 'The same time, times 1000.' },
    { id: 'tau', label: 'Time constant R × C', format: 'number', precision: 5, suffix: ' s', info: 'The pulse lasts 1.0986 time constants.' },
  ],
  compute: (v) => {
    const r = num(v.r), c = num(v.c);
    if (r === null || c === null) return { tSec: null };
    if (r <= 0 || c <= 0) return { tSec: null, error: 'The resistor and the capacitor must both be above 0.' };
    const R = r * (R_UNITS[String(v.rUnit)] ?? 1e3);
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-6);
    const tau = R * C;
    const tSec = Math.log(3) * tau;
    const tMs = tSec * 1000;
    return {
      tSec, tMs, tau,
      tone: 'good',
      badge: `${fmt(tSec, 4)} s pulse`,
      note: 'Ideal value for a standard NE555 with the trigger pulse shorter than the output pulse. Capacitor tolerance and leakage shift the result by several percent, so trim with a potentiometer if timing matters.',
      chart: {
        type: 'bar',
        title: 'Time constant versus pulse width (seconds)',
        categories: ['R × C', 'Pulse width'],
        series: [{ name: 'Seconds', values: [tau, tSec] }],
        format: { format: 'number' },
      },
      steps: [
        `R = ${fmt(R)} Ω, C = ${fmt(C)} F, so R × C = ${fmt(tau, 5)} s`,
        `Pulse width = ln 3 × R × C = 1.0986 × ${fmt(tau, 5)} s = ${fmt(tSec, 5)} s`,
      ],
    };
  },
  content: {
    formula: ['t = ln(3) × R × C ≈ 1.0986 × R × C', 'Rule of thumb: t ≈ 1.1 × R × C'],
    body: [
      'In monostable mode a 555 timer is a one-shot. A short negative trigger pulse on pin 2 sends the output high, and it stays high for a fixed time before falling again on its own. That time is set by one resistor and one capacitor.',
      'The capacitor charges through the resistor from 0 V until it reaches two-thirds of the supply voltage, where the internal comparator ends the pulse. Solving the charging curve gives t = R × C × ln 3, which is about 1.1 × R × C. The supply voltage cancels out, so the pulse width barely changes with it.',
      'Example: with 100 kΩ and 10 µF, R × C is 1 second and the pulse lasts about 1.0986 seconds. For longer delays, use a larger capacitor or resistor, but keep the resistor below a few megohms and avoid leaky electrolytic capacitors, which stretch and wobble the time.',
    ],
    faq: [
      { q: 'What is the formula for a 555 monostable pulse?', a: 't = ln(3) × R × C, usually written as 1.1 × R × C. The capacitor charges to two-thirds of the supply, which takes 1.0986 time constants.' },
      { q: 'Does the supply voltage change the pulse width?', a: 'Barely. The threshold is a fixed fraction of the supply, so the voltage cancels out of the equation.' },
      { q: 'What is the result with the default values?', a: '100 kΩ and 10 µF give R × C = 1 s and a pulse width of about 1.0986 s.' },
      { q: 'What happens to the pulse if I double the resistor?', a: 'The pulse doubles too. 200 kΩ with 10 µF gives R × C = 2 s and a pulse of ln(3) × 2 ≈ 2.197 s.' },
      { q: 'Why is my real pulse longer or shorter than calculated?', a: 'Capacitor tolerance is often ±10% to ±20%, and electrolytic capacitors leak. Use a film or ceramic part for accurate timing, or a trimmer in series with the resistor.' },
      { q: 'What if the trigger stays low too long?', a: 'The trigger pulse must end before the output pulse does. If pin 2 is still low when the timing ends, the output stays high. Add a small RC differentiator on the trigger input.' },
    ],
    sources: [
      { label: '555 timer IC (Wikipedia)', url: 'https://en.wikipedia.org/wiki/555_timer_IC' },
      { label: 'Monostable multivibrator (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Monostable_multivibrator' },
    ],
  },
  related: ['555-timer-astable', 'rc-time-constant', 'capacitor-charge-time', 'capacitor-discharge-time', 'rc-filter-cutoff'],
  examples: [
    // tau 1 s, t = ln3 = 1.098612
    { values: { r: 100, rUnit: 'kohm', c: 10, cUnit: 'uF' }, expect: { tSec: 1.098612, tMs: 1098.612, tau: 1 }, tolerance: 1e-5 },
    // tau 10k*100n = 0.001 s, t = 0.001098612 s
    { values: { r: 10, rUnit: 'kohm', c: 100, cUnit: 'nF' }, expect: { tSec: 0.001098612, tMs: 1.098612, tau: 0.001 }, tolerance: 1e-5 },
    // tau 4700*1e-4 = 0.47 s, t = 0.47*1.0986123 = 0.516348
    { values: { r: 4.7, rUnit: 'kohm', c: 100, cUnit: 'uF' }, expect: { tSec: 0.516348, tau: 0.47 }, tolerance: 1e-5 },
  ],
});
