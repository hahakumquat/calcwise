import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'darts-average',
  title: 'Darts Three-Dart Average Calculator',
  category: 'sports',
  description: 'Work out your three-dart average from points and darts thrown, then see how many darts it takes to finish a leg of 501 or 301 at a target average.',
  keywords: ['darts average calculator', 'three dart average', '3 dart average', 'darts per leg', 'darts 501 average', 'how to calculate darts average', 'nine darter average'],
  updated: '2026-11-29',
  inputs: [
    { id: 'points', label: 'Points scored', type: 'number', default: 501, min: 0, step: 1, info: 'Total points you scored. For a finished 501 leg this is 501.' },
    { id: 'darts', label: 'Darts thrown', type: 'number', default: 18, min: 1, step: 1, info: 'The number of darts you threw to score those points. Six visits of three darts is 18.' },
    { id: 'start', label: 'Start score', type: 'number', default: 501, min: 2, max: 1001, step: 1, info: 'The score each leg starts from, usually 501 or 301.' },
    { id: 'target', label: 'Target three-dart average', type: 'number', default: 100, min: 1, max: 180, step: 1, info: 'The average you want to play at. The maximum possible is 180.' },
  ],
  outputs: [
    { id: 'avg', label: 'Three-dart average', format: 'number', precision: 2, primary: true, info: 'Points scored divided by darts thrown, times 3.' },
    { id: 'perDart', label: 'Points per dart', format: 'number', precision: 2, info: 'Points scored divided by darts thrown.' },
    { id: 'needed', label: 'Darts to finish at the target', format: 'number', precision: 2, info: 'Start score divided by target average, times 3. Fractions of a dart are shown because you can only throw whole darts.' },
    { id: 'whole', label: 'Whole-dart leg that meets the target', format: 'integer', info: 'The most whole darts a leg can take and still average at least the target.' },
    { id: 'wholeAvg', label: 'Average for that leg', format: 'number', precision: 2, info: 'The three-dart average of a leg finished in that many darts.' },
  ],
  compute: (v) => {
    const points = num(v.points);
    const darts = num(v.darts);
    const start = num(v.start);
    const target = num(v.target);
    if (points === null || darts === null || start === null || target === null) return { avg: null };
    if (!Number.isInteger(darts) || darts < 1) return { avg: null, error: 'Darts thrown must be a whole number of at least 1.' };
    if (points < 0) return { avg: null, error: 'Points cannot be negative.' };
    if (points > darts * 60) return { avg: null, error: 'That is more than 60 points a dart, the most a single dart can score. Check the numbers.' };
    if (start < 2 || target < 1) return { avg: null, error: 'Start score and target average must be positive.' };
    const perDart = points / darts;
    const avg = perDart * 3;
    const needed = (start / target) * 3;
    const whole = Math.max(1, Math.floor(needed));
    const wholeAvg = (start / whole) * 3;
    const met = avg >= target;
    return {
      avg,
      perDart,
      needed,
      whole,
      wholeAvg,
      chart: {
        type: 'bar' as const,
        title: 'Three-dart average',
        categories: ['Your average', 'Target average'],
        series: [{ name: 'Average', values: [avg, target] }],
        format: { format: 'number' as const },
        highlight: 0,
      },
      tone: met ? 'good' : 'ok',
      badge: met ? 'At or above target' : `${f2(target - avg)} below target`,
      steps: [
        `Points per dart = ${points} / ${darts} = ${f2(perDart)}.`,
        `Three-dart average = ${f2(perDart)} x 3 = ${f2(avg)}.`,
        `Darts to finish ${start} at ${target} = ${start} / ${target} x 3 = ${f2(needed)}, so a ${whole}-dart leg averages ${f2(wholeAvg)}.`,
      ],
      note: 'This is simple arithmetic and does not check whether a score can be finished with a legal double.',
    };
  },
  content: {
    formula: [
      'Three-dart average = points scored / darts thrown x 3',
      'Darts to finish = start score / target average x 3',
    ],
    body: [
      'The three-dart average is the number darts commentators quote: how many points you score per visit of three darts. It is points scored divided by darts thrown, multiplied by 3.',
      'Enter the points and darts for one leg, a match or a whole season. For one leg of 501, points are 501 and darts are however many you threw. The tool also turns a target average into darts per leg, so you can see what pace a 100 average needs.',
      'The calculator does not know about checkouts or doubles. It only does the division, so use it for averages and pacing, not for working out finishing routes.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A 501 leg finished in 18 darts: 501 / 18 x 3 = 83.5 average, which is 27.83 points per dart.',
          'To average 100 over a 501 leg you need 501 / 100 x 3 = 15.03 darts, so a 15-dart leg (which works out at about 100.2) meets it.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate a three-dart average?', a: 'Divide the points scored by the darts thrown, then multiply by 3. For 501 in 18 darts that is 501 / 18 x 3 = 83.5.' },
      { q: 'How many darts is a 100 average over 501?', a: '501 / 100 x 3 = 15.03 darts, so finishing in 15 darts or fewer averages at least 100 (a 15-dart leg is about 100.2).' },
      { q: 'What is the highest possible three-dart average?', a: '180, from three treble 20s every visit. A single dart scores at most 60.' },
      { q: 'Does the average include darts at a double?', a: 'The standard average counts every dart thrown. This calculator uses whatever darts and points you enter.' },
    ],
    sources: [
      { label: 'The three-dart average is the standard darts statistic: total points scored divided by darts thrown, times 3.' },
    ],
  },
  related: ['bowling-average', 'cricket-run-rate', 'per-minute-stats'],
  examples: [
    // 501 / 18 x 3 = 83.5; per dart 27.8333; needed at 100 = 15.03; floor 15; 501 / 15 x 3 = 100.2
    { values: { points: 501, darts: 18, start: 501, target: 100 }, expect: { avg: 83.5, perDart: 27.833333, needed: 15.03, whole: 15, wholeAvg: 100.2 }, tolerance: 0.001 },
    // 180 points in 3 darts: 60 x 3 = 180
    { values: { points: 180, darts: 3, start: 501, target: 60 }, expect: { avg: 180, needed: 25.05, whole: 25 }, tolerance: 0.001 },
    { values: { points: 500, darts: 3, start: 501, target: 100 }, expect: { error: 'That is more than 60 points a dart, the most a single dart can score. Check the numbers.' } },
  ],
});
