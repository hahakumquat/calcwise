import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'insulation-batts',
  title: 'Insulation Batts Calculator: How Many Batts',
  category: 'construction',
  description: 'Work out how many wall insulation batts you need from wall area, openings, batt size and waste, plus the number of bags if you know how many batts come in one.',
  keywords: ['how many insulation batts do I need', 'insulation batts calculator', 'wall insulation batts', 'fiberglass batt coverage', 'insulation for basement walls'],
  updated: '2026-12-01',
  inputs: [
    { id: 'area', label: 'Wall area', type: 'number', suffix: 'ft²', default: 320, min: 0, step: 10, info: 'Total area of the framed walls to insulate, in square feet: length × height of each wall, added together.' },
    { id: 'openings', label: 'Openings (windows, doors)', type: 'number', suffix: 'ft²', default: 40, min: 0, step: 5, info: 'Total area of windows and doors to subtract. Enter 0 to insulate the full area.' },
    { id: 'width', label: 'Batt width', type: 'number', suffix: 'in', default: 15, min: 1, step: 0.5, info: 'Nominal batt width. 15 in fits studs 16 in on centre and 23 in fits 24 in on centre. Check the package.' },
    { id: 'length', label: 'Batt length', type: 'number', suffix: 'in', default: 93, min: 1, step: 1, info: 'Batt length from the package. 93 in is a common precut length for 8 ft walls.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 5, min: 0, max: 100, step: 1, info: 'Extra for cuts around outlets, wiring and odd sizes. 5 to 10% is typical.' },
    { id: 'perBag', label: 'Batts per bag (optional)', type: 'number', optional: true, default: 0, min: 0, step: 1, info: 'Number of batts in one package, from the label. Leave at 0 to skip the bag count.' },
  ],
  outputs: [
    { id: 'batts', label: 'Batts to buy', format: 'integer', primary: true, info: 'Net area plus waste, divided by the area of one batt, rounded up.' },
    { id: 'net', label: 'Area to insulate', format: 'number', precision: 1, suffix: 'ft²', info: 'Wall area minus openings.' },
    { id: 'perBatt', label: 'Area per batt', format: 'number', precision: 2, suffix: 'ft²', info: 'Width × length ÷ 144. Framing members use up some of the nominal width in real walls.' },
    { id: 'bags', label: 'Bags to buy', format: 'integer', info: 'Batts ÷ batts per bag, rounded up. Shown only when you enter batts per bag.' },
  ],
  compute: (v) => {
    const A = num(v.area), O = num(v.openings) ?? 0, W = num(v.width), L = num(v.length), X = num(v.waste), B = num(v.perBag) ?? 0;
    if ([A, W, L, X].some((x) => x === null)) return { batts: null };
    if (A! < 0 || O < 0 || X! < 0 || B < 0) return { batts: null, error: 'Enter values of 0 or more.' };
    if (W! <= 0 || L! <= 0) return { batts: null, error: 'Batt width and length must be above 0.' };
    if (O > A!) return { batts: null, error: 'Openings cannot be larger than the wall area.' };
    const net = A! - O;
    const perBatt = (W! * L!) / 144;
    const exact = (net * (1 + X! / 100)) / perBatt;
    const batts = Math.ceil(exact - 1e-9);
    const bags = B > 0 ? Math.ceil(batts / B) : null;
    const wastes = [0, 5, 10, 15];
    return {
      batts,
      net,
      perBatt,
      bags,
      tone: 'ok',
      badge: `${fmt(net, 1)} ft² to insulate`,
      chart: {
        type: 'bar',
        title: 'Batts needed by waste allowance',
        categories: wastes.map((w) => `${w}%`),
        series: [{ name: 'Batts', values: wastes.map((w) => Math.ceil((net * (1 + w / 100)) / perBatt - 1e-9)) }],
        format: { format: 'integer' },
      },
      steps: [
        `Area to insulate = ${fmt(A!)} − ${fmt(O)} = ${fmt(net)} ft²`,
        `Area per batt = ${fmt(W!)} × ${fmt(L!)} ÷ 144 = ${fmt(perBatt, 4)} ft²`,
        `Batts = ${fmt(net)} × ${fmt(1 + X! / 100, 4)} ÷ ${fmt(perBatt, 4)} = ${fmt(exact)}, rounded up to ${fmt(batts, 0)}`,
        ...(bags !== null ? [`Bags = ${fmt(batts, 0)} ÷ ${fmt(B, 0)} per bag, rounded up = ${fmt(bags, 0)}`] : []),
      ],
      note: 'Framing takes up part of the wall, so real coverage differs from the nominal figure. Choose the R-value for your climate and wall depth separately; this tool only counts batts.',
    };
  },
  content: {
    formula: [
      'Area to insulate = wall area − openings',
      'Area per batt = width (in) × length (in) ÷ 144',
      'Batts = area to insulate × (1 + waste %) ÷ area per batt, rounded up',
      'Bags = batts ÷ batts per bag, rounded up',
    ],
    body: [
      'Subtract windows and doors from the wall area, add an allowance for cuts, and divide by the area of one batt. A 15 in by 93 in batt covers 9.6875 ft², so 280 ft² of wall at 5% waste needs 294 ft² of insulation, or 30.35 batts, which rounds up to 31.',
      'Pick the batt width to match your stud spacing: 15 in for studs 16 in on centre and 23 in for 24 in on centre. The R-value depends on your climate and the wall depth, so check local building guidance. Stud and plate area is not removed here, so the nominal coverage is slightly generous.',
      'Packages state how many batts they hold. Enter that to see how many bags to buy. Everything runs in your browser and nothing is saved.',
    ],
    sections: [],
    faq: [
      { q: 'How many batts do I need for 320 sq ft of wall?', a: 'With 40 ft² of openings, 15 in by 93 in batts and 5% waste, you need 31 batts. Net area is 280 ft², 294 ft² with waste, divided by 9.6875 ft² per batt is 30.35, rounded up.' },
      { q: 'How much does one batt cover?', a: 'A 15 in by 93 in batt covers 15 × 93 ÷ 144 = 9.6875 ft². A 23 in by 93 in batt covers 14.85 ft².' },
      { q: 'How much waste should I allow?', a: 'The default is 5%. Use 10% or more for walls with many outlets, wires or odd cuts.' },
      { q: 'Which R-value do I need?', a: 'That depends on your climate zone, wall depth and local code, so it is not calculated here. Check the package and your local requirements.' },
    ],
    sources: [{ label: 'U.S. Department of Energy: Insulation', url: 'https://www.energy.gov/energysaver/insulation' }],
  },
  related: ['wall-heat-loss', 'attic-insulation-depth', 'drywall', 'wall-stud-count'],
  examples: [
    // net 320-40 = 280; per batt 15*93/144 = 9.6875; 280*1.05 = 294; 294/9.6875 = 30.348 -> 31
    { values: { area: 320, openings: 40, width: 15, length: 93, waste: 5, perBag: 0 }, expect: { net: 280, perBatt: 9.6875, batts: 31 }, tolerance: 1e-6 },
    // net 200; per batt 23*93/144 = 14.854167; 200*1.1 = 220; 220/14.854167 = 14.81 -> 15; bags ceil(15/5) = 3
    { values: { area: 200, openings: 0, width: 23, length: 93, waste: 10, perBag: 5 }, expect: { net: 200, perBatt: 14.854167, batts: 15, bags: 3 }, tolerance: 1e-5 },
  ],
});
