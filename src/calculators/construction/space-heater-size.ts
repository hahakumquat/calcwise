import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const FACTORS: Record<string, number> = { poor: 1.25, average: 1.0, good: 0.8 };

export default defineCalculator({
  slug: 'space-heater-size',
  title: 'Space Heater Size Calculator: Watts, BTU',
  category: 'construction',
  description: 'What size space heater for a room: enter length, width, ceiling height and insulation to get watts, BTU per hour and how many 1,500 W heaters to use.',
  keywords: ['what size heater for a 200 sq ft room', 'space heater size calculator', 'watts per square foot heater', 'space heater btu calculator', 'how many watts to heat a room', '1500 watt heater room size'],
  updated: '2026-11-29',
  inputs: [
    { id: 'length', label: 'Room length', type: 'number', default: 15, min: 0, step: 0.5, suffix: 'ft', info: 'Longest side of the room.' },
    { id: 'width', label: 'Room width', type: 'number', default: 12, min: 0, step: 0.5, suffix: 'ft', info: 'Shortest side of the room.' },
    { id: 'ceiling', label: 'Ceiling height', type: 'number', default: 9, min: 1, step: 0.5, suffix: 'ft', info: 'Standard ceilings are 8 ft.' },
    {
      id: 'insulation', label: 'Insulation (rule of thumb)', type: 'select', default: 'average',
      options: [{ value: 'poor', label: 'Poor (x1.25)' }, { value: 'average', label: 'Average (x1.0)' }, { value: 'good', label: 'Good (x0.8)' }],
      info: 'Poor means drafty windows or an uninsulated wall. Good means a well sealed, well insulated room. This is a rule of thumb.',
    },
  ],
  outputs: [
    { id: 'watts', label: 'Heater power needed', format: 'number', precision: 0, suffix: 'W', primary: true, info: 'Area × 10 W × (ceiling ÷ 8) × insulation factor.' },
    { id: 'btu', label: 'Heat output', format: 'number', precision: 0, suffix: 'BTU/h', info: 'Watts × 3.412.' },
    { id: 'area', label: 'Room area', format: 'number', precision: 0, suffix: 'sq ft', info: 'Length × width.' },
    { id: 'exact', label: '1,500 W heaters (exact)', format: 'number', precision: 2, info: 'Watts ÷ 1,500.' },
    { id: 'heaters', label: '1,500 W heaters to use', format: 'integer', info: 'Watts ÷ 1,500, rounded up.' },
  ],
  compute: (v) => {
    const length = num(v.length);
    const width = num(v.width);
    const ceiling = num(v.ceiling);
    const factor = FACTORS[String(v.insulation)];
    if (length === null || width === null || ceiling === null || factor === undefined) return { watts: null };
    if (length < 0 || width < 0) return { watts: null, error: 'Room sizes cannot be negative.' };
    if (ceiling <= 0) return { watts: null, error: 'Enter a ceiling height above 0 ft.' };

    const area = length * width;
    const watts = area * 10 * (ceiling / 8) * factor;
    const btu = watts * 3.412;
    const exact = watts / 1500;
    const heaters = Math.ceil(exact - 1e-9);
    return {
      watts,
      btu,
      area,
      exact,
      heaters,
      tone: heaters > 1 ? 'warn' : 'good',
      badge: `${Math.round(watts).toLocaleString('en-US')} W`,
      chart: {
        type: 'bar',
        title: 'Power by insulation (W)',
        categories: ['Good', 'Average', 'Poor'],
        series: [{ name: 'Watts', values: [0.8, 1, 1.25].map((f) => area * 10 * (ceiling / 8) * f) }],
        format: { format: 'number', suffix: 'W' },
      },
      steps: [
        `Area = ${length} × ${width} = ${Math.round(area * 100) / 100} sq ft`,
        `Watts = ${Math.round(area * 100) / 100} × 10 × (${ceiling} ÷ 8) × ${factor} = ${Math.round(watts)} W`,
        `BTU/h = ${Math.round(watts)} × 3.412 = ${Math.round(btu)}`,
        `Heaters = ${Math.round(watts)} ÷ 1500 = ${Math.round(exact * 100) / 100}, rounded up to ${heaters}`,
      ],
      note: 'This is a rule of thumb for supplemental heat, not a whole-house heating load. A single 1,500 W heater is about the limit of a shared 15 A circuit, so do not run two on one circuit.',
    };
  },
  content: {
    formula: [
      'Watts = area × 10 × (ceiling ÷ 8) × insulation factor',
      'BTU per hour = watts × 3.412',
      'Heaters = ceil(watts ÷ 1,500)',
    ],
    body: [
      'A common rule of thumb is 10 watts per square foot for a room with 8 ft ceilings and average insulation. This calculator scales it for taller ceilings and for poor or good insulation.',
      'The insulation factors (1.25, 1.0 and 0.8) are rule-of-thumb values, not measured ones. Treat the result as supplemental heat for one room, not a full heating design.',
      'A 1,500 W heater draws about 12.5 A, which is close to the limit of a shared 15 A circuit. Check the circuit with the breaker load calculator, and see what running a heater costs with the personal heater cost and heating cost calculators.',
    ],
    faq: [
      { q: 'What size heater for a 12 x 15 room with 9 ft ceilings?', a: '180 sq ft × 10 × 9/8 is 2,025 W, or 6,909 BTU/h with average insulation. That is 1.35 heaters of 1,500 W, so use 2.' },
      { q: 'What if the room is poorly insulated?', a: 'The factor becomes 1.25, so the same room needs 2,531 W.' },
      { q: 'How many BTU is a watt?', a: 'One watt is 3.412 BTU per hour.' },
      { q: 'Can I plug two heaters into one circuit?', a: 'Usually not. One 1,500 W heater is about the limit of a shared 15 A circuit.' },
    ],
  },
  related: ['personal-heater-cost', 'heating-cost', 'circuit-breaker-load'],
  examples: [
    // 12 x 15 = 180; 180 x 10 x 9/8 = 2025 W; x 3.412 = 6909.3; /1500 = 1.35 -> 2.
    { values: { length: 15, width: 12, ceiling: 9, insulation: 'average' }, expect: { area: 180, watts: 2025, btu: 6909.3, exact: 1.35, heaters: 2 } },
    // poor: 2025 x 1.25 = 2531.25.
    { values: { length: 15, width: 12, ceiling: 9, insulation: 'poor' }, expect: { watts: 2531.25, heaters: 2 } },
  ],
});
