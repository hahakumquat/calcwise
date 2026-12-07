import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'belt-length-two-pulleys',
  title: 'Belt Length Calculator (Two Pulleys)',
  category: 'construction',
  description: 'Estimate the open belt length for two pulleys from the two diameters and the distance between centres, plus the wrap angle on the small pulley.',
  keywords: ['belt length calculator', 'two pulley belt length', 'v belt length formula', 'open belt drive length', 'pulley belt length', 'belt wrap angle'],
  updated: '2026-12-06',
  inputs: [
    { id: 'big', label: 'Large pulley diameter', type: 'number', unit: 'length', units: ['in', 'mm'], defaultUnit: 'in', default: 10, min: 0, info: 'Pitch diameter of the larger pulley.' },
    { id: 'small', label: 'Small pulley diameter', type: 'number', unit: 'length', units: ['in', 'mm'], defaultUnit: 'in', default: 4, min: 0, info: 'Pitch diameter of the smaller pulley.' },
    { id: 'c', label: 'Centre distance', type: 'number', unit: 'length', units: ['in', 'mm'], defaultUnit: 'in', default: 40, min: 0, info: 'Distance between the two shaft centres.' },
  ],
  outputs: [
    { id: 'len', label: 'Belt length', unit: 'length', units: ['in', 'mm'], defaultUnit: 'in', precision: 2, primary: true, info: 'Approximate length of an open belt: 2C + π(D + d) ÷ 2 + (D − d)² ÷ 4C.' },
    { id: 'wrap', label: 'Wrap angle on small pulley', suffix: '°', precision: 1, info: '180° − 2 × arcsin((D − d) ÷ 2C) × 180/π. Below about 120° a belt may slip.' },
  ],
  compute: (v) => {
    const D = num(v.big), d = num(v.small), C = num(v.c);
    if (D === null || d === null || C === null) return { len: null };
    if (D <= 0 || d <= 0 || C <= 0) return { len: null, error: 'Diameters and centre distance must be above 0.' };
    if (D < d) return { len: null, error: 'The large pulley must not be smaller than the small one.' };
    if (C <= (D - d) / 2) return { len: null, error: 'The centre distance is too short for these pulleys.' };
    const len = 2 * C + (Math.PI * (D + d)) / 2 + (D - d) ** 2 / (4 * C);
    const wrap = 180 - (2 * Math.asin((D - d) / (2 * C)) * 180) / Math.PI;
    return {
      len,
      wrap,
      tone: wrap >= 120 ? 'good' : 'warn',
      badge: wrap >= 120 ? 'Good wrap' : 'Low wrap angle',
      note: 'An approximation for an open belt. Round to the nearest standard belt size, and check the belt maker’s tables for the exact length.',
      chart: {
        type: 'bar',
        title: 'Belt length by centre distance (m)',
        categories: [0.8, 0.9, 1, 1.1, 1.2].map((k) => `${(C * k * 100).toFixed(0)} cm`),
        series: [{ name: 'Belt length', values: [0.8, 0.9, 1, 1.1, 1.2].map((k) => 2 * C * k + (Math.PI * (D + d)) / 2 + (D - d) ** 2 / (4 * C * k)) }],
        highlight: 2,
        format: { format: 'number' },
      },
      steps: [
        `L = 2 × ${C.toFixed(3)} + π × (${D.toFixed(3)} + ${d.toFixed(3)}) ÷ 2 + (${(D - d).toFixed(3)})² ÷ (4 × ${C.toFixed(3)})`,
        `Belt length = ${len.toFixed(3)} m`,
        `Wrap angle = ${wrap.toFixed(1)}°`,
      ],
    };
  },
  content: {
    formula: ['L = 2C + π(D + d) ÷ 2 + (D − d)² ÷ (4C)', 'Wrap angle = 180° − 2·asin((D − d) ÷ 2C)'],
    body: [
      'An open belt runs around two pulleys on parallel shafts. Its length is two straight runs, plus half the circumference of each pulley, plus a small correction because the belt is slightly slanted when the pulleys differ in size.',
      'Enter the two pulley diameters and the centre distance in inches or millimetres. The calculator gives the belt length and the angle of wrap on the small pulley, which affects how well the belt grips.',
      'The formula is an approximation that works well when the centre distance is several times the larger diameter. Use the belt maker’s tables to pick the exact standard size.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A 10 in and a 4 in pulley, 40 in apart: L = 80 + π × 14 ÷ 2 + 36 ÷ 160 = 80 + 21.991 + 0.225 = 102.216 in. The wrap angle on the small pulley is about 171°.'] },
    ],
    faq: [
      { q: 'What is the formula for belt length?', a: 'L ≈ 2C + π(D + d) ÷ 2 + (D − d)² ÷ 4C for an open belt, where C is the centre distance and D and d are the pulley diameters.' },
      { q: 'What belt length do I need for 10 in and 4 in pulleys, 40 in apart?', a: 'About 102.2 in.' },
      { q: 'What is a good wrap angle?', a: 'Most belt drives work best above about 120°. Below that the belt can slip.' },
      { q: 'Does it work for crossed belts?', a: 'No. A crossed belt has a different formula. This calculator is for open belts.' },
    ],
    sources: [
      { label: 'Shigley, J. E., Mischke, C. R. Mechanical Engineering Design, flexible mechanical elements (belt length formula)' },
    ],
  },
  related: ['lever-pulley-mechanical-advantage', 'bike-chain-length', 'beam-deflection'],
  examples: [
    // 80 + 21.99115 + 0.225 = 102.21615 in = 2.596 m ; inputs in metres: 10 in = 0.254 m
    { values: { big: 0.254, small: 0.1016, c: 1.016 }, expect: { len: 2.59629017, wrap: 171.397555 }, tolerance: 1e-5 },
    // D 300, d 100, C 1000 mm: 2000 + 628.3185 + 10 = 2638.3185 mm = 2.6383185 m
    { values: { big: 0.3, small: 0.1, c: 1 }, expect: { len: 2.6383185 }, tolerance: 1e-6 },
  ],
});
