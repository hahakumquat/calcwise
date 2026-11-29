import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G0 = 9.80665;

export default defineCalculator({
  slug: 'centripetal-force',
  title: 'Centripetal Force and Acceleration Calculator',
  category: 'math',
  description: 'Find centripetal acceleration, force and g-force for an object moving in a circle, from its mass, radius and either speed or rotations per second.',
  metaDescription: 'Centripetal force calculator: a = v²/r and F = m a. Enter mass, radius and speed or rotations per second to get acceleration, force and g-force.',
  updated: '2026-11-29',
  keywords: ['centripetal force calculator', 'centripetal acceleration calculator', 'circular motion calculator', 'a = v^2/r', 'centripetal force formula', 'g force in a turn'],
  inputs: [
    { id: 'mode', label: 'What do you know?', type: 'select', segmented: true, default: 'speed', options: [
      { value: 'speed', label: 'Speed' },
      { value: 'rotation', label: 'Rotations' },
    ], info: 'Pick Speed if you know how fast the object moves along the circle. Pick Rotations if you know how many laps it makes per second.' },
    { id: 'mass', label: 'Mass (kg)', type: 'number', default: 1000, min: 0, step: 1, info: 'Mass of the object moving in the circle, in kilograms.' },
    { id: 'v', label: 'Speed (m/s)', type: 'number', default: 20, min: 0, step: 0.5, showWhen: { input: 'mode', is: 'speed' }, info: 'Speed along the circular path, in metres per second. 20 m/s is 72 km/h.' },
    { id: 'f', label: 'Rotations per second', type: 'number', default: 2, min: 0, step: 0.1, showWhen: { input: 'mode', is: 'rotation' }, info: 'How many full circles per second. 60 rpm is 1 rotation per second.' },
    { id: 'r', label: 'Radius (m)', type: 'number', default: 50, min: 0, step: 0.5, info: 'Radius of the circle, in metres. Must be above 0.' },
  ],
  outputs: [
    { id: 'force', label: 'Centripetal force (N)', format: 'number', precision: 4, primary: true, info: 'F = m × a, the inward force needed to keep the object on the circle, in newtons.' },
    { id: 'accel', label: 'Centripetal acceleration (m/s²)', format: 'number', precision: 4, info: 'a = v² ÷ r, directed toward the centre.' },
    { id: 'g', label: 'Acceleration in g', format: 'number', precision: 4, info: 'The acceleration divided by standard gravity, 9.80665 m/s².' },
    { id: 'speed', label: 'Speed (m/s)', format: 'number', precision: 4, info: 'Speed along the circle. In rotations mode it is v = 2π × r × f.' },
  ],
  compute: (x) => {
    const rot = x.mode === 'rotation';
    const m = num(x.mass), r = num(x.r);
    const f = rot ? num(x.f) : null;
    const vIn = rot ? null : num(x.v);
    if (m === null || r === null || (rot ? f === null : vIn === null)) return { force: null };
    if (m <= 0) return { force: null, error: 'Enter a mass above 0.' };
    if (r <= 0) return { force: null, error: 'Enter a radius above 0.' };
    if ((rot ? f! : vIn!) < 0) return { force: null, error: 'Speed and rotations cannot be negative.' };
    const v = rot ? 2 * Math.PI * r * f! : vIn!;
    const a = (v * v) / r;
    const force = m * a;
    const steps: string[] = [];
    if (rot) steps.push(`v = 2π × ${fmt(r)} × ${fmt(f!)} = ${fmt(v, 6)} m/s`);
    steps.push(
      `a = v² ÷ r = ${fmt(v, 6)}² ÷ ${fmt(r)} = ${fmt(a, 6)} m/s²`,
      `F = m × a = ${fmt(m)} × ${fmt(a, 6)} = ${fmt(force, 6)} N`,
      `g-force = ${fmt(a, 6)} ÷ ${G0} = ${fmt(a / G0, 5)} g`,
    );
    const mults = [0.5, 0.75, 1, 1.25, 1.5, 2];
    const vs = mults.map((k) => v * k);
    const chart = v > 0
      ? {
          type: 'line' as const,
          title: 'Centripetal force at other speeds (N)',
          x: vs.map((s) => +s.toFixed(3)),
          xLabel: 'Speed (m/s)',
          yLabel: 'Force (N)',
          series: [{ name: 'Force', values: vs.map((s) => (m * s * s) / r) }],
        }
      : undefined;
    return {
      force,
      accel: a,
      g: a / G0,
      speed: v,
      tone: 'ok',
      badge: `${fmt(a / G0, 3)} g toward the centre`,
      chart,
      steps,
      note: 'Force grows with the square of speed: doubling the speed needs four times the force. Gravity, banking and friction are not modelled.',
    };
  },
  content: {
    formula: ['a = v² ÷ r', 'F = m × a = m v² ÷ r', 'v = 2π × r × f', 'g-force = a ÷ 9.80665'],
    body: [
      'An object moving in a circle at constant speed is always changing direction, so it is always accelerating toward the centre. That acceleration is v² ÷ r. The inward force that causes it, such as tyre friction on a bend, a string, or gravity on a satellite, is the mass times that acceleration.',
      'A 1,000 kg car taking a 50 m radius bend at 20 m/s has a = 400 ÷ 50 = 8 m/s², about 0.82 g, so the tyres must supply 8,000 N. For a 5 kg mass swung on a 0.5 m radius at 2 rotations per second, v = 2π × 0.5 × 2 = 6.2832 m/s, a = 78.96 m/s² and F = 394.78 N.',
      'Centripetal force is not a separate kind of force. It is the name for whatever force points toward the centre. The outward push you feel in a turn is your body resisting the change of direction, not a real outward force.',
    ],
    faq: [
      { q: 'What is the formula for centripetal force?', a: 'F = m × v² ÷ r, where m is mass in kg, v is speed in m/s and r is radius in metres. The result is in newtons.' },
      { q: 'How do I find centripetal acceleration?', a: 'Divide the speed squared by the radius. At 20 m/s on a 50 m radius, a = 400 ÷ 50 = 8 m/s².' },
      { q: 'What if I only know rotations per second?', a: 'Switch to Rotations. The speed is v = 2π × r × f. At 0.5 m radius and 2 rotations per second that is 6.2832 m/s, giving about 394.78 N for a 5 kg mass.' },
      { q: 'What happens if I double the speed?', a: 'The force becomes four times larger, because speed is squared. Halving the radius doubles the force.' },
      { q: 'How many g is 8 m/s²?', a: 'Divide by 9.80665 to get about 0.816 g.' },
    ],
    sources: [],
  },
  related: ['kinetic-energy', 'pendulum-period', 'momentum-impulse'],
  examples: [
    // a = 20^2/50 = 8; F = 1000*8 = 8000; g = 8/9.80665 = 0.815773
    { values: { mode: 'speed', mass: 1000, v: 20, r: 50 }, expect: { accel: 8, force: 8000, g: 0.815773, speed: 20 }, tolerance: 0.00001 },
    // v = 2*pi*0.5*2 = 6.283185; a = 39.478418/0.5 = 78.956835; F = 5*a = 394.784176
    { values: { mode: 'rotation', mass: 5, f: 2, r: 0.5 }, expect: { speed: 6.283185, accel: 78.956835, force: 394.784176 }, tolerance: 0.00001 },
  ],
});
