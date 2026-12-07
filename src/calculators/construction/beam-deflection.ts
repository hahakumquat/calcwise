import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'beam-deflection',
  title: 'Beam Deflection Calculator (Simply Supported)',
  category: 'construction',
  description: 'Estimate the maximum deflection and bending moment of a simply supported beam under a central point load or a uniform load. Learning aid, not structural design.',
  keywords: ['beam deflection calculator', 'simply supported beam deflection', 'beam deflection formula', 'max bending moment', 'span deflection ratio', 'point load beam'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'kind',
      label: 'Load type',
      type: 'select',
      default: 'point',
      segmented: true,
      options: [
        { value: 'point', label: 'Central point load' },
        { value: 'uniform', label: 'Uniform load' },
      ],
      info: 'A point load acts at mid-span. A uniform load is spread evenly along the whole span.',
    },
    { id: 'load', label: 'Load', type: 'number', default: 5000, min: 0, step: 100, suffix: 'N or N/m', info: 'Total force in newtons for a central point load, or newtons per metre for a uniform load.' },
    { id: 'span', label: 'Span (L)', type: 'number', unit: 'length', units: ['m', 'ft'], defaultUnit: 'm', default: 4, min: 0, info: 'Distance between the two supports.' },
    { id: 'e', label: 'Young’s modulus (E)', type: 'number', suffix: 'GPa', default: 200, min: 0, step: 1, info: 'Material stiffness. Typical values: structural steel about 200 GPa, aluminium about 69 GPa, softwood about 9 to 12 GPa.' },
    { id: 'i', label: 'Second moment of area (I)', type: 'number', suffix: 'cm⁴', default: 8000, min: 0, step: 100, info: 'Section stiffness about the bending axis, from a section table or formula. 8,000 cm⁴ equals 8 × 10⁻⁵ m⁴.' },
  ],
  outputs: [
    { id: 'defl', label: 'Maximum deflection', suffix: 'mm', precision: 3, primary: true, info: 'Point load: P·L³ ÷ (48·E·I). Uniform load: 5·w·L⁴ ÷ (384·E·I).' },
    { id: 'moment', label: 'Maximum bending moment', suffix: 'N·m', precision: 0, info: 'Point load: P·L ÷ 4. Uniform load: w·L² ÷ 8.' },
    { id: 'ratio', label: 'Span ÷ deflection', precision: 0, info: 'A larger ratio means a stiffer beam. L/360 is a common limit for floors.' },
  ],
  compute: (v) => {
    const load = num(v.load), L = num(v.span), eg = num(v.e), icm = num(v.i);
    if (load === null || L === null || eg === null || icm === null) return { defl: null };
    if (load <= 0 || L <= 0 || eg <= 0 || icm <= 0) return { defl: null, error: 'Load, span, E and I must all be above 0.' };
    const EI = eg * 1e9 * icm * 1e-8;
    const point = v.kind !== 'uniform';
    const d = point ? (load * L ** 3) / (48 * EI) : (5 * load * L ** 4) / (384 * EI);
    const m = point ? (load * L) / 4 : (load * L * L) / 8;
    const ratio = L / d;
    const ok = ratio >= 360;
    return {
      defl: d * 1000,
      moment: m,
      ratio,
      tone: ok ? 'good' : 'warn',
      badge: ok ? 'Within L/360' : 'Beyond L/360',
      note: 'A learning aid for a simply supported beam of constant section, not a structural design tool. Ignores self-weight, shear deflection and load factors. Have real structures checked by an engineer.',
      chart: {
        type: 'bar',
        title: 'Deflection by span (mm)',
        categories: [0.5, 0.75, 1, 1.25, 1.5].map((k) => `${(L * k).toFixed(2)} m`),
        series: [{
          name: 'Deflection',
          values: [0.5, 0.75, 1, 1.25, 1.5].map((k) => 1000 * (point ? (load * (L * k) ** 3) / (48 * EI) : (5 * load * (L * k) ** 4) / (384 * EI))),
        }],
        highlight: 2,
        format: { format: 'number' },
      },
      steps: [
        `EI = ${eg} GPa × ${icm} cm⁴ = ${EI.toFixed(0)} N·m²`,
        point ? `δ = ${load} × ${L.toFixed(3)}³ ÷ (48 × EI) = ${(d * 1000).toFixed(3)} mm` : `δ = 5 × ${load} × ${L.toFixed(3)}⁴ ÷ (384 × EI) = ${(d * 1000).toFixed(3)} mm`,
        `Span ÷ deflection = ${ratio.toFixed(0)}`,
      ],
    };
  },
  content: {
    formula: ['Central point load: δ = P·L³ ÷ (48·E·I), M = P·L ÷ 4', 'Uniform load: δ = 5·w·L⁴ ÷ (384·E·I), M = w·L² ÷ 8'],
    body: [
      'A beam resting on two supports bends under load. How much it sags depends on the load, the span (cubed or to the fourth power, so span matters a lot), the stiffness of the material (E) and the shape of the cross-section (I).',
      'Choose a point load at mid-span or a uniform load, then enter the load, span, Young’s modulus and the second moment of area. The calculator gives the maximum deflection at mid-span and the maximum bending moment.',
      'Floors are commonly limited to a deflection of span ÷ 360 to avoid cracked finishes and bouncy feel. This is a learning aid and not a structural design tool: have anything load-bearing checked by a qualified engineer.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['A steel beam (E = 200 GPa, I = 8,000 cm⁴ = 8 × 10⁻⁵ m⁴) spans 4 m with a 5,000 N load at mid-span. δ = 5,000 × 64 ÷ (48 × 200 × 10⁹ × 8 × 10⁻⁵) = 4.167 × 10⁻⁴ m = 0.417 mm, so span ÷ deflection is 9,600 and the maximum moment is 5,000 N·m. Changed to a uniform 3,000 N/m on the same beam, δ = 0.625 mm and M = 6,000 N·m.'] },
    ],
    faq: [
      { q: 'What is the deflection formula for a simply supported beam with a central load?', a: 'δmax = P·L³ ÷ (48·E·I) at mid-span, where P is the load, L the span, E Young’s modulus and I the second moment of area.' },
      { q: 'What is the formula for a uniform load?', a: 'δmax = 5·w·L⁴ ÷ (384·E·I), where w is the load per unit length.' },
      { q: 'What is an acceptable deflection?', a: 'Floors are often limited to span ÷ 360 and roofs to span ÷ 240, but codes and materials vary. Check the rules that apply to your project.' },
      { q: 'Is this a structural design tool?', a: 'No. It is a learning aid for one idealised case. Real design needs load factors, self-weight, strength checks and a qualified engineer.' },
    ],
    sources: [
      { label: 'Gere, J. M., Goodno, B. J. Mechanics of Materials, beam deflection tables for simple beams' },
    ],
  },
  related: ['floor-joist-count', 'thermal-linear-expansion', 'bolt-torque-preload'],
  examples: [
    // EI = 200e9 × 8e-5 = 1.6e7; δ = 5000 × 64 / (48 × 1.6e7) = 4.16667e-4 m; M = 5000; ratio 9600
    { values: { kind: 'point', load: 5000, span: 4, e: 200, i: 8000 }, expect: { defl: 0.416667, moment: 5000, ratio: 9600 }, tolerance: 1e-5 },
    // δ = 5 × 3000 × 256 / (384 × 1.6e7) = 6.25e-4 m; M = 3000 × 16 / 8 = 6000; ratio 6400
    { values: { kind: 'uniform', load: 3000, span: 4, e: 200, i: 8000 }, expect: { defl: 0.625, moment: 6000, ratio: 6400 }, tolerance: 1e-6 },
  ],
});
