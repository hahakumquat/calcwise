import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const money = (x: number) => `$${(Math.round(x * 100) / 100).toFixed(2)}`;

export default defineCalculator({
  slug: 'champagne-toast-bottles',
  title: 'Champagne Toast Calculator: Bottles Needed',
  category: 'food',
  description: 'How many bottles of champagne for a midnight toast: enter guests, pours each, pour size and bottle size to get pours per bottle, bottles and cost.',
  keywords: ['how many bottles of champagne for 30 people', 'champagne toast calculator', 'bottles of champagne per person', 'new years eve champagne', 'sparkling wine for a toast', 'champagne flutes per bottle'],
  updated: '2026-11-29',
  inputs: [
    { id: 'guests', label: 'Guests who will toast', type: 'number', default: 30, min: 0, step: 1, info: 'Count only the people who will take a glass.' },
    { id: 'pours', label: 'Pours per guest', type: 'number', default: 1, min: 0, max: 3, step: 1, info: 'One pour covers a single toast. Use 2 or 3 if guests will have a top-up.' },
    { id: 'pourMl', label: 'Pour size (editable)', type: 'number', default: 120, min: 1, step: 5, suffix: 'ml', info: 'About 120 ml (4 oz) is a common flute pour. Use less for a small taste.' },
    { id: 'bottleMl', label: 'Bottle size', type: 'number', default: 750, min: 1, step: 10, suffix: 'ml', info: 'A standard bottle is 750 ml.' },
    { id: 'price', label: 'Price per bottle (optional)', type: 'number', prefix: '$', min: 0, step: 0.01, optional: true, info: 'Leave blank to skip the cost.' },
  ],
  outputs: [
    { id: 'bottles', label: 'Bottles to buy', format: 'integer', primary: true, info: 'Total pours divided by pours per bottle, rounded up.' },
    { id: 'poursPerBottle', label: 'Pours per bottle', format: 'integer', info: 'Bottle size divided by pour size, rounded down to whole pours.' },
    { id: 'totalPours', label: 'Total pours', format: 'integer', info: 'Guests × pours per guest.' },
    { id: 'cost', label: 'Cost', format: 'currency', precision: 2, info: 'Bottles × price per bottle. Shown only when you enter a price.' },
  ],
  compute: (v) => {
    const guests = num(v.guests);
    const pours = num(v.pours);
    const pourMl = num(v.pourMl);
    const bottleMl = num(v.bottleMl);
    const price = num(v.price);
    if (guests === null || pours === null || pourMl === null || bottleMl === null) return { bottles: null };
    if (guests < 0 || pours < 0 || (price !== null && price < 0)) return { bottles: null, error: 'Values cannot be negative.' };
    if (pourMl <= 0 || bottleMl <= 0) return { bottles: null, error: 'Pour and bottle sizes must be above 0 ml.' };
    if (pourMl > bottleMl) return { bottles: null, error: 'A pour cannot be larger than the bottle.' };

    const poursPerBottle = Math.floor(bottleMl / pourMl + 1e-9);
    const totalPours = guests * pours;
    const bottles = Math.ceil(totalPours / poursPerBottle - 1e-9);
    const steps = [
      `Pours per bottle = ${bottleMl} ÷ ${pourMl} = ${Math.round((bottleMl / pourMl) * 100) / 100}, rounded down to ${poursPerBottle}`,
      `Total pours = ${guests} × ${pours} = ${totalPours}`,
      `Bottles = ${totalPours} ÷ ${poursPerBottle} = ${Math.round((totalPours / poursPerBottle) * 100) / 100}, rounded up to ${bottles}`,
    ];
    const out: Record<string, unknown> = {};
    if (price !== null) {
      out.cost = bottles * price;
      steps.push(`Cost = ${bottles} × ${money(price)} = ${money(bottles * price)}`);
    }
    return {
      ...out,
      bottles,
      poursPerBottle,
      totalPours,
      tone: 'good',
      badge: `${bottles} ${bottles === 1 ? 'bottle' : 'bottles'}`,
      chart: {
        type: 'bar',
        title: 'Pours vs what the bottles hold',
        categories: ['Pours needed', 'Pours in bottles'],
        series: [{ name: 'Pours', values: [totalPours, bottles * poursPerBottle] }],
        format: { format: 'integer' },
      },
      steps,
      note: 'Each pour is rounded down to whole glasses per bottle, so the bottle count is slightly generous. This covers the toast only, not a whole evening of drinks.',
    };
  },
  content: {
    formula: [
      'Pours per bottle = floor(bottle size ÷ pour size)',
      'Total pours = guests × pours per guest',
      'Bottles = ceil(total pours ÷ pours per bottle)',
    ],
    body: [
      'A midnight toast is one small pour per person, so the maths is simple: work out how many glasses a bottle fills, then divide your total glasses by that number and round up.',
      'A 750 ml bottle holds 6.25 pours of 120 ml, but you cannot pour a quarter glass neatly, so the calculator counts 6 pours per bottle. That keeps you on the safe side.',
      'This only covers the toast. For a whole evening of drinks, use the party drinks calculator, which plans by hours.',
    ],
    faq: [
      { q: 'How many bottles of champagne for 30 people?', a: 'For one 120 ml pour each, 30 pours at 6 pours per bottle is 5 bottles. At $22 a bottle that is $110.' },
      { q: 'How many bottles if everyone has two pours?', a: '60 pours at 6 per bottle is 10 bottles.' },
      { q: 'Why 6 pours per bottle and not 6.25?', a: '750 ÷ 120 is 6.25, but the calculator rounds down to whole pours so you do not run short.' },
      { q: 'Does this cover the whole party?', a: 'No, only the toast. Use the party drinks calculator for a full evening.' },
    ],
  },
  related: ['party-drinks', 'keg-servings', 'party-ice-needed'],
  examples: [
    // 750 / 120 = 6.25 -> 6 per bottle; 30 pours / 6 = 5 bottles; 5 x 22 = 110.
    { values: { guests: 30, pours: 1, pourMl: 120, bottleMl: 750, price: 22 }, expect: { bottles: 5, poursPerBottle: 6, totalPours: 30, cost: 110 } },
    // 60 pours / 6 = 10 bottles exactly.
    { values: { guests: 30, pours: 2, pourMl: 120, bottleMl: 750 }, expect: { bottles: 10, totalPours: 60 } },
  ],
});
