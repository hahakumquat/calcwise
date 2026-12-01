import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';
import { ceilSafe } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'deck-stain-gallons',
  title: 'Deck Stain Gallons Calculator',
  category: 'construction',
  description: 'Estimate how many gallons of deck stain or sealer you need from the deck area, number of coats and the coverage on the can, with cost.',
  keywords: ['how much stain do I need for a deck', 'deck stain calculator', 'gallons of deck stain', 'deck sealer coverage', 'deck staining cost'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Deck surface area', type: 'number', suffix: 'ft²', default: 192, min: 0, step: 5, info: 'Deck length × width in square feet. A 12 ft by 16 ft deck is 192 ft².' },
    { id: 'extras', label: 'Railings and stairs (extra)', type: 'number', suffix: 'ft²', default: 0, min: 0, step: 5, info: 'Estimated extra area for railings, balusters and stair treads to be stained, in square feet.' },
    { id: 'coats', label: 'Number of coats', type: 'number', default: 2, min: 0, step: 1, info: 'Many stains call for 1 or 2 coats. Follow the can.' },
    { id: 'coverage', label: 'Coverage per gallon per coat', type: 'number', suffix: 'ft²', default: 200, min: 0, step: 10, help: 'Check the can.', info: 'Square feet one gallon covers in one coat. Bare, rough or old wood soaks up more, so real coverage can be lower than the label. The default is only an example.' },
    { id: 'price', label: 'Price per gallon', type: 'number', prefix: '$', default: 45, min: 0, step: 1, info: 'Shelf price for one gallon of your stain or sealer.' },
  ],
  outputs: [
    { id: 'gallons', label: 'Gallons to buy', format: 'integer', primary: true, suffix: 'gal', info: 'Area × coats ÷ coverage, rounded up to whole gallons.' },
    { id: 'exact', label: 'Gallons before rounding', format: 'number', precision: 2, info: '(Deck area + extras) × coats ÷ coverage per gallon.' },
    { id: 'cost', label: 'Estimated cost', format: 'currency', info: 'Gallons to buy × price per gallon, before tax.' },
    { id: 'totalArea', label: 'Area to stain', format: 'number', precision: 0, suffix: 'ft²', info: 'Deck surface plus railings and stairs, for one coat.' },
  ],
  compute: (v) => {
    const area = num(v.area);
    const extras = num(v.extras) ?? 0;
    const coats = num(v.coats);
    const coverage = num(v.coverage);
    const price = num(v.price) ?? 0;
    if (area === null || coats === null || coverage === null) return { gallons: null };
    if (area < 0 || extras < 0 || coats < 0 || price < 0) return { gallons: null, error: 'Enter values of 0 or more.' };
    if (coverage <= 0) return { gallons: null, error: 'Coverage per gallon must be more than 0. Check the can.' };
    const totalArea = area + extras;
    const exact = (totalArea * coats) / coverage;
    const gallons = ceilSafe(exact);
    const cost = gallons * price;
    return {
      gallons,
      exact,
      cost,
      totalArea,
      tone: 'ok',
      badge: `${fmt(gallons)} ${gallons === 1 ? 'gallon' : 'gallons'}`,
      chart: {
        type: 'bar',
        title: 'Gallons of stain',
        categories: ['Exact', 'To buy'],
        series: [{ name: 'Gallons', values: [+exact.toFixed(2), gallons] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${fmt(area)} + ${fmt(extras)} = ${fmt(totalArea)} ft²`,
        `Gallons = ${fmt(totalArea)} × ${fmt(coats)} coats ÷ ${fmt(coverage)} = ${fmt(+exact.toFixed(3))}, rounded up to ${fmt(gallons)}`,
        `Cost = ${fmt(gallons)} × $${fmt(price)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Follow the can’s coverage, number of coats and temperature limits. Bare or weathered wood can soak up more stain than the label says.',
    };
  },
  content: {
    formula: ['Area = deck surface + railings and stairs', 'Gallons = area × coats ÷ coverage per gallon per coat, rounded up', 'Cost = gallons to buy × price per gallon'],
    body: [
      'Stain and sealer coverage is printed on the can as square feet per gallon for a single coat. Multiply the area by the number of coats, then divide by that coverage. Because you buy whole gallons, round the answer up.',
      'For the default 12 ft by 16 ft deck of 192 ft², two coats at 200 ft² per gallon need 192 × 2 ÷ 200 = 1.92 gallons, so buy 2. At $45 a gallon that is $90.00. If your deck has railings and stairs, add their estimated area in the extras box.',
      'Old, dry or rough wood absorbs more than the label suggests, and a second coat on sealed wood often goes further, so treat the result as an estimate. Follow the can for coat count, drying time and temperature. For walls and ceilings, use the paint calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How much stain do I need for a 12 by 16 deck?', a: 'The deck is 192 ft². With 2 coats at 200 ft² per gallon you need 1.92 gallons, so buy 2 gallons. At $45 per gallon that is $90.00.' },
      { q: 'How many square feet does a gallon of deck stain cover?', a: 'Labels often give a range, commonly around 150 to 400 ft² per gallon per coat. Check your can, and expect less on bare or rough wood.' },
      { q: 'Do I need a second coat?', a: 'It depends on the product. Some stains are one-coat, while others call for two. Follow the can, since too much can leave a sticky film.' },
      { q: 'Should I include railings and stairs?', a: 'Yes, if you will stain them. Estimate their area and enter it in the extras box, since balusters and treads add up quickly.' },
    ],
    sources: [],
  },
  related: ['paint', 'deck-boards', 'deck-screws-needed'],
  examples: [
    // 192 x 2 / 200 = 1.92 -> 2 gal; 2 x 45 = 90
    { values: { area: 192, extras: 0, coats: 2, coverage: 200, price: 45 }, expect: { gallons: 2, exact: 1.92, cost: 90, totalArea: 192 }, tolerance: 1e-6 },
    // (250 + 50) x 3 / 250 = 3.6 -> 4 gal; 4 x 40 = 160
    { values: { area: 250, extras: 50, coats: 3, coverage: 250, price: 40 }, expect: { gallons: 4, exact: 3.6, cost: 160, totalArea: 300 }, tolerance: 1e-6 },
    // 200 x 1 / 200 = exactly 1 gal; 1 x 45 = 45
    { values: { area: 200, extras: 0, coats: 1, coverage: 200, price: 45 }, expect: { gallons: 1, exact: 1, cost: 45, totalArea: 200 }, tolerance: 1e-6 },
  ],
});
