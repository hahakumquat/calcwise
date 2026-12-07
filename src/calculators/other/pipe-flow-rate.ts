import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const LPS_TO_GPM = 15.850323141489; // US gallons per minute in 1 L/s

export default defineCalculator({
  slug: 'pipe-flow-rate',
  title: 'Pipe Flow Rate Calculator',
  category: 'other',
  description: 'Work out how much water flows through a pipe from its inside diameter and the flow speed, in litres per second, cubic metres per hour and US gallons per minute.',
  keywords: ['pipe flow rate calculator', 'flow rate from velocity and diameter', 'gpm from pipe diameter', 'water velocity in pipe', 'volumetric flow rate'],
  updated: '2026-12-06',
  inputs: [
    { id: 'diameter', label: 'Inside diameter', type: 'number', default: 50, min: 1, max: 5000, step: 1, suffix: 'mm', info: 'The inside diameter of the pipe, not the outside.' },
    { id: 'velocity', label: 'Flow speed', type: 'number', default: 2, min: 0, max: 50, step: 0.1, suffix: 'm/s', info: 'Average speed of the water along the pipe. Water mains are often designed for about 1 to 3 m/s.' },
  ],
  outputs: [
    { id: 'lps', label: 'Flow rate', format: 'number', precision: 2, suffix: ' L/s', primary: true, info: 'Q = A × v, with A the cross-section area of the pipe.' },
    { id: 'm3h', label: 'Cubic metres per hour', format: 'number', precision: 2, suffix: ' m³/h', info: 'Litres per second × 3.6.' },
    { id: 'gpm', label: 'US gallons per minute', format: 'number', precision: 1, suffix: ' gpm', info: '1 L/s = 15.8503 US gallons per minute.' },
    { id: 'area', label: 'Cross-section area', format: 'number', precision: 2, suffix: ' cm²', info: 'A = π × d² ÷ 4.' },
  ],
  compute: (x) => {
    const d = num(x.diameter);
    const v = num(x.velocity);
    if (d === null || v === null) return { lps: null };
    if (d <= 0) return { lps: null, error: 'Enter a diameter above 0.' };
    if (v < 0) return { lps: null, error: 'Enter a flow speed of 0 or more.' };
    const dm = d / 1000;
    const a = (Math.PI * dm * dm) / 4; // m²
    const lps = a * v * 1000;
    const top = Math.max(v, 1) * 2;
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const s = (top * k) / 6;
      xs.push(Math.round(s * 100) / 100);
      ys.push(a * s * 1000);
    }
    return {
      lps, m3h: lps * 3.6, gpm: lps * LPS_TO_GPM, area: a * 10000,
      chart: {
        type: 'line' as const,
        title: 'Flow rate by flow speed',
        x: xs, xLabel: 'Flow speed (m/s)',
        yLabel: 'L/s',
        series: [{ name: 'Flow rate', values: ys }],
      },
      note: 'Assumes a full pipe and a steady average speed. Real flow is slower near the pipe wall.',
      steps: [
        `A = π × (${fmt(dm, 3)} m)² ÷ 4 = ${fmt(a, 6)} m²`,
        `Q = ${fmt(a, 6)} m² × ${fmt(v, 2)} m/s = ${fmt(a * v, 6)} m³/s`,
        `= ${fmt(lps, 2)} L/s = ${fmt(lps * 3.6, 2)} m³/h = ${fmt(lps * LPS_TO_GPM, 1)} gpm`,
      ],
    };
  },
  content: {
    formula: [
      'Q = A × v, A = π × d² ÷ 4',
      'Q: volume flow rate, A: inside cross-section area of the pipe, v: average flow speed, d: inside diameter',
    ],
    body: [
      'The volume of water passing a point each second is the area of the pipe multiplied by how fast the water moves. Double the diameter and the area grows four times, so a slightly bigger pipe carries a lot more water at the same speed.',
      'The calculator assumes a full pipe and uses the average speed. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much water flows through a 50 mm pipe at 2 m/s?', a: 'The area is 19.63 cm², so Q = 0.001963 m² × 2 m/s = 0.003927 m³/s, which is 3.93 L/s, 14.14 m³/h or about 62.2 US gpm.' },
      { q: 'Should I use the inside or outside diameter?', a: 'The inside diameter. Pipe walls take up space, so a pipe sold as 50 mm outside can have a smaller bore.' },
      { q: 'What flow speed is normal in a water pipe?', a: 'Many building and water-main designs aim for roughly 1 to 3 m/s. Faster flow raises pressure loss and noise.' },
      { q: 'How do I convert L/s to gallons per minute?', a: 'Multiply litres per second by 15.8503 to get US gallons per minute.' },
    ],
    sources: [{ label: 'Wikipedia, Volumetric flow rate', url: 'https://en.wikipedia.org/wiki/Volumetric_flow_rate' }],
  },
  related: ['reynolds-number', 'hydraulic-force', 'buoyancy-float-or-sink', 'hagen-poiseuille-flow'],
  examples: [
    // A=pi*0.025^2=0.0019635; Q=0.003927 m3/s=3.927 L/s; gpm 62.24
    { values: { diameter: 50, velocity: 2 }, expect: { lps: 3.927, m3h: 14.137, gpm: 62.24, area: 19.635 }, tolerance: 1e-3 },
    // A=0.0078540; *1.5=0.011781 m3/s
    { values: { diameter: 100, velocity: 1.5 }, expect: { lps: 11.781, m3h: 42.411 }, tolerance: 1e-3 },
    // A=4.9087e-4; *3=1.4726e-3
    { values: { diameter: 25, velocity: 3 }, expect: { lps: 1.4726, m3h: 5.301 }, tolerance: 1e-3 },
  ],
});
