import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
// Stull (2011) wet-bulb approximation: T in °C, RH in %
const wb = (t: number, rh: number) =>
  t * Math.atan(0.151977 * Math.sqrt(rh + 8.313659)) +
  Math.atan(t + rh) -
  Math.atan(rh - 1.676331) +
  0.00391838 * Math.pow(rh, 1.5) * Math.atan(0.023101 * rh) -
  4.686035;

export default defineCalculator({
  slug: 'wet-bulb-temperature',
  title: 'Wet-Bulb Temperature Calculator',
  category: 'other',
  description: 'Find the wet-bulb temperature from air temperature and relative humidity with the Stull (2011) formula, in °C and °F, and see how it changes with humidity.',
  keywords: ['wet bulb temperature calculator', 'wet bulb from humidity', 'wet bulb temperature formula', 'stull wet bulb', 'wet bulb heat safety'],
  updated: '2026-12-05',
  inputs: [
    { id: 'temp', label: 'Air temperature', type: 'number', default: 20, min: -20, max: 50, step: 1, suffix: '°C', info: 'Dry-bulb air temperature in °C. The formula is valid from -20 to 50 °C.' },
    { id: 'rh', label: 'Relative humidity', type: 'number', default: 50, min: 5, max: 99, step: 1, suffix: '%', info: 'What a hygrometer shows. The formula is valid from 5 to 99 percent.' },
  ],
  outputs: [
    { id: 'wb', label: 'Wet-bulb temperature', format: 'number', precision: 1, suffix: '°C', primary: true, info: 'The temperature a wet thermometer reaches as water evaporates from it.' },
    { id: 'wbf', label: 'Wet-bulb temperature', format: 'number', precision: 1, suffix: '°F', info: 'The same wet-bulb temperature in °F.' },
    { id: 'gap', label: 'Evaporative cooling', format: 'number', precision: 1, suffix: '°C', info: 'How far the wet bulb sits below the air temperature.' },
  ],
  compute: (v) => {
    const t = num(v.temp);
    const rh = num(v.rh);
    if (t === null || rh === null) return { wb: null };
    if (t < -20 || t > 50) return { wb: null, error: 'Enter a temperature from -20 to 50 °C.' };
    if (rh < 5 || rh > 99) return { wb: null, error: 'Enter a relative humidity from 5 to 99%.' };
    const w = wb(t, rh);
    const xs = [10, 20, 30, 40, 50, 60, 70, 80, 90, 99];
    return {
      wb: w, wbf: (w * 9) / 5 + 32, gap: t - w,
      badge: `${fmt(w)} °C`,
      chart: {
        type: 'line' as const,
        title: `Wet-bulb temperature at ${fmt(t, 0)} °C`,
        x: xs, xLabel: 'Relative humidity (%)',
        yLabel: '°C',
        series: [{ name: 'Wet-bulb temperature (°C)', values: xs.map((x) => wb(t, x)) }],
      },
      note: 'Wet-bulb temperature is what your skin can cool down to by sweating. The closer it gets to body temperature, the harder it is to shed heat.',
      steps: [
        `Inputs: air ${fmt(t, 1)} °C, humidity ${fmt(rh, 0)}%`,
        `Stull formula gives ${fmt(w, 2)} °C, which is ${fmt((w * 9) / 5 + 32, 1)} °F`,
        `Cooling below air temperature = ${fmt(t, 1)} − ${fmt(w, 2)} = ${fmt(t - w, 2)} °C`,
      ],
    };
  },
  content: {
    formula: [
      'Tw = T × atan(0.151977 × √(RH + 8.313659)) + atan(T + RH) − atan(RH − 1.676331) + 0.00391838 × RH^1.5 × atan(0.023101 × RH) − 4.686035',
      'T in °C, RH in percent, angles in radians. Valid for -20 to 50 °C and 5 to 99% RH.',
    ],
    body: [
      'Wet-bulb temperature is the lowest temperature air can reach by evaporating water into it. It is what a thermometer wrapped in a wet cloth reads, and it combines heat and humidity in one number.',
      'The calculator uses the empirical formula from Stull (2011), which matches the full psychrometric calculation to within about 1 °C at normal pressure. It is handy for heat-wave planning, evaporative coolers and grow rooms. It is not medical advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the wet-bulb temperature at 20 °C and 50% humidity?', a: 'About 13.7 °C. The Stull formula gives 13.70 °C, which is 56.7 °F.' },
      { q: 'Why does humidity matter for heat?', a: 'Sweat cools you only by evaporating. At 30 °C and 60% humidity the wet bulb is about 24.0 °C, but at 99% it is close to the air temperature and evaporation nearly stops.' },
      { q: 'How accurate is the Stull formula?', a: 'Stull reports errors under 1 °C between -20 and 50 °C and 5 to 99% humidity at sea-level pressure. At high altitude the real wet-bulb temperature is lower.' },
      { q: 'What is the difference between wet-bulb and dew point?', a: 'Dew point is where the air would start to condense. Wet-bulb is where it cools by evaporation, so it always sits between the dew point and the air temperature.' },
    ],
    sources: [{ label: 'Stull (2011), Wet-Bulb Temperature from Relative Humidity and Air Temperature, J. Appl. Meteor. Climatol. 50', url: 'https://doi.org/10.1175/JAMC-D-11-0143.1' }],
  },
  related: ['dew-point', 'absolute-humidity', 'humidifier-runtime', 'mixing-temperature'],
  examples: [
    // Stull 2011 evaluated at 20 °C, 50% = 13.6993; °F = 56.6588; gap 6.3007
    { values: { temp: 20, rh: 50 }, expect: { wb: 13.6993, wbf: 56.6588, gap: 6.3007 }, tolerance: 1e-3 },
    { values: { temp: 30, rh: 60 }, expect: { wb: 23.9955 }, tolerance: 1e-3 },
    { values: { temp: 0, rh: 50 }, expect: { wb: -3.4978 }, tolerance: 1e-3 },
  ],
});
