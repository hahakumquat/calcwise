import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'limiting-reagent-calculator',
  title: 'Limiting Reagent Calculator: Product and Excess',
  category: 'other',
  description: 'Find the limiting reagent of a two-reactant reaction, the grams of product it can make and how much of the other reactant is left over. Runs in your browser.',
  keywords: ['limiting reagent calculator', 'limiting reactant calculator', 'theoretical yield calculator', 'excess reactant', 'stoichiometry calculator'],
  updated: '2026-12-08',
  inputs: [
    { id: 'massA', label: 'Reactant A mass', type: 'number', suffix: 'g', default: 4, min: 0, step: 0.01, info: 'Grams of the first reactant you are using.' },
    { id: 'molarA', label: 'Reactant A molar mass', type: 'number', suffix: 'g/mol', default: 2.016, min: 0.0001, step: 0.001, info: 'Grams per mole of reactant A. H2 is 2.016 g/mol.' },
    { id: 'coefA', label: 'Reactant A coefficient', type: 'number', default: 2, min: 0.0001, step: 1, info: 'Its number in the balanced equation. In 2 H2 + O2 → 2 H2O, H2 is 2.' },
    { id: 'massB', label: 'Reactant B mass', type: 'number', suffix: 'g', default: 32, min: 0, step: 0.01, info: 'Grams of the second reactant.' },
    { id: 'molarB', label: 'Reactant B molar mass', type: 'number', suffix: 'g/mol', default: 31.998, min: 0.0001, step: 0.001, info: 'Grams per mole of reactant B. O2 is 31.998 g/mol.' },
    { id: 'coefB', label: 'Reactant B coefficient', type: 'number', default: 1, min: 0.0001, step: 1, info: 'Its number in the balanced equation. In 2 H2 + O2 → 2 H2O, O2 is 1.' },
    { id: 'coefP', label: 'Product coefficient', type: 'number', default: 2, min: 0.0001, step: 1, info: 'Its number in the balanced equation. In 2 H2 + O2 → 2 H2O, water is 2.' },
    { id: 'molarP', label: 'Product molar mass', type: 'number', suffix: 'g/mol', default: 18.015, min: 0.0001, step: 0.001, info: 'Grams per mole of the product you want. Water is 18.015 g/mol.' },
  ],
  outputs: [
    { id: 'product', label: 'Maximum product', format: 'number', precision: 3, suffix: ' g', primary: true, info: 'The most product the limiting reagent can make, in grams. This is the theoretical yield.' },
    { id: 'limiting', label: 'Limiting reagent', format: 'text', info: 'The reactant that runs out first. Both are listed if they run out together.' },
    { id: 'excess', label: 'Excess reactant left over', format: 'number', precision: 3, suffix: ' g', info: 'Mass of the other reactant still unused when the limiting one is gone.' },
    { id: 'productMol', label: 'Product moles', format: 'number', precision: 4, suffix: ' mol', info: 'Moles of product made.' },
  ],
  compute: (x) => {
    const mA = num(x.massA), MA = num(x.molarA), aA = num(x.coefA);
    const mB = num(x.massB), MB = num(x.molarB), aB = num(x.coefB);
    const aP = num(x.coefP), MP = num(x.molarP);
    if ([mA, MA, aA, mB, MB, aB, aP, MP].some((v) => v === null)) return { product: null };
    if (mA! < 0 || mB! < 0) return { product: null, error: 'Masses cannot be negative.' };
    if (MA! <= 0 || MB! <= 0 || MP! <= 0 || aA! <= 0 || aB! <= 0 || aP! <= 0) {
      return { product: null, error: 'Molar masses and coefficients must be greater than zero.' };
    }
    const nA = mA! / MA!;
    const nB = mB! / MB!;
    // extent of reaction each reactant allows, in units of the balanced equation
    const extA = nA / aA!;
    const extB = nB / aB!;
    const ext = Math.min(extA, extB);
    const productMol = ext * aP!;
    const product = productMol * MP!;
    const tie = Math.abs(extA - extB) < 1e-12;
    const limiting = tie ? 'Both (run out together)' : extA < extB ? 'Reactant A' : 'Reactant B';
    const excessIsB = extA < extB;
    const leftMol = excessIsB ? nB - ext * aB! : nA - ext * aA!;
    const excess = leftMol * (excessIsB ? MB! : MA!);
    return {
      product,
      limiting,
      excess: tie ? 0 : excess,
      productMol,
      tone: 'ok',
      badge: tie ? 'Both run out' : `${limiting} limits`,
      chart: {
        type: 'bar',
        title: 'Moles of each reactant',
        categories: ['Reactant A', 'Reactant B'],
        series: [{ name: 'mol', values: [+nA.toFixed(5), +nB.toFixed(5)] }],
        format: { format: 'number' },
      },
      steps: [
        `Moles A = ${mA} g ÷ ${MA} g/mol = ${nA.toFixed(5)} mol; moles B = ${mB} g ÷ ${MB} g/mol = ${nB.toFixed(5)} mol`,
        `Reaction extent: A allows ${extA.toFixed(5)}, B allows ${extB.toFixed(5)}; the smaller one limits`,
        `Product = ${productMol.toFixed(5)} mol × ${MP} g/mol = ${product.toFixed(3)} g`,
      ],
      note: 'Assumes the reaction goes to completion with the balanced equation you enter. Real yields are lower, see percent yield.',
    };
  },
  content: {
    formula: [
      'Moles = mass (g) ÷ molar mass (g/mol), for each reactant',
      'Extent for each reactant = moles ÷ its coefficient; the smallest extent is the limiting reagent',
      'Product (g) = limiting extent × product coefficient × product molar mass',
      'Excess left = other reactant moles − limiting extent × its coefficient, then × its molar mass',
    ],
    body: [
      'In a reaction, the reactants combine in fixed ratios set by the balanced equation. If you do not have exactly that ratio, one reactant is used up first. That one is the limiting reagent, and it sets the maximum amount of product.',
      'The quickest test is to divide each reactant’s moles by its coefficient. The smaller number is the one that runs out. The calculator then works out the product from that limit and how much of the other reactant is left.',
      'The result assumes the reaction goes to completion as written. Real reactions often lose product, so compare the answer with the actual yield when you measure it.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'Burn 4.0 g of H2 (2.016 g/mol) with 32.00 g of O2 (31.998 g/mol) in 2 H2 + O2 → 2 H2O. Moles: H2 = 1.9841 mol, O2 = 1.0001 mol. Extent: H2 gives 1.9841 ÷ 2 = 0.9921, O2 gives 1.0001 ÷ 1 = 1.0001, so H2 limits. Water = 0.9921 × 2 = 1.9841 mol × 18.015 g/mol = 35.744 g. O2 used = 0.9921 mol, so 0.0080 mol (0.256 g) of O2 is left over.',
        ],
      },
    ],
    faq: [
      { q: 'How do I find the limiting reagent?', a: 'Convert each mass to moles, divide each by its coefficient in the balanced equation, and the smaller result is the limiting reagent.' },
      { q: 'What if both reactants run out together?', a: 'That is the stoichiometric ratio. The calculator reports both as running out, and the excess is zero.' },
      { q: 'Why does the answer say "maximum product"?', a: 'Because it assumes a complete reaction. The percent yield compares a measured product mass with this maximum.' },
      { q: 'Does this work for reactions with more than two reactants?', a: 'No. It handles two reactants and one product. For more reactants, find the smallest extent across all of them in the same way.' },
      { q: 'Do I need the balanced equation?', a: 'Yes. The coefficients must come from a balanced equation, or the ratio of moles will be wrong.' },
    ],
    sources: [
      { label: 'Standard general chemistry textbook, stoichiometry chapter: limiting reactant and theoretical yield' },
    ],
  },
  related: ['percent-yield-calculator', 'molarity-calculator', 'solution-dilution'],
  examples: [
    // H2 limits: extent 0.9921; water 1.9841 mol x 18.015 = 35.744 g; O2 left 0.256 g
    { values: { massA: 4, molarA: 2.016, coefA: 2, massB: 32, molarB: 31.998, coefB: 1, coefP: 2, molarP: 18.015 }, expect: { product: 35.74404761904762, productMol: 1.9841269841269842, excess: 0.25595238095237804 }, tolerance: 1e-6 },
    // O2 limits: extent 1.0000625; water 2.00013 mol x 18.015 = 36.032 g; H2 left 5.968 g
    { values: { massA: 10, molarA: 2.016, coefA: 2, massB: 32, molarB: 31.998, coefB: 1, coefP: 2, molarP: 18.015 }, expect: { product: 36.032252015750984, excess: 5.967747984249016 }, tolerance: 1e-6 },
    // exact stoichiometry: 4.032 g H2 and 31.998 g O2 -> both run out, product 2 x 1.0 mol x 18.015 = 36.03 g, excess 0
    { values: { massA: 4.032, molarA: 2.016, coefA: 2, massB: 31.998, molarB: 31.998, coefB: 1, coefP: 2, molarP: 18.015 }, expect: { product: 36.03, excess: 0 }, tolerance: 1e-6 },
  ],
});
