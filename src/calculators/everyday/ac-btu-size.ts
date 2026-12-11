import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const M_PER_FT = 0.3048;

// ENERGY STAR room air conditioner sizing chart: [largest area in sq ft, BTU/h].
const CHART: [number, number][] = [
  [150, 5000], [250, 6000], [300, 7000], [350, 8000], [400, 9000], [450, 10000], [550, 12000],
  [700, 14000], [1000, 18000], [1200, 21000], [1400, 23000], [1500, 24000], [2000, 30000], [2500, 34000],
];

const fmt = (n: number) => Math.round(n).toLocaleString('en-US');

export default defineCalculator({
  slug: 'ac-btu-size',
  title: 'Air Conditioner BTU Size Calculator',
  category: 'everyday',
  description: 'Find the right air conditioner size in BTU for a room from its floor area, sun exposure, number of people and whether it is a kitchen.',
  metaDescription: 'How many BTU does your room need? Enter room size, sun exposure, people and kitchen use to size a window or portable air conditioner. Free BTU calculator.',
  updated: '2026-12-11',
  keywords: ['ac btu calculator', 'what size air conditioner do i need', 'air conditioner size for room', 'btu per square foot', 'window air conditioner size', 'room ac sizing'],
  inputs: [
    { id: 'length', label: 'Room length', type: 'number', unit: 'length', units: ['ft', 'm'], defaultUnit: 'ft', default: 15, min: 0, info: 'The long side of the room you want to cool.' },
    { id: 'width', label: 'Room width', type: 'number', unit: 'length', units: ['ft', 'm'], defaultUnit: 'ft', default: 12, min: 0, info: 'The short side of the room. For an odd shape, use a rectangle with the same floor area.' },
    {
      id: 'sun', label: 'Sun exposure', type: 'select', default: 'normal',
      options: [
        { value: 'shaded', label: 'Heavily shaded' },
        { value: 'normal', label: 'Normal' },
        { value: 'sunny', label: 'Very sunny' },
      ],
      info: 'ENERGY STAR advises reducing capacity by 10% for a heavily shaded room and increasing it by 10% for a very sunny one.',
    },
    { id: 'people', label: 'People who usually use the room', type: 'number', default: 2, min: 1, step: 1, info: 'The chart assumes two people. Each extra person adds 600 BTU per hour.' },
    { id: 'kitchen', label: 'Room is a kitchen', type: 'select', default: 'no', options: [{ value: 'no', label: 'No' }, { value: 'yes', label: 'Yes' }], info: 'If the unit will cool a kitchen, add 4,000 BTU per hour for the heat from cooking.' },
  ],
  outputs: [
    { id: 'btu', label: 'Recommended capacity', format: 'number', precision: 0, suffix: 'BTU/h', primary: true, info: 'The chart value for your floor area, adjusted for sun, extra people and a kitchen.' },
    { id: 'base', label: 'Capacity for floor area alone', format: 'number', precision: 0, suffix: 'BTU/h', info: 'The ENERGY STAR chart value for your room size before any adjustments.' },
    { id: 'area', label: 'Floor area', format: 'number', precision: 1, suffix: 'sq ft', info: 'Length times width, in square feet.' },
    { id: 'tons', label: 'Cooling tons', format: 'number', precision: 2, suffix: 'tons', info: 'BTU per hour divided by 12,000. One ton of cooling is 12,000 BTU per hour.' },
    { id: 'perSqft', label: 'BTU per square foot', format: 'number', precision: 1, info: 'Recommended capacity divided by floor area. A handy check against the 20 BTU per sq ft rule of thumb.' },
  ],
  compute: (v) => {
    const l = num(v.length), w = num(v.width), p = num(v.people);
    if (l === null || w === null || p === null) return { btu: null };
    if (l <= 0 || w <= 0 || p < 1) return { btu: null, error: 'Room length, width and number of people must be above zero.' };
    const area = (l / M_PER_FT) * (w / M_PER_FT);
    const row = CHART.find(([max]) => area <= max);
    if (!row) return { btu: null, error: 'This chart stops at 2,500 sq ft. For larger spaces, ask an HVAC professional to run a load calculation.' };
    const base = row[1];
    const sunFactor = v.sun === 'shaded' ? 0.9 : v.sun === 'sunny' ? 1.1 : 1;
    const extraPeople = Math.max(0, Math.round(p) - 2);
    const kitchen = v.kitchen === 'yes' ? 4000 : 0;
    const btu = base * sunFactor + extraPeople * 600 + kitchen;
    const tons = btu / 12000;
    return {
      btu, base, area, tons, perSqft: btu / area,
      tone: 'ok',
      badge: `${fmt(btu)} BTU/h`,
      note: 'Look for a unit close to this size. Too small never cools the room, and too large cools fast, shuts off early and removes less humidity.',
      chart: {
        type: 'bar',
        title: 'Capacity: chart value vs recommended (BTU/h)',
        categories: ['Floor area only', 'Recommended'],
        series: [{ name: 'BTU/h', values: [base, Math.round(btu)] }],
        format: { format: 'number' },
      },
      steps: [
        `Area = ${(l / M_PER_FT).toFixed(1)} ft × ${(w / M_PER_FT).toFixed(1)} ft = ${area.toFixed(1)} sq ft, which the chart sizes at ${fmt(base)} BTU/h`,
        `Sun adjustment = ${fmt(base)} × ${sunFactor} = ${fmt(base * sunFactor)} BTU/h`,
        `People = ${extraPeople} extra × 600 = ${fmt(extraPeople * 600)} BTU/h; kitchen = ${fmt(kitchen)} BTU/h`,
        `Total = ${fmt(btu)} BTU/h = ${tons.toFixed(2)} tons`,
      ],
    };
  },
  content: {
    formula: ['Capacity = chart value for floor area × sun factor (0.9, 1.0 or 1.1) + 600 × people beyond 2 + 4,000 if kitchen', 'Tons = BTU per hour ÷ 12,000'],
    body: [
      'An air conditioner is rated in BTU per hour, the amount of heat it can remove. Pick one that is too small and it will run all day without reaching the temperature you set. Pick one that is too large and it cools the air quickly, shuts off, and leaves the room cool but clammy because it has not run long enough to remove moisture.',
      'This calculator uses the ENERGY STAR room air conditioner sizing chart, which matches floor area to capacity: a room of 150 to 250 square feet needs about 6,000 BTU per hour, and 400 to 450 square feet needs about 10,000. It then applies the usual adjustments: 10% less for a heavily shaded room, 10% more for a very sunny one, 600 BTU for each person beyond two, and 4,000 BTU if the room is a kitchen.',
      'Worked example with the default room: 15 ft by 12 ft is 180 sq ft, which falls in the 150 to 250 sq ft band, so the chart gives 6,000 BTU per hour. With normal sun, two people and no kitchen there are no adjustments, so you want about 6,000 BTU, or 0.5 tons.',
      'The chart suits a single closed room with an average ceiling height of about 8 feet. It does not replace a professional load calculation, which accounts for insulation, window area, ceiling height and climate. If the unit will cool open-plan spaces, add the connected area. To estimate what a unit will cost to run, use the window AC cost calculator.',
    ],
    faq: [
      { q: 'What size air conditioner do I need for a 180 square foot room?', a: 'A 180 sq ft room falls in the 150 to 250 sq ft band of the ENERGY STAR chart, which calls for 6,000 BTU per hour. With normal sun, two people and no kitchen, that is the answer.' },
      { q: 'How many BTU per square foot is that?', a: 'About 20 BTU per square foot is a common rule of thumb. The default 180 sq ft room works out to 6,000 ÷ 180 = 33.3 BTU per square foot because the chart bands are rounded up and small rooms get a minimum size.' },
      { q: 'How do extra people and a kitchen change the size?', a: 'Each person beyond two adds 600 BTU per hour, and a kitchen adds 4,000. For a 440 sq ft room (chart value 10,000), very sunny (+10% = 11,000), four people (+1,200) and a kitchen (+4,000), the total is 16,200 BTU per hour, or 1.35 tons.' },
      { q: 'What is a ton of air conditioning?', a: 'One ton of cooling is 12,000 BTU per hour. A 6,000 BTU window unit is half a ton.' },
      { q: 'Is it bad to buy an air conditioner that is too big?', a: 'Yes. An oversized unit short-cycles: it cools the air fast and switches off before it has removed much humidity, so the room feels damp and the unit wears faster.' },
    ],
    sources: [
      { label: 'ENERGY STAR: Room air conditioners, key product criteria and sizing', url: 'https://www.energystar.gov/products/room_air_conditioners' },
      { label: 'U.S. Department of Energy: Room air conditioners', url: 'https://www.energy.gov/energysaver/room-air-conditioners' },
    ],
  },
  related: ['window-ac-cost', 'electricity-cost', 'room-lumens-needed', 'heat-pump-vs-furnace-cost'],
  examples: [
    // 15 x 12 = 180 sq ft -> band 150-250 -> 6000 BTU; no adjustments; 6000/12000 = 0.5 tons; 6000/180 = 33.333
    { values: { length: 15 * M_PER_FT, width: 12 * M_PER_FT, sun: 'normal', people: 2, kitchen: 'no' }, expect: { area: 180, base: 6000, btu: 6000, tons: 0.5, perSqft: 33.3333 }, tolerance: 1e-3 },
    // 20 x 22 = 440 sq ft -> band 400-450 -> 10000; x1.1 = 11000; + 2 extra people x 600 = 1200; + 4000 kitchen = 16200; 16200/12000 = 1.35
    { values: { length: 20 * M_PER_FT, width: 22 * M_PER_FT, sun: 'sunny', people: 4, kitchen: 'yes' }, expect: { base: 10000, btu: 16200, tons: 1.35 }, tolerance: 1e-3 },
    // 20 x 20 = 400 sq ft is the top of the 350-400 band -> 9000; shaded x0.9 = 8100
    { values: { length: 20 * M_PER_FT, width: 20 * M_PER_FT, sun: 'shaded', people: 2, kitchen: 'no' }, expect: { base: 9000, btu: 8100 }, tolerance: 1e-3 },
  ],
});
