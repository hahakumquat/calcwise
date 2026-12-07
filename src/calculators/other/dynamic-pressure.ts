import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Density at about 15 to 20 °C, kg/m³
const RHO: Record<string, number> = { air: 1.225, water: 998.2 };
const NAME: Record<string, string> = { air: 'air', water: 'water' };

export default defineCalculator({
  slug: 'dynamic-pressure',
  title: 'Dynamic Pressure Calculator',
  category: 'other',
  description: 'Find the dynamic pressure of moving air or water from its speed, in pascals and kilopascals, using q = ½ρv², the pressure a pitot tube reads.',
  keywords: ['dynamic pressure calculator', 'q = 1/2 rho v squared', 'pitot tube pressure', 'wind pressure on a surface', 'stagnation pressure'],
  updated: '2026-12-06',
  inputs: [
    { id: 'fluid', label: 'Fluid', type: 'select', segmented: true, default: 'air', options: [{ value: 'air', label: 'Air' }, { value: 'water', label: 'Water' }], info: 'Sets the density: 1.225 kg/m³ for air (sea level, 15 °C) and 998.2 kg/m³ for water (20 °C).' },
    { id: 'v', label: 'Speed', type: 'number', default: 30, min: 0, max: 1000, step: 1, suffix: 'm/s', info: 'Speed of the fluid relative to the surface or sensor. 30 m/s is 108 km/h.' },
  ],
  outputs: [
    { id: 'q', label: 'Dynamic pressure', format: 'number', precision: 1, suffix: ' Pa', primary: true, info: 'q = ½ × ρ × v².' },
    { id: 'kpa', label: 'In kilopascals', format: 'number', precision: 3, suffix: ' kPa', info: 'The same pressure in kilopascals, which is pascals divided by 1,000.' },
    { id: 'kmh', label: 'Speed in km/h', format: 'number', precision: 1, suffix: ' km/h', info: 'The same speed in kilometres per hour, which is metres per second times 3.6.' },
  ],
  compute: (x) => {
    const v = num(x.v);
    if (v === null) return { q: null };
    if (v < 0) return { q: null, error: 'Enter a speed of 0 or more.' };
    const fluid = String(x.fluid) in RHO ? String(x.fluid) : 'air';
    const rho = RHO[fluid];
    const q = 0.5 * rho * v * v;
    const top = Math.max(v, 10) * 2;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const s = (top * k) / 6;
      xs.push(Math.round(s * 10) / 10);
      ys.push(0.5 * rho * s * s);
    }
    return {
      q, kpa: q / 1000, kmh: v * 3.6,
      chart: {
        type: 'line' as const,
        title: 'Dynamic pressure by speed',
        x: xs, xLabel: 'Speed (m/s)',
        yLabel: 'Pa',
        series: [{ name: 'q', values: ys }],
      },
      note: fluid === 'air' && v > 100 ? 'Above about Mach 0.3 (roughly 100 m/s) air compresses and this formula starts to under-read the true stagnation pressure.' : 'Assumes an incompressible fluid, which is accurate for water and for air below about Mach 0.3.',
      steps: [
        `ρ for ${NAME[fluid]} = ${fmt(rho, 3)} kg/m³`,
        `q = ½ × ${fmt(rho, 3)} × ${fmt(v, 1)}² = ${fmt(q, 1)} Pa`,
      ],
    };
  },
  content: {
    formula: [
      'q = ½ × ρ × v²',
      'q: dynamic pressure (Pa), ρ: fluid density (kg/m³), v: speed (m/s)',
    ],
    body: [
      'Dynamic pressure is the pressure carried by a moving fluid: the push you would feel if it were brought to a stop against a surface. A pitot tube on an aircraft measures it, and engineers use it to estimate wind loads on signs and walls.',
      'Because speed is squared, doubling the speed makes the pressure four times larger. The calculator treats the fluid as incompressible with fixed densities for air and water. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the dynamic pressure of air at 30 m/s?', a: 'q = 0.5 × 1.225 × 30² = 551.25 Pa, or about 0.55 kPa.' },
      { q: 'Why does doubling speed quadruple the pressure?', a: 'Speed appears squared in q = ½ρv², so 2² = 4 times as much.' },
      { q: 'Is this the same as wind load?', a: 'It is the starting point. Real design loads multiply q by shape and exposure factors from building codes, which this calculator does not apply.' },
      { q: 'When does the formula stop being accurate?', a: 'For air, above roughly Mach 0.3 (about 100 m/s) compressibility matters and the simple formula is no longer exact.' },
    ],
    sources: [{ label: 'Wikipedia, Dynamic pressure', url: 'https://en.wikipedia.org/wiki/Dynamic_pressure' }],
  },
  related: ['mach-number', 'reynolds-number', 'pipe-flow-rate', 'hydrostatic-pressure-depth'],
  examples: [
    // 0.5*1.225*900 = 551.25
    { values: { fluid: 'air', v: 30 }, expect: { q: 551.25, kpa: 0.55125, kmh: 108 }, tolerance: 1e-3 },
    // 0.5*998.2*25 = 12477.5
    { values: { fluid: 'water', v: 5 }, expect: { q: 12477.5 }, tolerance: 1e-3 },
    // 0.5*1.225*10000 = 6125
    { values: { fluid: 'air', v: 100 }, expect: { q: 6125 }, tolerance: 1e-3 },
  ],
});
