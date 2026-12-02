import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });
const SLOPES = [100, 113, 125, 135, 145];

export default defineCalculator({
  slug: 'golf-course-handicap',
  title: 'Golf Course Handicap Calculator (Slope & Rating)',
  category: 'sports',
  description: 'Convert your Handicap Index into a Course Handicap for any set of tees using slope rating, course rating and par, with the strokes you get on the day.',
  metaDescription: 'Work out your golf Course Handicap from your Handicap Index, slope rating, course rating and par using the World Handicap System formula. Free and instant.',
  keywords: ['golf course handicap calculator', 'handicap index to course handicap', 'slope rating calculator', 'golf strokes received', 'world handicap system', 'course rating'],
  updated: '2026-12-02',
  popular: false,
  inputs: [
    { id: 'index', label: 'Handicap Index', type: 'number', default: 14.2, min: -10, max: 54, step: 0.1, info: 'Your official Handicap Index, such as 14.2. Plus handicaps are entered as negative numbers.' },
    { id: 'slope', label: 'Slope Rating', type: 'number', default: 125, min: 55, max: 155, step: 1, info: 'Slope Rating of the tees you play, printed on the scorecard. It runs from 55 to 155, and 113 is standard.' },
    { id: 'rating', label: 'Course Rating', type: 'number', default: 71.4, min: 50, max: 90, step: 0.1, info: 'Course Rating of the tees, the score a scratch golfer is expected to shoot.' },
    { id: 'par', label: 'Par', type: 'number', default: 72, min: 54, max: 90, step: 1, info: 'Par for the tees you play, usually 70, 71 or 72 for 18 holes.' },
  ],
  outputs: [
    { id: 'courseHcp', label: 'Course Handicap', format: 'integer', primary: true, info: 'Strokes you receive on this course, rounded to a whole number: Index × Slope ÷ 113 + (Course Rating − Par).' },
    { id: 'exact', label: 'Before rounding', format: 'number', precision: 2, info: 'The Course Handicap before rounding to the nearest whole stroke.' },
    { id: 'netPar', label: 'Gross score for net par', format: 'integer', info: 'Par plus your Course Handicap. Shoot this and your net score equals par.' },
  ],
  compute: (v) => {
    const idx = num(v.index);
    const slope = num(v.slope);
    const cr = num(v.rating);
    const par = num(v.par);
    if (idx === null || slope === null || cr === null || par === null) return { courseHcp: null };
    if (slope < 55 || slope > 155) return { courseHcp: null, error: 'Slope Rating runs from 55 to 155.' };
    if (idx < -10 || idx > 54) return { courseHcp: null, error: 'Handicap Index must be between -10 and 54.' };
    if (cr <= 0 || par <= 0) return { courseHcp: null, error: 'Course Rating and par must be above 0.' };
    const exact = (idx * slope) / 113 + (cr - par);
    // Round half up, as in the WHS rounding rule (to the nearest whole number, .5 rounds up).
    const hcp = Math.floor(exact + 0.5);
    const sign = (n: number) => (n < 0 ? `+${fmt(-n, 0)}` : fmt(n, 0));
    return {
      courseHcp: hcp,
      exact,
      netPar: par + hcp,
      tone: 'ok',
      badge: `Course Handicap ${sign(hcp)}`,
      note: hcp >= 0 ? `On these tees you receive ${fmt(hcp, 0)} stroke${hcp === 1 ? '' : 's'}. A gross ${fmt(par + hcp, 0)} is a net par.` : `On these tees you give back ${fmt(-hcp, 0)} stroke${hcp === -1 ? '' : 's'}. A gross ${fmt(par + hcp, 0)} is a net par.`,
      chart: {
        type: 'bar' as const,
        title: `Your Course Handicap at other slope ratings (rating ${fmt(cr)}, par ${fmt(par, 0)})`,
        categories: SLOPES.map((s) => `Slope ${s}`),
        series: [{ name: 'Course Handicap', values: SLOPES.map((s) => Math.floor((idx * s) / 113 + (cr - par) + 0.5)) }],
        format: { format: 'integer' as const },
      },
      steps: [
        `Index × Slope ÷ 113 = ${fmt(idx)} × ${fmt(slope, 0)} ÷ 113 = ${fmt((idx * slope) / 113, 3)}`,
        `Course Rating − Par = ${fmt(cr)} − ${fmt(par, 0)} = ${fmt(cr - par)}`,
        `Total = ${fmt(exact, 3)}, rounded to ${hcp}`,
      ],
    };
  },
  content: {
    formula: ['Course Handicap = Handicap Index × (Slope Rating ÷ 113) + (Course Rating − Par)', 'Rounded to the nearest whole number'],
    body: [
      'Your Handicap Index measures your ability on a course of standard difficulty. To play a specific set of tees you convert it to a Course Handicap, the number of strokes you receive there. Harder courses (higher slope) give more strokes, and a course rated above par adds strokes too.',
      'Example: an index of 14.2 on tees with slope 125, course rating 71.4 and par 72 gives 14.2 × 125 ÷ 113 = 15.71, then 71.4 − 72 = −0.6, so 15.11, which rounds to 15. At a slope of 113 and a rating equal to par, your Course Handicap would equal your index rounded.',
      'Some competitions apply a further allowance, such as 95 percent for individual stroke play, to get a Playing Handicap. This calculator stops at the Course Handicap. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I convert a Handicap Index to a Course Handicap?', a: 'Multiply your index by slope ÷ 113, add course rating minus par, and round. For 14.2 with slope 125, rating 71.4 and par 72 that is 15.11, so 15.' },
      { q: 'What is slope rating?', a: 'It measures how much harder a course plays for a bogey golfer compared with a scratch golfer. It runs from 55 to 155, and 113 is the standard value.' },
      { q: 'Why is course rating minus par included?', a: 'Under the World Handicap System the Course Handicap is adjusted so it reflects the course rating, not just par. Here it lowers the result by 0.6 strokes before rounding.' },
      { q: 'What is a plus handicap?', a: 'A golfer better than scratch has a plus index. Enter it as a negative number, such as -2.0. The result shows a plus Course Handicap, meaning strokes are added to your score.' },
      { q: 'Is this the same as my Playing Handicap?', a: 'Not always. Playing Handicap applies the format allowance, such as 95 percent in individual stroke play, on top of the Course Handicap. Check your competition rules.' },
    ],
    sources: [
      { label: 'Wikipedia: World Handicap System', url: 'https://en.wikipedia.org/wiki/World_Handicap_System' },
      { label: 'Wikipedia: Golf handicap', url: 'https://en.wikipedia.org/wiki/Handicap_(golf)' },
    ],
  },
  related: ['golf-round-cost', 'one-rep-max', 'bowling-average'],
  examples: [
    // 14.2*125/113 = 15.70796; + (71.4-72) = 15.10796; rounds to 15; net par 72+15 = 87
    { values: { index: 14.2, slope: 125, rating: 71.4, par: 72 }, expect: { courseHcp: 15, exact: 15.107965, netPar: 87 }, tolerance: 1e-5 },
    // 20*140/113 = 24.778761; + (68.9-70) = -1.1 -> 23.678761; rounds to 24; net par 70+24 = 94
    { values: { index: 20, slope: 140, rating: 68.9, par: 70 }, expect: { courseHcp: 24, exact: 23.678761, netPar: 94 }, tolerance: 1e-5 },
  ],
});
