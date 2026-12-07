import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'bottled-water-vs-filter',
  title: 'Bottled Water vs Filter Pitcher Cost',
  category: 'everyday',
  description: 'Compare buying bottled water with a filter pitcher and cartridges. See yearly cost, first-year saving and cost per gallon from your own prices.',
  keywords: ['bottled water vs filter cost', 'water filter pitcher savings', 'cost of bottled water per year', 'is a water filter cheaper than bottled water', 'reusable bottle savings'],
  updated: '2026-11-30',
  inputs: [
    { id: 'bottles', label: 'Bottles per day', type: 'number', default: 3, min: 0, step: 1, info: 'How many bottles you would drink per day.' },
    { id: 'oz', label: 'Bottle size', type: 'number', suffix: 'oz', default: 16.9, min: 0.1, step: 0.1, info: 'Fluid ounces per bottle. A half-litre bottle is 16.9 oz.' },
    { id: 'price', label: 'Price per bottle', type: 'number', prefix: '$', default: 0.23, min: 0, step: 0.01, info: 'What you pay per bottle, from a multipack if that is how you buy.' },
    { id: 'pitcher', label: 'Pitcher price', type: 'number', prefix: '$', default: 30, min: 0, step: 1, info: 'One-off cost of the filter pitcher.' },
    { id: 'cartridge', label: 'Cartridge price', type: 'number', prefix: '$', default: 15, min: 0, step: 0.5, info: 'Price of one replacement cartridge.' },
    { id: 'cartGal', label: 'Gallons per cartridge', type: 'number', suffix: 'gal', default: 40, min: 1, step: 1, info: 'Rated capacity from the maker. Edit it to match your pack.' },
  ],
  outputs: [
    { id: 'saveFirst', label: 'Saving in year one', format: 'currency', primary: true, info: 'Bottled cost for a year − (filter running cost + pitcher).' },
    { id: 'gallonsDay', label: 'Water per day', format: 'number', precision: 3, suffix: 'gal', info: 'Bottles × bottle ounces ÷ 128.' },
    { id: 'bottledYear', label: 'Bottled water per year', format: 'currency', info: 'Bottles × price × 365.' },
    { id: 'filterYear', label: 'Filter running cost per year', format: 'currency', info: 'Gallons per day × cartridge price ÷ cartridge gallons × 365.' },
    { id: 'filterFirst', label: 'Filter cost in year one', format: 'currency', info: 'Running cost plus the pitcher.' },
  ],
  compute: (v) => {
    const b = num(v.bottles), oz = num(v.oz), p = num(v.price), pit = num(v.pitcher), c = num(v.cartridge), cg = num(v.cartGal);
    if ([b, oz, p, pit, c, cg].some((x) => x === null)) return { saveFirst: null };
    if (b! < 0 || oz! <= 0 || p! < 0 || pit! < 0 || c! < 0 || cg! <= 0) return { saveFirst: null, error: 'Enter a bottle size and cartridge capacity above 0, and counts and prices of 0 or more.' };
    const gallonsDay = (b! * oz!) / 128;
    const bottledYear = b! * p! * 365;
    const filterYear = (gallonsDay * c! / cg!) * 365;
    const filterFirst = filterYear + pit!;
    const saveFirst = bottledYear - filterFirst;
    const perGalBottled = gallonsDay > 0 ? bottledYear / (gallonsDay * 365) : 0;
    const perGalFilter = c! / cg!;
    return {
      saveFirst,
      gallonsDay,
      bottledYear,
      filterYear,
      filterFirst,
      tone: saveFirst >= 0 ? 'good' : 'warn',
      badge: saveFirst >= 0 ? `Saves $${fmt(+saveFirst.toFixed(2))} in year one` : `Costs $${fmt(+(-saveFirst).toFixed(2))} more in year one`,
      chart: {
        type: 'bar',
        title: 'Cost per year',
        categories: ['Bottled', 'Filter, year one', 'Filter, later years'],
        series: [{ name: 'Dollars', values: [+bottledYear.toFixed(2), +filterFirst.toFixed(2), +filterYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Water per day = ${fmt(b!)} × ${fmt(oz!)} oz ÷ 128 = ${fmt(+gallonsDay.toFixed(4))} gal`,
        `Bottled per year = ${fmt(b!)} × $${fmt(p!)} × 365 = $${fmt(+bottledYear.toFixed(2))}`,
        `Filter running cost = ${fmt(+gallonsDay.toFixed(4))} gal × $${fmt(c!)} ÷ ${fmt(cg!)} gal × 365 = $${fmt(+filterYear.toFixed(2))}`,
        `Filter in year one = $${fmt(+filterYear.toFixed(2))} + $${fmt(pit!)} pitcher = $${fmt(+filterFirst.toFixed(2))}`,
        `Saving in year one = $${fmt(+bottledYear.toFixed(2))} − $${fmt(+filterFirst.toFixed(2))} = $${fmt(+saveFirst.toFixed(2))}`,
      ],
      note: `Per gallon, bottled water costs $${fmt(+perGalBottled.toFixed(2))} and filtered water $${fmt(+perGalFilter.toFixed(3))}. After year one you save the running-cost gap, $${fmt(+(bottledYear - filterYear).toFixed(2))} a year here.`,
    };
  },
  content: {
    formula: [
      'Gallons per day = bottles per day × bottle ounces ÷ 128',
      'Bottled per year = bottles per day × price per bottle × 365',
      'Filter running cost per year = gallons per day × cartridge price ÷ gallons per cartridge × 365',
      'Filter cost in year one = running cost + pitcher price',
      'Saving in year one = bottled per year − filter cost in year one',
    ],
    body: [
      'Bottled water is cheap per bottle but adds up daily. A filter pitcher has a one-off cost, then you pay only for cartridges as you use them.',
      'Enter how many bottles you drink, what they cost, and the pitcher and cartridge prices. Cartridge capacity comes from the maker, so edit it to match the pack you buy.',
      'The calculator compares cost only. It does not make claims about water quality or taste. Everything runs in your browser and nothing is stored. See also the unit price calculator for comparing pack sizes.',
    ],
    sections: [],
    faq: [
      { q: 'How much does bottled water cost per year at 3 bottles a day?', a: 'At $0.23 a bottle, 3 bottles a day is $251.85 a year.' },
      { q: 'What does a filter pitcher cost to run?', a: '3 bottles of 16.9 oz is 0.396 gallons a day. With a $15 cartridge good for 40 gallons, running cost is $54.22 a year, or $84.22 in year one with a $30 pitcher.' },
      { q: 'How much do I save in the first year?', a: 'You save $167.63 in year one at the default inputs.' },
      { q: 'What is the cost per gallon?', a: 'Bottled water is about $1.74 a gallon and filtered water is $0.375 a gallon with these prices.' },
    ],
    sources: [],
  },
  related: ['unit-price', 'faucet-drip-cost', 'toilet-paper-value', 'sparkling-water-maker-payback'],
  examples: [
    // gal/day = 3*16.9/128 = 0.396094; bottled = 3*0.23*365 = 251.85; filter = 0.396094*15/40*365 = 54.2153; +30 = 84.2153; save = 167.6347
    { values: { bottles: 3, oz: 16.9, price: 0.23, pitcher: 30, cartridge: 15, cartGal: 40 }, expect: { gallonsDay: 0.396094, bottledYear: 251.85, filterYear: 54.215332, filterFirst: 84.215332, saveFirst: 167.634668 }, tolerance: 1e-4 },
    // 2 bottles of 64 oz = 1 gal/day; bottled 2*1*365 = 730; filter = 1*20/40*365 = 182.5; +0 = 182.5; save 547.5
    { values: { bottles: 2, oz: 64, price: 1, pitcher: 0, cartridge: 20, cartGal: 40 }, expect: { gallonsDay: 1, bottledYear: 730, filterYear: 182.5, filterFirst: 182.5, saveFirst: 547.5 }, tolerance: 1e-6 },
  ],
});
