import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'knitting-cast-on-stitches',
  title: 'Knitting Cast-On Stitches Calculator',
  category: 'everyday',
  description: 'Work out how many stitches to cast on from your gauge swatch, target width and pattern repeat, plus the rows to knit and the total stitch count.',
  keywords: ['knitting cast on calculator', 'how many stitches to cast on', 'knitting gauge calculator', 'stitches from gauge', 'scarf cast on stitches'],
  updated: '2026-12-02',
  inputs: [
    { id: 'sts', label: 'Stitch gauge (stitches per 4 in)', type: 'number', default: 20, min: 1, max: 100, step: 0.5, info: 'Stitches across 4 inches in your washed, blocked swatch.' },
    { id: 'rws', label: 'Row gauge (rows per 4 in)', type: 'number', default: 28, min: 1, max: 150, step: 0.5, info: 'Rows over 4 inches in the same swatch.' },
    { id: 'width', label: 'Target width', type: 'number', suffix: 'in', default: 9, min: 0.5, max: 200, step: 0.25, info: 'Finished width you want, in inches.' },
    { id: 'length', label: 'Target length', type: 'number', suffix: 'in', default: 60, min: 0.5, max: 500, step: 0.5, info: 'Finished length you want, in inches.' },
    { id: 'repeat', label: 'Pattern repeat (stitches)', type: 'number', default: 4, min: 1, max: 100, step: 1, info: 'Cast on a multiple of this. Use 1 for no pattern.' },
  ],
  outputs: [
    { id: 'caston', label: 'Cast on', format: 'integer', suffix: 'stitches', primary: true, info: 'Raw stitches rounded up to the next multiple of the pattern repeat.' },
    { id: 'raw', label: 'Raw stitch count', format: 'number', precision: 2, info: 'Stitch gauge ÷ 4 × target width, before rounding.' },
    { id: 'actual', label: 'Actual width', format: 'number', precision: 2, suffix: 'in', info: 'Cast-on stitches ÷ stitches per inch.' },
    { id: 'rows', label: 'Rows to knit', format: 'integer', info: 'Row gauge ÷ 4 × target length, rounded up.' },
    { id: 'total', label: 'Total stitches', format: 'integer', info: 'Cast-on stitches × rows.' },
  ],
  compute: (v) => {
    const g = num(v.sts), r = num(v.rws), w = num(v.width), l = num(v.length), rep = num(v.repeat);
    if ([g, r, w, l, rep].some((x) => x === null)) return { caston: null };
    if (g! <= 0 || r! <= 0 || w! <= 0 || l! <= 0 || !Number.isInteger(rep!) || rep! < 1) return { caston: null, error: 'Enter gauges, width and length above 0 and a whole-number pattern repeat of 1 or more.' };
    const raw = (g! / 4) * w!;
    const caston = Math.ceil(raw / rep! - 1e-9) * rep!;
    const actual = caston / (g! / 4);
    const rows = Math.ceil((r! / 4) * l! - 1e-9);
    const total = caston * rows;
    return {
      caston, raw, actual, rows, total,
      tone: 'good',
      badge: `${actual.toFixed(1)} in wide`,
      note: 'Knit and wash a swatch first, since gauge changes with yarn, needles and your tension. Add edge stitches if your pattern needs them.',
      chart: {
        type: 'bar',
        title: 'Target width vs actual width (inches)',
        categories: ['Target', 'Actual'],
        series: [{ name: 'Inches', values: [w!, +actual.toFixed(2)] }],
        format: { format: 'number', suffix: 'in' },
      },
      steps: [
        `Raw stitches = ${fmt(g!)} ÷ 4 × ${fmt(w!)} = ${fmt(+raw.toFixed(2))}`,
        `Cast on = ${fmt(+raw.toFixed(2))} ÷ ${rep}, rounded up, × ${rep} = ${caston}`,
        `Actual width = ${caston} ÷ (${fmt(g!)} ÷ 4) = ${fmt(+actual.toFixed(2))} in`,
        `Rows = ${fmt(r!)} ÷ 4 × ${fmt(l!)} = ${rows}`,
        `Total stitches = ${caston} × ${rows} = ${total}`,
      ],
    };
  },
  content: {
    formula: ['Raw stitches = stitch gauge ÷ 4 × width', 'Cast on = ceil(raw ÷ repeat) × repeat', 'Rows = row gauge ÷ 4 × length'],
    body: [
      'Gauge tells you how many stitches and rows fit in 4 inches. Divide by 4 to get stitches per inch, multiply by the width you want, and you have the raw cast-on number.',
      'Most stitch patterns need a multiple of a set repeat, so the count is rounded up to the next multiple. That makes the real width slightly larger than the target, which is shown as actual width.',
      'Row gauge turns your target length into a row count. Multiply cast-on by rows for a rough total of stitches. Everything runs in your browser. See also the yarn yardage calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many stitches to cast on for 9 inches at 20 stitches per 4 inches?', a: '20 ÷ 4 × 9 = 45 raw stitches. With a repeat of 4 that rounds up to 48.' },
      { q: 'How wide will it be?', a: '48 stitches at 5 stitches per inch is 9.6 inches.' },
      { q: 'How many rows for 60 inches at 28 rows per 4 inches?', a: '28 ÷ 4 × 60 = 420 rows.' },
      { q: 'What is the total stitch count?', a: '48 × 420 = 20,160 stitches.' },
    ],
    sources: [],
  },
  related: ['yarn-yardage', 'christmas-tree-height', 'yard-sale-earnings'],
  examples: [
    // raw 20/4*9 = 45; ceil(45/4)*4 = 48; width 48/5 = 9.6; rows 7*60 = 420; total 48*420 = 20160
    { values: { sts: 20, rws: 28, width: 9, length: 60, repeat: 4 }, expect: { raw: 45, caston: 48, actual: 9.6, rows: 420, total: 20160 }, tolerance: 1e-6 },
    // raw 5*10 = 50; repeat 1 -> 50; width 10; rows 6*20 = 120; total 6000
    { values: { sts: 20, rws: 24, width: 10, length: 20, repeat: 1 }, expect: { raw: 50, caston: 50, actual: 10, rows: 120, total: 6000 }, tolerance: 1e-6 },
  ],
});
