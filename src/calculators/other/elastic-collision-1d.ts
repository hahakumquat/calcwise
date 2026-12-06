import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'elastic-collision-1d',
  title: 'Elastic Collision Calculator (1D)',
  category: 'other',
  description: 'Find the final velocities of two masses after a perfectly elastic head-on collision in one dimension, with momentum and kinetic energy checked before and after.',
  keywords: ['elastic collision calculator', '1d collision calculator', 'final velocity after collision', 'conservation of momentum calculator', 'two body collision'],
  updated: '2026-12-06',
  inputs: [
    { id: 'm1', label: 'Mass 1', type: 'number', default: 2, min: 0.0001, max: 1e9, step: 0.1, suffix: 'kg', info: 'Mass of the first object.' },
    { id: 'v1', label: 'Velocity 1', type: 'number', default: 5, min: -1e6, max: 1e6, step: 0.1, suffix: 'm/s', info: 'Positive means moving right. Negative means moving left.' },
    { id: 'm2', label: 'Mass 2', type: 'number', default: 3, min: 0.0001, max: 1e9, step: 0.1, suffix: 'kg', info: 'Mass of the second object.' },
    { id: 'v2', label: 'Velocity 2', type: 'number', default: -1, min: -1e6, max: 1e6, step: 0.1, suffix: 'm/s', info: 'Use the same sign convention as velocity 1.' },
  ],
  outputs: [
    { id: 'u1', label: 'Final velocity 1', format: 'number', precision: 3, suffix: ' m/s', primary: true, info: 'u1 = ((m1 − m2)v1 + 2·m2·v2) / (m1 + m2).' },
    { id: 'u2', label: 'Final velocity 2', format: 'number', precision: 3, suffix: ' m/s', info: 'u2 = ((m2 − m1)v2 + 2·m1·v1) / (m1 + m2).' },
    { id: 'p', label: 'Total momentum (before and after)', format: 'number', precision: 3, suffix: ' kg·m/s', info: 'Momentum is conserved, so this is the same before and after.' },
    { id: 'ke', label: 'Total kinetic energy (before and after)', format: 'number', precision: 3, suffix: ' J', info: 'Kinetic energy is conserved in a perfectly elastic collision.' },
    { id: 'vc', label: 'Final speed if they stick together', format: 'number', precision: 3, suffix: ' m/s', info: 'For comparison: a perfectly inelastic collision, (m1v1 + m2v2) / (m1 + m2).' },
  ],
  compute: (x) => {
    const m1 = num(x.m1), v1 = num(x.v1), m2 = num(x.m2), v2 = num(x.v2);
    if (m1 === null || v1 === null || m2 === null || v2 === null) return { u1: null };
    if (m1 <= 0 || m2 <= 0) return { u1: null, error: 'Both masses must be above 0.' };
    const M = m1 + m2;
    const u1 = ((m1 - m2) * v1 + 2 * m2 * v2) / M;
    const u2 = ((m2 - m1) * v2 + 2 * m1 * v1) / M;
    const p = m1 * v1 + m2 * v2;
    const ke = 0.5 * m1 * v1 * v1 + 0.5 * m2 * v2 * v2;
    const vc = p / M;
    return {
      u1, u2, p, ke, vc,
      chart: {
        type: 'bar' as const,
        title: 'Velocity before and after',
        categories: ['Mass 1', 'Mass 2'],
        format: { format: 'number' as const, suffix: ' m/s' },
        series: [{ name: 'Before', values: [v1, v2] }, { name: 'After', values: [u1, u2] }],
      },
      note: 'Perfectly elastic and one-dimensional: no energy is lost to heat or sound. Real collisions lose some energy, so treat this as the ideal case.',
      steps: [
        `u1 = ((${fmt(m1)} − ${fmt(m2)}) × ${fmt(v1)} + 2 × ${fmt(m2)} × ${fmt(v2)}) / ${fmt(M)} = ${fmt(u1, 3)} m/s`,
        `u2 = ((${fmt(m2)} − ${fmt(m1)}) × ${fmt(v2)} + 2 × ${fmt(m1)} × ${fmt(v1)}) / ${fmt(M)} = ${fmt(u2, 3)} m/s`,
      ],
    };
  },
  content: {
    formula: [
      'u1 = ((m1 − m2)·v1 + 2·m2·v2) / (m1 + m2)',
      'u2 = ((m2 − m1)·v2 + 2·m1·v1) / (m1 + m2)',
      'm: mass, v: velocity before, u: velocity after. Both momentum and kinetic energy are conserved.',
    ],
    body: [
      'In a perfectly elastic collision two objects bounce off each other and no kinetic energy is lost. Combining conservation of momentum with conservation of energy gives the two final velocities directly.',
      'Use negative velocities for motion to the left. Equal masses swap velocities, and a light object hitting a heavy one bounces back. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What are the final velocities for 2 kg at 5 m/s hitting 3 kg at −1 m/s?', a: 'u1 = (−5 − 6) / 5 = −2.2 m/s and u2 = (−1 + 20) / 5 = 3.8 m/s. Momentum is 7.0 kg·m/s and kinetic energy 26.5 J before and after.' },
      { q: 'What happens when the masses are equal?', a: 'They exchange velocities: object 1 leaves with v2 and object 2 leaves with v1.' },
      { q: 'How is this different from an inelastic collision?', a: 'In an inelastic collision some kinetic energy becomes heat or deformation. If the objects stick together the final speed is (m1v1 + m2v2) / (m1 + m2), shown as a comparison.' },
      { q: 'Does it work for 2D collisions?', a: 'No. It covers head-on collisions along one line only.' },
    ],
    sources: [{ label: 'Wikipedia, Elastic collision', url: 'https://en.wikipedia.org/wiki/Elastic_collision' }],
  },
  related: ['momentum-impulse', 'kinetic-energy', 'work-and-power'],
  examples: [
    // u1=(-5-6)/5=-2.2; u2=(-1+20)/5=3.8; p=10-3=7; KE=25+1.5=26.5; vc=7/5=1.4
    { values: { m1: 2, v1: 5, m2: 3, v2: -1 }, expect: { u1: -2.2, u2: 3.8, p: 7, ke: 26.5, vc: 1.4 }, tolerance: 1e-3 },
    // equal masses swap: 1 kg at 4, 1 kg at 0 -> u1=0, u2=4
    { values: { m1: 1, v1: 4, m2: 1, v2: 0 }, expect: { u1: 0, u2: 4 }, tolerance: 1e-3 },
  ],
});
