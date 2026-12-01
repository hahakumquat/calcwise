import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'quilt-backing-yardage',
  title: 'Quilt Backing Yardage Calculator',
  category: 'everyday',
  description: 'How much backing fabric for your quilt? Enter quilt size, extra per side and fabric width to get panels needed and yards to buy, rounded up to a quarter yard.',
  keywords: ['how much backing fabric for a quilt', 'quilt backing calculator', 'quilt backing yardage', 'backing fabric for 60x80 quilt', 'quilt backing panels'],
  updated: '2026-12-01',
  inputs: [
    { id: 'width', label: 'Quilt width', type: 'number', suffix: 'in', default: 60, min: 0, step: 1, info: 'Finished quilt top width in inches.' },
    { id: 'length', label: 'Quilt length', type: 'number', suffix: 'in', default: 80, min: 0, step: 1, info: 'Finished quilt top length in inches.' },
    { id: 'extra', label: 'Extra on each side', type: 'number', suffix: 'in', default: 4, min: 0, step: 0.5, info: 'Spare backing on every side for quilting. 4 inches is common; some quilters use 2 to 6.' },
    { id: 'fabric', label: 'Usable fabric width', type: 'number', suffix: 'in', default: 40, min: 1, step: 1, info: 'Width after trimming selvages. Standard cotton is about 40 to 42 inches usable; wide backing is about 100 inches.' },
  ],
  outputs: [
    { id: 'buy', label: 'Yards to buy', format: 'number', precision: 2, suffix: 'yd', primary: true, info: 'Exact yards rounded up to the next quarter yard.' },
    { id: 'yards', label: 'Exact yards', format: 'number', precision: 2, suffix: 'yd', info: 'Panels × backing length ÷ 36.' },
    { id: 'panels', label: 'Panels of fabric', format: 'integer', info: 'Backing width ÷ usable fabric width, rounded up. Panels are seamed together.' },
    { id: 'needW', label: 'Backing width needed', format: 'number', precision: 1, suffix: 'in', info: 'Quilt width plus extra on both sides.' },
    { id: 'needL', label: 'Backing length needed', format: 'number', precision: 1, suffix: 'in', info: 'Quilt length plus extra on both sides.' },
  ],
  compute: (v) => {
    const w = num(v.width), l = num(v.length), e = num(v.extra), f = num(v.fabric);
    if ([w, l, e, f].some((x) => x === null)) return { buy: null };
    if (w! <= 0 || l! <= 0 || e! < 0 || f! <= 0) return { buy: null, error: 'Enter a quilt size and fabric width above 0, and extra of 0 or more.' };
    const needW = w! + 2 * e!;
    const needL = l! + 2 * e!;
    const panels = Math.ceil(needW / f! - 1e-9);
    const yards = (panels * needL) / 36;
    const buy = Math.ceil(yards * 4 - 1e-9) / 4;
    return {
      buy, yards, panels, needW, needL,
      tone: 'ok',
      badge: `Buy ${fmt(buy)} yd`,
      note: `The backing must be ${fmt(+needW.toFixed(1))} × ${fmt(+needL.toFixed(1))} in. That takes ${panels} panel${panels === 1 ? '' : 's'} of ${fmt(f!)} in fabric, ${fmt(+yards.toFixed(2))} yd exactly, so buy ${fmt(buy)} yd. Wide backing fabric may need only one panel.`,
      chart: {
        type: 'bar',
        title: 'Exact vs yards to buy (yd)',
        categories: ['Exact', 'Buy'],
        series: [{ name: 'Yards', values: [+yards.toFixed(2), buy] }],
        format: { format: 'number', precision: 2 },
      },
      steps: [
        `Backing = ${fmt(w!)} + 2 × ${fmt(e!)} = ${fmt(+needW.toFixed(2))} in wide; ${fmt(l!)} + 2 × ${fmt(e!)} = ${fmt(+needL.toFixed(2))} in long`,
        `Panels = ceil(${fmt(+needW.toFixed(2))} ÷ ${fmt(f!)}) = ${panels}`,
        `Yards = ${panels} × ${fmt(+needL.toFixed(2))} ÷ 36 = ${fmt(+yards.toFixed(2))}; round up to ${fmt(buy)}`,
      ],
    };
  },
  content: {
    formula: ['Backing width = quilt width + 2 × extra', 'Backing length = quilt length + 2 × extra', 'Panels = ceil(backing width ÷ usable fabric width)', 'Yards = panels × backing length ÷ 36, rounded up to the next 1/4'],
    body: [
      'Backing must be bigger than the quilt top so it can be pulled and trimmed during quilting. Add a few inches on every side. A 60 × 80 inch quilt with 4 inches extra needs a 68 × 88 inch backing.',
      'Standard quilting cotton is only about 40 inches usable, so 68 inches needs 2 panels sewn together, each 88 inches long. That is 176 inches, or 4.89 yards, which rounds up to 5 yards at the shop.',
      'This assumes the seam runs along the length and ignores seam allowances and shrinkage, so the quarter-yard rounding is a small cushion. If you prefer more spare fabric or want to prewash, buy a little extra. Wide backing fabric (about 100 inches) often needs just one panel; enter its usable width to compare.',
    ],
    sections: [],
    faq: [
      { q: 'How much backing fabric for a 60 × 80 quilt?', a: 'With 4 inches extra per side and 40 inch usable fabric, 2 panels and 4.89 yards exactly, so buy 5 yards.' },
      { q: 'How much extra backing should I add?', a: 'About 4 inches on each side is common. Enter your own amount; longarm quilters often ask for more.' },
      { q: 'Why does the calculator round up to a quarter yard?', a: 'Fabric is usually cut in quarter-yard steps, so 4.89 yards is bought as 5 yards.' },
      { q: 'Does it include shrinkage or seam allowance?', a: 'No. The quarter-yard rounding adds a small cushion. Buy extra if you prewash or want more margin.' },
    ],
    sources: [
      { label: 'Wikipedia: Quilting', url: 'https://en.wikipedia.org/wiki/Quilting' },
    ],
  },
  related: ['curtain-fabric', 'yarn-yardage', 'christmas-tree-height'],
  examples: [
    // needW 60+8 = 68; needL 80+8 = 88; panels ceil(68/40)=2; yards 2*88/36 = 4.8889; round up to 1/4 = 5
    { values: { width: 60, length: 80, extra: 4, fabric: 40 }, expect: { needW: 68, needL: 88, panels: 2, yards: 4.888888888888889, buy: 5 }, tolerance: 1e-9 },
    // needW 40+4 = 44... width 40 extra 2 -> 44; needL 50+4 = 54; panels ceil(44/44)=1; yards 54/36 = 1.5; buy 1.5
    { values: { width: 40, length: 50, extra: 2, fabric: 44 }, expect: { panels: 1, yards: 1.5, buy: 1.5 }, tolerance: 1e-9 },
  ],
});
