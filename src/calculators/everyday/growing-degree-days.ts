import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'growing-degree-days',
  title: 'Growing Degree Days Calculator',
  category: 'everyday',
  description: 'Calculate growing degree days from daily high and low temperature and a base temperature, to track crop and pest development. Averaging method.',
  keywords: ['growing degree days calculator', 'gdd calculator', 'degree days formula', 'crop heat units', 'base temperature 50', 'garden degree days'],
  updated: '2026-12-06',
  inputs: [
    { id: 'hi', label: 'Daily high', type: 'number', unit: 'temperature', units: ['f', 'c'], defaultUnit: 'f', default: 86, step: 1, info: 'The highest air temperature of the day.' },
    { id: 'lo', label: 'Daily low', type: 'number', unit: 'temperature', units: ['f', 'c'], defaultUnit: 'f', default: 60, step: 1, info: 'The lowest air temperature of the day.' },
    { id: 'base', label: 'Base temperature', type: 'number', unit: 'temperature', units: ['f', 'c'], defaultUnit: 'f', default: 50, step: 1, info: 'The temperature below which the crop or pest does not develop. 50 °F (10 °C) is common for many crops; corn often uses 50 °F with limits.' },
    { id: 'days', label: 'Number of such days (optional)', type: 'number', default: 1, min: 1, step: 1, optional: true, info: 'Multiply the daily value over this many similar days for a rough running total.' },
  ],
  outputs: [
    { id: 'gdd', label: 'Growing degree days (°F)', precision: 1, primary: true, info: '(high + low) ÷ 2 − base, never below 0, in °F days.' },
    { id: 'total', label: 'Total for the days entered (°F days)', precision: 1, info: 'The daily value times the number of days.' },
  ],
  compute: (v) => {
    const hi = num(v.hi), lo = num(v.lo), base = num(v.base), d = num(v.days) ?? 1;
    if (hi === null || lo === null || base === null) return { gdd: null };
    if (lo > hi) return { gdd: null, error: 'The low cannot be higher than the high.' };
    if (!Number.isInteger(d) || d < 1) return { gdd: null, error: 'Days must be a whole number of 1 or more.' };
    const daily = Math.max(0, (hi + lo) / 2 - base) * 1.8;
    return {
      gdd: daily,
      total: daily * d,
      note: 'Simple averaging method with no upper cutoff. Real models often cap the high (for example at 86 °F) and raise the low to the base.',
      chart: {
        type: 'bar',
        title: 'Accumulated degree days (°F days)',
        categories: [1, 2, 3, 4, 5].map((k) => `${k} d`),
        series: [{ name: 'GDD', values: [1, 2, 3, 4, 5].map((k) => daily * k) }],
        format: { format: 'number' },
      },
      steps: [`Average = (${hi.toFixed(1)} + ${lo.toFixed(1)}) ÷ 2 (in °C, base units) = ${((hi + lo) / 2).toFixed(2)}`, `GDD = max(0, average − base) × 1.8 = ${daily.toFixed(2)} °F days`],
    };
  },
  content: {
    formula: ['GDD = (daily high + daily low) ÷ 2 − base temperature, minimum 0'],
    body: [
      'Growing degree days measure accumulated warmth. Plants and insects develop faster when it is warm, so adding up the daily heat above a base temperature predicts when a crop will flower or a pest will emerge better than the calendar does.',
      'Enter the daily high, low and base temperature in °F or °C. The calculator gives the degree days for that day, in °F units, and a rough total for several similar days.',
      'This uses the simple averaging method. Many models also limit the high and low to a band, which this does not.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['High 86 °F, low 60 °F and base 50 °F: (86 + 60) ÷ 2 − 50 = 23 growing degree days. Ten days like that add up to about 230.'] },
    ],
    faq: [
      { q: 'How do you calculate growing degree days?', a: 'Average the daily high and low, subtract the base temperature, and use 0 if the result is negative.' },
      { q: 'What is GDD for 86/60 °F with a base of 50 °F?', a: '23 growing degree days.' },
      { q: 'What base temperature should I use?', a: 'It depends on the crop or pest. 50 °F (10 °C) is common. Extension services publish values for each.' },
      { q: 'Why do some models cap the high?', a: 'Growth slows above about 86 °F (30 °C), so a capped model avoids overcounting very hot days.' },
    ],
    sources: [
      { label: 'McMaster, G. S., Wilhelm, W. W. (1997). Growing degree-days: one equation, two interpretations. Agricultural and Forest Meteorology 87:291-300' },
    ],
  },
  related: ['heating-degree-days', 'seed-starting-date', 'plants-needed-for-bed', 'raised-bed-soil'],
  examples: [
    // (86 + 60)/2 − 50 = 23 °F days (inputs converted to °C base: 30, 15.5556, 10)
    { values: { hi: 30, lo: 15.555555555555555, base: 10, days: 10 }, expect: { gdd: 23, total: 230 }, tolerance: 1e-6 },
    // (70 + 40)/2 − 50 = 5
    { values: { hi: 21.11111111111111, lo: 4.444444444444445, base: 10 }, expect: { gdd: 5 }, tolerance: 1e-6 },
    // (60 + 36)/2 − 50 < 0 → 0
    { values: { hi: 15.555555555555555, lo: 2.2222222222222223, base: 10 }, expect: { gdd: 0 }, tolerance: 1e-6 },
  ],
});
