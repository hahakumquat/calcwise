import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const K = 8.9875517923e9;

// Coulombs per unit, metres per unit.
const Q: Record<string, { label: string; c: number }> = {
  uc: { label: 'µC', c: 1e-6 },
  nc: { label: 'nC', c: 1e-9 },
  c: { label: 'C', c: 1 },
};
const D: Record<string, { label: string; m: number }> = {
  m: { label: 'm', m: 1 },
  cm: { label: 'cm', m: 0.01 },
  mm: { label: 'mm', m: 0.001 },
};

export default defineCalculator({
  slug: 'coulombs-law',
  title: 'Coulomb\'s Law Calculator (Force Between Charges)',
  category: 'other',
  description: 'Calculate the electric force between two point charges with Coulomb\'s law, F = k q1 q2 / r², and see whether the charges attract or repel.',
  metaDescription: 'Coulomb\'s law calculator: enter two charges (µC, nC or C) and the distance to get the electric force in newtons and whether it attracts or repels.',
  updated: '2026-11-29',
  keywords: ['coulomb\'s law calculator', 'electric force calculator', 'force between two charges', 'coulomb force formula', 'electrostatic force calculator', 'F = kq1q2/r^2'],
  inputs: [
    { id: 'qUnit', label: 'Charge unit', type: 'select', segmented: true, default: 'uc', options: [
      { value: 'uc', label: 'µC' },
      { value: 'nc', label: 'nC' },
      { value: 'c', label: 'C' },
    ], info: 'Unit for both charges. 1 C is a very large charge, so µC and nC are more common in practice.' },
    { id: 'q1', label: 'Charge 1', type: 'number', default: 1, step: 0.1, info: 'First charge in the unit above. Use a negative number for a negative charge.' },
    { id: 'q2', label: 'Charge 2', type: 'number', default: 1, step: 0.1, info: 'Second charge in the unit above. Use a negative number for a negative charge.' },
    { id: 'dUnit', label: 'Distance unit', type: 'select', segmented: true, default: 'm', options: [
      { value: 'm', label: 'm' },
      { value: 'cm', label: 'cm' },
      { value: 'mm', label: 'mm' },
    ], info: 'Unit for the distance between the charges.' },
    { id: 'r', label: 'Distance between charges', type: 'number', default: 0.1, min: 0, step: 0.01, info: 'Distance between the centres of the two charges, in the unit above. Must be above 0.' },
  ],
  outputs: [
    { id: 'force', label: 'Force magnitude (N)', format: 'number', precision: 6, primary: true, info: 'The size of the electric force on each charge, in newtons. Each charge feels the same force in opposite directions.' },
    { id: 'nature', label: 'Type of force', format: 'text', info: 'Like charges (both positive or both negative) repel. Opposite charges attract.' },
    { id: 'signed', label: 'Signed force (N)', format: 'number', precision: 6, info: 'F = k q₁ q₂ ÷ r². Positive means repulsive, negative means attractive.' },
  ],
  compute: (x) => {
    const qu = Q[typeof x.qUnit === 'string' ? x.qUnit : 'uc'] ?? Q.uc;
    const du = D[typeof x.dUnit === 'string' ? x.dUnit : 'm'] ?? D.m;
    const a = num(x.q1), b = num(x.q2), rIn = num(x.r);
    if (a === null || b === null || rIn === null) return { force: null };
    if (rIn <= 0) return { force: null, error: 'Enter a distance above 0.' };
    const q1 = a * qu.c, q2 = b * qu.c, r = rIn * du.m;
    const signed = (K * q1 * q2) / (r * r);
    const mag = Math.abs(signed);
    const nature = signed > 0 ? 'Repulsive' : signed < 0 ? 'Attractive' : 'No force';
    const steps = [
      `q₁ = ${fmt(q1, 6)} C, q₂ = ${fmt(q2, 6)} C, r = ${fmt(r, 6)} m`,
      `F = k × q₁ × q₂ ÷ r² = ${fmt(K, 8)} × ${fmt(q1 * q2, 6)} ÷ ${fmt(r * r, 6)}`,
      `F = ${fmt(signed, 6)} N (${nature.toLowerCase()})`,
    ];
    const mults = [0.5, 1, 1.5, 2, 3, 4];
    return {
      force: mag,
      nature,
      signed,
      tone: 'ok',
      badge: signed === 0 ? 'No force between them' : `${fmt(mag, 4)} N, ${nature.toLowerCase()}`,
      chart: {
        type: 'line',
        title: 'Force at other distances (N)',
        x: mults.map((k) => +(rIn * k).toPrecision(6)),
        xLabel: `Distance (${du.label})`,
        yLabel: 'Force (N)',
        series: [{ name: 'Force', values: mults.map((k) => mag / (k * k)) }],
      },
      steps,
      note: 'Valid for point charges, or uniformly charged spheres measured centre to centre, in a vacuum or air. Doubling the distance cuts the force to a quarter.',
    };
  },
  content: {
    formula: ['F = k × q₁ × q₂ ÷ r²', 'k = 8.9875517923 × 10⁹ N m² ÷ C²', 'Positive F repels, negative F attracts'],
    body: [
      'Coulomb\'s law gives the electric force between two point charges. It grows with the product of the charges and falls with the square of the distance between them. The constant k is about 8.99 × 10⁹ N m² ÷ C² in a vacuum, and very nearly the same in air.',
      'Two charges of +1 µC each, 0.1 m apart: F = 8.98755 × 10⁹ × (10⁻⁶ × 10⁻⁶) ÷ 0.01 = 0.8988 N, and because both are positive the force is repulsive.',
      'Now take +2 µC and −3 µC at 0.5 m. The product is −6 × 10⁻¹² C², so F = 8.98755 × 10⁹ × 6 × 10⁻¹² ÷ 0.25 = 0.2157 N, and the negative sign means the charges attract.',
      'Like the law of gravity, it is an inverse-square law: halve the distance and the force becomes four times larger. Each charge feels the same size of force, pointing in opposite directions.',
    ],
    faq: [
      { q: 'What is Coulomb\'s law?', a: 'F = k × q₁ × q₂ ÷ r², where k is 8.9875517923 × 10⁹ N m² ÷ C², q₁ and q₂ are the charges in coulombs and r is the distance in metres.' },
      { q: 'How do I know if the force attracts or repels?', a: 'Like charges repel and opposite charges attract. In the formula, a positive F means repulsion and a negative F means attraction.' },
      { q: 'What is the force between two 1 µC charges 0.1 m apart?', a: 'About 0.8988 N, repulsive.' },
      { q: 'What happens if I double the distance?', a: 'The force drops to one quarter, because distance is squared.' },
      { q: 'Why does the calculator reject a distance of zero?', a: 'The formula divides by r², so a zero distance would give an infinite force. Real charges are never exactly zero distance apart.' },
    ],
    sources: [],
  },
  related: ['ohms-law', 'frequency-wavelength', 'kinetic-energy', 'hookes-law-spring'],
  examples: [
    // 8.9875517923e9 * 1e-12 / 0.01 = 0.89875518 N repulsive
    { values: { qUnit: 'uc', q1: 1, q2: 1, dUnit: 'm', r: 0.1 }, expect: { force: 0.898755, signed: 0.898755, nature: 'Repulsive' }, tolerance: 0.000001 },
    // 8.9875517923e9 * (2e-6 * -3e-6) / 0.25 = -0.215701243 N attractive
    { values: { qUnit: 'uc', q1: 2, q2: -3, dUnit: 'm', r: 0.5 }, expect: { force: 0.215701, signed: -0.215701, nature: 'Attractive' }, tolerance: 0.000001 },
    // 10 cm = 0.1 m, so same as example 1
    { values: { qUnit: 'uc', q1: 1, q2: 1, dUnit: 'cm', r: 10 }, expect: { force: 0.898755 }, tolerance: 0.000001 },
  ],
});
