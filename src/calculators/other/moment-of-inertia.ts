import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 4) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Coefficient k so that I = k × m × s², where s is the radius (or the length for a rod).
const K: Record<string, number> = { disc: 0.5, hoop: 1, sphere: 0.4, rod: 1 / 12 };

export default defineCalculator({
  slug: 'moment-of-inertia',
  title: 'Moment of Inertia Calculator',
  category: 'other',
  description: 'Calculate the moment of inertia of a solid disc, hoop, solid sphere or thin rod from its mass and size, plus rotational kinetic energy at a spin speed.',
  keywords: ['moment of inertia calculator', 'rotational inertia calculator', 'inertia of a disc', 'inertia of a sphere', 'rotational kinetic energy'],
  updated: '2026-12-06',
  inputs: [
    { id: 'shape', label: 'Shape', type: 'select', default: 'disc', options: [{ value: 'disc', label: 'Solid disc or cylinder (axis through centre)' }, { value: 'hoop', label: 'Thin hoop or ring' }, { value: 'sphere', label: 'Solid sphere' }, { value: 'rod', label: 'Thin rod (axis through centre)' }], info: 'The axis is through the centre of mass. For a rod, the axis is perpendicular to its length.' },
    { id: 'm', label: 'Mass', type: 'number', default: 2, min: 0, max: 1e9, step: 0.1, suffix: 'kg', info: 'Total mass of the object.' },
    { id: 's', label: 'Radius (rod: length)', type: 'number', default: 0.15, min: 0, max: 1e6, step: 0.01, suffix: 'm', info: 'Radius for the disc, hoop and sphere. For a rod, enter its full length.' },
    { id: 'rpm', label: 'Spin speed', type: 'number', default: 600, min: 0, max: 1e7, step: 10, suffix: 'rpm', info: 'Used for the rotational kinetic energy. Set to 0 to ignore.' },
  ],
  outputs: [
    { id: 'I', label: 'Moment of inertia', format: 'number', precision: 4, suffix: ' kg·m²', primary: true, info: 'I = k × m × r², with k set by the shape.' },
    { id: 'ke', label: 'Rotational kinetic energy', format: 'number', precision: 2, suffix: ' J', info: '½ × I × ω², with ω = rpm × 2π / 60.' },
  ],
  compute: (x) => {
    const m = num(x.m), s = num(x.s), rpm = num(x.rpm);
    const k = K[String(x.shape)];
    if (m === null || s === null || rpm === null || k === undefined) return { I: null };
    if (m < 0 || s < 0) return { I: null, error: 'Enter a mass and size of 0 or more.' };
    const I = k * m * s * s;
    const w = (rpm * 2 * Math.PI) / 60;
    const ke = 0.5 * I * w * w;
    const names = ['Disc', 'Hoop', 'Sphere', 'Rod'];
    const keys = ['disc', 'hoop', 'sphere', 'rod'];
    return {
      I, ke,
      chart: {
        type: 'bar' as const,
        title: 'Same mass and size, different shapes',
        categories: names,
        format: { format: 'number' as const, suffix: ' kg·m²' },
        highlight: keys.indexOf(String(x.shape)),
        series: [{ name: 'Moment of inertia', values: keys.map((q) => K[q] * m * s * s) }],
      },
      note: 'Axis through the centre of mass. Moving the axis changes I (parallel-axis theorem), and real objects with holes or uneven density need their own value.',
      steps: [
        `I = ${fmt(k, 4)} × ${fmt(m, 2)} kg × (${fmt(s, 3)} m)² = ${fmt(I, 4)} kg·m²`,
        `ω = ${fmt(rpm, 0)} rpm × 2π / 60 = ${fmt(w, 3)} rad/s, KE = ½ × I × ω² = ${fmt(ke, 2)} J`,
      ],
    };
  },
  content: {
    formula: [
      'Disc: I = ½·m·r²   Hoop: I = m·r²   Solid sphere: I = ⅖·m·r²   Rod: I = (1/12)·m·L²',
      'I: moment of inertia, m: mass, r: radius, L: rod length. Rotational energy: KE = ½·I·ω².',
    ],
    body: [
      'Moment of inertia is how hard an object is to spin up, the rotational version of mass. It depends on how the mass is spread: the further it sits from the axis, the larger I is for the same total mass.',
      'That is why a hoop is twice as hard to spin as a disc of the same mass and radius. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the moment of inertia of a 2 kg disc with a 0.15 m radius?', a: 'I = 0.5 × 2 × 0.15² = 0.0225 kg·m².' },
      { q: 'Why is a hoop larger than a disc?', a: 'All of a hoop\'s mass sits at the full radius, so I = m·r². A disc has mass nearer the centre, so I = ½·m·r².' },
      { q: 'What about a rod spun about its end?', a: 'This calculator uses the centre axis, (1/12)·m·L². About the end the value is (1/3)·m·L², four times larger.' },
      { q: 'How is rotational energy found?', a: 'Convert rpm to rad/s by multiplying by 2π/60, then KE = ½·I·ω².' },
    ],
    sources: [{ label: 'Wikipedia, List of moments of inertia', url: 'https://en.wikipedia.org/wiki/List_of_moments_of_inertia' }],
  },
  related: ['kinetic-energy', 'work-and-power', 'elastic-collision-1d'],
  examples: [
    // disc 0.5*2*0.0225=0.0225; w=600*2pi/60=62.83185; KE=0.5*0.0225*3947.842=44.4132
    { values: { shape: 'disc', m: 2, s: 0.15, rpm: 600 }, expect: { I: 0.0225, ke: 44.4132 }, tolerance: 1e-3 },
    { values: { shape: 'hoop', m: 2, s: 0.15, rpm: 0 }, expect: { I: 0.045, ke: 0 }, tolerance: 1e-3 },
    { values: { shape: 'sphere', m: 2, s: 0.15, rpm: 0 }, expect: { I: 0.018 }, tolerance: 1e-3 },
    // rod 1/12*2*1.44=0.24
    { values: { shape: 'rod', m: 2, s: 1.2, rpm: 0 }, expect: { I: 0.24 }, tolerance: 1e-3 },
  ],
});
