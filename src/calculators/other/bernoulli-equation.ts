import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const G = 9.80665;
// Density at about 15 to 20 °C, kg/m³
const RHO: Record<string, number> = { water: 998.2, air: 1.225 };

export default defineCalculator({
  slug: 'bernoulli-equation',
  title: 'Bernoulli Equation Calculator',
  category: 'other',
  description: 'Find the pressure at a second point in a flowing fluid from its speed and height change using Bernoulli\'s equation, for water or air, in pascals and kPa.',
  keywords: ['bernoulli equation calculator', 'bernoulli principle pressure', 'pressure from velocity and height', 'fluid pressure change', 'venturi pressure'],
  updated: '2026-12-06',
  inputs: [
    { id: 'fluid', label: 'Fluid', type: 'select', segmented: true, default: 'water', options: [{ value: 'water', label: 'Water' }, { value: 'air', label: 'Air' }], info: 'Sets the density: 998.2 kg/m³ for water (20 °C) and 1.225 kg/m³ for air (sea level, 15 °C).' },
    { id: 'p1', label: 'Pressure at point 1', type: 'number', default: 300, min: 0, max: 100000, step: 1, suffix: 'kPa', info: 'Pressure at the first point, in kilopascals.' },
    { id: 'v1', label: 'Speed at point 1', type: 'number', default: 2, min: 0, max: 1000, step: 0.5, suffix: 'm/s', info: 'Fluid speed at point 1.' },
    { id: 'h1', label: 'Height of point 1', type: 'number', default: 0, min: -10000, max: 10000, step: 0.5, suffix: 'm', info: 'Height above any reference level you choose.' },
    { id: 'v2', label: 'Speed at point 2', type: 'number', default: 6, min: 0, max: 1000, step: 0.5, suffix: 'm/s', info: 'Fluid speed at point 2.' },
    { id: 'h2', label: 'Height of point 2', type: 'number', default: 5, min: -10000, max: 10000, step: 0.5, suffix: 'm', info: 'Height of point 2 above the same reference level.' },
  ],
  outputs: [
    { id: 'p2', label: 'Pressure at point 2', format: 'number', precision: 2, suffix: ' kPa', primary: true, info: 'P2 = P1 + ½ρ(v1² − v2²) + ρg(h1 − h2).' },
    { id: 'dp', label: 'Change in pressure', format: 'number', precision: 2, suffix: ' kPa', info: 'P2 minus P1. Negative means pressure drops.' },
    { id: 'pa', label: 'Pressure at point 2', format: 'number', precision: 0, suffix: ' Pa', info: 'The same pressure in pascals.' },
  ],
  compute: (x) => {
    const p1 = num(x.p1), v1 = num(x.v1), h1 = num(x.h1), v2 = num(x.v2), h2 = num(x.h2);
    if (p1 === null || v1 === null || h1 === null || v2 === null || h2 === null) return { p2: null };
    if (p1 < 0 || v1 < 0 || v2 < 0) return { p2: null, error: 'Pressure and speeds must be 0 or more.' };
    const fluid = String(x.fluid) in RHO ? String(x.fluid) : 'water';
    const rho = RHO[fluid];
    const kin = 0.5 * rho * (v1 * v1 - v2 * v2);
    const grav = rho * G * (h1 - h2);
    const p2 = p1 * 1000 + kin + grav;
    const dp = p2 - p1 * 1000;
    if (p2 < 0) {
      return { p2: null, error: `The result is ${fmt(p2 / 1000, 1)} kPa, below zero. Real liquid would cavitate first, so these inputs are not physical.` };
    }
    const xs: number[] = [];
    const ys: number[] = [];
    const top = Math.max(v2, v1, 1) * 1.5;
    for (let k = 0; k <= 6; k++) {
      const s = (top * k) / 6;
      xs.push(Math.round(s * 10) / 10);
      ys.push((p1 * 1000 + 0.5 * rho * (v1 * v1 - s * s) + grav) / 1000);
    }
    return {
      p2: p2 / 1000, dp: dp / 1000, pa: p2,
      chart: {
        type: 'line' as const,
        title: 'Pressure at point 2 by speed there',
        x: xs, xLabel: 'Speed at point 2 (m/s)',
        yLabel: 'kPa',
        series: [{ name: 'P2', values: ys }],
      },
      note: 'Assumes steady, frictionless, incompressible flow along one streamline. Real pipes lose extra pressure to friction.',
      steps: [
        `ρ = ${fmt(rho, 1)} kg/m³`,
        `Speed term = ½ × ${fmt(rho, 1)} × (${fmt(v1, 2)}² − ${fmt(v2, 2)}²) = ${fmt(kin, 1)} Pa`,
        `Height term = ${fmt(rho, 1)} × 9.80665 × (${fmt(h1, 2)} − ${fmt(h2, 2)}) = ${fmt(grav, 1)} Pa`,
        `P2 = ${fmt(p1 * 1000, 0)} + ${fmt(kin, 1)} + ${fmt(grav, 1)} = ${fmt(p2, 1)} Pa`,
      ],
    };
  },
  content: {
    formula: [
      'P1 + ½ρv1² + ρg·h1 = P2 + ½ρv2² + ρg·h2',
      'P2 = P1 + ½ρ(v1² − v2²) + ρg(h1 − h2)',
      'P: pressure (Pa), ρ: density (kg/m³), v: speed (m/s), g = 9.80665 m/s², h: height (m)',
    ],
    body: [
      'Bernoulli\'s equation says that along a flowing fluid the sum of pressure, kinetic energy and gravitational energy per volume stays the same. Speed up the fluid or lift it higher and the pressure has to fall.',
      'Use it for a venturi or narrowing pipe, water rising to an upper floor, or a pitot tube. It ignores friction and compressibility, so treat the answer as an ideal value. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What pressure results from the default inputs?', a: 'Water at 300 kPa, 2 m/s and 0 m, moving to 6 m/s at 5 m up: P2 = 300,000 − 15,971 − 48,945 ≈ 235,084 Pa, or 235.08 kPa.' },
      { q: 'Why does pressure drop when the fluid speeds up?', a: 'The total energy per volume is fixed, so more kinetic energy leaves less for pressure.' },
      { q: 'Does it include pipe friction?', a: 'No. Real pipes lose extra pressure to friction, so the real P2 is lower than this ideal value.' },
      { q: 'Can I use it for air?', a: 'Yes at low speed, below about Mach 0.3 (roughly 100 m/s). Above that, compressibility matters.' },
    ],
    sources: [{ label: 'Wikipedia, Bernoulli\'s principle', url: 'https://en.wikipedia.org/wiki/Bernoulli%27s_principle' }],
  },
  related: ['dynamic-pressure', 'pipe-flow-rate', 'tank-drain-torricelli', 'rocket-equation'],
  examples: [
    // 300000 + 0.5*998.2*(4-36) + 998.2*9.80665*(-5) = 235083.81 Pa
    { values: { fluid: 'water', p1: 300, v1: 2, h1: 0, v2: 6, h2: 5 }, expect: { p2: 235.08381, dp: -64.91619, pa: 235084 }, tolerance: 1e-3 },
    // 101325 + 0.5*1.225*(100-1600) = 100406.25 Pa
    { values: { fluid: 'air', p1: 101.325, v1: 10, h1: 0, v2: 40, h2: 0 }, expect: { p2: 100.40625 }, tolerance: 1e-3 },
    // identical points: unchanged
    { values: { fluid: 'water', p1: 200, v1: 3, h1: 0, v2: 3, h2: 0 }, expect: { p2: 200, dp: 0 }, tolerance: 1e-3 },
  ],
});
