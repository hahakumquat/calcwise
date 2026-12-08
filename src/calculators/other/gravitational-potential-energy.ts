import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'gravitational-potential-energy',
  title: 'Gravitational Potential Energy Calculator',
  category: 'other',
  description: 'Calculate gravitational potential energy PE = m × g × h from mass and height, with the speed an object would reach if dropped from that height.',
  keywords: ['potential energy calculator', 'gravitational potential energy', 'pe = mgh', 'mgh calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'mass', label: 'Mass (m)', type: 'number', suffix: 'kg', default: 10, min: 0.0001, step: 0.5, info: 'The mass of the object.' },
    { id: 'height', label: 'Height (h)', type: 'number', suffix: 'm', default: 5, min: 0, step: 0.5, info: 'Height above your chosen zero level.' },
    { id: 'g', label: 'Gravity (g)', type: 'number', suffix: 'm/s²', default: 9.80665, min: 0.0001, step: 0.01, info: 'Earth standard is 9.80665. The Moon is about 1.62.' },
  ],
  outputs: [
    { id: 'pe', label: 'Potential energy', format: 'number', precision: 2, primary: true, suffix: 'J', info: 'PE = m × g × h in joules.' },
    { id: 'speed', label: 'Speed if dropped', format: 'number', precision: 2, suffix: 'm/s', info: 'v = √(2 × g × h), ignoring air resistance.' },
  ],
  compute: (x) => {
    const m = num(x.mass), h = num(x.height), g = num(x.g);
    if (m === null || h === null || g === null) return { pe: null };
    if (m <= 0 || g <= 0) return { pe: null, error: 'Mass and gravity must be greater than zero.' };
    if (h < 0) return { pe: null, error: 'Height cannot be negative.' };
    const pe = m * g * h;
    const v = Math.sqrt(2 * g * h);
    return {
      pe,
      speed: v,
      chart: { type: 'bar', title: 'Potential energy at fractions of the height (J)', categories: ['25%', '50%', '75%', '100%'], series: [{ name: 'PE', values: [0.25, 0.5, 0.75, 1].map((f) => pe * f) }], format: { format: 'number' } },
      steps: [`PE = ${m} × ${g} × ${h} = ${pe.toFixed(2)} J`, `v = √(2 × ${g} × ${h}) = ${v.toFixed(2)} m/s`],
    };
  },
  content: {
    formula: ['PE = m × g × h', 'v = √(2 × g × h)'],
    body: [
      'Gravitational potential energy is the energy an object stores because of its height. Lift it twice as high and it stores twice as much.',
      'If the object falls with no air resistance, all of that energy turns into motion, which gives the speed shown. Only the height difference matters, not the path taken.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['A 10 kg object 5 m above the floor on Earth: PE = 10 × 9.80665 × 5 = 490.33 J. Dropped, it hits at √(2 × 9.80665 × 5) = 9.90 m/s.'] }],
    faq: [
      { q: 'What is the formula for gravitational potential energy?', a: 'PE = m × g × h: mass times gravitational acceleration times height.' },
      { q: 'What unit is potential energy in?', a: 'Joules. One joule is one kilogram metre squared per second squared.' },
      { q: 'Does the speed depend on mass?', a: 'No. Without air resistance a falling object reaches √(2gh) whatever its mass.' },
      { q: 'What value of g should I use?', a: 'Use 9.80665 m/s² for standard Earth gravity, or about 9.8 for quick work.' },
    ],
    sources: [{ label: 'BIPM SI Brochure: standard acceleration of gravity' }],
  },
  related: ['kinetic-energy', 'free-fall', 'work-and-power'],
  examples: [
    // 10*9.80665*5 = 490.3325; sqrt(2*9.80665*5)=9.9029
    { values: { mass: 10, height: 5, g: 9.80665 }, expect: { pe: 490.33, speed: 9.9 }, tolerance: 0.01 },
    // 2*10*3 = 60; v = sqrt(60)=7.746
    { values: { mass: 2, height: 3, g: 10 }, expect: { pe: 60, speed: 7.75 }, tolerance: 0.01 },
  ],
});
