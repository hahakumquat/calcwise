import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const L_UNITS: Record<string, number> = { uH: 1e-6, mH: 1e-3, H: 1 };

export default defineCalculator({
  slug: 'rl-current-rise-time',
  title: 'RL Circuit Current Rise Time Calculator',
  category: 'construction',
  description: 'Find how long the current in an inductor and resistor takes to rise to a target value, with the time constant L/R and final current.',
  keywords: ['rl circuit time constant calculator', 'inductor current rise time', 'rl circuit current calculator', 'time for inductor current to reach value', 'l/r time constant'],
  updated: '2026-12-10',
  inputs: [
    { id: 'l', label: 'Inductance', type: 'number', default: 100, min: 0, step: 0.1, info: 'The inductor value. Pick its unit in the next field.' },
    { id: 'lUnit', label: 'Inductance unit', type: 'select', default: 'mH', segmented: true, options: [{ value: 'uH', label: 'uH' }, { value: 'mH', label: 'mH' }, { value: 'H', label: 'H' }], info: 'uH = 1e-6 H, mH = 1e-3 H.' },
    { id: 'r', label: 'Total series resistance', type: 'number', suffix: 'Ω', default: 100, min: 0, step: 0.1, info: 'The resistor plus the winding resistance of the inductor, in ohms.' },
    { id: 'vs', label: 'Supply voltage', type: 'number', suffix: 'V', default: 10, min: 0, step: 0.1, info: 'The step voltage applied to the inductor and resistor in series. The current starts at 0 A.' },
    { id: 'it', label: 'Target current', type: 'number', suffix: 'mA', default: 50, min: 0, step: 0.1, info: 'The current you want to reach, in milliamps. It must be below the final current Vsupply / R.' },
  ],
  outputs: [
    { id: 'tMs', label: 'Time to reach target', format: 'number', precision: 5, suffix: ' ms', primary: true, info: 't = -(L / R) × ln(1 - Itarget × R / Vsupply).' },
    { id: 'tSec', label: 'Time in seconds', format: 'number', precision: 6, suffix: ' s', info: 'The same time in seconds.' },
    { id: 'tau', label: 'Time constant L / R', format: 'number', precision: 5, suffix: ' ms', info: 'After one time constant the current is at 63.2% of its final value.' },
    { id: 'iFinal', label: 'Final current Vsupply / R', format: 'number', precision: 4, suffix: ' mA', info: 'The steady current once the inductor stops opposing the change.' },
    { id: 'taus', label: 'Time in time constants', format: 'number', precision: 4, info: 'The time divided by L / R.' },
  ],
  compute: (v) => {
    const l = num(v.l), r = num(v.r), vs = num(v.vs), it = num(v.it);
    if (l === null || r === null || vs === null || it === null) return { tMs: null };
    if (l <= 0) return { tMs: null, error: 'The inductance must be above 0.' };
    if (r <= 0) return { tMs: null, error: 'The resistance must be above 0.' };
    if (vs <= 0) return { tMs: null, error: 'The supply voltage must be above 0.' };
    if (it < 0) return { tMs: null, error: 'The target current cannot be negative.' };
    const L = l * (L_UNITS[String(v.lUnit)] ?? 1e-3);
    const iT = it / 1000;
    const iFinal = vs / r;
    if (iT >= iFinal) return { tMs: null, error: `The current only approaches ${fmt(iFinal * 1000, 4)} mA and never reaches it. Pick a target below that.` };
    const tau = L / r;
    const frac = iT / iFinal;
    const taus = -Math.log(1 - frac);
    const tSec = taus * tau;
    const pts = 24;
    const maxTaus = Math.max(5, taus * 1.2);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= pts; i++) {
      const x = (maxTaus * tau * i) / pts;
      xs.push(x * 1000);
      ys.push(iFinal * 1000 * (1 - Math.exp(-x / tau)));
    }
    return {
      tMs: tSec * 1000, tSec, tau: tau * 1000, iFinal: iFinal * 1000, taus,
      tone: 'good',
      badge: `${fmt(tSec * 1000, 4)} ms to ${fmt(it, 3)} mA`,
      note: 'Ideal series RL circuit with a step supply and zero starting current. Real inductors saturate at high current, which makes the true rise faster than this.',
      chart: {
        type: 'line',
        title: 'Inductor current while rising (mA)',
        x: xs, xLabel: 'Time (ms)', yLabel: 'mA',
        series: [{ name: 'Current', values: ys }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `L = ${fmt(L, 5)} H, R = ${fmt(r)} Ω, so L / R = ${fmt(tau, 5)} s`,
        `Final current = ${fmt(vs)} / ${fmt(r)} = ${fmt(iFinal, 5)} A; target share = ${fmt(frac, 5)}`,
        `Time = -L/R × ln(1 - ${fmt(frac, 5)}) = ${fmt(taus, 5)} × ${fmt(tau, 5)} s = ${fmt(tSec, 6)} s`,
      ],
    };
  },
  content: {
    formula: ['t = -(L / R) × ln(1 - Itarget × R / Vsupply)', 'I(t) = (Vsupply / R) × (1 - e^(-t R / L))'],
    body: [
      'When you switch a voltage across an inductor in series with a resistor, the current does not jump. The inductor opposes the change, so the current climbs along a curve toward its final value Vsupply / R. How fast it climbs is set by the time constant L / R.',
      'This calculator runs the rise equation backwards: give it the inductance, resistance, supply voltage and the current you need, and it returns the time to get there. It is useful for relay coils, solenoids and the on-time of a switching circuit.',
      'Example: 100 mH with 100 Ω on 10 V has L / R = 1 ms and a final current of 100 mA. Reaching 50 mA, half the final current, takes ln 2 × 1 ms = 0.6931 ms. One time constant gets to 63.2% and five get to 99.3%. The current never quite reaches the final value, so a target at or above it has no answer.',
    ],
    faq: [
      { q: 'How do you calculate how long an inductor current takes to rise?', a: 'Use t = -(L / R) × ln(1 - Itarget × R / Vsupply). The calculator does this and shows the time constant L / R and the final current.' },
      { q: 'What is the result with the default values?', a: '100 mH and 100 Ω give L / R = 1 ms. A 50 mA target on a 10 V supply is half the 100 mA final current, so t = ln 2 = 0.6931 ms.' },
      { q: 'Why can I not enter a target equal to the final current?', a: 'The current approaches Vsupply / R along a curve and never reaches it, so the time would be infinite. Five time constants gets to 99.3%.' },
      { q: 'Should I include the inductor winding resistance?', a: 'Yes. Add it to the external resistor to get the total series resistance. It sets both the final current and the time constant.' },
      { q: 'Why is a real circuit different?', a: 'Inductors saturate when the current gets high, which drops the inductance and speeds up the rise. Treat the result as an ideal value.' },
    ],
    sources: [
      { label: 'RL circuit (Wikipedia)', url: 'https://en.wikipedia.org/wiki/RL_circuit' },
      { label: 'Time constant (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Time_constant' },
    ],
  },
  related: ['inductor-energy', 'rc-time-constant', 'capacitor-charge-time', 'ohms-law'],
  examples: [
    // tau 1 ms, half of final: ln2 ms
    { values: { l: 100, lUnit: 'mH', r: 100, vs: 10, it: 50 }, expect: { tMs: 0.693147, tau: 1, iFinal: 100, taus: 0.693147 }, tolerance: 1e-5 },
    // tau 10mH/5 = 2 ms, final 2.4 A, 2/2.4 -> -ln(1/6)=1.791759 -> 3.583519 ms
    { values: { l: 10, lUnit: 'mH', r: 5, vs: 12, it: 2000 }, expect: { tMs: 3.583519, tau: 2, iFinal: 2400 }, tolerance: 1e-5 },
    // tau 1 H/1000 = 1 ms, final 5 mA, 90% -> ln10 ms
    { values: { l: 1, lUnit: 'H', r: 1000, vs: 5, it: 4.5 }, expect: { tMs: 2.302585, taus: 2.302585 }, tolerance: 1e-5 },
  ],
});
