import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'christmas-tree-height',
  title: 'Christmas Tree Height for Your Ceiling',
  category: 'everyday',
  description: 'Find the tallest Christmas tree that fits under your ceiling after the stand, the topper and some clearance, plus its likely width at the base.',
  keywords: ['christmas tree height calculator', 'what size christmas tree for 8 foot ceiling', 'christmas tree size for ceiling', 'how tall a tree fits under ceiling', 'tree topper clearance'],
  updated: '2026-11-30',
  inputs: [
    { id: 'ceiling', label: 'Ceiling height', type: 'number', default: 8, min: 4, max: 30, step: 0.5, suffix: 'ft', info: 'Floor to ceiling where the tree will stand, in feet.' },
    { id: 'stand', label: 'Stand height', type: 'number', default: 4, min: 0, step: 0.5, suffix: 'in', info: 'How high the stand lifts the trunk bottom off the floor. Most stands add 3 to 6 inches.' },
    { id: 'topper', label: 'Topper height', type: 'number', default: 10, min: 0, step: 0.5, suffix: 'in', info: 'A star or bow adds its height above the tree tip. Use 0 for no topper.' },
    { id: 'clearance', label: 'Gap under the ceiling', type: 'number', default: 2, min: 0, step: 0.5, suffix: 'in', info: 'Space you want to keep between the topper and the ceiling.' },
    { id: 'ratio', label: 'Width as % of height', type: 'number', default: 60, min: 30, max: 100, step: 5, suffix: '%', info: 'Full trees are often about 60 to 70% as wide as they are tall; slim trees are around 40 to 50%. This is an estimate, check the tag.' },
  ],
  outputs: [
    { id: 'feet', label: 'Tallest tree that fits', format: 'number', precision: 2, suffix: 'ft', primary: true, info: 'Ceiling minus stand, topper and gap, in feet.' },
    { id: 'inches', label: 'Tallest tree (inches)', format: 'number', precision: 1, suffix: 'in', info: 'Ceiling × 12 − stand − topper − gap.' },
    { id: 'width', label: 'Likely width at the base', format: 'number', precision: 1, suffix: 'in', info: 'Tree height in inches × your width percentage.' },
    { id: 'size', label: 'Nearest size to shop for', format: 'number', precision: 0, suffix: 'ft', info: 'The tallest whole-foot size that still fits.' },
  ],
  compute: (v) => {
    const c = num(v.ceiling), s = num(v.stand), t = num(v.topper), g = num(v.clearance), r = num(v.ratio);
    if ([c, s, t, g, r].some((x) => x === null)) return { feet: null };
    if (c! <= 0 || s! < 0 || t! < 0 || g! < 0 || r! <= 0) return { feet: null };
    const inches = c! * 12 - s! - t! - g!;
    if (inches <= 0) return { feet: null };
    const feet = inches / 12;
    const width = inches * (r! / 100);
    const size = Math.floor(feet);
    return {
      feet,
      inches,
      width,
      size,
      tone: 'good',
      badge: `Shop for a ${size} ft tree or shorter`,
      note: `With a ${fmt(c!)} ft ceiling, ${fmt(s!)} in of stand, a ${fmt(t!)} in topper and a ${fmt(g!)} in gap, the tree itself can be at most ${fmt(feet, 2)} ft. Trees are sold in whole feet, so a ${size} ft tree is the safe pick.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the height goes (inches)',
        categories: ['Tree', 'Stand', 'Topper', 'Gap'],
        series: [{ name: 'Inches', values: [inches, s!, t!, g!] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 0,
      },
      steps: [
        `Ceiling = ${fmt(c!)} ft × 12 = ${fmt(c! * 12)} in`,
        `Tree = ${fmt(c! * 12)} − ${fmt(s!)} − ${fmt(t!)} − ${fmt(g!)} = ${fmt(inches)} in = ${fmt(feet, 2)} ft`,
        `Width ≈ ${fmt(inches)} × ${fmt(r!, 0)}% = ${fmt(width)} in`,
      ],
    };
  },
  content: {
    formula: [
      'Tallest tree (in) = ceiling (ft) × 12 − stand − topper − gap',
      'Width at base ≈ tree height × width percentage',
    ],
    body: [
      'A tree that touches the ceiling looks cramped and bends the top branches. The easy way to pick a size is to subtract everything that sits above or below the tree itself from the ceiling height: the stand under it, the topper on it and a small gap.',
      'Example: an 8 ft ceiling is 96 inches. A 4 inch stand, a 10 inch topper and a 2 inch gap leave 96 − 4 − 10 − 2 = 80 inches, or 6.67 ft. Trees are sold in whole feet, so a 6 ft tree fits comfortably and a 7 ft tree does not.',
      'Width is a rough guide. At 60% of height, an 80 inch tree is about 48 inches across at the base, so make sure you have about 4 feet of floor, plus room to walk past. Trees are sold in whole feet and real heights vary a little, so measure again before you buy. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What size Christmas tree fits an 8 foot ceiling?', a: 'With a 4 inch stand, a 10 inch topper and a 2 inch gap, the tree can be 80 inches (6.67 ft) tall, so shop for a 6 ft tree.' },
      { q: 'Do I need to leave space for the topper?', a: 'Yes. A star or bow sits above the tip. Enter its height, or 0 if you have none.' },
      { q: 'How wide will the tree be?', a: 'It is an estimate: tree height times the width percentage you enter. For an 80 inch tree at 60% that is 48 inches.' },
    ],
  },
  related: ['christmas-tree-water', 'christmas-tree-cost', 'tree-light-strands', 'cloud-base-height'],
  examples: [
    { values: { ceiling: 8, stand: 4, topper: 10, clearance: 2, ratio: 60 }, expect: { feet: 80 / 12, inches: 80, width: 48, size: 6 }, tolerance: 1e-9 },
    { values: { ceiling: 9, stand: 5, topper: 0, clearance: 3, ratio: 50 }, expect: { inches: 100, width: 50, size: 8 }, tolerance: 1e-9 },
  ],
});
