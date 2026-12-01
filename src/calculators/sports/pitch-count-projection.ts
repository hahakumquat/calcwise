import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'pitch-count-projection',
  title: 'Pitch Count Projection Calculator',
  category: 'sports',
  description: 'Project how deep a pitcher can go: enter pitches thrown, innings done and a pitch limit to get pitches per inning, pitches left and projected innings.',
  keywords: ['pitch count calculator', 'pitches per inning', 'how many innings at pitch limit', 'pitch count projection', 'pitch limit innings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'pitches', label: 'Pitches thrown so far', type: 'number', default: 48, min: 0, step: 1, info: 'Total pitches thrown so far.' },
    { id: 'innings', label: 'Innings completed', type: 'number', default: 3, min: 0, step: 1, info: 'Whole innings completed so far.' },
    { id: 'limit', label: 'Pitch limit', type: 'number', default: 100, min: 0, step: 5, info: 'Your league, coach or plan sets this. It is an input, not a recommendation.' },
  ],
  outputs: [
    { id: 'projected', label: 'Projected innings at the limit', format: 'number', precision: 2, suffix: 'innings', primary: true, info: 'Innings completed + innings left at the current pace.' },
    { id: 'perInning', label: 'Pitches per inning', format: 'number', precision: 1, info: 'Pitches thrown ÷ innings completed.' },
    { id: 'left', label: 'Pitches left', format: 'integer', info: 'Limit − pitches thrown, never below 0.' },
    { id: 'inningsLeft', label: 'Innings left at this pace', format: 'number', precision: 2, suffix: 'innings', info: 'Pitches left ÷ pitches per inning.' },
  ],
  compute: (v) => {
    const p = num(v.pitches), i = num(v.innings), l = num(v.limit);
    if ([p, i, l].some((x) => x === null)) return { projected: null };
    if (p! <= 0 || i! <= 0 || l! <= 0) return { projected: null, error: 'Enter pitches thrown, innings completed and a pitch limit above 0.' };
    const perInning = p! / i!;
    const left = Math.max(0, l! - p!);
    const inningsLeft = left / perInning;
    const projected = i! + inningsLeft;
    return {
      projected,
      perInning,
      left,
      inningsLeft,
      chart: {
        type: 'bar',
        title: 'Pitches',
        categories: ['Thrown', 'Left', 'Limit'],
        series: [{ name: 'Pitches', values: [p!, left, l!] }],
        format: { format: 'integer' },
      },
      tone: left > 0 ? 'good' : 'warn',
      badge: left > 0 ? `${fmt(left)} pitches to go` : 'At or over the limit',
      steps: [
        `Pitches per inning = ${fmt(p!)} ÷ ${fmt(i!)} = ${fmt(+perInning.toFixed(2))}`,
        `Pitches left = ${fmt(l!)} − ${fmt(p!)} = ${fmt(left)}`,
        `Innings left = ${fmt(left)} ÷ ${fmt(+perInning.toFixed(2))} = ${fmt(+inningsLeft.toFixed(2))}`,
        `Projected = ${fmt(i!)} + ${fmt(+inningsLeft.toFixed(2))} = ${fmt(+projected.toFixed(2))} innings`,
      ],
      note: 'A simple pace projection. Real innings vary a lot, and a pitcher can come out earlier for many reasons. Follow the rules of your league.',
    };
  },
  content: {
    formula: [
      'Pitches per inning = pitches thrown ÷ innings completed',
      'Pitches left = pitch limit − pitches thrown',
      'Projected innings = innings completed + pitches left ÷ pitches per inning',
    ],
    body: [
      'Coaches and fans often ask how far a starter can go. If you know the pitch count and the inning, the pace so far gives a quick answer: divide pitches by innings, then see how many more innings fit under the limit.',
      'The pitch limit is whatever your league, coach or plan sets. It is entered by you and is not advice about any pitcher. Box scores write six and two thirds innings as 6.2, so enter it as a decimal like 6.67.',
      'Everything runs in your browser and nothing is stored. See also the baseball stats and per-minute stats calculators.',
    ],
    sections: [],
    faq: [
      { q: 'What is the pace after 48 pitches in 3 innings?', a: '48 ÷ 3 = 16 pitches per inning.' },
      { q: 'How many pitches are left with a limit of 100?', a: '100 − 48 = 52 pitches.' },
      { q: 'How many more innings is that?', a: '52 ÷ 16 = 3.25 innings, so about 6.25 innings in total.' },
      { q: 'Can I enter partial innings?', a: 'Yes. Use a decimal, for example 2.67 for two and two thirds innings.' },
    ],
    sources: [],
  },
  related: ['baseball-stats', 'per-minute-stats', 'pace'],
  examples: [
    // 48/3 = 16; left 52; 52/16 = 3.25; projected 6.25
    { values: { pitches: 48, innings: 3, limit: 100 }, expect: { projected: 6.25, perInning: 16, left: 52, inningsLeft: 3.25 }, tolerance: 1e-6 },
    // 75/5 = 15; left 15; 1; projected 6
    { values: { pitches: 75, innings: 5, limit: 90 }, expect: { projected: 6, perInning: 15, left: 15, inningsLeft: 1 }, tolerance: 1e-6 },
  ],
});
