import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

// Metres per unit of length.
const UNITS: Record<string, { label: string; m: number }> = {
  mm: { label: 'mm', m: 0.001 },
  cm: { label: 'cm', m: 0.01 },
  in: { label: 'in', m: 0.0254 },
  m: { label: 'm', m: 1 },
};

export default defineCalculator({
  slug: 'hydraulic-force',
  title: 'Hydraulic Press Force Calculator (Pascal)',
  category: 'other',
  description: 'Work out the output force, pressure and force multiplication of a hydraulic press or jack from the input force and the two piston diameters.',
  metaDescription: 'Hydraulic force calculator using Pascal\'s law: enter input force and both piston diameters to get output force, pressure, multiplication and output stroke.',
  updated: '2026-11-29',
  keywords: ['hydraulic force calculator', 'hydraulic press calculator', 'pascal law calculator', 'hydraulic jack force', 'force multiplication', 'piston area ratio'],
  inputs: [
    { id: 'f1', label: 'Input force (N)', type: 'number', default: 200, min: 0, step: 10, info: 'Force you push on the small piston, in newtons. A 20 kg weight pressing down is about 196 N.' },
    { id: 'unit', label: 'Diameter unit', type: 'select', segmented: true, default: 'cm', options: [
      { value: 'mm', label: 'mm' },
      { value: 'cm', label: 'cm' },
      { value: 'in', label: 'in' },
    ], info: 'Unit used for both piston diameters and the stroke.' },
    { id: 'd1', label: 'Input piston diameter', type: 'number', default: 2, min: 0, step: 0.1, info: 'Diameter of the small piston you push, in the unit chosen above. Must be above 0.' },
    { id: 'd2', label: 'Output piston diameter', type: 'number', default: 10, min: 0, step: 0.1, info: 'Diameter of the large piston that lifts or presses, in the same unit. Must be above 0.' },
    { id: 'stroke', label: 'Input stroke (optional)', type: 'number', optional: true, min: 0, step: 0.5, placeholder: 'Optional', info: 'Optional. How far the input piston moves, in the same unit as the diameters, to find how far the output piston moves.' },
  ],
  outputs: [
    { id: 'f2', label: 'Output force (N)', format: 'number', precision: 2, primary: true, info: 'Force the large piston can exert: input force × (output diameter ÷ input diameter)².' },
    { id: 'ratio', label: 'Force multiplication', format: 'number', precision: 3, suffix: '×', info: 'Output force divided by input force, equal to the ratio of the piston areas.' },
    { id: 'pressure', label: 'Fluid pressure (Pa)', format: 'number', precision: 0, info: 'Input force divided by the input piston area. Pascal\'s law says it is the same throughout the fluid.' },
    { id: 'out', label: 'Output stroke', format: 'number', precision: 4, info: 'How far the output piston moves for the input stroke you entered, in the same unit. It shrinks by the same factor the force grows.' },
  ],
  compute: (x) => {
    const f1 = num(x.f1), d1 = num(x.d1), d2 = num(x.d2);
    const key = typeof x.unit === 'string' && UNITS[x.unit] ? x.unit : 'cm';
    const u = UNITS[key];
    const s = num(x.stroke);
    if (f1 === null || d1 === null || d2 === null) return { f2: null };
    if (f1 < 0) return { f2: null, error: 'Input force cannot be negative.' };
    if (d1 <= 0) return { f2: null, error: 'Enter an input piston diameter above 0.' };
    if (d2 <= 0) return { f2: null, error: 'Enter an output piston diameter above 0.' };
    if (s !== null && s < 0) return { f2: null, error: 'Stroke cannot be negative.' };
    const ratio = (d2 / d1) ** 2;
    const f2 = f1 * ratio;
    const a1 = Math.PI * ((d1 * u.m) / 2) ** 2;
    const pressure = f1 / a1;
    const steps = [
      `Area ratio = (${fmt(d2)} ÷ ${fmt(d1)})² = ${fmt(ratio, 6)}`,
      `Output force = ${fmt(f1)} × ${fmt(ratio, 6)} = ${fmt(f2, 7)} N`,
      `Input area = π × (${fmt(d1 * u.m, 6)} ÷ 2)² = ${fmt(a1, 6)} m²`,
      `Pressure = ${fmt(f1)} ÷ ${fmt(a1, 6)} = ${fmt(pressure, 7)} Pa`,
    ];
    const out: Record<string, unknown> = {};
    if (s !== null) {
      const o = s / ratio;
      out.out = o;
      steps.push(`Output stroke = ${fmt(s)} ÷ ${fmt(ratio, 6)} = ${fmt(o, 5)} ${u.label}`);
    }
    return {
      f2,
      ratio,
      pressure,
      ...out,
      tone: 'ok',
      badge: `${fmt(ratio, 4)}× force multiplication`,
      chart: {
        type: 'bar',
        title: 'Input force against output force (N)',
        categories: ['Input piston', 'Output piston'],
        series: [{ name: 'Force', values: [f1, f2] }],
        highlight: 1,
      },
      steps,
      note: `You gain force but not energy: the output piston moves ${fmt(ratio, 4)} times less than the input piston. Friction, fluid compression and seal losses are ignored.`,
    };
  },
  content: {
    formula: ['A = π × (d ÷ 2)²', 'Pressure = F₁ ÷ A₁', 'F₂ = pressure × A₂ = F₁ × (d₂ ÷ d₁)²', 'Output stroke = input stroke × A₁ ÷ A₂'],
    body: [
      'A hydraulic press or jack works on Pascal\'s law: pressure applied to an enclosed fluid is passed on equally in every direction. A small force on a small piston creates a pressure, and that same pressure acting on a large piston gives a much bigger force.',
      'Push with 200 N on a 2 cm piston that drives a 10 cm piston. The area ratio is (10 ÷ 2)² = 25, so the output force is 200 × 25 = 5,000 N. The fluid pressure is 200 ÷ (π × 0.01²) = 636,620 Pa.',
      'Nothing is free. Energy in equals energy out, so the output piston moves 25 times less than the input piston. A 10 cm push of the small piston raises the load only 10 ÷ 25 = 0.4 cm, which is why a jack needs many pumps.',
      'Because only the diameter ratio matters for the force, you can use any length unit as long as both diameters share it.',
    ],
    faq: [
      { q: 'How do you calculate hydraulic force?', a: 'Multiply the input force by the square of the diameter ratio: F₂ = F₁ × (d₂ ÷ d₁)². With 200 N and diameters of 2 cm and 10 cm that is 200 × 25 = 5,000 N.' },
      { q: 'What is the pressure in the fluid?', a: 'Input force divided by the input piston area. For 200 N on a 2 cm piston, 200 ÷ (π × 0.01²) is about 636,620 Pa.' },
      { q: 'How far does the output piston move?', a: 'The input stroke divided by the area ratio. A 10 cm input stroke with a ratio of 25 moves the output 0.4 cm.' },
      { q: 'Does a hydraulic press create free energy?', a: 'No. Force is multiplied but distance is divided by the same factor, so work in equals work out, apart from friction losses.' },
      { q: 'Can I use inches instead of centimetres?', a: 'Yes. Pick a unit and enter both diameters in it. The force ratio is the same, and the pressure is converted to pascals for you.' },
    ],
    sources: [],
  },
  related: ['pressure-converter', 'work-and-power', 'kinetic-energy'],
  examples: [
    // ratio (10/2)^2 = 25; F2 = 200*25 = 5000; pressure = 200/(pi*0.01^2) = 636619.77; stroke 10/25 = 0.4
    { values: { f1: 200, unit: 'cm', d1: 2, d2: 10, stroke: 10 }, expect: { f2: 5000, ratio: 25, pressure: 636619.7724, out: 0.4 }, tolerance: 0.000001 },
    // 1 in -> 3 in: ratio 9; F2 = 900; pressure = 100/(pi*0.0127^2) = 197352.52
    { values: { f1: 100, unit: 'in', d1: 1, d2: 3 }, expect: { f2: 900, ratio: 9, pressure: 197352.524 }, tolerance: 0.000001 },
  ],
});
