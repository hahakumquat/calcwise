import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'dryer-balls-vs-sheets',
  title: 'Dryer Balls vs Dryer Sheets Calculator',
  category: 'everyday',
  description: 'Are wool dryer balls worth it? Compare cost per load, yearly cost and saving against dryer sheets, and see how many loads until a set pays for itself.',
  keywords: ['dryer balls vs dryer sheets', 'are wool dryer balls worth it', 'dryer sheet cost per load', 'wool dryer ball payback', 'dryer sheet cost per year'],
  updated: '2026-12-01',
  inputs: [
    { id: 'perWeek', label: 'Loads a week', type: 'number', default: 5, min: 0.5, step: 0.5, info: 'How many loads you put in the dryer each week.' },
    { id: 'packPrice', label: 'Dryer sheet pack price', type: 'number', prefix: '$', default: 6, min: 0, step: 0.5, info: 'What one box of dryer sheets costs.' },
    { id: 'packCount', label: 'Sheets per pack', type: 'number', default: 160, min: 1, step: 10, info: 'The sheet count printed on the box.' },
    { id: 'perLoad', label: 'Sheets per load', type: 'number', default: 1, min: 0.5, step: 0.5, info: 'Sheets you use in a typical load.' },
    { id: 'setPrice', label: 'Dryer ball set price', type: 'number', prefix: '$', default: 18, min: 0, step: 1, info: 'What the set of wool dryer balls costs.' },
    { id: 'lasts', label: 'Loads one set lasts', type: 'number', default: 1000, min: 1, step: 50, info: 'Your own estimate. Makers often claim about 1,000 loads; yours may differ.' },
  ],
  outputs: [
    { id: 'saving', label: 'Saving a year', format: 'currency', primary: true, info: 'Dryer sheet cost a year − dryer ball cost a year.' },
    { id: 'sheetLoad', label: 'Sheet cost per load', format: 'currency', precision: 4, info: 'Pack price ÷ sheets per pack × sheets per load.' },
    { id: 'ballLoad', label: 'Ball cost per load', format: 'currency', precision: 4, info: 'Set price ÷ loads one set lasts.' },
    { id: 'sheetYear', label: 'Sheets a year', format: 'currency', info: 'Sheet cost per load × loads a year.' },
    { id: 'ballYear', label: 'Balls a year', format: 'currency', info: 'Ball cost per load × loads a year.' },
    { id: 'payLoads', label: 'Loads to pay back', format: 'integer', info: 'Set price ÷ (sheet cost per load − ball cost per load), rounded up.' },
    { id: 'payWeeks', label: 'Weeks to pay back', format: 'number', precision: 1, suffix: 'weeks', info: 'Loads to pay back ÷ loads a week.' },
  ],
  compute: (v) => {
    const w = num(v.perWeek), pp = num(v.packPrice), pc = num(v.packCount), pl = num(v.perLoad), sp = num(v.setPrice), la = num(v.lasts);
    if ([w, pp, pc, pl, sp, la].some((x) => x === null)) return { saving: null };
    if (w! <= 0 || pp! < 0 || pc! <= 0 || pl! <= 0 || sp! < 0 || la! <= 0) {
      return { saving: null, error: 'Enter loads, sheets per pack, sheets per load and loads per set above 0, and prices of 0 or more.' };
    }
    const sheetLoad = (pp! / pc!) * pl!;
    const ballLoad = sp! / la!;
    if (ballLoad >= sheetLoad) {
      return { saving: null, error: 'The balls cost as much per load as the sheets here, so they never pay back. Try a cheaper set or a longer life.' };
    }
    const loadsYear = w! * 52;
    const sheetYear = sheetLoad * loadsYear;
    const ballYear = ballLoad * loadsYear;
    const saving = sheetYear - ballYear;
    const payLoads = Math.ceil(sp! / (sheetLoad - ballLoad));
    const payWeeks = payLoads / w!;
    return {
      saving,
      sheetLoad,
      ballLoad,
      sheetYear,
      ballYear,
      payLoads,
      payWeeks,
      tone: 'good',
      badge: `Pays back in ${fmt(payLoads)} loads`,
      chart: {
        type: 'bar',
        title: 'Cost a year',
        categories: ['Dryer sheets', 'Dryer balls'],
        series: [{ name: 'Dollars', values: [+sheetYear.toFixed(2), +ballYear.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Loads a year = ${fmt(w!)} × 52 = ${fmt(loadsYear)}`,
        `Sheets per load = $${fmt(pp!)} ÷ ${fmt(pc!)} × ${fmt(pl!)} = $${fmt(+sheetLoad.toFixed(4))}`,
        `Balls per load = $${fmt(sp!)} ÷ ${fmt(la!)} = $${fmt(+ballLoad.toFixed(4))}`,
        `Sheets a year = $${fmt(+sheetYear.toFixed(2))}, balls a year = $${fmt(+ballYear.toFixed(2))}`,
        `Saving = $${fmt(+sheetYear.toFixed(2))} − $${fmt(+ballYear.toFixed(2))} = $${fmt(+saving.toFixed(2))}`,
        `Payback = $${fmt(sp!)} ÷ ($${fmt(+sheetLoad.toFixed(4))} − $${fmt(+ballLoad.toFixed(4))}) = ${fmt(payLoads)} loads (rounded up)`,
      ],
      note: 'The saving is small, a snack-sized win. Loads per set is your own estimate, and the balls may wear out sooner or later than you assume.',
    };
  },
  content: {
    formula: [
      'Sheet cost per load = pack price ÷ sheets per pack × sheets per load',
      'Ball cost per load = set price ÷ loads one set lasts',
      'Loads a year = loads a week × 52',
      'Saving a year = (sheet cost − ball cost per load) × loads a year',
      'Payback loads = set price ÷ (sheet cost − ball cost per load), rounded up',
      'Payback weeks = payback loads ÷ loads a week',
    ],
    body: [
      'Dryer sheets cost a few cents a load and wool balls cost a lot less per load once you spread the price over their life. The gap is real but small, so this is a way to trim a little spending, not a big win.',
      'The one number to treat with care is how many loads a set lasts. Manufacturers give a figure, but it is an estimate, so try a lower one to see how the answer holds up. If the balls would cost as much per load as the sheets, the calculator says there is no payback.',
      'Everything runs in your browser and nothing is stored. To price the whole load, try the laundry cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many loads a year is 5 a week?', a: '5 × 52 is 260 loads a year.' },
      { q: 'What does a dryer sheet cost per load?', a: '$6 ÷ 160 sheets × 1 sheet is $0.0375 a load, or $9.75 over 260 loads.' },
      { q: 'What do dryer balls cost per load?', a: '$18 ÷ 1,000 loads is $0.018 a load, or $4.68 over 260 loads.' },
      { q: 'How much do I save a year?', a: '$9.75 − $4.68 is $5.07 a year.' },
      { q: 'How long until the balls pay for themselves?', a: '$18 ÷ ($0.0375 − $0.018) is 923.1, so 924 loads, which is 184.8 weeks at 5 loads a week.' },
    ],
    sources: [],
  },
  related: ['laundry-cost', 'unit-price', 'cost-per-use'],
  examples: [
    // 260 loads; 6/160*1=.0375; 18/1000=.018; 9.75; 4.68; 5.07; 18/.0195=923.08 -> 924; 924/5=184.8
    { values: { perWeek: 5, packPrice: 6, packCount: 160, perLoad: 1, setPrice: 18, lasts: 1000 }, expect: { sheetLoad: 0.0375, ballLoad: 0.018, sheetYear: 9.75, ballYear: 4.68, saving: 5.07, payLoads: 924, payWeeks: 184.8 }, tolerance: 1e-6 },
    // 208 loads; 8/200*2=.08; 18/400=.045; 16.64; 9.36; 7.28; 18/.035=514.29 -> 515; 515/4=128.75
    { values: { perWeek: 4, packPrice: 8, packCount: 200, perLoad: 2, setPrice: 18, lasts: 400 }, expect: { sheetLoad: 0.08, ballLoad: 0.045, sheetYear: 16.64, ballYear: 9.36, saving: 7.28, payLoads: 515, payWeeks: 128.75 }, tolerance: 1e-6 },
  ],
});
