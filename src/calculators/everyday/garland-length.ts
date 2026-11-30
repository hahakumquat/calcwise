import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'garland-length',
  title: 'Garland Length Calculator for Swags',
  category: 'everyday',
  description: 'How much garland do you need for a mantel, staircase or doorway? Enter the run, hook spacing and droop to get total feet and how many pieces to buy.',
  keywords: ['garland length calculator', 'how much garland do i need', 'garland for staircase', 'mantel garland length', 'christmas garland swag calculator', 'how many feet of garland for a doorway'],
  updated: '2026-11-30',
  inputs: [
    { id: 'run', label: 'Length to decorate', type: 'number', suffix: 'ft', default: 12, min: 0, step: 0.5, info: 'The straight-line distance the garland covers, such as the mantel width or the railing run.' },
    { id: 'spacing', label: 'Target hook spacing', type: 'number', suffix: 'in', default: 36, min: 1, step: 1, info: 'About how far apart the hooks go. The calculator spaces them evenly, so the real spacing may be a little shorter.' },
    { id: 'drop', label: 'Droop of each swag', type: 'number', suffix: 'in', default: 8, min: 0, step: 0.5, info: 'How far the lowest point of each swag hangs below the hooks. Use 0 for a taut line.' },
    { id: 'ends', label: 'Extra at each end', type: 'number', suffix: 'in', default: 6, min: 0, step: 1, info: 'Spare garland to wrap round a post or tuck behind a hook. Used at both ends.' },
    { id: 'piece', label: 'Length of one garland piece', type: 'number', suffix: 'ft', default: 9, min: 0.5, step: 0.5, info: 'The length printed on the package. Nine feet is common.' },
  ],
  outputs: [
    { id: 'pieces', label: 'Garland pieces to buy', format: 'integer', primary: true, info: 'Total garland length divided by the piece length, rounded up.' },
    { id: 'feet', label: 'Total garland needed (ft)', format: 'number', precision: 1, info: 'All swags plus the extra at both ends.' },
    { id: 'swags', label: 'Swags (hook to hook)', format: 'integer', info: 'Run divided by target spacing, rounded up so the hooks are evenly spaced.' },
    { id: 'perSwag', label: 'Garland per swag (in)', format: 'number', precision: 1, info: 'Hook spacing plus 8 × droop² ÷ (3 × spacing), the standard parabola estimate of a hanging curve.' },
  ],
  compute: (v) => {
    const run = num(v.run), sp = num(v.spacing), drop = num(v.drop), ends = num(v.ends), piece = num(v.piece);
    if ([run, sp, drop, ends, piece].some((x) => x === null)) return { pieces: null };
    if (run! <= 0 || sp! <= 0 || piece! <= 0) return { pieces: null, error: 'Enter a length, spacing and piece length above 0.' };
    if (drop! < 0 || ends! < 0) return { pieces: null };
    const runIn = run! * 12;
    const swags = Math.ceil(runIn / sp! - 1e-9);
    const s = runIn / swags;
    if (drop! > s / 2) return { pieces: null, error: 'The droop is too deep for this spacing. Keep it under half the hook spacing.' };
    const perSwag = s + (8 * drop! * drop!) / (3 * s);
    const totalIn = perSwag * swags + 2 * ends!;
    const feet = totalIn / 12;
    const pieces = Math.ceil(feet / piece! - 1e-9);
    const bought = pieces * piece!;
    return {
      pieces,
      feet,
      swags,
      perSwag,
      tone: 'good',
      badge: `${pieces} piece${pieces === 1 ? '' : 's'} of garland`,
      chart: {
        type: 'bar',
        title: 'Garland needed vs bought (ft)',
        categories: ['Needed', 'Bought'],
        series: [{ name: 'Feet', values: [+feet.toFixed(2), +bought.toFixed(2)] }],
        format: { format: 'number' },
      },
      steps: [
        `Swags = ${fmt(runIn)} in ÷ ${fmt(sp!)} in = ${fmt(+(runIn / sp!).toFixed(2))}, rounded up to ${swags} (${fmt(+s.toFixed(2))} in apart)`,
        `Per swag = ${fmt(+s.toFixed(2))} + 8 × ${fmt(drop!)}² ÷ (3 × ${fmt(+s.toFixed(2))}) = ${fmt(+perSwag.toFixed(2))} in`,
        `Total = ${swags} × ${fmt(+perSwag.toFixed(2))} + 2 × ${fmt(ends!)} = ${fmt(+totalIn.toFixed(1))} in = ${fmt(+feet.toFixed(2))} ft`,
        `Pieces = ${fmt(+feet.toFixed(2))} ÷ ${fmt(piece!)} ft = ${fmt(+(feet / piece!).toFixed(2))}, rounded up to ${pieces}`,
      ],
      note: `You will have about ${fmt(+(bought - feet).toFixed(1))} ft left over. Extra-full garland sags more, so raise the droop if yours is bulky.`,
    };
  },
  content: {
    formula: [
      'Swags = run in inches ÷ target spacing, rounded up',
      'Actual spacing s = run ÷ swags',
      'Garland per swag ≈ s + 8 × droop² ÷ (3 × s)',
      'Total = swags × per swag + 2 × extra at each end; pieces = total ÷ piece length, rounded up',
    ],
    body: [
      'A swag is garland that hangs in a curve between two hooks, so it is longer than the gap it spans. The deeper the droop, the more garland you use. For a shallow curve the length is very close to the gap plus 8 × droop² ÷ (3 × gap), a standard parabola estimate that is accurate for droops up to about a quarter of the gap.',
      'Enter the straight-line run, how far apart you want the hooks and how far each swag should hang. The calculator spaces the hooks evenly, adds the spare at both ends, and rounds up to whole pieces, since garland is sold in set lengths.',
      'For a 12 foot mantel with hooks about 36 inches apart and an 8 inch droop, that is 4 swags of 40.7 inches, or 13.6 feet with no end allowance. Two 9 foot pieces cover it. Pair it with the ribbon length calculator for the bows.',
    ],
    sections: [],
    faq: [
      { q: 'How much garland for a 12 foot mantel?', a: 'With hooks 36 inches apart, an 8 inch droop and no spare at the ends, you need 13.6 feet. That is two 9 foot pieces.' },
      { q: 'How much garland for a 20 foot staircase?', a: 'With hooks 48 inches apart, a 12 inch droop and 6 inches spare at each end, you need 24.3 feet, which is three 9 foot pieces.' },
      { q: 'Why is the garland longer than the run?', a: 'Each swag hangs in a curve. A 36 inch gap with an 8 inch droop needs about 40.7 inches of garland, not 36.' },
      { q: 'Does deeper droop use a lot more garland?', a: 'The extra grows with the square of the droop. Doubling the droop roughly quadruples the extra length, but it is still small for shallow curves.' },
      { q: 'Why did it say the droop is too deep?', a: 'The formula is only reliable for shallow curves, so the droop must be at most half the hook spacing. Use closer hooks or a smaller droop.' },
    ],
    sources: [],
  },
  related: ['ribbon-length', 'tree-light-strands', 'holiday-lights', 'outdoor-light-strands', 'wrapping-paper'],
  examples: [
    // 144 in / 36 = 4 swags, s = 36; per = 36 + 8*64/108 = 40.740741; total 162.962963 in = 13.580247 ft; /9 = 1.5089 -> 2
    { values: { run: 12, spacing: 36, drop: 8, ends: 0, piece: 9 }, expect: { pieces: 2, feet: 13.580247, swags: 4, perSwag: 40.740741 }, tolerance: 1e-5 },
    // 240 / 48 = 5 swags, s = 48; per = 48 + 8*144/144 = 56; total 280 + 12 = 292 in = 24.333333 ft; /9 = 2.70 -> 3
    { values: { run: 20, spacing: 48, drop: 12, ends: 6, piece: 9 }, expect: { pieces: 3, feet: 24.333333, swags: 5, perSwag: 56 }, tolerance: 1e-5 },
  ],
});
