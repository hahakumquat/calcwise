import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'heated-driveway-cost',
  title: 'Heated Driveway Cost: Snow Melt Per Storm',
  category: 'everyday',
  description: 'Estimate what an electric snow-melting driveway or walkway costs per storm and per winter from area, watts per square foot, hours on, storms and your rate.',
  keywords: ['heated driveway cost to run', 'snow melting mat electricity cost', 'electric snow melt system cost per storm', 'heated walkway running cost', 'radiant driveway heating cost per winter'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Heated area', type: 'number', suffix: 'sq ft', default: 600, min: 0, step: 10, info: 'Driveway, walkway or steps covered by the heating system.' },
    { id: 'wsf', label: 'Power density', type: 'number', suffix: 'W/sq ft', default: 50, min: 0, step: 5, info: 'Electric snow-melt systems are typically 35 to 120 W/sq ft. Check the system specification.' },
    { id: 'hours', label: 'Hours running per storm', type: 'number', suffix: 'h', default: 6, min: 0, step: 0.5, info: 'How long the system runs, including the time after snow stops to clear the surface.' },
    { id: 'storms', label: 'Snow events per winter', type: 'number', default: 15, min: 0, step: 1, info: 'Number of times you run the system in a winter.' },
    { id: 'rate', label: 'Electricity price', type: 'number', prefix: '$', suffix: '/kWh', default: 0.16, min: 0, step: 0.01, info: 'All-in price per kWh from your bill.' },
  ],
  outputs: [
    { id: 'season', label: 'Cost per winter', format: 'currency', primary: true, info: 'Cost per storm × snow events per winter.' },
    { id: 'perStorm', label: 'Cost per storm', format: 'currency', info: 'kWh per storm × electricity price.' },
    { id: 'kwhStorm', label: 'Energy per storm', format: 'number', precision: 1, suffix: 'kWh', info: 'Area × W/sq ft ÷ 1,000 × hours.' },
    { id: 'kwhSeason', label: 'Energy per winter', format: 'number', precision: 0, suffix: 'kWh', info: 'Energy per storm × snow events.' },
    { id: 'perSqft', label: 'Cost per sq ft per winter', format: 'currency', info: 'Cost per winter ÷ area.' },
  ],
  compute: (v) => {
    const a = num(v.area), w = num(v.wsf), h = num(v.hours), s = num(v.storms), r = num(v.rate);
    if ([a, w, h, s, r].some((x) => x === null)) return { season: null };
    if (a! < 0 || w! < 0 || h! < 0 || h! > 72 || s! < 0 || r! < 0) return { season: null, error: 'Enter hours from 0 to 72 and other values of 0 or more.' };
    const kwhStorm = (a! * w!) / 1000 * h!;
    const perStorm = kwhStorm * r!;
    const kwhSeason = kwhStorm * s!;
    const season = perStorm * s!;
    const perSqft = a! > 0 ? season / a! : null;
    return {
      season, perStorm, kwhStorm, kwhSeason, perSqft,
      tone: 'ok',
      badge: `${money(perStorm, 0)} per storm`,
      note: `${fmt(a!)} sq ft at ${fmt(w!)} W/sq ft draws ${fmt(+((a! * w!) / 1000).toFixed(1))} kW. ${fmt(h!)} hours uses ${fmt(+kwhStorm.toFixed(1))} kWh, ${money(perStorm)} a storm and ${money(season)} over ${fmt(s!)} events. Turning it on only once snow starts, with a sensor or timer, keeps hours down.`,
      chart: {
        type: 'bar',
        title: 'Cost to run',
        categories: ['Per storm', 'Per winter'],
        series: [{ name: 'Cost', values: [+perStorm.toFixed(2), +season.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Power = ${fmt(a!)} × ${fmt(w!)} ÷ 1,000 = ${fmt(+((a! * w!) / 1000).toFixed(2))} kW`,
        `Energy per storm = ${fmt(+((a! * w!) / 1000).toFixed(2))} × ${fmt(h!)} h = ${fmt(+kwhStorm.toFixed(2))} kWh`,
        `Cost per storm = ${fmt(+kwhStorm.toFixed(2))} × ${money(r!)} = ${money(perStorm)}`,
        `Winter = ${money(perStorm)} × ${fmt(s!)} = ${money(season)}`,
      ],
    };
  },
  content: {
    formula: ['kW = area × W per sq ft ÷ 1,000', 'kWh per storm = kW × hours running', 'Cost per storm = kWh × price per kWh', 'Winter cost = cost per storm × snow events'],
    body: [
      'An electric snow-melt driveway is a large resistance heater under the pavement. Its running cost is power times hours times your electricity price. A 600 square foot driveway at 50 watts per square foot draws 30 kW. Running 6 hours uses 180 kWh, which costs $28.80 at $0.16 per kWh. Over 15 storms that is $432 a winter.',
      'The hours matter most. Systems with a sensor or a timer start only when there is snow or ice, which keeps them off on dry cold days. Systems left to run all night can cost several times more. Pre-heating takes extra hours when the slab is very cold, so budget for the time after snow stops as well.',
      'These figures are for the electricity only. Installation is the larger cost, and hydronic systems heated by a boiler are priced by fuel rather than kWh. Compare with plowing, snow blowing and ice melt before you decide.',
    ],
    sections: [],
    faq: [
      { q: 'How much does a heated driveway cost to run?', a: 'A 600 sq ft driveway at 50 W/sq ft running 6 hours uses 180 kWh, which is $28.80 per storm at $0.16 per kWh, or $432 over 15 storms.' },
      { q: 'How many watts per square foot do snow melt systems use?', a: 'Electric systems are commonly 35 to 120 watts per square foot. Check your system specification.' },
      { q: 'How can I lower the running cost?', a: 'Use a sensor or timer so it runs only during snow and for a short time after, and heat only the tire tracks or walkways instead of the whole driveway.' },
      { q: 'Does this include installation?', a: 'No, only electricity. Installation usually costs far more than a winter of power.' },
    ],
    sources: [
      { label: 'U.S. Department of Energy: Estimating appliance and home electronic energy use', url: 'https://www.energy.gov/energysaver/estimating-appliance-and-home-electronic-energy-use' },
    ],
  },
  related: ['heat-cable-cost', 'snow-removal-payback', 'snow-blower-time-fuel', 'ice-melt-coverage', 'heated-floor-cost'],
  examples: [
    // kW = 600*50/1000 = 30; kWh/storm = 30*6 = 180; $/storm = 180*0.16 = 28.8; 15 storms = 2700 kWh, $432; $/sqft = 432/600 = 0.72
    { values: { area: 600, wsf: 50, hours: 6, storms: 15, rate: 0.16 }, expect: { kwhStorm: 180, perStorm: 28.8, kwhSeason: 2700, season: 432, perSqft: 0.72 }, tolerance: 1e-9 },
    // kW = 400*40/1000 = 16; kWh/storm = 16*5 = 80; $16 at 0.20; 10 storms = 800 kWh, $160
    { values: { area: 400, wsf: 40, hours: 5, storms: 10, rate: 0.2 }, expect: { kwhStorm: 80, perStorm: 16, kwhSeason: 800, season: 160 }, tolerance: 1e-9 },
  ],
});
