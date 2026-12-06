import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

const LBFT_PER_NM = 0.737562;

export default defineCalculator({
  slug: 'bolt-torque-preload',
  title: 'Bolt Torque Calculator (Target Preload)',
  category: 'construction',
  description: 'Estimate the tightening torque for a bolt from its diameter, target clamp load and nut factor (dry, lubricated or plated), using the short-form T = K × D × F.',
  keywords: ['bolt torque calculator', 'bolt preload calculator', 'torque from preload', 'nut factor k', 'fastener tightening torque'],
  updated: '2026-12-06',
  inputs: [
    { id: 'd', label: 'Nominal bolt diameter', type: 'number', default: 10, min: 1, max: 100, step: 0.5, suffix: 'mm', info: 'The thread size, for example 10 for an M10 bolt.' },
    { id: 'f', label: 'Target preload (clamp load)', type: 'number', default: 20, min: 0, max: 5000, step: 0.5, suffix: 'kN', info: 'The tension you want in the bolt. Often 60 to 75% of its proof load; check the bolt grade.' },
    { id: 'k', label: 'Surface condition (nut factor K)', type: 'select', default: '0.20', options: [{ value: '0.20', label: 'Dry, plain steel (K = 0.20)' }, { value: '0.17', label: 'Plated, e.g. zinc (K = 0.17)' }, { value: '0.15', label: 'Lubricated (K = 0.15)' }], info: 'Typical values only. Friction varies a lot, so the real preload can be well off the target.' },
  ],
  outputs: [
    { id: 'nm', label: 'Tightening torque', format: 'number', precision: 1, suffix: ' N·m', primary: true, info: 'T = K × D × F.' },
    { id: 'lbft', label: 'Tightening torque', format: 'number', precision: 1, suffix: ' lb-ft', info: 'The same torque in pound-feet.' },
  ],
  compute: (x) => {
    const D = num(x.d);
    const F = num(x.f);
    const K = Number(x.k);
    if (D === null || F === null || !Number.isFinite(K)) return { nm: null };
    if (D <= 0) return { nm: null, error: 'Enter a bolt diameter above 0.' };
    if (F < 0) return { nm: null, error: 'Enter a preload of 0 or more.' };
    const T = K * (D / 1000) * (F * 1000); // N·m
    const ks = [0.15, 0.17, 0.2];
    return {
      nm: T, lbft: T * LBFT_PER_NM,
      chart: {
        type: 'bar' as const,
        title: 'Torque for the same preload by surface condition',
        categories: ['Lubricated', 'Plated', 'Dry'],
        format: { format: 'number' as const, suffix: ' N·m' },
        highlight: ks.indexOf(K),
        series: [{ name: 'Torque', values: ks.map((k) => k * (D / 1000) * (F * 1000)) }],
      },
      note: 'Short-form estimate only. Follow the manufacturer\'s torque spec when there is one, and never reuse a lubricated figure on a dry bolt: the same torque on a lubricated bolt can over-tighten it.',
      steps: [
        `T = K × D × F = ${K} × ${fmt(D / 1000, 4)} m × ${fmt(F * 1000, 0)} N`,
        `T = ${fmt(T, 1)} N·m = ${fmt(T * LBFT_PER_NM, 1)} lb-ft`,
      ],
    };
  },
  content: {
    formula: [
      'T = K × D × F',
      'T: tightening torque, K: nut factor (friction), D: nominal bolt diameter, F: target preload',
    ],
    body: [
      'Tightening a bolt stretches it like a very stiff spring, and that tension clamps the joint together. Most of the torque you apply is lost to friction under the head and in the threads, so the nut factor K lumps those losses into one number.',
      'Dry plain steel is often taken as K = 0.20, plated around 0.17 and lubricated around 0.15. These are typical values, not guarantees. Friction varies enough that real preload can land well above or below the target, so treat the answer as a starting point. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What torque gives 20 kN of preload on an M10 bolt?', a: 'With a dry nut factor of 0.20: T = 0.20 × 0.010 m × 20,000 N = 40.0 N·m, about 29.5 lb-ft.' },
      { q: 'Why does lubricating a bolt change the torque?', a: 'Less friction means more of the torque becomes bolt tension. Using the dry torque on a lubricated bolt can over-tighten it, so lower K and torque accordingly.' },
      { q: 'Is this the same as the torque on the manufacturer\'s chart?', a: 'Not necessarily. Charts account for bolt grade, thread pitch and lubricant. Use the manufacturer\'s spec when you have one.' },
      { q: 'What preload should I aim for?', a: 'A common rule is 60 to 75% of the bolt\'s proof load, which depends on its grade. This calculator takes the preload as an input and does not choose it for you.' },
    ],
    sources: [{ label: 'Wikipedia, Torque (bolted joints and the nut factor)', url: 'https://en.wikipedia.org/wiki/Bolted_joint' }],
  },
  related: ['torque-horsepower', 'thermal-linear-expansion', 'work-and-power'],
  examples: [
    // 0.20*0.010*20000 = 40.0 N·m; *0.737562 = 29.502 lb-ft
    { values: { d: 10, f: 20, k: '0.20' }, expect: { nm: 40, lbft: 29.50248 }, tolerance: 1e-3 },
    // 0.15*0.012*30000 = 54 N·m
    { values: { d: 12, f: 30, k: '0.15' }, expect: { nm: 54 }, tolerance: 1e-3 },
    // 0.17*0.008*10000 = 13.6 N·m
    { values: { d: 8, f: 10, k: '0.17' }, expect: { nm: 13.6 }, tolerance: 1e-3 },
  ],
});
