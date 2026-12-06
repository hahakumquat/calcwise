import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'fielding-percentage',
  title: 'Fielding Percentage Calculator (Baseball)',
  category: 'sports',
  description: 'Calculate baseball fielding percentage from putouts, assists and errors, plus total chances and range factor per game when you add games played.',
  keywords: ['fielding percentage calculator', 'baseball fielding percentage', 'fielding percentage formula', 'range factor calculator', 'putouts assists errors', 'total chances'],
  updated: '2026-12-06',
  inputs: [
    { id: 'po', label: 'Putouts', type: 'number', default: 250, min: 0, step: 1, info: 'Outs recorded by the fielder.' },
    { id: 'a', label: 'Assists', type: 'number', default: 300, min: 0, step: 1, info: 'Throws or deflections that helped a teammate record an out.' },
    { id: 'e', label: 'Errors', type: 'number', default: 10, min: 0, step: 1, info: 'Fielding errors charged to the player.' },
    { id: 'g', label: 'Games (optional)', type: 'number', min: 0, step: 1, optional: true, info: 'Games played at the position, for range factor. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'fpct', label: 'Fielding percentage', precision: 3, primary: true, info: '(putouts + assists) ÷ (putouts + assists + errors), shown as a decimal such as .982.' },
    { id: 'tc', label: 'Total chances', precision: 0, info: 'Putouts plus assists plus errors.' },
    { id: 'rf', label: 'Range factor per game', precision: 2, info: '(putouts + assists) ÷ games.' },
  ],
  compute: (v) => {
    const po = num(v.po), a = num(v.a), e = num(v.e), g = num(v.g);
    if (po === null || a === null || e === null) return { fpct: null };
    if (po < 0 || a < 0 || e < 0 || ![po, a, e].every(Number.isInteger)) return { fpct: null, error: 'Enter whole numbers of 0 or more.' };
    const tc = po + a + e;
    if (tc === 0) return { fpct: null, error: 'Total chances are 0, so there is nothing to calculate.' };
    if (g !== null && g <= 0) return { fpct: null, error: 'Games must be above 0, or leave it blank.' };
    const fpct = (po + a) / tc;
    return {
      fpct,
      tc,
      rf: g === null ? null : (po + a) / g,
      chart: {
        type: 'donut',
        title: 'Total chances',
        slices: [
          { label: 'Putouts', value: po },
          { label: 'Assists', value: a },
          { label: 'Errors', value: e },
        ],
        format: { format: 'integer' },
      },
      steps: [`(${po} + ${a}) ÷ ${tc} = ${fpct.toFixed(5)}`],
    };
  },
  content: {
    formula: ['Fielding % = (PO + A) ÷ (PO + A + E)', 'Range factor per game = (PO + A) ÷ games'],
    body: [
      'Fielding percentage is the share of chances a fielder handled without an error. A chance is any putout, assist or error, so the formula divides the successful plays by all chances.',
      'Enter putouts, assists and errors. Add games played to see range factor too, which rewards fielders who reach more balls. Fielding percentage ignores balls a fielder never reached, which is why range factor is a useful companion.',
      'Baseball style shows the result as a three-digit decimal with no leading zero, such as .982.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['250 putouts, 300 assists and 10 errors give 560 total chances. Fielding percentage = 550 ÷ 560 = .982.'] },
    ],
    faq: [
      { q: 'How do you calculate fielding percentage?', a: '(Putouts + assists) divided by (putouts + assists + errors).' },
      { q: 'What is the fielding percentage for 250 PO, 300 A and 10 E?', a: '.982, from 550 ÷ 560.' },
      { q: 'What is range factor?', a: 'Putouts plus assists per game played. It rewards fielders who get to more balls.' },
      { q: 'What counts as a good fielding percentage?', a: 'Major league averages are around .98 and above for most positions, but it varies by position.' },
    ],
    sources: [
      { label: 'Official Baseball Rules, definitions of terms (Chance, Putout, Assist, Error); MLB glossary: Fielding Percentage' },
    ],
  },
  related: ['baseball-stats', 'batting-average-needed', 'pythagorean-win-expectation'],
  examples: [
    { values: { po: 250, a: 300, e: 10 }, expect: { fpct: 0.982143, tc: 560 }, tolerance: 1e-5 },
    // 300 / 300 = 1; RF = 300 / 30 = 10
    { values: { po: 100, a: 200, e: 0, g: 30 }, expect: { fpct: 1, tc: 300, rf: 10 }, tolerance: 1e-9 },
  ],
});
