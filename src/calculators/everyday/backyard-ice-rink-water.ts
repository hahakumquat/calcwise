import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

// 1 cubic foot of water = 7.48052 US gallons.
const GAL_PER_FT3 = 7.48052;

export default defineCalculator({
  slug: 'backyard-ice-rink-water',
  title: 'Backyard Ice Rink Water Calculator',
  category: 'everyday',
  description: 'How many gallons does a backyard ice rink take? Enter size and ice depth to get gallons, hose fill time and water cost, with an allowance for loss.',
  keywords: ['backyard ice rink water', 'how much water for an ice rink', 'ice rink gallons calculator', 'outdoor rink fill time', 'diy ice rink water cost'],
  updated: '2026-11-30',
  inputs: [
    { id: 'length', label: 'Rink length', type: 'number', suffix: 'ft', default: 40, min: 0, step: 1, info: 'Length of the ice surface in feet.' },
    { id: 'width', label: 'Rink width', type: 'number', suffix: 'ft', default: 20, min: 0, step: 1, info: 'Width of the ice surface in feet.' },
    { id: 'depth', label: 'Ice depth', type: 'number', suffix: 'in', default: 3, min: 0, step: 0.5, info: 'Final thickness of ice in inches. Your own choice, so check local safety advice for skating.' },
    { id: 'loss', label: 'Allowance for loss', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Extra water for spills, soaking into the ground and evaporation. A guess, not a standard.' },
    { id: 'flow', label: 'Hose flow rate', type: 'number', suffix: 'gal/min', default: 5, min: 0.1, step: 0.5, info: 'Gallons per minute from your hose. Time a 5 gallon bucket to measure it.' },
    { id: 'price', label: 'Water price per 1,000 gallons', type: 'number', prefix: '$', default: 5, min: 0, step: 0.25, info: 'From your water bill. Many bills list a rate per 1,000 gallons or per hundred cubic feet.' },
  ],
  outputs: [
    { id: 'gallons', label: 'Water needed', format: 'number', precision: 0, suffix: 'gal', primary: true, info: 'Volume of ice × 7.48052 gallons per cubic foot × (1 + loss allowance).' },
    { id: 'cubicFeet', label: 'Volume of ice', format: 'number', precision: 1, suffix: 'ft³', info: 'Length × width × depth in feet.' },
    { id: 'hours', label: 'Hose run time', format: 'number', precision: 1, suffix: 'hours', info: 'Gallons ÷ flow rate ÷ 60.' },
    { id: 'cost', label: 'Water cost', format: 'currency', info: 'Gallons ÷ 1,000 × price per 1,000 gallons.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), d = num(v.depth), loss = num(v.loss), flow = num(v.flow), price = num(v.price);
    if ([l, w, d, loss, flow, price].some((x) => x === null)) return { gallons: null };
    if (l! <= 0 || w! <= 0 || d! <= 0 || flow! <= 0 || loss! < 0 || price! < 0) return { gallons: null, error: 'Enter a length, width, depth and flow rate above 0.' };
    const cubicFeet = (l! * w! * d!) / 12;
    const base = cubicFeet * GAL_PER_FT3;
    const gallons = base * (1 + loss! / 100);
    const hours = gallons / flow! / 60;
    const cost = (gallons / 1000) * price!;
    return {
      gallons,
      cubicFeet,
      hours,
      cost,
      tone: 'ok',
      badge: `${fmt(Math.round(gallons))} gallons`,
      chart: {
        type: 'bar',
        title: 'Water needed (gallons)',
        categories: ['Ice only', 'With loss allowance'],
        series: [{ name: 'Gallons', values: [+base.toFixed(0), +gallons.toFixed(0)] }],
        format: { format: 'integer' },
      },
      steps: [
        `Volume = ${fmt(l!)} × ${fmt(w!)} ft × ${fmt(d!)} in ÷ 12 = ${fmt(+cubicFeet.toFixed(2))} ft³`,
        `Ice only = ${fmt(+cubicFeet.toFixed(2))} × 7.48052 = ${fmt(+base.toFixed(1))} gal`,
        `With ${fmt(loss!)}% loss = ${fmt(+gallons.toFixed(1))} gal`,
        `Hose time = ${fmt(+gallons.toFixed(1))} ÷ ${fmt(flow!)} gal/min = ${fmt(+(gallons / flow!).toFixed(0))} min = ${fmt(+hours.toFixed(2))} h`,
        `Cost = ${fmt(+gallons.toFixed(1))} ÷ 1,000 × $${fmt(price!)} = $${fmt(+cost.toFixed(2))}`,
      ],
      note: 'Water expands about 9% when it freezes, so this slightly overstates the water for the final ice. Rinks are usually flooded in thin layers over several nights.',
    };
  },
  content: {
    formula: [
      'Volume (ft³) = length × width × depth in inches ÷ 12',
      'Gallons = volume × 7.48052 × (1 + loss allowance)',
      'Hose hours = gallons ÷ flow rate ÷ 60',
      'Cost = gallons ÷ 1,000 × price per 1,000 gallons',
    ],
    body: [
      'A backyard rink is just a thin box of water. Multiply length, width and ice depth to get cubic feet, then convert at 7.48 US gallons per cubic foot. Add a margin for water that soaks into the ground or evaporates while you flood.',
      'Hose flow decides how long the job takes. A 5 gallon per minute hose delivers 300 gallons an hour, so a 40 by 20 foot rink at 3 inches is more than 5 hours of running water, usually split over several nights as each layer freezes.',
      'Ice depth, loss and price are all your own inputs. Check local advice before skating on any ice you make. For a round pool shape use the pool volume calculator. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How much water for a 40 by 20 foot rink at 3 inches?', a: 'The ice is 200 cubic feet, which is 1,496 gallons. With a 10% allowance for loss you need about 1,646 gallons.' },
      { q: 'How long does it take to fill?', a: 'At 5 gallons per minute, 1,645.7 gallons takes 329 minutes, or 5.5 hours of running the hose.' },
      { q: 'What will the water cost?', a: 'At $5 per 1,000 gallons, 1,645.7 gallons costs $8.23.' },
      { q: 'Why not just flood it all at once?', a: 'Most rink builders flood in thin layers so each freezes solid. This calculator gives the total water, not a flooding schedule.' },
    ],
    sources: [],
  },
  related: ['pool-volume', 'snow-water-equivalent', 'ice-melt-coverage', 'faucet-drip-cost', 'wind-chill'],
  examples: [
    // 40*20*3/12 = 200 ft3; *7.48052 = 1496.104; *1.1 = 1645.7144; /5/60 = 5.4857147 h; /1000*5 = 8.228572
    { values: { length: 40, width: 20, depth: 3, loss: 10, flow: 5, price: 5 }, expect: { gallons: 1645.7144, cubicFeet: 200, hours: 5.4857147, cost: 8.228572 }, tolerance: 1e-5 },
    // 20*10*2/12 = 33.333333 ft3; *7.48052 = 249.350667; /10/60 = 0.4155844; /1000*4 = 0.9974027
    { values: { length: 20, width: 10, depth: 2, loss: 0, flow: 10, price: 4 }, expect: { gallons: 249.350667, cubicFeet: 33.333333, hours: 0.4155844, cost: 0.9974027 }, tolerance: 1e-5 },
  ],
});
