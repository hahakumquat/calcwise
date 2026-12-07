import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'floor-joist-count',
  title: 'Floor Joist Count Calculator',
  category: 'construction',
  description: 'Count the floor joists for a deck, shed or room from the floor length and on-center spacing, with rim boards, total joist length and a spare share.',
  keywords: ['floor joist calculator', 'how many joists do i need', 'joist spacing calculator', 'joist count', '16 inch on center joists', 'deck joist count'],
  updated: '2026-11-28',
  inputs: [
    { id: 'length', label: 'Floor length (along the rim)', type: 'number', suffix: 'ft', default: 16, min: 0.5, step: 0.5, info: 'The length of the floor measured along the rim, which is the direction the joists are spaced out along.' },
    { id: 'width', label: 'Floor width (across the joists)', type: 'number', suffix: 'ft', default: 12, min: 0.5, step: 0.5, info: 'The distance each joist covers, measured across the joists from one side to the other.' },
    { id: 'spacing', label: 'On-center spacing', type: 'select', segmented: true, default: '16', options: [{ value: '12', label: '12 in' }, { value: '16', label: '16 in' }, { value: '19.2', label: '19.2 in' }, { value: '24', label: '24 in' }], info: 'The distance from the center of one joist to the center of the next. 16 in is the most common.' },
    { id: 'spare', label: 'Spare share', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Extra pieces to buy for crooked or damaged boards and cutting mistakes.' },
  ],
  outputs: [
    { id: 'joists', label: 'Joists needed', format: 'integer', primary: true, info: 'Floor length divided by spacing, rounded up, plus 1 for the last joist.' },
    { id: 'buy', label: 'Pieces to buy with spare', format: 'integer', info: 'Joists times (1 + spare share), rounded up to a whole piece.' },
    { id: 'total', label: 'Total joist length', format: 'number', precision: 1, suffix: 'ft', info: 'Number of joists times the floor width, before any waste.' },
    { id: 'rim', label: 'Rim board length', format: 'number', precision: 1, suffix: 'ft', info: 'Two rim boards, one capping each end of the joists, each as long as the floor. Not included in the joist count.' },
  ],
  compute: (v) => {
    const L = num(v.length);
    const W = num(v.width);
    const sp = parseFloat(String(v.spacing));
    const spare = num(v.spare);
    if (L === null || W === null || spare === null || !Number.isFinite(sp)) return { joists: null };
    if (L <= 0 || W <= 0) return { joists: null, error: 'Length and width must be more than 0.' };
    if (spare < 0) return { joists: null, error: 'The spare share cannot be negative.' };
    const raw = (L * 12) / sp;
    const joists = Math.ceil(+raw.toFixed(9)) + 1;
    const buy = Math.ceil(+(joists * (1 + spare / 100)).toFixed(9));
    const total = joists * W;
    const rim = 2 * L;
    return {
      joists, buy, total, rim,
      tone: 'ok',
      badge: `${joists} joists at ${sp} in`,
      note: 'This counts pieces only. It does not choose a lumber size or check a span. Check local code and ask an engineer or use a span table for the right joist size.',
      chart: {
        type: 'bar',
        title: 'Joists needed at each spacing',
        categories: ['12 in', '16 in', '19.2 in', '24 in'],
        series: [{ name: 'Joists', values: [12, 16, 19.2, 24].map((s) => Math.ceil(+((L * 12) / s).toFixed(9)) + 1) }],
        format: { format: 'integer' },
        highlight: [12, 16, 19.2, 24].indexOf(sp),
      },
      steps: [
        `${L} ft × 12 = ${+(L * 12).toFixed(2)} in; ÷ ${sp} in = ${+raw.toFixed(3)}, rounded up to ${Math.ceil(+raw.toFixed(9))}`,
        `Joists = ${Math.ceil(+raw.toFixed(9))} + 1 = ${joists}`,
        `With ${spare}% spare: ${joists} × ${+(1 + spare / 100).toFixed(4)} = ${+(joists * (1 + spare / 100)).toFixed(3)}, rounded up to ${buy}`,
        `Total joist length = ${joists} × ${W} ft = ${+total.toFixed(2)} ft; rim boards = 2 × ${L} ft = ${+rim.toFixed(2)} ft`,
      ],
    };
  },
  content: {
    formula: ['Joists = round up(length × 12 ÷ spacing in inches) + 1', 'Pieces to buy = round up(joists × (1 + spare share))', 'Total joist length = joists × width', 'Rim boards = 2 × length'],
    body: [
      'Joists are spaced on center, measured from the middle of one to the middle of the next. To count them, convert the floor length to inches, divide by the spacing, round up and add one for the joist at the far end.',
      'For a 16 ft floor at 16 in on center, 192 ÷ 16 = 12, plus 1 makes 13 joists. If the floor is 12 ft wide, that is 13 × 12 = 156 ft of joist. With a 10% spare share, 13 × 1.1 = 14.3, so buy 15 pieces. At 19.2 in, 192 ÷ 19.2 = 10, plus 1 makes 11 joists.',
      'Rim boards cap the ends of the joists along the floor length, so the two rim boards add 2 × the length (32 ft here) and are listed separately from the joist count.',
      'This calculator counts pieces only. It does not pick a lumber size, wood species or maximum span, and it makes no code claims. Check your local building code, and use a span table or ask an engineer to choose the joist size for your span and load.',
    ],
    faq: [
      { q: 'How many joists do I need for a 16 ft floor at 16 inches on center?', a: '13 joists: 192 inches ÷ 16 = 12, plus 1 for the last joist. With 10% spare you would buy 15 pieces.' },
      { q: 'Why add one to the joist count?', a: 'Dividing by spacing counts the gaps between joists. You need a joist at both ends, so there is always one more joist than gaps.' },
      { q: 'What does on center mean?', a: 'The distance from the center of one joist to the center of the next. Common spacings are 12, 16, 19.2 and 24 inches.' },
      { q: 'Does this tell me what size lumber to use?', a: 'No. Joist size depends on span, load, species and local code. Use a span table or an engineer.' },
      { q: 'Are rim joists included in the count?', a: 'No. They are shown separately as two boards, each as long as the floor length.' },
    ],
    sources: [],
  },
  related: ['deck-boards', 'flooring', 'wall-stud-count', 'brick-count'],
  examples: [
    // 16*12=192; 192/16=12; +1 = 13; 13*12 = 156; 13*1.1=14.3 -> 15; rim 2*16 = 32
    { values: { length: 16, width: 12, spacing: '16', spare: 10 }, expect: { joists: 13, buy: 15, total: 156, rim: 32 }, tolerance: 0 },
    // 192/19.2 = 10; +1 = 11; 11*1.1 = 12.1 -> 13
    { values: { length: 16, width: 12, spacing: '19.2', spare: 10 }, expect: { joists: 11, buy: 13, total: 132 }, tolerance: 0 },
  ],
});
