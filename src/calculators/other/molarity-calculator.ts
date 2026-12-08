import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'molarity-calculator',
  title: 'Molarity Calculator: Mass, Molar Mass and Volume',
  category: 'other',
  description: 'Work out the molarity (mol/L) of a solution from the mass of solute, its molar mass and the final volume. Shows the moles and the steps. Runs in your browser.',
  keywords: ['molarity calculator', 'molarity from grams', 'mol per litre calculator', 'molar concentration', 'moles from grams', 'solution concentration calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'mass', label: 'Mass of solute', type: 'number', suffix: 'g', default: 5.844, min: 0, step: 0.001, info: 'Mass of the dissolved substance, in grams. Weigh it on a balance that reads to the precision you need.' },
    { id: 'molar', label: 'Molar mass of solute', type: 'number', suffix: 'g/mol', default: 58.44, min: 0.001, step: 0.01, info: 'Grams per mole of the substance. Sodium chloride is 58.44 g/mol. Look it up in a periodic table or a chemical supplier data sheet.' },
    { id: 'volume', label: 'Final volume of solution', type: 'number', suffix: 'mL', default: 500, min: 0.001, step: 1, info: 'Total volume of the finished solution, not the volume of water you added. Use mL here; the calculator converts it to litres.' },
  ],
  outputs: [
    { id: 'molarity', label: 'Molarity', format: 'number', precision: 4, suffix: ' mol/L', primary: true, info: 'Moles of solute per litre of final solution, also written as M.' },
    { id: 'moles', label: 'Moles of solute', format: 'number', precision: 4, suffix: ' mol', info: 'Mass ÷ molar mass.' },
    { id: 'litres', label: 'Volume in litres', format: 'number', precision: 4, suffix: ' L', info: 'Final volume ÷ 1000.' },
  ],
  compute: (x) => {
    const mass = num(x.mass);
    const molar = num(x.molar);
    const vol = num(x.volume);
    if (mass === null || molar === null || vol === null) return { molarity: null };
    if (mass < 0) return { molarity: null, error: 'Mass cannot be negative.' };
    if (molar <= 0) return { molarity: null, error: 'Molar mass must be greater than zero.' };
    if (vol <= 0) return { molarity: null, error: 'Volume must be greater than zero.' };
    const moles = mass / molar;
    const litres = vol / 1000;
    const molarity = moles / litres;
    return {
      molarity,
      moles,
      litres,
      tone: 'ok',
      badge: `${molarity.toFixed(4)} M`,
      chart: {
        type: 'bar',
        title: 'Moles of solute and litres of solution',
        categories: ['Moles (mol)', 'Litres (L)'],
        series: [{ name: 'value', values: [+moles.toFixed(5), +litres.toFixed(4)] }],
        format: { format: 'number' },
      },
      steps: [
        `Moles = ${mass} g ÷ ${molar} g/mol = ${moles.toFixed(5)} mol`,
        `Litres = ${vol} mL ÷ 1000 = ${litres.toFixed(4)} L`,
        `Molarity = ${moles.toFixed(5)} mol ÷ ${litres.toFixed(4)} L = ${molarity.toFixed(4)} mol/L`,
      ],
      note: 'Molarity uses the final volume of the solution. Dissolving 58 g of salt in 1 L of water gives a different volume from 1 L of water alone.',
    };
  },
  content: {
    formula: [
      'Moles (mol) = mass (g) ÷ molar mass (g/mol)',
      'Molarity (mol/L) = moles ÷ volume of solution (L)',
      'Volume in litres = volume in mL ÷ 1000',
    ],
    body: [
      'Molarity, written M, is the amount of dissolved substance per litre of finished solution. It is the most common way chemists state concentration because it links directly to the number of particles in a reaction.',
      'Two numbers do most of the work: the molar mass, which says how many grams make one mole of the substance, and the final volume of the solution. The final volume is what matters, so dissolve the solid first and then top the solution up to the mark.',
      'The result is only as good as the inputs. A balance that reads to 0.01 g limits the precision of a small sample, and a hydrated salt has a different molar mass from its anhydrous form.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Dissolve 5.844 g of sodium chloride (molar mass 58.44 g/mol) in enough water to make 500 mL of solution. Moles = 5.844 ÷ 58.44 = 0.1000 mol. Litres = 500 ÷ 1000 = 0.5 L. Molarity = 0.1000 ÷ 0.5 = 0.2000 mol/L.',
          'For glucose, 10 g (molar mass 180.16 g/mol) made up to 250 mL gives 0.05551 mol ÷ 0.25 L = 0.2220 mol/L.',
        ],
      },
    ],
    faq: [
      { q: 'How do I calculate molarity from grams?', a: 'Divide the grams by the molar mass to get moles, then divide the moles by the litres of solution. For 5.844 g of NaCl in 0.5 L, that is 0.1 mol ÷ 0.5 L = 0.2 M.' },
      { q: 'Should I use the volume of water or the final solution volume?', a: 'The final solution volume. Dissolved solids change the total volume, so make the solution up to the mark in a volumetric flask rather than adding a set amount of water.' },
      { q: 'What is the molar mass of a salt?', a: 'Add the atomic masses in the formula. NaCl is 22.99 + 35.45 = 58.44 g/mol. Hydrated salts include their water of crystallisation, so check the label or data sheet.' },
      { q: 'What unit should I enter the volume in?', a: 'Millilitres. The calculator converts it to litres before dividing, so 250 mL gives 0.25 L.' },
      { q: 'Does molarity change with temperature?', a: 'Yes. Volume changes slightly with temperature, so molarity does too. Most lab work quotes the value at room temperature, around 20 to 25 °C.' },
    ],
    sources: [
      { label: 'IUPAC Compendium of Chemical Terminology (the "Gold Book"): amount concentration' },
      { label: 'IUPAC standard atomic weights, for molar masses', url: 'https://iupac.qmul.ac.uk/AtWt/' },
    ],
  },
  related: ['solution-dilution', 'ph-hydrogen-ion-concentration', 'cold-brew-dilution'],
  examples: [
    // 5.844/58.44 = 0.1 mol; 0.5 L; 0.2 M
    { values: { mass: 5.844, molar: 58.44, volume: 500 }, expect: { moles: 0.1, litres: 0.5, molarity: 0.2 }, tolerance: 1e-9 },
    // 10/180.16 = 0.0555062 mol; 0.25 L; 0.2220249 M
    { values: { mass: 10, molar: 180.16, volume: 250 }, expect: { moles: 0.05550621, litres: 0.25, molarity: 0.22202486678507993 }, tolerance: 1e-6 },
    // 1 mol of anything in 1 L is 1 M: 58.44 g NaCl in 1000 mL
    { values: { mass: 58.44, molar: 58.44, volume: 1000 }, expect: { moles: 1, litres: 1, molarity: 1 }, tolerance: 1e-9 },
  ],
});
