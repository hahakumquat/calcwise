import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const AVOGADRO = 6.02214076e23;

export default defineCalculator({
  slug: 'grams-to-moles',
  title: 'Grams to Moles Calculator (and Molecules)',
  category: 'other',
  description: 'Convert grams to moles and number of molecules from a mass and a molar mass, or work back from moles to grams. Runs in your browser.',
  keywords: ['grams to moles calculator', 'moles from mass', 'mass to moles', 'grams to molecules', 'moles to grams'],
  updated: '2026-12-08',
  inputs: [
    { id: 'mass', label: 'Mass', type: 'number', suffix: 'g', default: 18.015, min: 0, step: 0.001, info: 'The mass of the sample in grams.' },
    { id: 'molarMass', label: 'Molar mass', type: 'number', suffix: 'g/mol', default: 18.015, min: 0.0001, step: 0.001, info: 'Sum of the atomic masses in the formula, in grams per mole. Water is 18.015.' },
  ],
  outputs: [
    { id: 'moles', label: 'Moles', format: 'number', precision: 4, suffix: ' mol', primary: true, info: 'Mass ÷ molar mass.' },
    { id: 'molecules', label: 'Particles', format: 'number', precision: 4, info: 'Moles × 6.02214076 × 10²³ (the exact Avogadro constant).' },
  ],
  compute: (x) => {
    const mass = num(x.mass);
    const mm = num(x.molarMass);
    if (mass === null || mm === null) return { moles: null };
    if (mass < 0) return { moles: null, error: 'Mass cannot be negative.' };
    if (mm <= 0) return { moles: null, error: 'Molar mass must be greater than zero.' };
    const moles = mass / mm;
    return {
      moles,
      molecules: moles * AVOGADRO,
      chart: { type: 'bar', title: 'Moles in the sample', categories: ['Sample', '1 mole'], series: [{ name: 'mol', values: [moles, 1] }], format: { format: 'number' } },
      steps: [
        `Moles = ${mass} g ÷ ${mm} g/mol = ${moles.toPrecision(5)} mol`,
        `Particles = ${moles.toPrecision(5)} × 6.02214076 × 10²³ = ${(moles * AVOGADRO).toExponential(4)}`,
      ],
      note: 'To go the other way, grams = moles × molar mass.',
    };
  },
  content: {
    formula: ['Moles = mass ÷ molar mass', 'Particles = moles × 6.02214076 × 10²³'],
    body: [
      'A mole is a fixed count of particles, 6.02214076 × 10²³ of them. The molar mass links that count to something you can weigh: one mole of a substance weighs its molar mass in grams.',
      'To find the molar mass, add the atomic masses of every atom in the formula. Water, H2O, is 2 × 1.008 + 15.999 = 18.015 g/mol.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['18.015 g of water with a molar mass of 18.015 g/mol is exactly 1 mole, or 6.022 × 10²³ molecules. 58.44 g of table salt (NaCl, 58.44 g/mol) is also 1 mole.'] },
    ],
    faq: [
      { q: 'How do I convert grams to moles?', a: 'Divide the mass in grams by the molar mass in grams per mole. 36.03 g of water is 36.03 ÷ 18.015 = 2.000 mol.' },
      { q: 'How do I convert moles to grams?', a: 'Multiply moles by the molar mass. 0.5 mol of NaCl is 0.5 × 58.44 = 29.22 g.' },
      { q: 'What is Avogadro’s number?', a: 'It is 6.02214076 × 10²³ per mole, an exact value since the 2019 SI redefinition.' },
      { q: 'Does it work for ionic compounds?', a: 'Yes, but the particles are formula units, not molecules.' },
    ],
    sources: [{ label: 'BIPM SI Brochure (9th ed.): the mole and the Avogadro constant N_A = 6.02214076 × 10²³ mol⁻¹' }],
  },
  related: ['molarity-calculator', 'percent-yield-calculator', 'limiting-reagent-calculator'],
  examples: [
    { values: { mass: 18.015, molarMass: 18.015 }, expect: { moles: 1, molecules: 6.02214076e23 }, tolerance: 1e-9 },
    // 29.22 / 58.44 = 0.5 mol
    { values: { mass: 29.22, molarMass: 58.44 }, expect: { moles: 0.5, molecules: 3.01107038e23 }, tolerance: 1e-9 },
  ],
});
