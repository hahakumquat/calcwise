import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

// 1 sq ft x 1 in = 144 cubic inches; 1 US gallon = 231 cubic inches.
const GAL_PER_SQFT_INCH = 144 / 231;

export default defineCalculator({
  slug: 'lawn-watering-cost',
  title: 'Lawn Watering Cost Calculator',
  category: 'everyday',
  description: 'Estimate the gallons and water bill to water your lawn each week and over the season, from lawn size, inches of water per week and your water price.',
  keywords: ['how much does it cost to water my lawn', 'lawn watering cost', 'gallons to water a lawn', 'sprinkler water bill', 'inch of water per week'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Lawn area', type: 'number', suffix: 'ft²', default: 2000, min: 0, step: 100, info: 'Watered area in square feet.' },
    { id: 'inches', label: 'Water per week', type: 'number', suffix: 'in', default: 1, min: 0, step: 0.25, info: 'Inches of water applied per week, including any sprinkler time you add. Rain and local rules change the real figure.' },
    { id: 'price', label: 'Water price per 1,000 gal', type: 'number', prefix: '$', default: 5, min: 0, step: 0.25, info: 'From your water bill. Some bills also add sewer charges; include them if they apply.' },
    { id: 'weeks', label: 'Weeks in season', type: 'number', default: 26, min: 0, step: 1, info: 'Number of weeks you water.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost for the season', format: 'currency', primary: true, info: 'Weekly cost × weeks in season.' },
    { id: 'weekCost', label: 'Cost per week', format: 'currency', info: 'Weekly gallons ÷ 1,000 × price.' },
    { id: 'weekGal', label: 'Gallons per week', format: 'number', precision: 0, suffix: 'gal', info: 'About 0.623 gallons per square foot per inch.' },
    { id: 'seasonGal', label: 'Gallons for the season', format: 'number', precision: 0, suffix: 'gal', info: 'Weekly gallons × weeks.' },
  ],
  compute: (v) => {
    const A = num(v.area), i = num(v.inches), p = num(v.price), w = num(v.weeks);
    if ([A, i, p, w].some((x) => x === null)) return { season: null };
    if (A! < 0 || i! < 0 || p! < 0 || w! < 0) return { season: null, error: 'Enter values of 0 or more.' };
    const weekGal = GAL_PER_SQFT_INCH * A! * i!;
    const weekCost = (weekGal / 1000) * p!;
    const season = weekCost * w!;
    const seasonGal = weekGal * w!;
    return {
      season,
      weekCost,
      weekGal,
      seasonGal,
      tone: 'ok',
      badge: `${fmt(Math.round(weekGal))} gal a week`,
      chart: {
        type: 'bar',
        title: 'Cost by water per week',
        categories: ['0.5 in', '1 in', '1.5 in', '2 in'],
        series: [{ name: 'Season cost', values: [0.5, 1, 1.5, 2].map((x) => +(GAL_PER_SQFT_INCH * A! * x / 1000 * p! * w!).toFixed(2)) }],
        format: { format: 'currency' },
      },
      steps: [
        `Gallons a week = 144 ÷ 231 × ${fmt(A!)} × ${fmt(i!)} = ${fmt(+weekGal.toFixed(2))}`,
        `Cost a week = ${fmt(+weekGal.toFixed(2))} ÷ 1,000 × $${fmt(p!)} = $${fmt(+weekCost.toFixed(2))}`,
        `Season = $${fmt(+weekCost.toFixed(2))} × ${fmt(w!)} weeks = $${fmt(+season.toFixed(2))}`,
      ],
      note: 'Rain, soil, grass type and local watering rules change the inches you really apply. Treat this as an estimate.',
    };
  },
  content: {
    formula: ['Gallons = 144 ÷ 231 × area in ft² × inches of water (about 0.6234 × area × inches)', 'Cost = gallons ÷ 1,000 × price per 1,000 gallons', 'Season cost = weekly cost × weeks'],
    body: [
      'One inch of water over one square foot is 144 cubic inches, and a US gallon is 231 cubic inches, so each square foot needs about 0.623 gallons per inch. A 2,000 ft² lawn given 1 inch a week uses 1,246.75 gallons.',
      'At $5 per 1,000 gallons that is $6.23 a week, or $162.08 over a 26-week season. Enter your own price from your water bill, and add sewer charges if they are billed on the same usage.',
      'Real use depends on rain, soil and local watering rules, so treat the result as an estimate. See also the lawn seed and fertilizer and rainwater harvest calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many gallons does it take to water a 2,000 sq ft lawn?', a: 'For 1 inch of water, 1,246.75 gallons (2,000 × 144 ÷ 231). At 0.5 inch it is half that.' },
      { q: 'How much does that cost?', a: 'At $5 per 1,000 gallons, $6.23 a week, or $162.08 over 26 weeks. Your price will differ.' },
      { q: 'Is 1 inch a week the right amount?', a: 'It is the default example, not a rule. Needs vary with grass, soil and weather, and local rules may limit watering, so check your area.' },
      { q: 'Does it include rain?', a: 'No. Enter only the inches you add by sprinkler, or reduce the weeks or inches to account for rain.' },
    ],
    sources: [],
  },
  related: ['lawn-seed-fertilizer', 'rainwater-harvest', 'water-heater-cost'],
  examples: [
    // 2000*144/231 = 1246.753; /1000*5 = 6.233766; *26 = 162.0779; season gal 32415.58
    { values: { area: 2000, inches: 1, price: 5, weeks: 26 }, expect: { weekGal: 1246.753247, weekCost: 6.233766, season: 162.077922, seasonGal: 32415.584416 }, tolerance: 1e-4 },
    // 1000*144/231*0.5 = 311.688; /1000*4 = 1.246753; *10 = 12.46753
    { values: { area: 1000, inches: 0.5, price: 4, weeks: 10 }, expect: { weekGal: 311.688312, weekCost: 1.246753, season: 12.467532 }, tolerance: 1e-4 },
  ],
});
