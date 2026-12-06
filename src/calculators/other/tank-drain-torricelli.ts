import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const G = 9.80665;

export default defineCalculator({
  slug: 'tank-drain-torricelli',
  title: 'Tank Drain Rate Calculator (Torricelli)',
  category: 'other',
  description: 'Estimate how fast water leaves a tank through a hole with Torricelli\'s law: exit speed, flow in litres per minute and the time to drain a tank.',
  keywords: ['torricelli law calculator', 'tank drain rate', 'orifice flow rate calculator', 'how fast does a tank drain', 'draining time of a tank'],
  updated: '2026-12-06',
  inputs: [
    { id: 'head', label: 'Water depth above the hole', type: 'number', default: 2, min: 0, max: 1000, step: 0.1, suffix: 'm', info: 'Height of the water surface above the centre of the hole.' },
    { id: 'hole', label: 'Hole diameter', type: 'number', default: 10, min: 0.1, max: 1000, step: 0.5, suffix: 'mm', info: 'Diameter of a round hole or outlet.' },
    { id: 'cd', label: 'Discharge coefficient', type: 'number', default: 0.61, min: 0.1, max: 1, step: 0.01, info: 'Accounts for the jet narrowing after the hole. About 0.6 for a sharp-edged hole, up to about 0.95 for a smooth nozzle.' },
    { id: 'tank', label: 'Tank cross-section area', type: 'number', default: 1, min: 0.001, max: 100000, step: 0.1, suffix: 'm²', info: 'Surface area of the water in a straight-sided tank. Used for the drain time only.' },
  ],
  outputs: [
    { id: 'v', label: 'Exit speed', format: 'number', precision: 2, suffix: ' m/s', info: 'Torricelli: v = √(2 × g × h).' },
    { id: 'lpm', label: 'Flow rate', format: 'number', precision: 2, suffix: ' L/min', primary: true, info: 'Q = Cd × A × v at the starting depth.' },
    { id: 'minutes', label: 'Time to drain', format: 'number', precision: 1, suffix: ' min', info: 'For a straight-sided tank draining to the hole: t = (A_tank ÷ (Cd × A_hole)) × √(2h ÷ g).' },
  ],
  compute: (x) => {
    const h = num(x.head);
    const dMm = num(x.hole);
    const cd = num(x.cd);
    const at = num(x.tank);
    if (h === null || dMm === null || cd === null || at === null) return { lpm: null };
    if (h < 0) return { lpm: null, error: 'Enter a water depth of 0 or more.' };
    if (dMm <= 0 || cd <= 0 || at <= 0) return { lpm: null, error: 'Hole size, coefficient and tank area must be above 0.' };
    const ah = (Math.PI * (dMm / 1000) ** 2) / 4;
    const v = Math.sqrt(2 * G * h);
    const q = cd * ah * v; // m³/s
    const t = (at / (cd * ah)) * Math.sqrt((2 * h) / G) / 60;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const hh = (h * k) / 6;
      xs.push(Math.round(hh * 100) / 100);
      ys.push(cd * ah * Math.sqrt(2 * G * hh) * 60000);
    }
    return {
      v, lpm: q * 60000, minutes: t,
      chart: {
        type: 'line' as const,
        title: 'Flow rate by water depth',
        x: xs, xLabel: 'Depth above hole (m)',
        yLabel: 'L/min',
        series: [{ name: 'Flow rate', values: ys }],
      },
      note: 'Ideal-fluid model with a constant discharge coefficient. Pipes, valves and a very small tank can make a real tank drain slower.',
      steps: [
        `v = √(2 × ${G} × ${fmt(h, 2)}) = ${fmt(v, 3)} m/s`,
        `A = π × (${fmt(dMm / 1000, 4)} m)² ÷ 4 = ${(ah).toExponential(4)} m²`,
        `Q = ${fmt(cd, 2)} × A × v = ${fmt(q * 60000, 2)} L/min`,
      ],
    };
  },
  content: {
    formula: [
      'v = √(2 × g × h), Q = Cd × A × v',
      'v: exit speed (m/s), g: 9.80665 m/s², h: water depth above the hole (m), Cd: discharge coefficient, A: hole area (m²)',
    ],
    body: [
      'Torricelli\'s law says water leaves a hole at the speed it would have after falling freely through the depth of water above it. A deeper tank pushes harder, so it drains faster at first and slows as the level drops.',
      'The drain time assumes a straight-sided tank and a hole at the bottom. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How fast does water leave a hole 2 m below the surface?', a: 'v = √(2 × 9.80665 × 2) = 6.26 m/s.' },
      { q: 'How much flows through a 10 mm hole at 2 m depth?', a: 'With Cd 0.61, Q = 0.61 × 7.854 × 10⁻⁵ m² × 6.263 m/s = 3.0 × 10⁻⁴ m³/s, about 18.0 L/min.' },
      { q: 'What discharge coefficient should I use?', a: 'About 0.6 for a sharp-edged hole and higher, up to about 0.95, for a smooth rounded nozzle.' },
      { q: 'Why is the full drain time only twice the time at constant flow?', a: 'The flow falls as the level falls, so the drain time of a straight tank is exactly twice the volume divided by the starting flow rate.' },
    ],
    sources: [{ label: 'Wikipedia, Torricelli\'s law', url: 'https://en.wikipedia.org/wiki/Torricelli%27s_law' }],
  },
  related: ['pipe-flow-rate', 'dynamic-pressure', 'free-fall'],
  examples: [
    // v=sqrt(2*9.80665*2)=6.2634; A=7.85398e-5; Q=0.61*A*v=3.0008e-4 m3/s=18.005 L/min
    { values: { head: 2, hole: 10, cd: 0.61, tank: 1 }, expect: { v: 6.2634, lpm: 18.005 }, tolerance: 1e-3 },
    // t=(1/(0.61*7.85398e-5))*sqrt(4/9.80665)/60 = 20872.9*0.63868/60 = 222.2 min
    { values: { head: 2, hole: 10, cd: 0.61, tank: 1 }, expect: { minutes: 222.2 }, tolerance: 2e-3 },
  ],
});
