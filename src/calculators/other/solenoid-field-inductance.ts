import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'solenoid-field-inductance',
  title: 'Solenoid Calculator (Field, Inductance)',
  category: 'other',
  description: 'Find the magnetic field, inductance and stored energy of an air-core solenoid: B = μ₀NI/ℓ and L = μ₀N²A/ℓ. Enter turns, current, length and radius.',
  keywords: ['solenoid calculator', 'solenoid magnetic field calculator', 'solenoid inductance calculator', 'air core inductor calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'N', label: 'Number of turns (N)', type: 'number', default: 500, min: 1, step: 1, info: 'Total turns of wire.' },
    { id: 'I', label: 'Current (I)', type: 'number', suffix: 'A', default: 2, min: 0, step: 0.1, info: 'Current through the coil.' },
    { id: 'len', label: 'Coil length (ℓ)', type: 'number', suffix: 'cm', default: 25, min: 0.01, step: 1, info: 'Length of the winding. Should be much longer than the radius for the formula to be accurate.' },
    { id: 'r', label: 'Coil radius', type: 'number', suffix: 'cm', default: 1, min: 0.01, step: 0.1, info: 'Radius of the coil cross-section.' },
  ],
  outputs: [
    { id: 'B', label: 'Magnetic field (inside)', format: 'number', precision: 3, primary: true, suffix: 'mT', info: 'B = μ₀ × N × I / ℓ, in millitesla.' },
    { id: 'L', label: 'Inductance', format: 'number', precision: 4, suffix: 'mH', info: 'L = μ₀ × N² × A / ℓ, in millihenries.' },
    { id: 'E', label: 'Stored energy', format: 'number', precision: 4, suffix: 'mJ', info: '½ × L × I², in millijoules.' },
  ],
  compute: (x) => {
    const N = num(x.N), I = num(x.I), l = num(x.len), r = num(x.r);
    if (N === null || I === null || l === null || r === null) return { B: null };
    if (N < 1 || l <= 0 || r <= 0) return { B: null, error: 'Turns must be at least 1, and length and radius must be greater than zero.' };
    if (I < 0) return { B: null, error: 'Current cannot be negative.' };
    const mu = 4e-7 * Math.PI, lm = l / 100, rm = r / 100, A = Math.PI * rm * rm;
    const B = (mu * N * I) / lm, L = (mu * N * N * A) / lm, E = 0.5 * L * I * I;
    return {
      B: B * 1000,
      L: L * 1000,
      E: E * 1000,
      chart: { type: 'bar', title: 'Field at fractions of the current (mT)', categories: ['25%', '50%', '75%', '100%'], series: [{ name: 'B', values: [0.25, 0.5, 0.75, 1].map((f) => B * f * 1000) }], format: { format: 'number' } },
      steps: [`B = 4π×10⁻⁷ × ${N} × ${I} ÷ ${lm} = ${(B * 1000).toFixed(3)} mT`, `L = 4π×10⁻⁷ × ${N}² × ${A.toExponential(3)} ÷ ${lm} = ${(L * 1000).toFixed(4)} mH`, `E = ½ × L × I² = ${(E * 1000).toFixed(4)} mJ`],
    };
  },
  content: {
    formula: ['B = μ₀ × N × I ÷ ℓ', 'L = μ₀ × N² × A ÷ ℓ (A = π r²)', 'E = ½ × L × I²', 'μ₀ = 4π × 10⁻⁷ T·m/A'],
    body: [
      'A solenoid is a coil of wire wound along a cylinder. Current through it makes a nearly uniform magnetic field inside, and the coil stores energy in that field.',
      'These are the ideal long-solenoid formulas for an air core. Short, fat coils, or coils with an iron core, behave differently, so treat the result as an estimate there.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['500 turns, 2 A, 25 cm long, 1 cm radius: B = 4π×10⁻⁷ × 500 × 2 ÷ 0.25 = 5.027 mT. A = π × 0.01² = 3.1416×10⁻⁴ m², so L = 4π×10⁻⁷ × 500² × 3.1416×10⁻⁴ ÷ 0.25 = 0.3948 mH. Energy = ½ × 0.3948 mH × 4 = 0.7896 mJ.'] }],
    faq: [
      { q: 'What is the magnetic field inside a solenoid?', a: 'B = μ₀ × N × I ÷ ℓ, where N ÷ ℓ is the number of turns per metre.' },
      { q: 'How do I calculate solenoid inductance?', a: 'L = μ₀ × N² × A ÷ ℓ for an air core. Doubling the turns quadruples the inductance.' },
      { q: 'Does an iron core change it?', a: 'Yes. A core multiplies both B and L by its relative permeability. This page assumes air.' },
      { q: 'When is the formula accurate?', a: 'When the coil is much longer than its radius. For short coils the real value is lower.' },
    ],
    sources: [{ label: 'Wikipedia: Solenoid' }, { label: 'University physics textbook: Ampère\'s law and inductance' }],
  },
  related: ['coulombs-law', 'rc-time-constant', 'rlc-resonant-frequency'],
  examples: [
    // B 5.0265 mT; L 0.39478 mH; E = 0.5*0.39478*4 = 0.78957 mJ
    { values: { N: 500, I: 2, len: 25, r: 1 }, expect: { B: 5.0265, L: 0.39478, E: 0.78957 }, tolerance: 0.001 },
  ],
});
