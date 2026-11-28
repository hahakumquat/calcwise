import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const M_PER_FT = 0.3048;

export default defineCalculator({
  slug: 'room-lumens-needed',
  title: 'Room Lumens Calculator',
  category: 'everyday',
  description: 'Work out how many lumens a room needs from its size, and how many bulbs and watts that means for the bulbs you plan to buy.',
  metaDescription: 'Find how many lumens a room needs and how many bulbs to buy. Enter room size, lumens per square foot and bulb lumens and watts. Free room lumens calculator.',
  updated: '2026-11-28',
  keywords: ['how many lumens do I need for a room', 'room lumens calculator', 'lumens per square foot', 'how many light bulbs for a room', 'lumens needed per room', 'led bulb calculator'],
  inputs: [
    { id: 'length', label: 'Room length', type: 'number', unit: 'length', units: ['ft', 'm'], defaultUnit: 'ft', default: 12, min: 0, info: 'The long side of the room. Use feet or switch to metres.' },
    { id: 'width', label: 'Room width', type: 'number', unit: 'length', units: ['ft', 'm'], defaultUnit: 'ft', default: 14, min: 0, info: 'The short side of the room. For an odd shape, use the length and width of a rectangle with the same floor area.' },
    { id: 'lmsf', label: 'Lumens per square foot', type: 'number', default: 20, min: 0, step: 1, help: 'A rule of thumb you can change.', info: 'Many guides suggest roughly 10 to 20 for bedrooms and living rooms and 30 to 50 for kitchens, desks and workshops. No official standard is cited here, so pick the figure that suits how you use the room.' },
    { id: 'bulbLm', label: 'Lumens per bulb', type: 'number', default: 800, min: 0, step: 50, info: 'Printed on the bulb package as lumens. A typical 60 W style LED bulb is about 800.' },
    { id: 'bulbW', label: 'Watts per bulb', type: 'number', default: 9, min: 0, step: 0.5, suffix: 'W', info: 'The real power draw printed on the package, not the "equivalent" wattage. Many 800 lumen LED bulbs use about 8 to 10 W.' },
  ],
  outputs: [
    { id: 'bulbs', label: 'Bulbs needed', format: 'integer', primary: true, info: 'Total lumens needed divided by lumens per bulb, rounded up to a whole bulb.' },
    { id: 'lumens', label: 'Lumens needed', format: 'number', precision: 0, suffix: 'lm', info: 'Floor area in square feet times your lumens per square foot.' },
    { id: 'area', label: 'Floor area', format: 'number', precision: 1, suffix: 'sq ft', info: 'Length times width, in square feet.' },
    { id: 'actual', label: 'Lumens from those bulbs', format: 'number', precision: 0, suffix: 'lm', info: 'Bulbs times lumens per bulb. It is usually a little above what you need because bulbs come in whole numbers.' },
    { id: 'watts', label: 'Total power when all are on', format: 'number', precision: 1, suffix: 'W', info: 'Bulbs times watts per bulb.' },
  ],
  compute: (v) => {
    const lm = num(v.length);
    const wm = num(v.width);
    const per = num(v.lmsf);
    const bl = num(v.bulbLm);
    const bw = num(v.bulbW);
    if (lm === null || wm === null || per === null || bl === null || bw === null) return { bulbs: null };
    if (lm <= 0 || wm <= 0 || per <= 0 || bl <= 0 || bw <= 0) return { bulbs: null, error: 'Room size, lumens per square foot, bulb lumens and watts must all be above zero.' };
    const lft = lm / M_PER_FT;
    const wft = wm / M_PER_FT;
    const area = lft * wft;
    const lumens = area * per;
    const bulbs = Math.max(1, Math.ceil(lumens / bl - 1e-9));
    const actual = bulbs * bl;
    const watts = bulbs * bw;
    return {
      bulbs, lumens, area, actual, watts,
      chart: {
        type: 'bar',
        title: 'Lumens needed vs lumens from your bulbs',
        categories: ['Needed', 'From bulbs'],
        series: [{ name: 'Lumens', values: [Math.round(lumens), Math.round(actual)] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${lft.toFixed(1)} ft × ${wft.toFixed(1)} ft = ${area.toFixed(1)} sq ft`,
        `Lumens needed = ${area.toFixed(1)} × ${per} = ${Math.round(lumens).toLocaleString('en-US')} lm`,
        `Bulbs = ${Math.round(lumens).toLocaleString('en-US')} ÷ ${bl} = ${(lumens / bl).toFixed(2)}, rounded up to ${bulbs}`,
        `Power = ${bulbs} × ${bw} W = ${watts.toFixed(1)} W, giving ${actual.toLocaleString('en-US')} lm`,
      ],
    };
  },
  content: {
    formula: ['Area (sq ft) = length × width', 'Lumens needed = area × lumens per square foot', 'Bulbs = lumens needed ÷ lumens per bulb, rounded up', 'Total watts = bulbs × watts per bulb'],
    body: [
      'Lumens measure how much visible light a bulb puts out, and watts measure how much power it draws. To light a room you need enough lumens for its size and use. A common rule of thumb multiplies the floor area in square feet by a number of lumens per square foot, then divides by what one bulb gives.',
      'Take a 12 by 14 foot room, which is 168 square feet. At 20 lumens per square foot it needs 3,360 lumens. With 800 lumen bulbs that is 4.2, so you buy 5 bulbs. At 9 W each they draw 45 W in total and give 4,000 lumens.',
      'The lumens per square foot figure is a rule of thumb, and you can change it. Kitchens, desks and workshops usually want more, and bedrooms or lounges that rely on lamps can want less. Dimmers, daylight, wall colour and fixture type all change how bright a room feels, and this page cites no official standard. Treat the answer as a starting point, then adjust.',
    ],
    faq: [
      { q: 'How many lumens do I need for a 12 by 14 foot room?', a: 'At the default 20 lumens per square foot, 168 square feet needs 3,360 lumens. With 800 lumen bulbs that is 5 bulbs, giving 4,000 lumens in total.' },
      { q: 'How many bulbs is that for a 10 by 10 foot room at 30 lumens per square foot?', a: '100 square feet at 30 lumens is 3,000 lumens. With 1,100 lumen bulbs that is 2.73, so 3 bulbs.' },
      { q: 'Is 20 lumens per square foot correct?', a: 'It is only a rule of thumb, not a standard. Change it to suit the room: busy task areas like kitchens and desks usually get a higher figure, bedrooms a lower one.' },
      { q: 'Why do you round the bulb count up?', a: 'You cannot buy part of a bulb, so the count is always rounded up to the next whole bulb. That is why the lumens from your bulbs are a little above the lumens needed.' },
      { q: 'Does the watt figure matter?', a: 'It only tells you the power draw, which sets running cost. Use the real watts printed on the package. For the cost, try the electricity cost calculator.' },
    ],
  },
  related: ['electricity-cost', 'energy-upgrade-payback', 'tree-light-strands'],
  examples: [
    { values: { length: 12 * M_PER_FT, width: 14 * M_PER_FT, lmsf: 20, bulbLm: 800, bulbW: 9 }, expect: { area: 168, lumens: 3360, bulbs: 5, watts: 45, actual: 4000 }, tolerance: 1e-6 },
    { values: { length: 10 * M_PER_FT, width: 10 * M_PER_FT, lmsf: 30, bulbLm: 1100, bulbW: 12 }, expect: { area: 100, lumens: 3000, bulbs: 3, watts: 36, actual: 3300 }, tolerance: 1e-6 },
  ],
});
