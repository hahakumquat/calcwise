import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const G = 9.80665;
const RHO = 1.225; // air at sea level, 15 °C, kg/m³

export default defineCalculator({
  slug: 'terminal-velocity',
  title: 'Terminal Velocity Calculator',
  category: 'other',
  description: 'Find the terminal velocity of a falling object from its mass, drag coefficient and frontal area, in m/s, km/h and mph, using sea-level air density.',
  keywords: ['terminal velocity calculator', 'skydiver terminal velocity', 'falling speed with air resistance', 'drag coefficient fall speed', 'how fast does an object fall'],
  updated: '2026-12-06',
  inputs: [
    { id: 'mass', label: 'Mass', type: 'number', default: 80, min: 0.001, max: 100000, step: 1, suffix: 'kg', info: 'Mass of the falling object, including any gear.' },
    { id: 'cd', label: 'Drag coefficient', type: 'number', default: 1, min: 0.05, max: 3, step: 0.05, info: 'Shape factor. A sphere is about 0.47, a belly-down skydiver about 1.0, and a streamlined body much lower.' },
    { id: 'area', label: 'Frontal area', type: 'number', default: 0.7, min: 0.0001, max: 1000, step: 0.05, suffix: 'm²', info: 'Area of the object seen from the direction it falls.' },
  ],
  outputs: [
    { id: 'ms', label: 'Terminal velocity', format: 'number', precision: 2, suffix: ' m/s', primary: true, info: 'v = √(2 × m × g ÷ (ρ × Cd × A)).' },
    { id: 'kmh', label: 'In km/h', format: 'number', precision: 0, suffix: ' km/h', info: 'Metres per second times 3.6.' },
    { id: 'mph', label: 'In mph', format: 'number', precision: 0, suffix: ' mph', info: 'Metres per second times 2.23694.' },
  ],
  compute: (x) => {
    const m = num(x.mass);
    const cd = num(x.cd);
    const a = num(x.area);
    if (m === null || cd === null || a === null) return { ms: null };
    if (m <= 0 || cd <= 0 || a <= 0) return { ms: null, error: 'Mass, drag coefficient and area must be above 0.' };
    const v = Math.sqrt((2 * m * G) / (RHO * cd * a));
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const mm = (m * 2 * k) / 6 || m / 100;
      xs.push(Math.round(mm * 10) / 10);
      ys.push(Math.sqrt((2 * mm * G) / (RHO * cd * a)));
    }
    return {
      ms: v, kmh: v * 3.6, mph: v * 2.2369363,
      chart: {
        type: 'line' as const,
        title: 'Terminal velocity by mass',
        x: xs, xLabel: 'Mass (kg)',
        yLabel: 'm/s',
        series: [{ name: 'Terminal velocity', values: ys }],
      },
      note: 'Uses sea-level air density (1.225 kg/m³). Thinner air at altitude gives a higher terminal velocity.',
      steps: [
        `v = √(2 × ${fmt(m, 1)} × ${G} ÷ (${RHO} × ${fmt(cd, 2)} × ${fmt(a, 2)}))`,
        `= ${fmt(v, 2)} m/s = ${fmt(v * 3.6, 0)} km/h`,
      ],
    };
  },
  content: {
    formula: [
      'v = √(2 × m × g ÷ (ρ × Cd × A))',
      'm: mass (kg), g: 9.80665 m/s², ρ: air density (kg/m³), Cd: drag coefficient, A: frontal area (m²)',
    ],
    body: [
      'A falling object speeds up until the drag from the air equals its weight. From then on it stops accelerating, and that steady speed is the terminal velocity. Heavier or more compact objects reach a higher terminal velocity.',
      'The calculator uses sea-level air density and a constant drag coefficient, so it is an estimate. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the terminal velocity of a skydiver?', a: 'With 80 kg, Cd 1.0 and 0.7 m², v = √(2 × 80 × 9.80665 ÷ (1.225 × 1.0 × 0.7)) = 42.8 m/s, about 154 km/h.' },
      { q: 'Does a heavier object fall faster?', a: 'In air, yes: terminal velocity grows with the square root of mass for the same shape and size.' },
      { q: 'Why is terminal velocity higher at altitude?', a: 'The air is thinner, so there is less drag at a given speed and the object must go faster before drag matches its weight.' },
      { q: 'What drag coefficient should I use?', a: 'About 0.47 for a sphere and about 1.0 for a belly-down skydiver. These are approximate.' },
    ],
    sources: [{ label: 'Wikipedia, Terminal velocity', url: 'https://en.wikipedia.org/wiki/Terminal_velocity' }],
  },
  related: ['free-fall', 'dynamic-pressure', 'reynolds-number'],
  examples: [
    // sqrt(2*80*9.80665/(1.225*1*0.7)) = sqrt(1568.864/0.8575)=sqrt(1829.6)=42.77
    { values: { mass: 80, cd: 1, area: 0.7 }, expect: { ms: 42.77, kmh: 153.99 }, tolerance: 1e-3 },
    // sqrt(2*0.145*9.80665/(1.225*0.47*0.0043))
    { values: { mass: 0.145, cd: 0.47, area: 0.0043 }, expect: { ms: 33.89 }, tolerance: 2e-3 },
  ],
});
