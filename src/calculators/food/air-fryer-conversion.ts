import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

// Rule of thumb: lower the temperature by 25 F. In Celsius that is 25 x 5/9 = 13.889 C (about 14 C).
const DROP_C = (25 * 5) / 9;
const toF = (c: number) => (c * 9) / 5 + 32;
const fmt = (n: number) => String(Math.round(n * 10) / 10);

export default defineCalculator({
  slug: 'air-fryer-conversion',
  title: 'Oven to Air Fryer Conversion',
  category: 'food',
  description: 'Convert an oven recipe to an air fryer: lower the temperature by 25°F (about 14°C), cut the time by 20% and check early. A starting point, not a rule.',
  keywords: ['oven to air fryer converter', 'air fryer temperature conversion', 'air fryer conversion calculator', 'convert oven recipe to air fryer', 'air fryer cooking time calculator', 'air fryer time and temp conversion'],
  inputs: [
    { id: 'temp', label: 'Oven temperature', type: 'number', unit: 'temperature', units: ['f', 'c'], defaultUnit: 'f', default: 400, step: 5, info: 'The temperature the recipe gives for a conventional oven.' },
    { id: 'time', label: 'Oven cooking time', type: 'number', suffix: 'min', default: 30, min: 1, step: 1, info: 'The cooking time in minutes the recipe gives for the oven.' },
    { id: 'cut', label: 'Time reduction', type: 'number', suffix: '%', default: 20, min: 0, max: 60, step: 5, help: 'Commonly printed range is about 20%; some foods need less.', info: 'How much shorter to cook in the air fryer. Many appliance makers suggest about 20%. Lower it for dense or thick food.' },
  ],
  outputs: [
    { id: 'airTemp', label: 'Air fryer temperature', unit: 'temperature', units: ['f', 'c'], defaultUnit: 'f', precision: 1, primary: true, info: 'Oven temperature minus 25°F (13.9°C). Switch the unit to see the other scale.' },
    { id: 'airTime', label: 'Air fryer time', format: 'number', precision: 1, suffix: 'min', info: 'Oven time × (1 − reduction ÷ 100).' },
    { id: 'checkAt', label: 'Check for doneness at', format: 'number', precision: 1, suffix: 'min', info: '75% of the air fryer time. Look, turn or shake the food here, then keep going if needed.' },
  ],
  compute: (v) => {
    const t = num(v.temp);
    const m = num(v.time);
    const cut = num(v.cut);
    if (t === null || m === null || cut === null || m <= 0 || cut < 0 || cut >= 100) return { airTemp: null };
    const airC = t - DROP_C;
    const airTime = m * (1 - cut / 100);
    const checkAt = airTime * 0.75;
    return {
      airTemp: airC,
      airTime,
      checkAt,
      tone: 'ok',
      badge: 'Starting point',
      note: 'Widely printed starting point, not a law. Check doneness, and use a food thermometer for meat, poultry and fish.',
      chart: {
        type: 'bar',
        title: 'Minutes: oven vs air fryer',
        categories: ['Oven', 'Air fryer', 'Check early'],
        series: [{ name: 'Minutes', values: [m, airTime, checkAt] }],
        format: { format: 'number', precision: 1, suffix: ' min' },
      },
      steps: [
        `Temperature: ${fmt(toF(t))}°F − 25°F = ${fmt(toF(airC))}°F (${fmt(t)}°C − 13.9°C = ${fmt(airC)}°C)`,
        `Time: ${fmt(m)} min × (1 − ${fmt(cut)}%) = ${fmt(airTime)} min`,
        `Check early: ${fmt(airTime)} × 0.75 = ${fmt(checkAt)} min`,
      ],
    };
  },
  content: {
    formula: ['Air fryer temperature = oven temperature − 25°F (13.9°C)', 'Air fryer time = oven time × (1 − reduction ÷ 100)', 'Check-early time = air fryer time × 0.75'],
    body: [
      'An air fryer is a small convection oven with a strong fan, so food browns and cooks faster than in a full-size oven. Many appliance makers print the same starting point: lower the temperature by about 25°F (about 14°C) and shorten the time by around 20%. A 400°F, 30-minute oven recipe becomes 375°F for 24 minutes.',
      'This calculator uses exactly 25°F, which is 13.9°C, in both scales, and a 20% time cut that you can change. It also gives a check-early time at 75% of the new time (18 minutes in the example), because small baskets, crowding and thick pieces all change the result.',
      'Treat the numbers as a starting point, not a law. Shake or turn the food at the check, cook in a single layer, and go by how it looks. For meat, poultry, fish and egg dishes, confirm the food-safe internal temperature with a thermometer, for example 165°F (74°C) for poultry.',
    ],
    faq: [
      { q: 'What temperature do I use in an air fryer for a 400°F oven recipe?', a: 'About 375°F (190.6°C). The calculator subtracts 25°F (13.9°C) from the oven temperature.' },
      { q: 'How long should I cook a 30-minute oven recipe in an air fryer?', a: 'About 24 minutes with the default 20% reduction, and check at 18 minutes (75% of 24).' },
      { q: 'What is 25°F in Celsius?', a: 'A 25°F drop is 13.9°C (25 × 5 ÷ 9), not 25°C. A 200°C oven becomes about 186.1°C.' },
      { q: 'Is this conversion exact?', a: 'No. It is a widely printed starting point from appliance makers. Basket size, food thickness and the model change the result, so check early and judge doneness yourself.' },
      { q: 'How do I know the food is safe to eat?', a: 'Use a food thermometer. The USDA gives 165°F (74°C) for poultry and leftovers, 160°F (71°C) for ground meat and 145°F (63°C) for whole cuts of beef, pork and fish, with a rest time for some meats.' },
    ],
    sources: [
      { label: 'USDA FSIS: Safe Minimum Internal Temperature Chart', url: 'https://www.fsis.usda.gov/food-safety/safe-food-handling-and-preparation/food-safety-basics/safe-temperature-chart' },
    ],
  },
  related: ['cooking-converter', 'pressure-cooker-time', 'recipe-scaler', 'roast-cooking-time'],
  examples: [
    // 400 F = 204.444 C; air = 204.444 - 13.889 = 190.556 C (375 F). Time 30 x 0.8 = 24; check 24 x 0.75 = 18.
    { values: { temp: ((400 - 32) * 5) / 9, time: 30, cut: 20 }, expect: { airTemp: ((400 - 32) * 5) / 9 - 125 / 9, airTime: 24, checkAt: 18 }, tolerance: 1e-9 },
    // 200 C - 13.889 = 186.111 C. Time 45 x 0.8 = 36; check 27.
    { values: { temp: 200, time: 45, cut: 20 }, expect: { airTemp: 200 - 125 / 9, airTime: 36, checkAt: 27 }, tolerance: 1e-9 },
    // 10% cut: 20 x 0.9 = 18; check 13.5.
    { values: { temp: 180, time: 20, cut: 10 }, expect: { airTime: 18, checkAt: 13.5 }, tolerance: 1e-9 },
  ],
});
