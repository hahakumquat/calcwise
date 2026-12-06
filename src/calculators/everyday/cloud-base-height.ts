import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'cloud-base-height',
  title: 'Cloud Base Height Calculator',
  category: 'everyday',
  description: 'Estimate the height of cumulus cloud bases from air temperature and dew point with the 125 metres per degree rule. Shows metres and feet above ground.',
  keywords: ['cloud base height calculator', 'cloud base from dew point', 'cumulus cloud base estimate', 'lifting condensation level', 'temperature dew point spread', '125 metre rule'],
  updated: '2026-12-06',
  inputs: [
    { id: 't', label: 'Air temperature', type: 'number', unit: 'temperature', units: ['c', 'f'], defaultUnit: 'c', default: 30, step: 1, info: 'Surface air temperature.' },
    { id: 'td', label: 'Dew point', type: 'number', unit: 'temperature', units: ['c', 'f'], defaultUnit: 'c', default: 20, step: 1, info: 'Surface dew point. It cannot be higher than the air temperature.' },
  ],
  outputs: [
    { id: 'h', label: 'Cloud base above ground', unit: 'length', units: ['m', 'ft'], defaultUnit: 'm', precision: 0, primary: true, info: 'About 125 m for every °C between air temperature and dew point.' },
    { id: 'spread', label: 'Temperature – dew point spread', suffix: '°C', precision: 1, info: 'Air temperature minus dew point.' },
  ],
  compute: (v) => {
    const t = num(v.t), td = num(v.td);
    if (t === null || td === null) return { h: null };
    if (td > t) return { h: null, error: 'The dew point cannot be higher than the air temperature.' };
    const spread = t - td;
    const h = 125 * spread;
    return {
      h,
      spread,
      note: 'A rough estimate for fair-weather cumulus formed by surface heating. It does not apply to fronts, stratus or fog, and the true cloud base can differ by a few hundred metres.',
      chart: {
        type: 'bar',
        title: 'Cloud base by spread (m)',
        categories: ['2 °C', '5 °C', '10 °C', '15 °C', '20 °C'],
        series: [{ name: 'Cloud base', values: [2, 5, 10, 15, 20].map((s) => s * 125) }],
        format: { format: 'integer' },
      },
      steps: [`Spread = ${t.toFixed(1)} − ${td.toFixed(1)} = ${spread.toFixed(1)} °C`, `Cloud base ≈ 125 × ${spread.toFixed(1)} = ${h.toFixed(0)} m`],
    };
  },
  content: {
    formula: ['Cloud base (m above ground) ≈ 125 × (T − Td)', 'Cloud base (ft) ≈ 410 × (T − Td), with temperatures in °C'],
    body: [
      'Rising air cools about 9.8 °C per kilometre while its dew point falls only about 1.8 °C per kilometre. The air reaches saturation, and a cloud forms, where the two meet. The result is a handy rule: the cloud base is about 125 metres above the ground for every degree between the air temperature and the dew point.',
      'Enter the surface air temperature and dew point. The calculator gives the estimated cloud base above ground in metres or feet.',
      'This is an estimate for fair-weather cumulus clouds formed by surface heating. It does not describe fog, stratus or frontal cloud.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Air at 30 °C with a dew point of 20 °C has a spread of 10 °C. The cloud base is about 125 × 10 = 1,250 m, or 4,101 ft, above ground level.'] },
    ],
    faq: [
      { q: 'How do you estimate cloud base height?', a: 'Multiply the difference between air temperature and dew point (in °C) by about 125 to get metres above ground.' },
      { q: 'What cloud base does a 30 °C and 20 °C dew point give?', a: 'About 1,250 m (4,101 ft).' },
      { q: 'Why 125 metres per degree?', a: 'Rising air cools about 8 °C per km more quickly than its dew point, so each degree of spread closes in roughly 125 m.' },
      { q: 'Does it work in all weather?', a: 'No. It suits fair-weather cumulus. Fronts, fog and stratus follow other rules.' },
    ],
    sources: [
      { label: 'Lawrence, M. G. (2005). The relationship between relative humidity and the dewpoint temperature in moist air. Bulletin of the American Meteorological Society 86(2):225-233' },
    ],
  },
  related: ['dew-point', 'wet-bulb-temperature', 'heat-index', 'wind-chill'],
  examples: [
    // 125 × 10 = 1250 m
    { values: { t: 30, td: 20 }, expect: { h: 1250, spread: 10 }, tolerance: 1e-9 },
    // 125 × 4 = 500 m
    { values: { t: 18, td: 14 }, expect: { h: 500, spread: 4 }, tolerance: 1e-9 },
  ],
});
