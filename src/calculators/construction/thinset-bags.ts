import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'thinset-bags',
  title: 'Thinset Bags Calculator',
  category: 'construction',
  description: 'Estimate how many bags of thinset mortar a tile job needs from the floor area, the coverage printed on the bag and a waste allowance.',
  keywords: ['how much thinset do I need', 'thinset calculator', 'thinset bags needed', 'mortar for tile floor', 'thinset coverage per bag'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Area to tile', type: 'number', suffix: 'ft²', default: 120, min: 0, step: 5, info: 'Floor or wall area to be covered with tile, in square feet.' },
    { id: 'coverage', label: 'Coverage per bag', type: 'number', suffix: 'ft²', default: 80, min: 0, step: 1, help: 'Check the bag and your trowel notch.', info: 'Square feet one bag covers. It depends on the brand, the trowel notch size and whether you back-butter large tiles. The default is an example only; read the bag.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra mortar for uneven subfloors, back-buttering and spillage. 10% is an example; adjust for your job.' },
  ],
  outputs: [
    { id: 'bags', label: 'Bags to buy', format: 'integer', primary: true, info: 'Area × (1 + waste) ÷ coverage per bag, rounded up to whole bags.' },
    { id: 'exact', label: 'Bags before rounding', format: 'number', precision: 2, info: 'The exact figure before rounding up to full bags.' },
    { id: 'areaWaste', label: 'Area with waste', format: 'number', precision: 1, suffix: 'ft²', info: 'Area × (1 + waste).' },
  ],
  compute: (v) => {
    const area = num(v.area);
    const coverage = num(v.coverage);
    const waste = num(v.waste);
    if (area === null || coverage === null || waste === null) return { bags: null };
    if (area < 0 || waste < 0) return { bags: null, error: 'Enter values of 0 or more.' };
    if (coverage <= 0) return { bags: null, error: 'Coverage per bag must be more than 0. Check the bag.' };
    const areaWaste = area * (1 + waste / 100);
    const exact = areaWaste / coverage;
    const bags = Math.ceil(exact - 1e-9);
    return {
      bags,
      exact,
      areaWaste,
      tone: 'ok',
      badge: `${fmt(bags)} ${bags === 1 ? 'bag' : 'bags'}`,
      chart: {
        type: 'bar',
        title: 'Bags of thinset',
        categories: ['Exact', 'To buy'],
        series: [{ name: 'Bags', values: [+exact.toFixed(2), bags] }],
        format: { format: 'number' },
      },
      steps: [
        `Area with waste = ${fmt(area)} × (1 + ${fmt(waste)}%) = ${fmt(+areaWaste.toFixed(2))} ft²`,
        `Bags = ${fmt(+areaWaste.toFixed(2))} ÷ ${fmt(coverage)} = ${fmt(+exact.toFixed(3))}, rounded up to ${fmt(bags)}`,
      ],
      note: 'Coverage depends on the mortar brand, trowel notch and tile size. Use the figure printed on your bag, and ask your supplier if unsure.',
    };
  },
  content: {
    formula: ['Area with waste = area × (1 + waste)', 'Bags = area with waste ÷ coverage per bag, rounded up'],
    body: [
      'Thinset coverage is printed on the bag, usually as a range for different trowel notches. A small notch on small tile covers far more floor than a large notch on big tile, so the coverage number is the one that matters most. Enter the figure for your trowel, not a generic one.',
      'For the default 120 ft² floor with 10% waste, you need 132 ft² of mortar coverage. At 80 ft² per bag that is 1.65 bags, so buy 2. For 400 ft² at 95 ft² per bag and 10% waste, the answer is 4.63, which rounds up to 5 bags.',
      'Always round up, since leftover dry mortar is cheaper than a mid-job trip to the store. Large format tiles that need back-buttering use more mortar, so raise the waste allowance. To count the tiles and grout themselves, use the tile calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many bags of thinset for 120 square feet?', a: 'At 80 ft² per bag and 10% waste, 120 ft² needs 1.65 bags, so you would buy 2 bags. Your bag may cover more or less.' },
      { q: 'How much does one bag of thinset cover?', a: 'It varies by brand and trowel notch, often from about 40 to 100 ft² for a 50 lb bag. Read the label for your notch size.' },
      { q: 'How many bags for 400 sq ft?', a: 'At 95 ft² per bag and 10% waste, 400 ft² needs 4.63 bags, which rounds up to 5.' },
      { q: 'Should I add waste to the thinset?', a: 'Usually yes. Uneven subfloors, back-buttering and spills all use extra mortar. The 10% default is an example, so adjust it for your job.' },
    ],
    sources: [],
  },
  related: ['tile', 'square-footage', 'flooring'],
  examples: [
    // 120 × 1.10 = 132; 132 / 80 = 1.65 -> 2 bags
    { values: { area: 120, coverage: 80, waste: 10 }, expect: { bags: 2, exact: 1.65, areaWaste: 132 }, tolerance: 1e-6 },
    // 400 × 1.10 = 440; 440 / 95 = 4.631579 -> 5 bags
    { values: { area: 400, coverage: 95, waste: 10 }, expect: { bags: 5, exact: 4.631579, areaWaste: 440 }, tolerance: 1e-5 },
    // 160 × 1.0 / 80 = 2 exactly -> 2 bags
    { values: { area: 160, coverage: 80, waste: 0 }, expect: { bags: 2, exact: 2, areaWaste: 160 }, tolerance: 1e-6 },
  ],
});
