import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

// Typical linear expansion coefficients, per °C, near room temperature.
const ALPHA: Record<string, number> = { steel: 12e-6, aluminium: 23e-6, copper: 17e-6, concrete: 12e-6, pvc: 52e-6 };

export default defineCalculator({
  slug: 'thermal-linear-expansion',
  title: 'Thermal Expansion Calculator (Length)',
  category: 'construction',
  description: 'Work out how much a steel, aluminium, copper, concrete or PVC length grows or shrinks with temperature, to size expansion gaps for decks, fences and pipes.',
  keywords: ['thermal expansion calculator', 'linear expansion calculator', 'expansion gap calculator', 'pvc pipe expansion', 'steel expansion with temperature'],
  updated: '2026-12-06',
  inputs: [
    { id: 'mat', label: 'Material', type: 'select', default: 'steel', options: [{ value: 'steel', label: 'Steel (12 × 10⁻⁶ /°C)' }, { value: 'aluminium', label: 'Aluminium (23 × 10⁻⁶ /°C)' }, { value: 'copper', label: 'Copper (17 × 10⁻⁶ /°C)' }, { value: 'concrete', label: 'Concrete (12 × 10⁻⁶ /°C)' }, { value: 'pvc', label: 'PVC (52 × 10⁻⁶ /°C)' }], info: 'Typical coefficients near room temperature. Real products vary, so check the maker\'s figure if it matters.' },
    { id: 'len', label: 'Length', type: 'number', default: 10, min: 0, max: 100000, step: 0.1, suffix: 'm', info: 'Length of the piece or run at the starting temperature.' },
    { id: 'dt', label: 'Temperature change', type: 'number', default: 40, min: -500, max: 500, step: 1, suffix: '°C', info: 'Positive for heating, negative for cooling. A 40 °C change is 72 °F.' },
  ],
  outputs: [
    { id: 'mm', label: 'Change in length', format: 'number', precision: 2, suffix: ' mm', primary: true, info: 'ΔL = α × L × ΔT. Negative means the piece shrinks.' },
    { id: 'inches', label: 'Change in length', format: 'number', precision: 3, suffix: ' in', info: 'The same change in inches.' },
    { id: 'final', label: 'Final length', format: 'number', precision: 4, suffix: ' m', info: 'Starting length plus the change.' },
  ],
  compute: (x) => {
    const L = num(x.len);
    const dT = num(x.dt);
    const a = ALPHA[String(x.mat)];
    if (L === null || dT === null || a === undefined) return { mm: null };
    if (L < 0) return { mm: null, error: 'Enter a length of 0 or more.' };
    const dL = a * L * dT; // m
    const xs: number[] = [];
    const ys: number[] = [];
    for (let k = 0; k <= 6; k++) {
      const t = (dT * k) / 6;
      xs.push(Math.round(t * 10) / 10);
      ys.push(a * L * t * 1000);
    }
    return {
      mm: dL * 1000, inches: (dL * 1000) / 25.4, final: L + dL,
      chart: {
        type: 'line' as const,
        title: 'Length change by temperature change',
        x: xs, xLabel: 'Temperature change (°C)',
        yLabel: 'mm',
        series: [{ name: 'Change in length', values: ys }],
      },
      note: 'Free expansion only. A piece held rigidly at both ends builds up stress instead of moving, so leave a gap or use an expansion joint.',
      steps: [
        `α = ${(a * 1e6).toFixed(0)} × 10⁻⁶ per °C`,
        `ΔL = ${(a * 1e6).toFixed(0)} × 10⁻⁶ × ${fmt(L, 2)} m × ${fmt(dT, 1)} °C = ${fmt(dL * 1000, 2)} mm`,
      ],
    };
  },
  content: {
    formula: [
      'ΔL = α × L × ΔT',
      'ΔL: change in length, α: coefficient of linear expansion (per °C), L: starting length, ΔT: temperature change',
    ],
    body: [
      'Most solids get slightly longer when they warm up and shorter when they cool. The change is small per metre but adds up over a long fence rail, a metal roof run or a plastic pipe, which is why joints need gaps.',
      'PVC moves more than twice as much as steel for the same temperature swing, and aluminium about twice as much. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does 10 m of steel grow with a 40 °C rise?', a: 'ΔL = 12 × 10⁻⁶ × 10 m × 40 = 0.0048 m, or 4.80 mm.' },
      { q: 'How much does 6 m of PVC pipe grow with a 30 °C rise?', a: 'ΔL = 52 × 10⁻⁶ × 6 m × 30 = 0.00936 m, or 9.36 mm.' },
      { q: 'Does the formula work for shrinking?', a: 'Yes. Enter a negative temperature change and the result is negative, meaning the piece gets shorter.' },
      { q: 'Are these coefficients exact?', a: 'No. They are typical room-temperature values; alloys, concrete mixes and plastic grades differ, so use the manufacturer\'s figure for critical work.' },
    ],
    sources: [{ label: 'Wikipedia, Thermal expansion', url: 'https://en.wikipedia.org/wiki/Thermal_expansion' }],
  },
  related: ['wall-heat-loss', 'pipe-water-volume', 'fence-calculator'],
  examples: [
    // 12e-6*10*40 = 0.0048 m = 4.8 mm = 0.189 in; final 10.0048
    { values: { mat: 'steel', len: 10, dt: 40 }, expect: { mm: 4.8, inches: 0.18898, final: 10.0048 }, tolerance: 1e-3 },
    // 52e-6*6*30 = 0.00936 m = 9.36 mm
    { values: { mat: 'pvc', len: 6, dt: 30 }, expect: { mm: 9.36 }, tolerance: 1e-3 },
    // 23e-6*3*-20 = -0.00138 m = -1.38 mm
    { values: { mat: 'aluminium', len: 3, dt: -20 }, expect: { mm: -1.38 }, tolerance: 1e-3 },
  ],
});
