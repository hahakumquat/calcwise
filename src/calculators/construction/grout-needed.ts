import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'grout-needed',
  title: 'Grout Calculator',
  category: 'construction',
  description: 'How much grout do you need? Enter the tile area, tile size, joint width and thickness to get pounds of grout and bags to buy, with waste.',
  keywords: ['how much grout do i need', 'grout calculator', 'pounds of grout', 'grout for tile floor', 'grout bags needed', 'grout joint volume'],
  updated: '2026-12-08',
  inputs: [
    { id: 'area', label: 'Area to tile', type: 'number', suffix: 'ft²', default: 100, min: 0, step: 5, info: 'Floor or wall area to be grouted, in square feet.' },
    { id: 'tileLen', label: 'Tile length', type: 'number', suffix: 'in', default: 12, min: 0, step: 0.25, info: 'Printed on the box. Use the real size if it differs from the nominal one.' },
    { id: 'tileWid', label: 'Tile width', type: 'number', suffix: 'in', default: 12, min: 0, step: 0.25, info: 'For a square tile, enter the same value as the length.' },
    { id: 'joint', label: 'Grout joint width', type: 'number', suffix: 'in', default: 0.125, min: 0, step: 0.0625, help: '1/8 in = 0.125. 1/4 in = 0.25.', info: 'The gap between tiles that the grout fills.' },
    { id: 'thickness', label: 'Tile thickness', type: 'number', suffix: 'in', default: 0.375, min: 0, step: 0.0625, help: '3/8 in = 0.375.', info: 'Depth of the joint to fill. Use the tile thickness, or less if the joint is not filled to the bottom.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 10, min: 0, step: 1, info: 'Extra grout for spillage, uneven edges and cleanup. 10% is an example; adjust for your job.' },
    { id: 'density', label: 'Grout density (assumed)', type: 'number', suffix: 'lb/ft³', default: 100, min: 0, step: 5, help: 'An assumption. Check the product data sheet.', info: 'Assumed weight of packed grout per cubic foot. 100 lb/ft³ is a round-number assumption, not a measured value for any product. Replace it with your grout manufacturer figure if you have one.' },
    { id: 'bagSize', label: 'Bag size', type: 'number', suffix: 'lb', default: 10, min: 0, step: 1, optional: true, placeholder: 'Optional', info: 'Weight of one bag of grout. Leave blank if you only need the weight.' },
  ],
  outputs: [
    { id: 'pounds', label: 'Grout to buy', format: 'number', precision: 2, suffix: 'lb', primary: true, info: 'Grout needed including the waste allowance.' },
    { id: 'base', label: 'Grout before waste', format: 'number', precision: 2, suffix: 'lb', info: 'Joint volume times the assumed density.' },
    { id: 'cuFt', label: 'Joint volume', format: 'number', precision: 4, suffix: 'ft³', info: 'Volume of all the grout joints.' },
    { id: 'bags', label: 'Bags to buy', format: 'integer', info: 'Pounds to buy divided by bag size, rounded up.' },
  ],
  compute: (v) => {
    const area = num(v.area), tl = num(v.tileLen), tw = num(v.tileWid), j = num(v.joint);
    const t = num(v.thickness), waste = num(v.waste), density = num(v.density), bag = num(v.bagSize);
    if (area === null || tl === null || tw === null || j === null || t === null || waste === null || density === null) return { pounds: null };
    if (area < 0 || j < 0 || t < 0 || waste < 0 || density < 0) return { pounds: null, error: 'Enter values of 0 or more.' };
    if (tl <= 0 || tw <= 0) return { pounds: null, error: 'Tile length and width must be more than 0.' };
    const perSqIn = ((tl + tw) / (tl * tw)) * j * t; // in³ of joint per in² of tiled area
    const cuIn = perSqIn * area * 144;
    const cuFt = cuIn / 1728;
    const base = cuFt * density;
    const pounds = base * (1 + waste / 100);
    const bags = bag !== null && bag > 0 ? Math.ceil(pounds / bag - 1e-9) : null;
    return {
      pounds,
      base,
      cuFt,
      bags,
      tone: 'ok',
      badge: bags !== null ? `${fmt(bags)} ${bags === 1 ? 'bag' : 'bags'}` : `${fmt(+pounds.toFixed(1))} lb`,
      chart: {
        type: 'donut',
        title: 'Grout weight',
        slices: [
          { label: 'Grout for the joints', value: base },
          { label: 'Waste allowance', value: Math.max(0, pounds - base) },
        ],
        centerValue: pounds.toFixed(1),
        centerLabel: 'lb',
      },
      steps: [
        `Joint volume per in² of tile = (${fmt(tl)} + ${fmt(tw)}) ÷ (${fmt(tl)} × ${fmt(tw)}) × ${fmt(j)} × ${fmt(t)} = ${fmt(+perSqIn.toFixed(6))} in³`,
        `Volume = ${fmt(+perSqIn.toFixed(6))} × ${fmt(area)} ft² × 144 ÷ 1728 = ${fmt(+cuFt.toFixed(4))} ft³`,
        `Weight = ${fmt(+cuFt.toFixed(4))} × ${fmt(density)} lb/ft³ = ${fmt(+base.toFixed(2))} lb, plus ${fmt(waste)}% = ${fmt(+pounds.toFixed(2))} lb`,
      ],
      note: 'The density is an assumption, so treat the result as an estimate. Check the coverage chart on your grout bag and buy a little extra.',
    };
  },
  content: {
    formula: [
      'Joint volume per in² = (length + width) ÷ (length × width) × joint width × tile thickness',
      'Volume (ft³) = joint volume per in² × area (ft²) × 144 ÷ 1728',
      'Grout (lb) = volume × density × (1 + waste %)',
    ],
    body: [
      'Grout fills the gaps between tiles, so the amount depends on how long the joints are and how big a slot each one makes. Smaller tiles have more joint length per square foot, and wider or deeper joints hold more grout. The calculator finds the joint volume for one square inch of tile, scales it to your area, then converts to weight.',
      'For the default 100 ft² of 12 × 12 inch tile with a 1/8 inch joint and 3/8 inch thickness, the joints hold 0.0651 cubic feet. At an assumed 100 lb per cubic foot that is 6.51 lb, and 10% waste makes it 7.16 lb, so one 10 lb bag is enough.',
      'The 100 lb/ft³ density is an assumption, not a measured value for any particular product. Grouts vary, and the figure that matters most is the coverage printed on your bag, so replace the density if you know it. To count the tiles and mortar, use the tile and thinset calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much grout for 100 square feet of 12 × 12 tile?', a: 'With a 1/8 inch joint, 3/8 inch thickness, 100 lb/ft³ assumed density and 10% waste, about 7.16 lb, so one 10 lb bag covers it.' },
      { q: 'How much grout for 50 square feet of 4 × 4 tile?', a: 'With a 1/4 inch joint, 1/4 inch thickness, 100 lb/ft³ and no waste, the joints hold 0.1302 cubic feet, which is 13.02 lb. That needs 2 bags of 10 lb.' },
      { q: 'Why does small tile need more grout?', a: 'Small tiles have more joints per square foot. The calculator captures this with (length + width) ÷ (length × width), which grows as the tile shrinks.' },
      { q: 'What density does the calculator use?', a: 'An assumed 100 lb per cubic foot, which you can edit. It is a round-number assumption, not a manufacturer figure.' },
    ],
    sources: [],
  },
  related: ['tile', 'thinset-bags', 'square-footage'],
  examples: [
    // (24/144) x 0.125 x 0.375 = 0.0078125 in³/in²; x 14400 = 112.5 in³ = 0.065104 ft³; x100 = 6.5104 lb; x1.1 = 7.1615 lb; 1 bag
    { values: { area: 100, tileLen: 12, tileWid: 12, joint: 0.125, thickness: 0.375, waste: 10, density: 100, bagSize: 10 }, expect: { pounds: 7.161458, base: 6.510417, cuFt: 0.065104, bags: 1 }, tolerance: 1e-5 },
    // (8/16) x 0.25 x 0.25 = 0.03125; x 7200 in² = 225 in³ = 0.130208 ft³; x100 = 13.0208 lb; no waste; 2 bags of 10
    { values: { area: 50, tileLen: 4, tileWid: 4, joint: 0.25, thickness: 0.25, waste: 0, density: 100, bagSize: 10 }, expect: { pounds: 13.020833, bags: 2 }, tolerance: 1e-5 },
  ],
});
