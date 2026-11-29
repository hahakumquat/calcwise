import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const N_OPEN = 5;
const openingInputs = Array.from({ length: N_OPEN }, (_, i) => {
  const k = i + 1;
  return [
    { id: `w${k}`, label: `Opening ${k} width`, type: 'number' as const, suffix: 'ft', min: 0, step: 0.25, optional: true, default: k === 1 ? 3 : undefined, info: 'Width of a door or window opening in feet. Leave both fields blank if you do not need this opening.' },
    { id: `h${k}`, label: `Opening ${k} height`, type: 'number' as const, suffix: 'ft', min: 0, step: 0.25, optional: true, default: k === 1 ? 7 : undefined, info: 'Height of the opening in feet.' },
  ];
}).flat();

export default defineCalculator({
  slug: 'concrete-block-wall',
  title: 'Concrete Block Wall Calculator',
  category: 'construction',
  description: 'Estimate how many concrete blocks (CMU) you need for a wall from its length and height, with door and window openings subtracted and a waste allowance added.',
  keywords: ['concrete block calculator', 'cinder block calculator', 'cmu block calculator', 'how many cinder blocks for a wall', 'concrete block wall', '8x8x16 block calculator'],
  updated: '2026-11-29',
  inputs: [
    { id: 'length', label: 'Wall length', type: 'number', suffix: 'ft', default: 20, min: 0, step: 0.5, info: 'Length of the wall in feet.' },
    { id: 'height', label: 'Wall height', type: 'number', suffix: 'ft', default: 8, min: 0, step: 0.25, info: 'Height of the wall in feet.' },
    { id: 'blockL', label: 'Block face length (nominal)', type: 'number', suffix: 'in', default: 16, min: 0, step: 0.5, info: 'Nominal length of one block face in inches, including the mortar joint. A standard 8x8x16 block is 16 in.' },
    { id: 'blockH', label: 'Block face height (nominal)', type: 'number', suffix: 'in', default: 8, min: 0, step: 0.5, info: 'Nominal height of one block in inches, including the joint. A standard block is 8 in.' },
    ...openingInputs,
    { id: 'waste', label: 'Waste allowance', type: 'number', suffix: '%', default: 5, min: 0, max: 100, step: 1, info: 'Extra blocks for breakage and cuts. 5 percent is a common allowance.' },
  ],
  outputs: [
    { id: 'blocks', label: 'Blocks to buy', format: 'integer', primary: true, info: 'Net wall area divided by the area of one block face, plus waste, rounded up.' },
    { id: 'exact', label: 'Blocks before waste', format: 'number', precision: 3, info: 'Net area divided by block face area, before waste and rounding.' },
    { id: 'gross', label: 'Gross wall area', format: 'number', precision: 2, suffix: 'sq ft', info: 'Length times height, before openings.' },
    { id: 'net', label: 'Net wall area', format: 'number', precision: 2, suffix: 'sq ft', info: 'Gross area minus the openings.' },
    { id: 'face', label: 'Block face area', format: 'number', precision: 4, suffix: 'sq ft', info: 'Block length times height in inches, divided by 144.' },
    { id: 'courses', label: 'Courses (rows)', format: 'number', precision: 2, info: 'Wall height in inches divided by block height.' },
    { id: 'perCourse', label: 'Blocks per course', format: 'number', precision: 2, info: 'Wall length in inches divided by block length.' },
  ],
  compute: (v) => {
    const L = num(v.length);
    const H = num(v.height);
    const bl = num(v.blockL);
    const bh = num(v.blockH);
    const waste = num(v.waste) ?? 0;
    if (L === null || H === null || bl === null || bh === null) return { blocks: null };
    if (L <= 0 || H <= 0 || bl <= 0 || bh <= 0) return { blocks: null, error: 'Wall length, wall height and block size must all be greater than zero.' };
    if (waste < 0) return { blocks: null, error: 'Waste cannot be negative.' };
    let open = 0;
    for (let k = 1; k <= N_OPEN; k++) {
      const w = num(v[`w${k}`]);
      const h = num(v[`h${k}`]);
      if (w === null && h === null) continue;
      if (w === null || h === null) return { blocks: null, error: `Opening ${k} needs both a width and a height.` };
      if (w <= 0 || h <= 0) return { blocks: null, error: `Opening ${k} must have a width and height above zero.` };
      if (w > L || h > H) return { blocks: null, error: `Opening ${k} is larger than the wall.` };
      open += w * h;
    }
    const gross = L * H;
    if (open >= gross) return { blocks: null, error: 'The openings take up the whole wall.' };
    const net = gross - open;
    const face = (bl * bh) / 144;
    const exact = (net * 144) / (bl * bh);
    const withWaste = exact * (1 + waste / 100);
    const blocks = ceilSafe(withWaste);
    const r2 = (n: number) => +n.toFixed(2);
    return {
      blocks,
      exact,
      gross,
      net,
      face,
      courses: (H * 12) / bh,
      perCourse: (L * 12) / bl,
      tone: 'ok',
      badge: `${blocks} blocks`,
      note: 'Mortar, rebar, grout and footing are not included. Block sizes are nominal (joint included); check the size on the supplier label.',
      steps: [
        `Gross area = ${L} × ${H} = ${r2(gross)} sq ft; openings ${r2(open)} sq ft; net ${r2(net)} sq ft`,
        `Block face = ${bl} × ${bh} ÷ 144 = ${+face.toFixed(4)} sq ft`,
        `Blocks = ${r2(net)} ÷ ${+face.toFixed(4)} = ${+exact.toFixed(3)}; with ${waste}% waste = ${r2(withWaste)}, rounded up to ${blocks}`,
      ],
      chart: {
        type: 'donut',
        title: 'Wall area',
        slices: [{ label: 'Blocks (net area)', value: r2(net) }, { label: 'Openings', value: r2(open) }].filter((s) => s.value > 0),
        format: { format: 'number', suffix: ' sq ft' },
        centerLabel: 'gross',
        centerValue: `${r2(gross)} sq ft`,
      },
    };
  },
  content: {
    formula: [
      'Block face area (sq ft) = block length in × block height in ÷ 144',
      'Net area = length × height − openings',
      'Blocks = ceil(net area ÷ block face area × (1 + waste % ÷ 100))',
    ],
    body: [
      'Concrete masonry units (CMU, often called cinder blocks) are laid in rows called courses. The standard 8x8x16 block is nominally 8 in tall and 16 in long including its mortar joint, so one block covers 8 × 16 ÷ 144 = 0.8889 sq ft of wall.',
      'Multiply the wall length by its height for the gross area, subtract any doors and windows, divide by the area of one block and add a waste allowance. Round up because blocks are sold whole. A 20 ft by 8 ft wall is 15 blocks per course and 12 courses, or 180 blocks before openings.',
      'This counts blocks only. Mortar, rebar, grout, lintels, cap blocks and the footing are not included, and walls above a low height often need engineered reinforcement and a permit, so check local rules. For segmental landscape walls with backfill see the retaining wall block calculator, and for poured footings see the concrete calculator.',
    ],
    faq: [
      { q: 'How many blocks for a 20 ft by 8 ft wall with a door?', a: 'Gross area is 160 sq ft. A 3 ft by 7 ft door leaves 139 sq ft, which is 156.375 blocks. With 5 percent waste that is 164.19, so buy 165 blocks.' },
      { q: 'How many blocks without any openings?', a: '20 ft by 8 ft is 15 blocks per course and 12 courses, so 180 blocks, or 189 with 5 percent waste.' },
      { q: 'How much area does one 8x8x16 block cover?', a: '8 × 16 ÷ 144 = 0.8889 sq ft of wall, using the nominal size with the mortar joint.' },
      { q: 'Does this include mortar and rebar?', a: 'No. Only the blocks are counted. Mortar, rebar, grout and the footing are separate.' },
    ],
    sources: [],
  },
  related: ['retaining-wall-blocks', 'concrete', 'wall-stud-count'],
  examples: [
    // gross 160; net 160-21 = 139; face 128/144 = 0.88889; 139*144/128 = 156.375; *1.05 = 164.19 -> 165
    { values: { length: 20, height: 8, blockL: 16, blockH: 8, w1: 3, h1: 7, waste: 5 }, expect: { blocks: 165, exact: 156.375, gross: 160, net: 139, face: 0.888889, courses: 12, perCourse: 15 }, tolerance: 1e-4 },
    // 10 x 4 ft no openings: 40*144/128 = 45; 0% waste -> 45; 7.5 per course x 6 courses
    { values: { length: 10, height: 4, blockL: 16, blockH: 8, waste: 0 }, expect: { blocks: 45, exact: 45, perCourse: 7.5, courses: 6 }, tolerance: 1e-4 },
    // 20 x 8 no openings, 5% waste: 180 * 1.05 = 189
    { values: { length: 20, height: 8, blockL: 16, blockH: 8, waste: 5 }, expect: { blocks: 189, exact: 180 }, tolerance: 1e-4 },
  ],
});
