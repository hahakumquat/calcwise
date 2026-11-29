import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6, mF: 1e-3 };
const T_UNITS: Record<string, number> = { us: 1e-6, ms: 1e-3, s: 1 };

const g = (x: number, d = 4) => Number(x.toPrecision(d)).toLocaleString('en-US', { maximumFractionDigits: 12 });

export default defineCalculator({
  slug: 'rc-time-constant',
  title: 'RC Time Constant Calculator',
  category: 'construction',
  description: 'Find the RC time constant tau = R x C, the time to 5 tau, and the percent charged and voltage across a capacitor after a chosen time.',
  keywords: ['rc time constant calculator', 'capacitor charge time', 'tau = rc', 'rc circuit calculator', 'capacitor charging voltage', 'resistor capacitor time'],
  updated: '2026-11-29',
  inputs: [
    { id: 'r', label: 'Resistance', type: 'number', default: 10, min: 0, step: 0.1, info: 'The resistor value. Pick the unit in the next field.' },
    { id: 'rUnit', label: 'Resistance unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'c', label: 'Capacitance', type: 'number', default: 100, min: 0, step: 0.1, info: 'The capacitor value. Pick the unit in the next field.' },
    { id: 'cUnit', label: 'Capacitance unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }, { value: 'mF', label: 'mF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F, mF = 1e-3 F.' },
    { id: 'volts', label: 'Supply voltage', type: 'number', suffix: 'V', default: 12, min: 0, step: 0.1, info: 'The step voltage applied to the resistor and capacitor in series. The capacitor starts uncharged.' },
    { id: 't', label: 'Time', type: 'number', default: 2, min: 0, step: 0.1, info: 'How long after the supply is switched on. Pick the unit in the next field.' },
    { id: 'tUnit', label: 'Time unit', type: 'select', default: 's', segmented: true, options: [{ value: 'us', label: 'us' }, { value: 'ms', label: 'ms' }, { value: 's', label: 's' }], info: 'us = microseconds, ms = milliseconds, s = seconds.' },
  ],
  outputs: [
    { id: 'tau', label: 'Time constant (tau)', format: 'number', precision: 6, suffix: 's', primary: true, info: 'R x C in seconds. After one tau a charging capacitor reaches about 63.2% of the supply voltage.' },
    { id: 'five', label: 'Time to 5 tau', format: 'number', precision: 6, suffix: 's', info: 'After 5 tau the capacitor is about 99.3% charged, which is usually called fully charged.' },
    { id: 'pct', label: 'Charged at your time', format: 'percent', precision: 2, info: '1 - e^(-t / tau): the share of the supply voltage reached at time t.' },
    { id: 'vcap', label: 'Capacitor voltage at your time', format: 'number', precision: 3, suffix: 'V', info: 'Supply voltage x (1 - e^(-t / tau)) while charging.' },
    { id: 'vdis', label: 'If discharging instead', format: 'number', precision: 3, suffix: 'V', info: 'Starting from the full supply voltage and discharging through R: supply x e^(-t / tau).' },
  ],
  compute: (v) => {
    const r = num(v.r), c = num(v.c), volts = num(v.volts), t = num(v.t);
    if (r === null || c === null || volts === null || t === null) return { tau: null };
    const rU = R_UNITS[String(v.rUnit ?? 'kohm')], cU = C_UNITS[String(v.cUnit ?? 'uF')], tU = T_UNITS[String(v.tUnit ?? 's')];
    if (!rU || !cU || !tU) return { tau: null };
    if (r <= 0 || c <= 0) return { tau: null, error: 'Resistance and capacitance must be above 0.' };
    if (volts < 0 || t < 0) return { tau: null, error: 'Voltage and time cannot be negative.' };
    const tau = r * rU * c * cU;
    const ts = t * tU;
    const frac = 1 - Math.exp(-ts / tau);
    const N = 60;
    const xs: number[] = [];
    const ys: number[] = [];
    const span = Math.max(5 * tau, ts);
    for (let i = 0; i <= N; i++) {
      const x = (span * i) / N;
      xs.push(Number(x.toPrecision(6)));
      ys.push(volts * (1 - Math.exp(-x / tau)));
    }
    return {
      tau,
      five: 5 * tau,
      pct: frac,
      vcap: volts * frac,
      vdis: volts * Math.exp(-ts / tau),
      tone: 'ok',
      badge: `${(frac * 100).toFixed(1)}% charged`,
      chart: {
        type: 'line',
        title: 'Capacitor voltage while charging',
        x: xs,
        xLabel: 'Time (s)',
        yLabel: 'Volts',
        yFormat: { format: 'number' },
        series: [{ name: 'Capacitor voltage', values: ys }],
        markers: [{ x: Number(tau.toPrecision(6)), label: 'tau' }],
      },
      steps: [
        `tau = ${g(r * rU, 6)} ohm x ${g(c * cU, 6)} F = ${g(tau, 6)} s.`,
        `Charged at ${g(ts, 6)} s = 1 - e^(-${g(ts / tau, 4)}) = ${(frac * 100).toFixed(2)}%.`,
        `Voltage = ${g(volts)} V x ${frac.toFixed(4)} = ${(volts * frac).toFixed(3)} V.`,
      ],
      note: 'Ideal series RC circuit with a step input, ignoring capacitor leakage, tolerance and the source resistance. Real parts vary by 10% to 20%.',
    };
  },
  content: {
    formula: [
      'tau = R x C (ohms x farads = seconds)',
      'Charging: V(t) = Vs x (1 - e^(-t / tau))',
      'Discharging: V(t) = V0 x e^(-t / tau)',
    ],
    body: [
      'When a resistor charges a capacitor, the voltage does not jump: it rises quickly at first, then slows as it approaches the supply. The time constant tau = R x C sets the pace. After one tau the capacitor reaches about 63.2% of the supply voltage, after two about 86.5%, and after five about 99.3%.',
      'Enter the resistor, the capacitor, the supply voltage and a time, and the calculator gives tau, the time to 5 tau, the percent charged at your time and the capacitor voltage then. It also shows the voltage if the capacitor were discharging through the same resistor instead.',
      'This is the ideal textbook circuit. Real capacitors have tolerance, leakage and temperature drift, so treat the result as a design estimate and measure when timing matters.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          '10 kohm and 100 uF: tau = 10,000 x 0.0001 = 1 s, so 5 tau = 5 s.',
          'At t = 2 s the capacitor is 1 - e^-2 = 86.47% charged. On a 12 V supply that is 12 x 0.8647 = 10.38 V. At t = 1 s (one tau) it is 63.2%.',
        ],
      },
    ],
    faq: [
      { q: 'What is the time constant of 10 kohm and 100 uF?', a: 'tau = 10,000 ohm x 0.0001 F = 1 second. Full charge, about 5 tau, takes roughly 5 seconds.' },
      { q: 'How charged is the capacitor after 2 tau?', a: '1 - e^-2 = 86.47%. On a 12 V supply that is 10.38 V.' },
      { q: 'Why 5 tau?', a: 'After 5 tau the capacitor is 1 - e^-5 = 99.33% charged, close enough to full for most purposes. It never reaches 100% exactly in the ideal model.' },
      { q: 'Does it work for discharging?', a: 'Yes: the discharge voltage is V0 x e^(-t / tau), shown as a separate result. After one tau it has fallen to 36.8% of the starting voltage.' },
    ],
    sources: [],
  },
  related: ['ohms-law', 'resistor-series-parallel', 'exponential-decay'],
  examples: [
    // tau = 10,000 x 100e-6 = 1 s; 1 - e^-2 = 0.864665; x12 = 10.37598; discharge = 12 e^-2 = 1.62402.
    { values: { r: 10, rUnit: 'kohm', c: 100, cUnit: 'uF', volts: 12, t: 2, tUnit: 's' }, expect: { tau: 1, five: 5, pct: 0.864665, vcap: 10.37598, vdis: 1.62402 }, tolerance: 0.0001 },
    // 1 kohm x 1 uF = 1 ms; t = 1 ms = one tau: 1 - e^-1 = 0.632121.
    { values: { r: 1, rUnit: 'kohm', c: 1, cUnit: 'uF', volts: 5, t: 1, tUnit: 'ms' }, expect: { tau: 0.001, pct: 0.632121, vcap: 3.160603 }, tolerance: 0.0001 },
    // 1 Mohm x 10 nF = 1e6 x 1e-8 = 0.01 s; t = 0 -> 0% charged.
    { values: { r: 1, rUnit: 'Mohm', c: 10, cUnit: 'nF', volts: 9, t: 0, tUnit: 's' }, expect: { tau: 0.01, pct: 0, vcap: 0, vdis: 9 }, tolerance: 0.0001 },
    { values: { r: 0, rUnit: 'ohm', c: 10, cUnit: 'nF', volts: 9, t: 1, tUnit: 's' }, expect: { error: 'Resistance and capacitance must be above 0.' } },
  ],
});
