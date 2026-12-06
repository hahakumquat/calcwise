import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const G = 9.80665;
const ATM = 101325;
const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'hydrostatic-pressure-depth',
  title: 'Pressure at Depth Calculator',
  category: 'other',
  description: 'Find the water pressure at a given depth: gauge and absolute pressure in kPa, psi and atmospheres, for fresh water, seawater or any density.',
  keywords: ['pressure at depth calculator', 'hydrostatic pressure calculator', 'water pressure by depth', 'underwater pressure', 'diving pressure atm'],
  updated: '2026-12-06',
  inputs: [
    { id: 'd', label: 'Depth', type: 'number', default: 10, min: 0, max: 20000, step: 1, info: 'How far below the surface, in the unit chosen next to it.' },
    { id: 'u', label: 'Depth unit', type: 'select', default: 'm', options: [{ value: 'm', label: 'Metres' }, { value: 'ft', label: 'Feet' }], info: 'Feet are converted at 0.3048 m.' },
    { id: 'f', label: 'Fluid', type: 'select', default: 'sea', options: [{ value: 'fresh', label: 'Fresh water (1000 kg/m³)' }, { value: 'sea', label: 'Seawater (1025 kg/m³)' }, { value: 'custom', label: 'Custom density' }], info: 'Pick the liquid, or enter a density below.' },
    { id: 'rho', label: 'Custom density', type: 'number', default: 1000, min: 1, max: 20000, step: 10, suffix: 'kg/m³', info: 'Used only when the fluid is set to custom.' },
  ],
  outputs: [
    { id: 'gauge', label: 'Gauge pressure', format: 'number', precision: 2, suffix: ' kPa', primary: true, info: 'ρ·g·h: the pressure added by the fluid alone.' },
    { id: 'abs', label: 'Absolute pressure', format: 'number', precision: 2, suffix: ' kPa', info: 'Gauge pressure plus one atmosphere (101.325 kPa) pushing on the surface.' },
    { id: 'atm', label: 'Absolute pressure in atmospheres', format: 'number', precision: 2, suffix: ' atm', info: 'Absolute pressure divided by 101,325 Pa.' },
    { id: 'psi', label: 'Gauge pressure in psi', format: 'number', precision: 2, suffix: ' psi', info: 'Gauge pressure in pounds per square inch (1 psi = 6,894.757 Pa).' },
  ],
  compute: (x) => {
    const d = num(x.d), custom = num(x.rho);
    if (d === null) return { gauge: null };
    if (d < 0) return { gauge: null, error: 'Enter a depth of 0 or more.' };
    const f = String(x.f);
    const rho = f === 'fresh' ? 1000 : f === 'sea' ? 1025 : custom;
    if (rho === null || rho <= 0) return { gauge: null, error: 'Enter a density above 0.' };
    const h = String(x.u) === 'ft' ? d * 0.3048 : d;
    const pg = rho * G * h;
    const pa = pg + ATM;
    const pts = [0, 0.25, 0.5, 0.75, 1].map((k) => k * h);
    return {
      gauge: pg / 1000, abs: pa / 1000, atm: pa / ATM, psi: pg / 6894.757,
      chart: {
        type: 'bar' as const,
        title: 'Absolute pressure on the way down',
        categories: pts.map((p) => `${fmt(p, 1)} m`),
        format: { format: 'number' as const, suffix: ' atm' },
        highlight: 4,
        series: [{ name: 'Pressure', values: pts.map((p) => (rho * G * p + ATM) / ATM) }],
      },
      steps: [`Gauge = ${fmt(rho, 0)} × 9.80665 × ${fmt(h)} m = ${fmt(pg, 0)} Pa`, `Absolute = ${fmt(pg, 0)} + 101,325 = ${fmt(pa, 0)} Pa = ${fmt(pa / ATM)} atm`],
      note: 'Treats the fluid as incompressible with constant density, which is a very good approximation for water.',
    };
  },
  content: {
    formula: ['Gauge pressure = ρ × g × h, with g = 9.80665 m/s².', 'Absolute pressure = gauge pressure + surface pressure (101,325 Pa for one atmosphere).'],
    body: [
      'Pressure in a still fluid grows steadily with depth because of the weight of the fluid above. Every 10 metres or so of water adds roughly one more atmosphere.',
      'Gauge pressure ignores the air above the water; absolute pressure includes it. Divers and pool builders usually care about absolute pressure. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the pressure at 10 m in seawater?', a: '1,025 × 9.80665 × 10 = 100,518 Pa gauge (about 100.5 kPa), so about 201.8 kPa or 1.99 atm absolute.' },
      { q: 'What is it at 30 m in fresh water?', a: 'Gauge is about 294.2 kPa and absolute about 3.90 atm.' },
      { q: 'Why do my ears hurt at the bottom of a pool?', a: 'Even a few metres adds enough pressure to push on the eardrum from outside until you equalise.' },
      { q: 'Does the size or shape of the container matter?', a: 'No. Pressure depends only on depth and fluid density.' },
    ],
    sources: [{ label: 'Wikipedia, Hydrostatics', url: 'https://en.wikipedia.org/wiki/Hydrostatics' }],
  },
  related: ['pressure-converter', 'buoyancy-float-or-sink', 'dynamic-pressure'],
  examples: [
    // 1025*9.80665*10 = 100518.16; +101325 = 201843.16 -> 1.99204 atm; psi 14.5794
    { values: { d: 10, u: 'm', f: 'sea', rho: 1000 }, expect: { gauge: 100.51816, abs: 201.84316, atm: 1.992037, psi: 14.578928 }, tolerance: 1e-4 },
    // fresh 30 m: 294199.5 Pa -> 3.903523 atm
    { values: { d: 30, u: 'm', f: 'fresh', rho: 1000 }, expect: { gauge: 294.1995, atm: 3.903523 }, tolerance: 1e-4 },
  ],
});
