import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'jigsaw-puzzle-time',
  title: 'Jigsaw Puzzle Time Calculator',
  category: 'everyday',
  description: 'Estimate how long a jigsaw puzzle takes to finish: total hours, sessions and weeks from piece count, your pace and how often you sit down.',
  keywords: ['how long does a 1000 piece puzzle take', 'jigsaw puzzle time', '500 piece puzzle how long', '2000 piece puzzle time', 'puzzle pieces per hour'],
  updated: '2026-12-01',
  inputs: [
    { id: 'pieces', label: 'Pieces', type: 'number', default: 1000, min: 1, step: 50, info: 'The piece count on the box.' },
    { id: 'pace', label: 'Pieces you place an hour', type: 'number', default: 40, min: 1, step: 5, info: 'Your own pace. A first puzzle or a hard picture is usually slower.' },
    { id: 'sess', label: 'Hours a session', type: 'number', suffix: 'h', default: 2, min: 0.25, step: 0.25, info: 'How long you sit down each time.' },
    { id: 'wk', label: 'Sessions a week', type: 'number', default: 3, min: 1, step: 1, info: 'How many times a week you work on it.' },
  ],
  outputs: [
    { id: 'hours', label: 'Total hours', format: 'number', precision: 1, suffix: 'h', primary: true, info: 'Pieces ÷ pieces per hour.' },
    { id: 'sessions', label: 'Sessions', format: 'integer', info: 'Hours ÷ session length, rounded up.' },
    { id: 'weeks', label: 'Weeks to finish', format: 'integer', info: 'Sessions ÷ sessions per week, rounded up.' },
    { id: 'minPer', label: 'Minutes per piece', format: 'number', precision: 2, suffix: 'min', info: '60 ÷ pieces per hour.' },
  ],
  compute: (v) => {
    const n = num(v.pieces), p = num(v.pace), s = num(v.sess), w = num(v.wk);
    if ([n, p, s, w].some((x) => x === null)) return { hours: null };
    if (n! < 1 || p! <= 0 || s! <= 0 || w! < 1) {
      return { hours: null, error: 'Enter pieces and sessions a week of at least 1, and a pace and session length above 0.' };
    }
    const hours = n! / p!;
    const sessions = Math.ceil(hours / s! - 1e-9);
    const weeks = Math.ceil(sessions / w! - 1e-9);
    const minPer = 60 / p!;
    return {
      hours,
      sessions,
      weeks,
      minPer,
      tone: 'ok',
      badge: `${fmt(weeks)} week${weeks === 1 ? '' : 's'}`,
      chart: {
        type: 'bar',
        title: 'Hours by puzzle size at your pace',
        categories: ['500', '1000', '1500', '2000'],
        series: [{ name: 'Hours', values: [500, 1000, 1500, 2000].map((x) => +(x / p!).toFixed(1)) }],
        format: { format: 'number' },
      },
      steps: [
        `Hours = ${fmt(n!)} ÷ ${fmt(p!)} = ${fmt(+hours.toFixed(2))}`,
        `Sessions = ${fmt(+hours.toFixed(2))} ÷ ${fmt(s!)} = ${fmt(+(hours / s!).toFixed(2))}, rounded up to ${fmt(sessions)}`,
        `Weeks = ${fmt(sessions)} ÷ ${fmt(w!)} = ${fmt(+(sessions / w!).toFixed(2))}, rounded up to ${fmt(weeks)}`,
        `Minutes per piece = 60 ÷ ${fmt(p!)} = ${fmt(+minPer.toFixed(2))}`,
      ],
      note: 'Pace is your own. Edge pieces go fast, and the middle of a sky or a sea is slow, so the real time is rarely even.',
    };
  },
  content: {
    formula: [
      'Hours = pieces ÷ pieces placed per hour',
      'Sessions = ceil(hours ÷ hours per session)',
      'Weeks = ceil(sessions ÷ sessions per week)',
      'Minutes per piece = 60 ÷ pieces per hour',
    ],
    body: [
      'There is no standard answer to how long a puzzle takes, because pace varies a lot between people and pictures. Enter your own pace and this turns it into hours, sessions and weeks.',
      'If you are unsure, time yourself on the edge or a small section and work out pieces per hour. A first puzzle is usually slower than later ones.',
      'Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How long does a 1,000 piece puzzle take?', a: 'At 40 pieces an hour, 1,000 ÷ 40 is 25 hours.' },
      { q: 'How many sessions is that?', a: '25 hours in 2-hour sessions is 12.5, which rounds up to 13 sessions.' },
      { q: 'How many weeks is that?', a: '13 sessions at 3 a week is 4.33, which rounds up to 5 weeks.' },
      { q: 'How long does each piece take?', a: '60 ÷ 40 is 1.5 minutes per piece.' },
    ],
    sources: [],
  },
  related: ['binge-watch-time', 'book-reading-time', 'morning-routine-wake-time'],
  examples: [
    // 25h; ceil(12.5)=13; ceil(4.33)=5; 1.5
    { values: { pieces: 1000, pace: 40, sess: 2, wk: 3 }, expect: { hours: 25, sessions: 13, weeks: 5, minPer: 1.5 }, tolerance: 1e-6 },
    // 500/50=10h; ceil(10/2.5)=4; ceil(4/4)=1; 1.2
    { values: { pieces: 500, pace: 50, sess: 2.5, wk: 4 }, expect: { hours: 10, sessions: 4, weeks: 1, minPer: 1.2 }, tolerance: 1e-6 },
  ],
});
