import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'stair-runner-length',
  title: 'Stair Runner Length Calculator',
  seoTitle: 'Stair Runner Length Calculator',
  category: 'construction',
  description: 'Work out how long a stair runner must be from the number of risers, tread depth and riser height, plus spare length, and how many feet to buy.',
  metaDescription: 'Find the stair runner length to buy from your risers, tread depth, riser height and spare length. Shows inches, feet and the whole feet to order.',
  keywords: ['stair runner length', 'how much stair runner do I need', 'stair carpet runner calculator', 'staircase runner length', 'runner for stairs'],
  inputs: [
    { id: 'risers', label: 'Number of risers', type: 'number', default: 13, min: 2, step: 1, info: 'Count the vertical faces from the bottom floor to the top floor. The top riser meets the upper floor, so there is one fewer tread than risers.' },
    { id: 'tread', label: 'Tread depth', type: 'number', suffix: 'in', default: 10, min: 0, step: 0.125, info: 'How far each step goes back, measured from the nosing edge to the riser behind it, in inches.' },
    { id: 'riser', label: 'Riser height', type: 'number', suffix: 'in', default: 7.5, min: 0, step: 0.125, info: 'The height of each vertical face, in inches. The runner follows this surface down as well as along the treads.' },
    { id: 'spare', label: 'Spare length', type: 'number', suffix: 'in', default: 6, min: 0, step: 1, info: 'Extra for folding under at the ends, trimming, or moving the runner later so wear shifts. 6 in is a rule of thumb you can change; check your runner maker.' },
  ],
  outputs: [
    { id: 'feet', label: 'Runner length needed', suffix: 'ft', precision: 2, primary: true, info: 'Total length in feet, including the spare length.' },
    { id: 'buy', label: 'Feet to buy', suffix: 'ft', format: 'integer', info: 'The length in feet rounded up to a whole foot.' },
    { id: 'inches', label: 'Runner length needed', suffix: 'in', precision: 2, info: 'Treads times tread depth, plus risers times riser height, plus the spare length, in inches.' },
    { id: 'treads', label: 'Treads covered', format: 'integer', info: 'Risers minus one, because the top riser meets the floor.' },
  ],
  compute: (v) => {
    const risers = num(v.risers);
    const tread = num(v.tread);
    const riser = num(v.riser);
    const spare = num(v.spare) ?? 0;
    if (risers === null || tread === null || riser === null) return { feet: null };
    if (!Number.isInteger(risers) || risers < 2) return { feet: null, error: 'Enter a whole number of risers, at least 2.' };
    if (tread <= 0 || riser <= 0 || spare < 0) return { feet: null, error: 'Tread depth and riser height must be above zero, and spare length cannot be negative.' };
    const treads = risers - 1;
    const treadLen = treads * tread;
    const riserLen = risers * riser;
    const inches = treadLen + riserLen + spare;
    const feet = inches / 12;
    const buy = Math.ceil(feet - 1e-9);
    return {
      feet,
      buy,
      inches,
      treads,
      tone: 'ok',
      badge: `Buy ${buy} ft`,
      note: 'Landings, winders and pattern matching need extra. Check the runner maker before you order.',
      chart: {
        type: 'donut',
        title: 'Where the runner length goes',
        slices: [
          { label: 'Treads', value: treadLen },
          { label: 'Risers', value: riserLen },
          { label: 'Spare', value: spare },
        ].filter((s) => s.value > 0),
        centerValue: `${fmt(feet, 4)} ft`,
        centerLabel: 'total',
      },
      steps: [
        `Treads = ${risers} − 1 = ${treads}`,
        `Treads: ${treads} × ${tread} in = ${fmt(treadLen)} in; risers: ${risers} × ${riser} in = ${fmt(riserLen)} in`,
        `Length = ${fmt(treadLen)} + ${fmt(riserLen)} + ${spare} spare = ${fmt(inches)} in = ${fmt(feet, 5)} ft`,
        `Buy ceil(${fmt(feet, 5)}) = ${buy} ft`,
      ],
    };
  },
  content: {
    formula: [
      'Treads = risers − 1',
      'Length (in) = treads × tread depth + risers × riser height + spare',
      'Feet = length ÷ 12, then round up to buy',
    ],
    body: [
      'A stair runner follows the stairs down the face of every riser and along the top of every tread. Add the two and you have the length the runner travels. The top riser meets the upper floor, so a staircase with 13 risers has 12 treads.',
      'A little spare length lets you fold the runner under at the ends and gives room to shift it later so wear spreads. The 6 in default is a rule of thumb, not a standard, so change it to suit your runner and fixing method.',
      'This counts a straight staircase only. Landings, winders, turns and patterned runners that must be matched need extra, so check with the runner maker before you order.',
    ],
    faq: [
      { q: 'How much stair runner do I need for 13 risers?', a: 'With a 10 in tread, a 7.5 in riser and 6 in spare, 12 × 10 + 13 × 7.5 = 217.5 in, plus 6 in makes 223.5 in, or 18.625 ft. Buy 19 ft.' },
      { q: 'Why is there one fewer tread than risers?', a: 'The top riser meets the upper floor, so there is no tread above it on the staircase. 13 risers means 12 treads.' },
      { q: 'How much spare length should I add?', a: 'The default is 6 in, a rule of thumb for folding under and trimming. It is an editable input. Set it to 0 to see the bare stair length.' },
      { q: 'Does this cover landings or winders?', a: 'No. It covers a straight flight. Add the landing depth and extra for turns separately, and check pattern matching with the maker.' },
      { q: 'How much runner for 15 risers with an 11 in tread?', a: 'With a 7.25 in riser and 6 in spare, 14 × 11 + 15 × 7.25 = 154 + 108.75 = 262.75 in, plus 6 in makes 268.75 in, or 22.396 ft. Buy 23 ft.' },
      { q: 'What is the bare stair length with no spare?', a: 'For 13 risers, a 10 in tread and a 7.5 in riser, 12 × 10 + 13 × 7.5 = 217.5 in, or 18.125 ft. Buying 19 ft leaves 10.5 in over (19 × 12 = 228 in).' },
      { q: 'Why does the 14 riser stair come out at 21 ft to buy?', a: 'With a 10 in tread, a 7.5 in riser and 6 in spare, 13 × 10 + 14 × 7.5 = 235 in, plus 6 in makes 241 in, or 20.083 ft. That is just over 20 ft, so rounding up gives 21 ft.' },
    ],
    sources: [{ label: 'Straight-flight arithmetic (treads × tread depth + risers × riser height + spare); spare length is a rule of thumb you can edit' }],
  },
  related: ['stair-calculator', 'square-footage', 'weatherstrip-length'],
  examples: [
    // 12 x 10 = 120; 13 x 7.5 = 97.5; 217.5 + 6 = 223.5 in; 223.5 / 12 = 18.625 ft; buy 19
    { values: { risers: 13, tread: 10, riser: 7.5, spare: 6 }, expect: { inches: 223.5, feet: 18.625, buy: 19, treads: 12 } },
    // 2 risers: 1 x 9 + 2 x 8 = 25 in, no spare; 25 / 12 = 2.0833 ft; buy 3
    { values: { risers: 2, tread: 9, riser: 8, spare: 0 }, expect: { inches: 25, buy: 3, treads: 1 } },
    // exact foot: 11 risers, 10 treads x 10 = 100; 11 x 8 = 88; 188 + 4 = 192 in = 16 ft exactly
    { values: { risers: 11, tread: 10, riser: 8, spare: 4 }, expect: { inches: 192, feet: 16, buy: 16 } },
    // 14 x 11 = 154; 15 x 7.25 = 108.75; 262.75 + 6 = 268.75 in; /12 = 22.396 ft; buy 23
    { values: { risers: 15, tread: 11, riser: 7.25, spare: 6 }, expect: { inches: 268.75, buy: 23, treads: 14 } },
    // no spare: 217.5 in = 18.125 ft; buy 19
    { values: { risers: 13, tread: 10, riser: 7.5, spare: 0 }, expect: { inches: 217.5, feet: 18.125, buy: 19 } },
    // 13 x 10 = 130; 14 x 7.5 = 105; 235 + 6 = 241 in; /12 = 20.0833 ft; buy 21
    { values: { risers: 14, tread: 10, riser: 7.5, spare: 6 }, expect: { inches: 241, buy: 21, treads: 13 } },
  ],
});
