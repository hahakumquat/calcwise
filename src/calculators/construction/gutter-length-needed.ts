import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'gutter-length-needed',
  title: 'Gutter Length and Hangers Calculator',
  category: 'construction',
  description: 'Work out how many feet of gutter, how many 10 ft sections and how many hangers you need from your eave run lengths, with a waste allowance.',
  keywords: ['how much gutter do i need', 'gutter length calculator', 'how many gutter hangers', 'gutter sections needed', 'gutter replacement estimate', 'gutter hanger spacing'],
  updated: '2026-12-01',
  inputs: [
    { id: 'runs', label: 'Gutter runs', type: 'list', default: '40, 30', placeholder: 'e.g. 40, 30', info: 'The length in feet of each straight eave run that gets gutter. Separate with commas, spaces or new lines.' },
    { id: 'section', label: 'Section length', type: 'number', default: 10, min: 1, step: 1, suffix: 'ft', info: 'Gutter is commonly sold in 10 foot sections.' },
    { id: 'spacing', label: 'Hanger spacing', type: 'number', default: 2, min: 0.5, step: 0.5, suffix: 'ft', info: 'Distance between hangers. Many installers use 2 feet in snowy areas, up to 3 feet elsewhere.' },
    { id: 'waste', label: 'Waste allowance', type: 'number', default: 5, min: 0, max: 100, step: 1, suffix: '%', info: 'Extra for cuts and overlaps. 5 percent is a common allowance.' },
  ],
  outputs: [
    { id: 'total', label: 'Gutter needed', format: 'number', precision: 1, suffix: 'ft', primary: true, info: 'Sum of the runs × (1 + waste).' },
    { id: 'sections', label: 'Sections to buy', format: 'integer', info: 'Total feet ÷ section length, rounded up.' },
    { id: 'hangers', label: 'Hangers', format: 'integer', info: 'Total feet ÷ spacing, rounded up, plus one extra per run.' },
  ],
  compute: (v) => {
    const runs = Array.isArray(v.runs) ? (v.runs as number[]).filter((x) => Number.isFinite(x)) : [];
    const section = num(v.section), spacing = num(v.spacing), waste = num(v.waste) ?? 0;
    if (runs.length === 0 || runs.some((r) => r <= 0) || section === null || spacing === null || section <= 0 || spacing <= 0 || waste < 0) return { total: null };
    const base = runs.reduce((a, b) => a + b, 0);
    const total = base * (1 + waste / 100);
    const sections = ceilSafe(total / section);
    const hangers = ceilSafe(total / spacing) + runs.length;
    return {
      total, sections, hangers,
      tone: 'ok',
      badge: `${sections} sections`,
      note: 'Excludes corners, end caps and downspouts. For downspouts, see the gutter downspout count calculator.',
      chart: {
        type: 'bar',
        title: 'Feet of gutter by run',
        categories: runs.map((_, i) => `Run ${i + 1}`),
        series: [{ name: 'Feet', values: runs }],
        format: { format: 'number', suffix: 'ft' },
      },
      steps: [
        `Runs = ${runs.join(' + ')} = ${fmt(base)} ft`,
        `With waste = ${fmt(base)} × ${fmt(1 + waste / 100, 2)} = ${fmt(total, 2)} ft`,
        `Sections = ${fmt(total, 2)} ÷ ${section} = ${fmt(total / section, 2)}, rounded up to ${sections}`,
        `Hangers = ceil(${fmt(total, 2)} ÷ ${spacing}) + ${runs.length} = ${hangers}`,
      ],
    };
  },
  content: {
    formula: ['Total = sum of runs × (1 + waste)', 'Sections = ceiling of total ÷ section length', 'Hangers = ceiling of total ÷ spacing + one per run'],
    body: [
      'List each straight run of eave in feet, add them up and add a small allowance for cuts and overlaps. Divide by the section length and round up to get the sections to buy. Hangers go every 2 to 3 feet, plus an extra at each run end.',
      'Example: runs of 40 and 30 feet total 70 feet, or 73.5 feet with 5 percent waste. That is 8 sections of 10 feet. At 2 foot spacing you need ceil(73.5 ÷ 2) = 37 hangers plus 2 for the run ends, which is 39.',
      'Corners, end caps and downspouts are separate parts, and not counted here. See the gutter downspout count calculator to plan those.',
    ],
    faq: [
      { q: 'How much gutter do I need?', a: 'Add the lengths of every eave run. Runs of 40 and 30 feet are 70 feet, or 73.5 feet with a 5 percent allowance.' },
      { q: 'How many 10 foot sections is that?', a: '73.5 ÷ 10 = 7.35, which rounds up to 8 sections.' },
      { q: 'How many hangers?', a: 'At 2 foot spacing, ceil(73.5 ÷ 2) = 37, plus one extra per run (2) makes 39.' },
      { q: 'What if I buy 12 foot sections instead?', a: '73.5 ÷ 12 = 6.125, which rounds up to 7 sections. Longer sections mean fewer seams, but they are harder to carry and straighten on a ladder.' },
      { q: 'How much for runs of 50, 20 and 15 feet with 10% waste and 3 foot hanger spacing?', a: 'The runs total 85 feet, or 93.5 feet with waste. That is 93.5 ÷ 10 = 9.35, so 10 sections. Hangers are ceil(93.5 ÷ 3) = 32 plus 3 for the runs, so 35.' },
      { q: 'Why add one hanger per run?', a: 'Each run needs a hanger at both ends, so the division alone undercounts. A single 60 foot run with no waste and 2 foot spacing is 30 + 1 = 31 hangers, and exactly 6 sections.' },
    ],
  },
  related: ['gutter-downspout-count', 'rainwater-harvest', 'roofing', 'sandbags-needed'],
  examples: [
    // 40 + 30 = 70; x 1.05 = 73.5; 73.5 / 10 = 7.35 -> 8; ceil(73.5 / 2) = 37 + 2 runs = 39
    { values: { runs: [40, 30], section: 10, spacing: 2, waste: 5 }, expect: { total: 73.5, sections: 8, hangers: 39 }, tolerance: 1e-9 },
    // 25 ft, no waste: 3 sections (2.5 up); ceil(25 / 3) = 9 + 1 = 10
    { values: { runs: [25], section: 10, spacing: 3, waste: 0 }, expect: { total: 25, sections: 3, hangers: 10 }, tolerance: 1e-9 },
    // 50+20+15 = 85; x 1.10 = 93.5; /10 = 9.35 -> 10; ceil(93.5 / 3) = 32 + 3 = 35
    { values: { runs: [50, 20, 15], section: 10, spacing: 3, waste: 10 }, expect: { total: 93.5, sections: 10, hangers: 35 }, tolerance: 1e-9 },
    // 60 ft, no waste: 6 sections exactly; 30 + 1 = 31
    { values: { runs: [60], section: 10, spacing: 2, waste: 0 }, expect: { total: 60, sections: 6, hangers: 31 }, tolerance: 1e-9 },
  ],
});
