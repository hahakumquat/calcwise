import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Kinematic viscosity at 20 °C, m²/s
const NU: Record<string, number> = { water: 1.004e-6, air: 1.516e-5 };
const NAME: Record<string, string> = { water: 'water', air: 'air' };

const regime = (re: number) => (re < 2300 ? 'Laminar' : re <= 4000 ? 'Transitional' : 'Turbulent');

export default defineCalculator({
  slug: 'reynolds-number',
  title: 'Reynolds Number Calculator (Pipe Flow)',
  category: 'other',
  description: 'Find the Reynolds number for water or air flowing in a pipe from its speed and diameter, and see whether the flow is laminar, transitional or turbulent.',
  keywords: ['reynolds number calculator', 'laminar or turbulent flow', 'pipe flow reynolds number', 'reynolds number water', 'reynolds number air'],
  updated: '2026-12-05',
  inputs: [
    { id: 'fluid', label: 'Fluid at 20 °C', type: 'select', segmented: true, default: 'water', options: [{ value: 'water', label: 'Water' }, { value: 'air', label: 'Air' }], info: 'Sets the kinematic viscosity: 1.004 × 10⁻⁶ m²/s for water, 1.516 × 10⁻⁵ m²/s for air, both at 20 °C.' },
    { id: 'v', label: 'Flow speed', type: 'number', default: 1, min: 0, max: 1000, step: 0.1, suffix: 'm/s', info: 'Average speed of the fluid along the pipe.' },
    { id: 'd', label: 'Pipe inner diameter', type: 'number', default: 50, min: 0.1, max: 10000, step: 1, suffix: 'mm', info: 'Inside diameter of a round pipe.' },
  ],
  outputs: [
    { id: 're', label: 'Reynolds number', format: 'number', precision: 0, primary: true, info: 'Re = v × D ÷ ν, a unitless ratio of inertia to viscous forces.' },
    { id: 'regime', label: 'Flow regime', format: 'text', info: 'Below 2,300 is laminar, 2,300 to 4,000 is transitional, above 4,000 is turbulent (round pipe rule of thumb).' },
  ],
  compute: (x) => {
    const v = num(x.v);
    const d = num(x.d);
    if (v === null || d === null) return { re: null };
    if (v < 0) return { re: null, error: 'Enter a speed of 0 or more.' };
    if (d <= 0) return { re: null, error: 'Enter a diameter above zero.' };
    const fluid = String(x.fluid) in NU ? String(x.fluid) : 'water';
    const nu = NU[fluid];
    const dm = d / 1000;
    const re = (v * dm) / nu;
    const top = Math.max(v, 0.1) * 2;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const s = (top * k) / 6;
      xs.push(Math.round(s * 100) / 100);
      ys.push((s * dm) / nu);
    }
    return {
      re, regime: regime(re),
      badge: regime(re),
      chart: {
        type: 'line' as const,
        title: 'Reynolds number by flow speed',
        x: xs, xLabel: 'Flow speed (m/s)',
        yLabel: 'Reynolds number',
        series: [{ name: 'Re', values: ys }],
      },
      note: 'Real flows can stay laminar above 2,300 in very smooth pipes, so treat the limits as a guide.',
      steps: [
        `ν for ${NAME[fluid]} at 20 °C = ${NU[fluid].toExponential(3)} m²/s`,
        `D = ${fmt(d, 1)} mm = ${dm} m`,
        `Re = v × D ÷ ν = ${fmt(v, 2)} × ${dm} ÷ ${NU[fluid].toExponential(3)} = ${fmt(re)}`,
      ],
    };
  },
  content: {
    formula: [
      'Re = v × D ÷ ν',
      'v: flow speed (m/s), D: pipe inner diameter (m), ν: kinematic viscosity of the fluid (m²/s)',
    ],
    body: [
      'The Reynolds number compares how strongly a moving fluid pushes forward with how strongly its own stickiness holds it back. Low values mean smooth, layered (laminar) flow. High values mean chaotic, mixing (turbulent) flow.',
      'The calculator uses fixed viscosities for water and air at 20 °C and a round pipe, so hot fluids, other liquids and non-circular ducts will differ. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is water at 1 m/s in a 50 mm pipe laminar or turbulent?', a: 'Re = 1 × 0.05 ÷ 1.004 × 10⁻⁶ = 49,801, which is turbulent.' },
      { q: 'What about air at 2 m/s in a 25 mm duct?', a: 'Re = 2 × 0.025 ÷ 1.516 × 10⁻⁵ = 3,298, which is transitional.' },
      { q: 'What Reynolds number separates laminar from turbulent flow?', a: 'For a round pipe, flow is usually laminar below 2,300 and turbulent above 4,000, with a transitional band between.' },
      { q: 'Why does the diameter matter?', a: 'Re rises in direct proportion to diameter, so doubling the pipe width doubles Re at the same speed.' },
    ],
    sources: [{ label: 'Wikipedia, Reynolds number', url: 'https://en.wikipedia.org/wiki/Reynolds_number' }],
  },
  related: ['orbital-velocity', 'doppler-effect', 'torque-horsepower'],
  examples: [
    // 1*0.05/1.004e-6 = 49800.80
    { values: { fluid: 'water', v: 1, d: 50 }, expect: { re: 49800.8 }, tolerance: 1e-2 },
    // 2*0.025/1.516e-5 = 3298.15
    { values: { fluid: 'air', v: 2, d: 25 }, expect: { re: 3298.15 }, tolerance: 1e-2 },
    // 0.01*0.01/1.004e-6 = 99.60 (laminar)
    { values: { fluid: 'water', v: 0.01, d: 10 }, expect: { re: 99.6 }, tolerance: 1e-2 },
  ],
});
