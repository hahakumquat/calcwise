import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'freezing-point-depression',
  title: 'Freezing Point Depression Calculator',
  category: 'other',
  description: 'Find the new freezing and boiling point of water with a dissolved solute: ΔT = i × K × molality. Enter solute mass, molar mass and water mass.',
  keywords: ['freezing point depression calculator', 'boiling point elevation calculator', 'colligative properties calculator', 'molality calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'mass', label: 'Solute mass', type: 'number', suffix: 'g', default: 58.44, min: 0, step: 1, info: 'Grams of dissolved substance.' },
    { id: 'molar', label: 'Solute molar mass', type: 'number', suffix: 'g/mol', default: 58.44, min: 0.0001, step: 0.1, info: 'NaCl is 58.44, sucrose 342.30, glucose 180.16.' },
    { id: 'water', label: 'Water mass', type: 'number', suffix: 'kg', default: 1, min: 0.0001, step: 0.1, info: 'Kilograms of water (1 kg is about 1 litre).' },
    { id: 'i', label: 'Van\'t Hoff factor (i)', type: 'number', default: 2, min: 1, step: 0.1, info: '1 for sugar, about 2 for table salt, about 3 for calcium chloride (ideal values).' },
  ],
  outputs: [
    { id: 'freeze', label: 'New freezing point', format: 'number', precision: 2, primary: true, suffix: '°C', info: '0 − i × 1.86 × molality, for water.' },
    { id: 'boil', label: 'New boiling point', format: 'number', precision: 3, suffix: '°C', info: '100 + i × 0.512 × molality, at normal pressure.' },
    { id: 'molality', label: 'Molality', format: 'number', precision: 3, suffix: 'mol/kg', info: 'Moles of solute per kilogram of water.' },
  ],
  compute: (x) => {
    const m = num(x.mass), M = num(x.molar), w = num(x.water), i = num(x.i);
    if (m === null || M === null || w === null || i === null) return { freeze: null };
    if (M <= 0 || w <= 0) return { freeze: null, error: 'Molar mass and water mass must be greater than zero.' };
    if (m < 0 || i < 1) return { freeze: null, error: 'Solute mass cannot be negative and the van\'t Hoff factor must be at least 1.' };
    const b = m / M / w;
    const Kf = 1.86, Kb = 0.512;
    return {
      freeze: -i * Kf * b,
      boil: 100 + i * Kb * b,
      molality: b,
      chart: { type: 'bar', title: 'Freezing point at fractions of the amount (°C)', categories: ['25%', '50%', '75%', '100%'], series: [{ name: 'Freezing point', values: [0.25, 0.5, 0.75, 1].map((f) => -i * Kf * b * f) }], format: { format: 'number' } },
      steps: [`Molality = ${m} ÷ ${M} ÷ ${w} = ${b.toFixed(3)} mol/kg`, `ΔT freezing = ${i} × 1.86 × ${b.toFixed(3)} = ${(i * Kf * b).toFixed(2)} °C`, `ΔT boiling = ${i} × 0.512 × ${b.toFixed(3)} = ${(i * Kb * b).toFixed(3)} °C`],
    };
  },
  content: {
    formula: ['molality b = (mass ÷ molar mass) ÷ kg of water', 'ΔT freezing = i × Kf × b (Kf = 1.86 °C·kg/mol)', 'ΔT boiling = i × Kb × b (Kb = 0.512 °C·kg/mol)'],
    body: [
      'Dissolving something in water lowers its freezing point and raises its boiling point. How much depends on how many particles are dissolved, not on what they are. This is why salt melts road ice and antifreeze works.',
      'The formulas are accurate for dilute solutions. For strong brines the van\'t Hoff factor drops below its ideal value, so real freezing points are a little higher than shown.',
    ],
    sections: [{ heading: 'Worked example', paragraphs: ['58.44 g of NaCl (1 mol) in 1 kg of water gives molality 1. With i = 2: freezing point = −2 × 1.86 × 1 = −3.72 °C, boiling point = 100 + 2 × 0.512 × 1 = 101.024 °C.'] }],
    faq: [
      { q: 'What is the freezing point depression formula?', a: 'ΔT = i × Kf × b, where Kf is 1.86 °C·kg/mol for water and b is the molality of the solution.' },
      { q: 'What is the van\'t Hoff factor?', a: 'The number of particles each formula unit splits into. Sugar stays whole (1), NaCl gives two ions (about 2).' },
      { q: 'Why is the real result different for strong salt solutions?', a: 'Ions attract each other, so the effective factor is below the ideal value in concentrated solutions.' },
      { q: 'Does this work for solvents other than water?', a: 'Not here. Other solvents have different constants. This page uses the values for water.' },
    ],
    sources: [{ label: 'IUPAC Gold Book: cryoscopic and ebullioscopic constants' }, { label: 'General chemistry textbook: colligative properties' }],
  },
  related: ['molarity-calculator', 'solution-dilution', 'grams-to-moles'],
  examples: [
    // b = 1; freeze = -3.72; boil = 101.024
    { values: { mass: 58.44, molar: 58.44, water: 1, i: 2 }, expect: { freeze: -3.72, boil: 101.024, molality: 1 }, tolerance: 0.001 },
    // glucose 180.16 g in 0.5 kg: b = 2; freeze = -3.72; boil = 101.024
    { values: { mass: 180.16, molar: 180.16, water: 0.5, i: 1 }, expect: { freeze: -3.72, boil: 101.024, molality: 2 }, tolerance: 0.001 },
  ],
});
