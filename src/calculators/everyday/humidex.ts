import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'humidex',
  title: 'Humidex Calculator (Feels-Like Heat)',
  category: 'everyday',
  description: 'Calculate the Canadian humidex from air temperature and dew point to see how hot and humid it feels, with comfort bands from comfortable to dangerous.',
  keywords: ['humidex calculator', 'humidex formula', 'feels like temperature humid', 'canadian humidex', 'humidity heat index canada', 'dew point humidex'],
  updated: '2026-12-06',
  inputs: [
    { id: 't', label: 'Air temperature', type: 'number', unit: 'temperature', units: ['c', 'f'], defaultUnit: 'c', default: 30, step: 1, info: 'Outdoor air temperature in the shade.' },
    { id: 'td', label: 'Dew point', type: 'number', unit: 'temperature', units: ['c', 'f'], defaultUnit: 'c', default: 20, step: 1, info: 'Dew point temperature. It cannot be higher than the air temperature. Weather apps usually show it.' },
  ],
  outputs: [
    { id: 'hx', label: 'Humidex', precision: 1, primary: true, info: 'A number that reads like a temperature in °C: air temperature plus the effect of humidity.' },
    { id: 'band', label: 'Comfort level', format: 'text', info: 'Environment Canada’s bands: under 30 little discomfort, 30 to 34 some, 35 to 39 great, 40 and above dangerous.' },
    { id: 'e', label: 'Vapour pressure', suffix: 'hPa', precision: 2, info: 'Water vapour pressure from the dew point.' },
  ],
  compute: (v) => {
    const t = num(v.t), td = num(v.td);
    if (t === null || td === null) return { hx: null };
    if (td > t) return { hx: null, error: 'The dew point cannot be higher than the air temperature.' };
    const e = 6.11 * Math.exp(5417.753 * (1 / 273.16 - 1 / (td + 273.15)));
    const hx = t + 0.5555 * (e - 10);
    const band = hx < 30 ? 'Little discomfort' : hx < 35 ? 'Some discomfort' : hx < 40 ? 'Great discomfort' : 'Dangerous';
    return {
      hx,
      band,
      e,
      tone: hx < 30 ? 'good' : hx < 40 ? 'ok' : 'warn',
      badge: band,
      note: 'The humidex is a comfort index for shade and light wind, not a measure of heat stress. Sun and exertion make it feel hotter.',
      chart: {
        type: 'scale',
        title: 'Humidex scale',
        min: 20,
        max: 50,
        value: Math.max(20, Math.min(50, hx)),
        valueLabel: hx.toFixed(0),
        bands: [
          { from: 20, to: 30, label: 'Little', tone: 'good' },
          { from: 30, to: 35, label: 'Some', tone: 'ok' },
          { from: 35, to: 40, label: 'Great', tone: 'warn' },
          { from: 40, to: 50, label: 'Dangerous', tone: 'bad' },
        ],
        format: { format: 'integer' },
      },
      steps: [
        `e = 6.11 × exp(5417.753 × (1/273.16 − 1/${(td + 273.15).toFixed(2)})) = ${e.toFixed(2)} hPa`,
        `Humidex = ${t.toFixed(1)} + 0.5555 × (${e.toFixed(2)} − 10) = ${hx.toFixed(1)}`,
      ],
    };
  },
  content: {
    formula: ['e = 6.11 × exp(5417.753 × (1/273.16 − 1/(Td + 273.15))) hPa', 'Humidex = T + 0.5555 × (e − 10), with T and Td in °C'],
    body: [
      'The humidex is the Canadian way of saying how hot and muggy the air feels. It adds the effect of humidity, measured through the dew point, to the air temperature, and is reported as a number that reads like a temperature in degrees Celsius.',
      'Enter the air temperature and the dew point in °C or °F. The calculator converts the dew point to a vapour pressure and applies the formula, then names the comfort band: under 30 little discomfort, 30 to 34 some discomfort, 35 to 39 great discomfort and 40 or more dangerous.',
      'It is a comfort index for shade and light wind. Direct sun, hard exercise and individual health all change how hot it really is for you.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Air temperature 30 °C and dew point 20 °C. The vapour pressure is 23.63 hPa, so the humidex is 30 + 0.5555 × (23.63 − 10) = 37.6, which is great discomfort.'] },
    ],
    faq: [
      { q: 'What is the humidex formula?', a: 'Humidex = T + 0.5555 × (e − 10), where T is air temperature in °C and e is the vapour pressure in hPa calculated from the dew point.' },
      { q: 'What is the humidex at 30 °C and a 20 °C dew point?', a: 'About 37.6, which is the great discomfort band.' },
      { q: 'How is humidex different from the heat index?', a: 'Both combine heat and humidity. The humidex uses dew point and is used in Canada; the heat index uses relative humidity and is used in the US.' },
      { q: 'What humidex is dangerous?', a: 'Environment Canada calls 40 and above dangerous. Above 45, heat stroke is possible, and the calculator marks 40 or more as dangerous.' },
    ],
    sources: [
      { label: 'Masterton, J. M., Richardson, F. A. (1979). Humidex: a method of quantifying human discomfort due to excessive heat and humidity. Environment Canada, CLI 1-79' },
    ],
  },
  related: ['heat-index', 'dew-point', 'wind-chill'],
  examples: [
    // e = 23.62696; 30 + 0.5555 × 13.62696 = 37.56978
    { values: { t: 30, td: 20 }, expect: { hx: 37.569778, e: 23.626962, band: 'Great discomfort' }, tolerance: 1e-4 },
    // e = 17.14492; 25 + 0.5555 × 7.14492 = 28.96900
    { values: { t: 25, td: 15 }, expect: { hx: 28.969004, band: 'Little discomfort' }, tolerance: 1e-4 },
    // e = 43.46805; 35 + 0.5555 × 33.46805 = 53.59150
    { values: { t: 35, td: 30 }, expect: { hx: 53.5915, band: 'Dangerous' }, tolerance: 1e-3 },
  ],
});
