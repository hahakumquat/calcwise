import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'ntc-thermistor-temperature',
  title: 'NTC Thermistor Temperature Calculator',
  category: 'construction',
  description: 'Convert the measured resistance of an NTC thermistor into a temperature in °C, °F and kelvin using the beta equation, from its R0, T0 and beta value.',
  keywords: ['ntc thermistor calculator', 'thermistor resistance to temperature', 'thermistor beta equation', '10k ntc temperature', 'ntc 3950 calculator'],
  updated: '2026-12-10',
  inputs: [
    { id: 'r', label: 'Measured resistance', type: 'number', suffix: 'Ω', default: 5000, min: 0, step: 10, info: 'The thermistor resistance you measure now, in ohms.' },
    { id: 'r0', label: 'Nominal resistance R0', type: 'number', suffix: 'Ω', default: 10000, min: 0, step: 10, info: 'The datasheet resistance at the reference temperature, such as 10,000 Ω for a "10k" part.' },
    { id: 't0', label: 'Reference temperature T0', type: 'number', suffix: '°C', default: 25, step: 0.5, info: 'The temperature at which the part has R0. Usually 25 °C.' },
    { id: 'beta', label: 'Beta value', type: 'number', suffix: 'K', default: 3950, min: 0, step: 10, info: 'The B constant from the datasheet, such as 3950 K. Check which temperature range it is quoted for.' },
  ],
  outputs: [
    { id: 'tc', label: 'Temperature', format: 'number', precision: 2, suffix: ' °C', primary: true, info: '1/T = 1/T0 + ln(R / R0) / B, with temperatures in kelvin.' },
    { id: 'tf', label: 'Temperature in °F', format: 'number', precision: 2, suffix: ' °F', info: '°C × 9/5 + 32.' },
    { id: 'tk', label: 'Temperature in kelvin', format: 'number', precision: 2, suffix: ' K', info: '°C + 273.15.' },
  ],
  compute: (v) => {
    const r = num(v.r), r0 = num(v.r0), t0 = num(v.t0), beta = num(v.beta);
    if (r === null || r0 === null || t0 === null || beta === null) return { tc: null };
    if (r <= 0) return { tc: null, error: 'The measured resistance must be above 0 Ω.' };
    if (r0 <= 0) return { tc: null, error: 'R0 must be above 0 Ω.' };
    if (beta <= 0) return { tc: null, error: 'The beta value must be above 0 K.' };
    const t0k = t0 + 273.15;
    if (t0k <= 0) return { tc: null, error: 'The reference temperature must be above absolute zero.' };
    const inv = 1 / t0k + Math.log(r / r0) / beta;
    if (inv <= 0) return { tc: null, error: 'That resistance is too high for these values to give a valid temperature.' };
    const tk = 1 / inv;
    const tc = tk - 273.15;
    const tf = tc * 1.8 + 32;
    const pts = 24;
    const lo = Math.max(r / 4, 1e-9);
    const xs: number[] = [];
    const ys: number[] = [];
    for (let i = 0; i <= pts; i++) {
      const rr = lo * Math.pow(r * 4 / lo, i / pts);
      const iv = 1 / t0k + Math.log(rr / r0) / beta;
      if (iv <= 0) continue;
      xs.push(rr);
      ys.push(1 / iv - 273.15);
    }
    return {
      tc, tf, tk,
      tone: 'good',
      badge: `${fmt(tc, 3)} °C`,
      note: 'Beta equation: accurate near T0 and within the range the beta value was measured over. For wide ranges, the Steinhart-Hart equation is more accurate.',
      chart: {
        type: 'line',
        title: 'Temperature against resistance (°C)',
        x: xs, xLabel: 'Resistance (Ω)', yLabel: '°C',
        series: [{ name: 'Temperature', values: ys }],
        format: { format: 'number', precision: 1 },
      },
      steps: [
        `1/T0 = 1 / ${fmt(t0k, 5)} K = ${fmt(1 / t0k, 8)}`,
        `ln(R / R0) / B = ln(${fmt(r)} / ${fmt(r0)}) / ${fmt(beta)} = ${fmt(Math.log(r / r0) / beta, 8)}`,
        `T = 1 / ${fmt(inv, 8)} = ${fmt(tk, 5)} K = ${fmt(tc, 4)} °C`,
      ],
    };
  },
  content: {
    formula: ['1/T = 1/T0 + ln(R / R0) / B', 'T (kelvin) = 1 / (1/T0 + ln(R / R0) / B)'],
    body: [
      'An NTC thermistor is a resistor whose resistance falls as it warms up. The beta equation is the simplest way to turn a resistance reading into a temperature, using three datasheet values: the resistance R0 at a reference temperature T0, and the beta constant B.',
      'All temperatures in the equation are in kelvin. The calculator converts your reference temperature, solves for the new temperature and shows it in °C, °F and K.',
      'Example: a 10 kΩ thermistor (R0 = 10,000 Ω at 25 °C) with B = 3950 K that measures 5,000 Ω. 1/T = 1/298.15 + ln(0.5) / 3950 = 0.0031785, so T = 314.61 K = 41.46 °C. At 30,000 Ω the same part is at about 2.17 °C.',
    ],
    faq: [
      { q: 'How do you convert thermistor resistance to temperature?', a: 'Use 1/T = 1/T0 + ln(R / R0) / B with T and T0 in kelvin, then subtract 273.15 for °C.' },
      { q: 'What is the result with the default values?', a: 'A 10 kΩ, B = 3950 K thermistor reading 5,000 Ω is at about 41.46 °C (106.63 °F).' },
      { q: 'What is the beta value?', a: 'Beta (B) describes how steeply resistance changes with temperature. It is on the datasheet, often quoted between 25 °C and 85 °C.' },
      { q: 'How accurate is the beta equation?', a: 'It is good near the reference temperature and over the range beta was measured. Over wide ranges the Steinhart-Hart equation with three coefficients is more accurate.' },
      { q: 'Does this work for PTC thermistors?', a: 'No. PTC parts rise in resistance with temperature and do not follow this curve.' },
    ],
    sources: [
      { label: 'Thermistor (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Thermistor' },
      { label: 'Steinhart-Hart equation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Steinhart%E2%80%93Hart_equation' },
    ],
  },
  related: ['wheatstone-bridge', 'voltage-divider', 'ohms-law', 'rc-time-constant'],
  examples: [
    { values: { r: 5000, r0: 10000, t0: 25, beta: 3950 }, expect: { tc: 41.460235, tf: 106.628423, tk: 314.610235 }, tolerance: 1e-5 },
    { values: { r: 10000, r0: 10000, t0: 25, beta: 3950 }, expect: { tc: 25, tf: 77 }, tolerance: 1e-5 },
    { values: { r: 30000, r0: 10000, t0: 25, beta: 3950 }, expect: { tc: 2.169319 }, tolerance: 1e-5 },
  ],
});
