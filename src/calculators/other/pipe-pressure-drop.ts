import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const G = 9.80665;
const RHO = 998.2; // water at 20 °C, kg/m³
const NU = 1.004e-6; // kinematic viscosity of water at 20 °C, m²/s
// Absolute roughness in mm
const ROUGH: Record<string, number> = { steel: 0.045, pvc: 0.0015, copper: 0.0015, iron: 0.26 };

export default defineCalculator({
  slug: 'pipe-pressure-drop',
  title: 'Pipe Pressure Drop Calculator',
  category: 'other',
  description: 'Estimate the friction pressure drop of water in a straight pipe from flow, diameter, length and material, using Darcy-Weisbach and Swamee-Jain.',
  keywords: ['pipe pressure drop calculator', 'darcy weisbach calculator', 'head loss in pipe', 'pipe friction loss', 'swamee jain friction factor'],
  updated: '2026-12-06',
  inputs: [
    { id: 'q', label: 'Flow rate', type: 'number', default: 60, min: 0.01, max: 100000, step: 1, suffix: 'L/min', info: 'Volume of water moving through the pipe per minute.' },
    { id: 'd', label: 'Inner diameter', type: 'number', default: 25, min: 1, max: 2000, step: 1, suffix: 'mm', info: 'Inside diameter of the pipe, not the outside size.' },
    { id: 'len', label: 'Pipe length', type: 'number', default: 50, min: 0.1, max: 100000, step: 1, suffix: 'm', info: 'Straight length of pipe. Bends and valves are not included.' },
    { id: 'mat', label: 'Pipe material', type: 'select', default: 'steel', options: [{ value: 'steel', label: 'Commercial steel (0.045 mm)' }, { value: 'pvc', label: 'PVC or plastic (0.0015 mm)' }, { value: 'copper', label: 'Copper (0.0015 mm)' }, { value: 'iron', label: 'Cast iron (0.26 mm)' }], info: 'Sets the typical wall roughness used in the friction factor.' },
  ],
  outputs: [
    { id: 'dp', label: 'Pressure drop', format: 'number', precision: 2, suffix: ' kPa', primary: true, info: 'ΔP = f × (L/D) × ρv²/2.' },
    { id: 'head', label: 'Head loss', format: 'number', precision: 2, suffix: ' m', info: 'The same loss as metres of water column.' },
    { id: 'v', label: 'Flow speed', format: 'number', precision: 2, suffix: ' m/s', info: 'Average water speed in the pipe.' },
    { id: 're', label: 'Reynolds number', format: 'number', precision: 0, info: 'Above about 4,000 the flow is turbulent; below 2,300 it is laminar.' },
    { id: 'f', label: 'Friction factor', format: 'number', precision: 4, info: 'Darcy friction factor from Swamee-Jain, or 64/Re when laminar.' },
  ],
  compute: (x) => {
    const q = num(x.q), dmm = num(x.d), len = num(x.len);
    if (q === null || dmm === null || len === null) return { dp: null };
    if (q <= 0 || dmm <= 0 || len <= 0) return { dp: null, error: 'Flow, diameter and length must be above zero.' };
    const mat = String(x.mat) in ROUGH ? String(x.mat) : 'steel';
    const D = dmm / 1000;
    const eps = ROUGH[mat] / 1000;
    const calc = (qLpm: number) => {
      const Q = qLpm / 60000;
      const v = Q / (Math.PI * D * D / 4);
      const re = (v * D) / NU;
      const f = re < 2300 ? 64 / re : 0.25 / Math.pow(Math.log10(eps / (3.7 * D) + 5.74 / Math.pow(re, 0.9)), 2);
      const dp = f * (len / D) * RHO * v * v / 2;
      return { v, re, f, dp };
    };
    const r = calc(q);
    const top = q * 2;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 1; k <= 6; k++) {
      const s = (top * k) / 6;
      xs.push(Math.round(s * 10) / 10);
      ys.push(calc(s).dp / 1000);
    }
    return {
      dp: r.dp / 1000, head: r.dp / (RHO * G), v: r.v, re: r.re, f: r.f,
      chart: {
        type: 'line' as const,
        title: 'Pressure drop by flow rate',
        x: xs, xLabel: 'Flow (L/min)',
        yLabel: 'kPa',
        series: [{ name: 'ΔP', values: ys }],
      },
      note: r.re >= 2300 && r.re < 4000
        ? 'The flow is in the transitional range, so the friction factor is uncertain. Treat the result as rough.'
        : r.re < 5000 && r.re >= 4000
          ? 'Swamee-Jain is formally valid from Re 5,000 up, so this estimate is slightly outside its range.'
          : 'Straight pipe only. Add allowance for bends, valves and fittings. Water at 20 °C.',
      steps: [
        `v = Q / A = ${fmt(r.v, 3)} m/s`,
        `Re = v × D / ν = ${fmt(r.re, 0)}`,
        `f = ${fmt(r.f, 5)} (${r.re < 2300 ? '64 / Re, laminar' : 'Swamee-Jain'})`,
        `ΔP = f × (L/D) × ρv²/2 = ${fmt(r.dp, 0)} Pa`,
      ],
    };
  },
  content: {
    formula: [
      'ΔP = f × (L / D) × ρ × v² / 2',
      'f = 0.25 / [log10(ε/(3.7D) + 5.74/Re^0.9)]²  (turbulent), f = 64/Re (laminar)',
      'f: friction factor, L: length (m), D: inner diameter (m), ρ: 998.2 kg/m³, v: speed (m/s), ε: roughness (m), Re = vD/ν with ν = 1.004e-6 m²/s',
    ],
    body: [
      'Water loses pressure to friction as it moves along a pipe. The Darcy-Weisbach equation gives that loss from the pipe length, diameter, speed and how rough the wall is. The Swamee-Jain formula gives the friction factor directly instead of needing iteration.',
      'Use it to size a pump, check a long garden or irrigation run, or see why a narrow pipe loses so much pressure. Only straight pipe is counted, so add a margin for fittings. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What does the default give?', a: '60 L/min of water in 25 mm commercial steel pipe over 50 m: 2.04 m/s, Re ≈ 50,727, f ≈ 0.0263 and a drop of about 108.77 kPa (11.11 m of head).' },
      { q: 'Why does a smaller pipe lose so much more pressure?', a: 'For the same flow, halving the diameter makes the water four times faster, and the loss grows roughly with the fifth power of 1/D, so it rises about thirty-fold.' },
      { q: 'Are bends and valves included?', a: 'No. Only straight-pipe friction is counted, so add an allowance for fittings.' },
      { q: 'What fluid does it assume?', a: 'Water at 20 °C: density 998.2 kg/m³ and kinematic viscosity 1.004e-6 m²/s.' },
    ],
    sources: [
      { label: 'Wikipedia, Darcy-Weisbach equation', url: 'https://en.wikipedia.org/wiki/Darcy%E2%80%93Weisbach_equation' },
      { label: 'Wikipedia, Darcy friction factor formulae (Swamee-Jain)', url: 'https://en.wikipedia.org/wiki/Darcy_friction_factor_formulae' },
    ],
  },
  related: ['reynolds-number', 'pipe-flow-rate', 'bernoulli-equation'],
  examples: [
    { values: { q: 60, d: 25, len: 50, mat: 'steel' }, expect: { dp: 108.7672, head: 11.1112, v: 2.0372, re: 50727, f: 0.026255 }, tolerance: 1e-3 },
    { values: { q: 30, d: 20, len: 20, mat: 'pvc' }, expect: { dp: 29.4644, f: 0.023306 }, tolerance: 1e-3 },
    // laminar: f = 64/Re
    { values: { q: 0.6, d: 25, len: 10, mat: 'pvc' }, expect: { dp: 0.0104533, re: 507.27 }, tolerance: 1e-3 },
  ],
});
