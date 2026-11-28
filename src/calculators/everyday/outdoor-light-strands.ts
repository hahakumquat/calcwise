import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const r1 = (x: number) => Math.round(x * 10) / 10;

export default defineCalculator({
  slug: 'outdoor-light-strands',
  title: 'Outdoor Christmas Light Strands Calculator',
  category: 'everyday',
  description: 'How many light strands for your roofline, windows and railings? Enter run length and strand length to get strands to buy, leftover feet and plug runs.',
  keywords: ['how many christmas lights for roofline', 'outdoor christmas lights calculator', 'how many strands of lights for house', 'roofline light length', 'how many light strands connect end to end', 'christmas lights for windows'],
  updated: '2026-11-28',
  inputs: [
    { id: 'roof', label: 'Roofline length', type: 'number', default: 40, min: 0, step: 1, suffix: 'ft', info: 'Total feet of eave or ridge you want to light.' },
    { id: 'extra', label: 'Extra runs (windows, railings, drops)', type: 'number', default: 25, min: 0, step: 1, suffix: 'ft', info: 'Add up the feet of everything else.' },
    { id: 'strand', label: 'Strand length', type: 'number', default: 25, min: 1, step: 1, suffix: 'ft', info: 'Lit length printed on the package.' },
    { id: 'maxConnect', label: 'Max strands per plug', type: 'number', default: 3, min: 1, step: 1, info: 'Editable: read the package for how many strands can connect end to end.' },
    { id: 'spare', label: 'Spare share', type: 'number', default: 0, min: 0, max: 100, step: 5, suffix: '%', info: 'Extra length for corners, clips and slack. 0 means no allowance.' },
  ],
  outputs: [
    { id: 'strands', label: 'Strands to buy', format: 'integer', primary: true, info: 'Total feet with spare, divided by strand length, rounded up.' },
    { id: 'total', label: 'Total feet to light', precision: 1, suffix: 'ft', info: 'Roofline plus extra runs.' },
    { id: 'leftover', label: 'Leftover length', precision: 1, suffix: 'ft', info: 'Strands × length minus total feet.' },
    { id: 'plugRuns', label: 'Plug runs', format: 'integer', info: 'Strands divided by max per plug, rounded up. Each run needs its own outlet.' },
  ],
  compute: (v) => {
    const roof = num(v.roof);
    const extra = num(v.extra);
    const len = num(v.strand);
    const max = num(v.maxConnect);
    const spare = num(v.spare);
    if (roof === null || extra === null || len === null || max === null || spare === null) return { strands: null };
    if (roof < 0 || extra < 0 || spare < 0) return { strands: null, error: 'Lengths and spare share cannot be negative.' };
    if (len <= 0 || max < 1) return { strands: null, error: 'Strand length must be above zero and at least 1 strand can connect per plug.' };
    const total = roof + extra;
    if (total <= 0) return { strands: null, error: 'Enter some length to light.' };

    const strands = Math.ceil((total * (1 + spare / 100)) / len - 1e-9);
    const leftover = strands * len - total;
    const plugRuns = Math.ceil(strands / max - 1e-9);
    return {
      strands,
      total,
      leftover,
      plugRuns,
      tone: 'ok' as const,
      badge: `${strands} strand${strands === 1 ? '' : 's'}, ${plugRuns} plug run${plugRuns === 1 ? '' : 's'}`,
      note: `Corners and clips need slack, so add a spare share if your layout has many turns. Check the package for the connection limit and the circuit watts: the ${max} strands per plug figure is an editable assumption, not a rule.`,
      chart: {
        type: 'bar',
        title: 'Feet needed vs bought',
        categories: ['To light', 'In strands bought'],
        series: [{ name: 'ft', values: [total, strands * len] }],
        format: { format: 'number' },
        highlight: 0,
      },
      steps: [
        `Total = ${roof} + ${extra} = ${total} ft`,
        `Strands = ⌈${r1(total * (1 + spare / 100))} ÷ ${len}⌉ = ${strands}`,
        `Leftover = ${strands} × ${len} − ${total} = ${r1(leftover)} ft`,
        `Plug runs = ⌈${strands} ÷ ${max}⌉ = ${plugRuns}`,
      ],
    };
  },
  content: {
    formula: [
      'Total feet = roofline + extra runs',
      'Strands = ⌈total × (1 + spare) ÷ strand length⌉',
      'Leftover = strands × strand length − total',
      'Plug runs = ⌈strands ÷ max strands per plug⌉',
    ],
    body: [
      'Measure the roofline and add up the other places you want lights: window frames, railings and drops. Enter the lit length printed on the strand package and the calculator tells you how many strands to buy and how much length is left over.',
      'It also counts plug runs. Most strands can only be joined end to end up to a limit, and each group needs its own outlet. The default of 3 per plug is an editable assumption, so read your package. Check the circuit watts too, and use outdoor-rated lights and cords.',
      'Corners, clips and gaps need slack, so the calculator has an optional spare share, set to 0 by default. For running costs see the holiday lights cost calculator.',
    ],
    faq: [
      { q: 'How many strands for 65 feet?', a: '40 ft of roofline plus 25 ft of extras is 65 ft. With 25 ft strands, 65 ÷ 25 = 2.6, so 3 strands with 10 ft left over, on 1 plug run.' },
      { q: 'What if I need 100 feet?', a: '100 ÷ 25 is exactly 4 strands with nothing left over. With a limit of 3 per plug, that is 2 plug runs.' },
      { q: 'How many strands can connect end to end?', a: 'It depends on the product. The package states the limit, and the default of 3 here is only an assumption you can change.' },
      { q: 'Should I add a spare share?', a: 'If your layout has many corners or you use clips with slack, add 5 to 10 percent. The default is 0 percent.' },
      { q: 'Does this check circuit load?', a: 'No. Check the package for the watts per strand and your circuit rating.' },
    ],
    sources: [],
  },
  related: ['holiday-lights', 'tree-light-strands', 'extension-cord-voltage-drop'],
  examples: [
    // 40 + 25 = 65; 65 / 25 = 2.6 -> 3; 75 - 65 = 10; ceil(3 / 3) = 1
    { values: { roof: 40, extra: 25, strand: 25, maxConnect: 3, spare: 0 }, expect: { total: 65, strands: 3, leftover: 10, plugRuns: 1 }, tolerance: 1e-9 },
    // 40 + 60 = 100; 100 / 25 = 4; leftover 0; ceil(4 / 3) = 2
    { values: { roof: 40, extra: 60, strand: 25, maxConnect: 3, spare: 0 }, expect: { total: 100, strands: 4, leftover: 0, plugRuns: 2 }, tolerance: 1e-9 },
    // 65 x 1.1 = 71.5; / 25 = 2.86 -> 3; leftover 10; 1 plug run
    { values: { roof: 40, extra: 25, strand: 25, maxConnect: 3, spare: 10 }, expect: { strands: 3, leftover: 10, plugRuns: 1 }, tolerance: 1e-9 },
    // 65 x 1.2 = 78 / 25 = 3.12 -> 4; leftover 100 - 65 = 35; ceil(4 / 2) = 2
    { values: { roof: 40, extra: 25, strand: 25, maxConnect: 2, spare: 20 }, expect: { strands: 4, leftover: 35, plugRuns: 2 }, tolerance: 1e-9 },
  ],
});
