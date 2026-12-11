import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const R_UNITS: Record<string, number> = { ohm: 1, kohm: 1e3, Mohm: 1e6 };
const C_UNITS: Record<string, number> = { pF: 1e-12, nF: 1e-9, uF: 1e-6 };

export default defineCalculator({
  slug: '555-timer-astable',
  title: '555 Timer Astable Calculator',
  category: 'construction',
  description: 'Find the frequency, duty cycle and high and low times of a 555 timer in astable mode from R1, R2 and the timing capacitor.',
  keywords: ['555 timer calculator', '555 astable calculator', '555 frequency calculator', '555 duty cycle', 'ne555 blinker', '555 oscillator'],
  updated: '2026-12-09',
  inputs: [
    { id: 'r1', label: 'R1 (charge resistor)', type: 'number', default: 1, min: 0, step: 0.1, info: 'The resistor between supply and the discharge pin. Pick its unit in the next field.' },
    { id: 'r1Unit', label: 'R1 unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'r2', label: 'R2 (timing resistor)', type: 'number', default: 10, min: 0, step: 0.1, info: 'The resistor between the discharge pin and the capacitor. Pick its unit in the next field.' },
    { id: 'r2Unit', label: 'R2 unit', type: 'select', default: 'kohm', segmented: true, options: [{ value: 'ohm', label: 'ohm' }, { value: 'kohm', label: 'kohm' }, { value: 'Mohm', label: 'Mohm' }], info: 'ohm, kilohm (1,000 ohm) or megohm (1,000,000 ohm).' },
    { id: 'c', label: 'Timing capacitor', type: 'number', default: 10, min: 0, step: 0.1, info: 'The capacitor from the threshold pin to ground. Pick its unit in the next field.' },
    { id: 'cUnit', label: 'Capacitor unit', type: 'select', default: 'uF', segmented: true, options: [{ value: 'pF', label: 'pF' }, { value: 'nF', label: 'nF' }, { value: 'uF', label: 'uF' }], info: 'pF = 1e-12 F, nF = 1e-9 F, uF (microfarad) = 1e-6 F.' },
  ],
  outputs: [
    { id: 'freq', label: 'Frequency', format: 'number', precision: 3, suffix: ' Hz', primary: true, info: 'f = 1 / (ln2 · (R1 + 2·R2) · C), about 1.44 / ((R1 + 2·R2)·C).' },
    { id: 'duty', label: 'Duty cycle', format: 'number', precision: 2, suffix: '%', info: '(R1 + R2) / (R1 + 2·R2). Always above 50% for a standard astable circuit.' },
    { id: 'tHigh', label: 'High time', format: 'number', precision: 5, suffix: ' s', info: 'ln2 · (R1 + R2) · C, while the capacitor charges.' },
    { id: 'tLow', label: 'Low time', format: 'number', precision: 5, suffix: ' s', info: 'ln2 · R2 · C, while the capacitor discharges.' },
  ],
  compute: (v) => {
    const r1 = num(v.r1), r2 = num(v.r2), c = num(v.c);
    if (r1 === null || r2 === null || c === null) return { freq: null };
    if (r1 <= 0 || r2 <= 0 || c <= 0) return { freq: null, error: 'R1, R2 and the capacitor must all be above 0.' };
    const R1 = r1 * (R_UNITS[String(v.r1Unit)] ?? 1e3);
    const R2 = r2 * (R_UNITS[String(v.r2Unit)] ?? 1e3);
    const C = c * (C_UNITS[String(v.cUnit)] ?? 1e-6);
    const ln2 = Math.LN2;
    const tHigh = ln2 * (R1 + R2) * C;
    const tLow = ln2 * R2 * C;
    const period = tHigh + tLow;
    const freq = 1 / period;
    const duty = (tHigh / period) * 100;
    return {
      freq, duty, tHigh, tLow,
      note: 'Ideal values for a standard bipolar NE555. Real parts and capacitor tolerance shift the result by a few percent.',
      chart: {
        type: 'bar',
        title: 'One cycle split into high and low time (seconds)',
        categories: ['High', 'Low'],
        series: [{ name: 'Seconds', values: [tHigh, tLow] }],
        format: { format: 'number' },
      },
      steps: [
        `R1 = ${fmt(R1)} Ω, R2 = ${fmt(R2)} Ω, C = ${fmt(C)} F`,
        `High = 0.693 × (R1 + R2) × C = ${fmt(tHigh, 5)} s; Low = 0.693 × R2 × C = ${fmt(tLow, 5)} s`,
        `f = 1 / (${fmt(tHigh, 5)} + ${fmt(tLow, 5)}) = ${fmt(freq, 3)} Hz, duty = ${fmt(duty, 2)}%`,
      ],
    };
  },
  content: {
    formula: ['f = 1 / (ln2 · (R1 + 2·R2) · C) ≈ 1.44 / ((R1 + 2·R2)·C)', 'High time = ln2 · (R1 + R2) · C', 'Low time = ln2 · R2 · C', 'Duty cycle = (R1 + R2) / (R1 + 2·R2)'],
    body: [
      'In astable mode a 555 timer runs as a free oscillator. The capacitor charges through R1 and R2 up to two thirds of the supply, then discharges through R2 alone down to one third. The output is high while it charges and low while it discharges.',
      'Because the charge path includes R1 and the discharge path does not, the output is high longer than it is low, so the duty cycle is always above 50%. Making R1 much smaller than R2 pushes it close to 50%.',
      'With R1 = 1 kΩ, R2 = 10 kΩ and 10 µF you get about 6.87 Hz, a fast LED blink. The result does not depend on the supply voltage, since both thresholds scale with it.',
    ],
    faq: [
      { q: 'What frequency does a 555 give with R1 = 1 kΩ, R2 = 10 kΩ and C = 10 µF?', a: 'The period is ln2 × 21,000 × 10e-6 ≈ 0.14556 s, so f ≈ 6.870 Hz.' },
      { q: 'What is the duty cycle for that circuit?', a: '(1 + 10) / (1 + 2 × 10) = 11 / 21, or about 52.38%.' },
      { q: 'How long is the output high and low with those values?', a: 'High time is ln2 × 11,000 × 10e-6 ≈ 0.0762 s and low time is ln2 × 10,000 × 10e-6 ≈ 0.0693 s. Together they make the 0.1456 s period.' },
      { q: 'Why can a standard 555 not reach a 50% duty cycle exactly?', a: 'The capacitor charges through R1 + R2 but discharges only through R2, so the high time is always longer. A diode across R2 or a CMOS 555 with a different layout can get closer.' },
      { q: 'Does the supply voltage change the frequency?', a: 'Not noticeably. The 2/3 and 1/3 thresholds scale with the supply, so the timing stays about the same.' },
      { q: 'Why 1.44 and 0.693?', a: '0.693 is ln 2, the natural log of 2, which comes from the 1/3 to 2/3 swing. Its reciprocal is about 1.44.' },
    ],
    sources: [
      { label: '555 timer IC (Wikipedia)', url: 'https://en.wikipedia.org/wiki/555_timer_IC' },
      { label: 'NE555 datasheet (Texas Instruments)', url: 'https://www.ti.com/lit/ds/symlink/ne555.pdf' },
    ],
  },
  related: ['555-timer-monostable', 'rc-time-constant', 'capacitor-charge-time', 'pwm-average-voltage', 'led-resistor-value'],
  examples: [
    // T=ln2*21e3*1e-5=0.1455609; f=6.869976; high .0762462; low .0693147; duty 52.380952
    { values: { r1: 1, r1Unit: 'kohm', r2: 10, r2Unit: 'kohm', c: 10, cUnit: 'uF' }, expect: { freq: 6.869976, tHigh: 0.0762462, tLow: 0.0693147, duty: 52.380952 }, tolerance: 1e-4 },
    // 1k/1k/100nF: T=ln2*3e3*1e-7=2.0794e-4; f=4808.98; duty 66.6667
    { values: { r1: 1, r1Unit: 'kohm', r2: 1, r2Unit: 'kohm', c: 100, cUnit: 'nF' }, expect: { freq: 4808.9835, duty: 66.666667 }, tolerance: 1e-4 },
    // 4.7k/47k/1uF: f=14.616971; duty 52.380952
    { values: { r1: 4.7, r1Unit: 'kohm', r2: 47, r2Unit: 'kohm', c: 1, cUnit: 'uF' }, expect: { freq: 14.616971, duty: 52.380952 }, tolerance: 1e-4 },
  ],
});
