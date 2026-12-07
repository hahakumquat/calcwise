import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

const G = 9.80665;

export default defineCalculator({
  slug: 'bounce-height-restitution',
  title: 'Bouncing Ball Height Calculator',
  category: 'other',
  description: 'Find how high a ball bounces after each impact from its drop height and coefficient of restitution, plus total distance and time until it stops.',
  keywords: ['bouncing ball calculator', 'coefficient of restitution calculator', 'bounce height formula', 'ball bounce height after n bounces', 'total distance bouncing ball', 'time until ball stops bouncing'],
  updated: '2026-12-07',
  inputs: [
    { id: 'H', label: 'Drop height', type: 'number', default: 2, min: 0, step: 0.1, suffix: 'm', info: 'Height the ball is released from, measured from the floor to the bottom of the ball.' },
    { id: 'e', label: 'Coefficient of restitution (e)', type: 'number', default: 0.8, min: 0, max: 1, step: 0.01, info: 'Bounce speed divided by impact speed, between 0 (no bounce) and 1 (perfect bounce). Find it as √(bounce height ÷ drop height) from a single test drop.' },
    { id: 'n', label: 'Number of bounces', type: 'number', default: 5, min: 1, max: 100, step: 1, info: 'Which bounce to report the peak height of. Whole number.' },
  ],
  outputs: [
    { id: 'hn', label: 'Height after the bounce', suffix: 'm', format: 'number', precision: 4, primary: true, info: 'H × e^(2n): each bounce keeps a fraction e² of the previous height.' },
    { id: 'dist', label: 'Total distance until it stops', suffix: 'm', format: 'number', precision: 3, info: 'H × (1 + e²) ÷ (1 − e²), the sum of all falls and rises. Needs e below 1.' },
    { id: 'time', label: 'Total time until it stops', suffix: 's', format: 'number', precision: 3, info: '√(2H ÷ g) × (1 + e) ÷ (1 − e), with g = 9.80665 m/s², ignoring air drag. Needs e below 1.' },
    { id: 'keep', label: 'Height kept per bounce', format: 'percent', precision: 1, info: 'e², the share of the previous peak height reached on the next bounce.' },
  ],
  compute: (v) => {
    const H = num(v.H), e = num(v.e), n = num(v.n);
    if (H === null || e === null || n === null) return { hn: null };
    if (H <= 0) return { hn: null, error: 'Drop height must be above 0.' };
    if (e < 0 || e > 1) return { hn: null, error: 'The coefficient of restitution must be between 0 and 1.' };
    if (!Number.isInteger(n) || n < 1 || n > 100) return { hn: null, error: 'The number of bounces must be a whole number from 1 to 100.' };
    const hn = H * e ** (2 * n);
    const finite = e < 1;
    const dist = finite ? (H * (1 + e * e)) / (1 - e * e) : null;
    const time = finite ? Math.sqrt((2 * H) / G) * ((1 + e) / (1 - e)) : null;
    const shown = Math.min(n, 12);
    const cats = ['Drop'];
    const vals = [H];
    for (let i = 1; i <= shown; i++) {
      cats.push(`#${i}`);
      vals.push(H * e ** (2 * i));
    }
    return {
      hn, dist, time, keep: e * e,
      tone: 'ok',
      badge: e === 1 ? 'Perfect bounce, never stops' : `Keeps ${fmt(+(e * e * 100).toFixed(1))}% per bounce`,
      note: finite ? `After ${n} bounces the peak is ${fmt(+hn.toFixed(4))} m. In theory it stops after ${fmt(+(time as number).toFixed(3))} s having travelled ${fmt(+(dist as number).toFixed(3))} m.` : 'With e = 1 the ball bounces to the same height forever, so distance and time are unlimited.',
      chart: {
        type: 'bar',
        title: 'Peak height of each bounce',
        categories: cats,
        series: [{ name: 'Height (m)', values: vals }],
        format: { format: 'number', suffix: ' m' },
      },
      steps: [
        `Each bounce keeps e² = ${fmt(+(e * e).toFixed(6))} of the previous height`,
        `Height after ${n} = ${fmt(H)} × ${fmt(+(e * e).toFixed(6))}^${n} = ${fmt(+hn.toFixed(6))} m`,
        finite ? `Total distance = H(1 + e²) ÷ (1 − e²) = ${fmt(+(dist as number).toFixed(6))} m` : 'e = 1: the series never ends',
      ],
    };
  },
  content: {
    formula: ['Speed after impact = e × speed before', 'Peak height after n bounces = H × e^(2n)', 'Total distance = H × (1 + e²) ÷ (1 − e²)', 'Total time = √(2H ÷ g) × (1 + e) ÷ (1 − e)'],
    body: [
      'When a ball hits the floor it leaves with a fraction e of its impact speed. e is the coefficient of restitution: 1 for a perfectly elastic bounce, 0 for a dead thud. Because height goes with speed squared, each bounce reaches e² of the previous peak, so peaks fall off geometrically: H, He², He⁴ and so on.',
      'Adding the falls and rises gives a finite total distance, H(1 + e²) ÷ (1 − e²), and the bounces get quicker and quicker, so the total time is also finite. This calculator uses g = 9.80665 m/s² and ignores air drag, spin and the floor flexing, so real balls stop a little sooner.',
      'To measure e for your ball, drop it from a known height, note how high it comes back and take the square root of the ratio. A basketball and a tennis ball sit around 0.75 and 0.7 on a hard floor, but the value depends on the floor and the ball.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Drop a ball from 2 m with e = 0.8. Each bounce keeps 0.64 of the height: 1.28 m, 0.82 m, 0.52 m, 0.34 m, then 0.215 m on the fifth bounce. The total distance is 2 × 1.64 ÷ 0.36 = 9.11 m and the ball settles after √(2 × 2 ÷ 9.80665) × 1.8 ÷ 0.2 = 5.75 s.'],
      },
    ],
    faq: [
      { q: 'How high does a ball dropped from 2 m with e = 0.8 bounce on the fifth bounce?', a: '0.2147 m: 2 × 0.8^10.' },
      { q: 'How far does it travel in total?', a: '9.11 m for H = 2 and e = 0.8, since 2 × (1 + 0.64) ÷ (1 − 0.64) = 9.111.' },
      { q: 'How long until it stops bouncing?', a: 'About 5.75 s for those values, using g = 9.80665 m/s² and no air drag.' },
      { q: 'What if I drop from 1 m and it comes back to 0.25 m?', a: 'Then e = √0.25 = 0.5, each bounce keeps 25%, and the total distance is 1 × 1.25 ÷ 0.75 = 1.667 m.' },
      { q: 'Why does a perfect bounce never stop?', a: 'At e = 1 no energy is lost, so the ball returns to its drop height forever. The calculator shows no total distance or time in that case.' },
    ],
    sources: [
      { label: 'Coefficient of restitution (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Coefficient_of_restitution' },
      { label: 'Standard acceleration of gravity, g = 9.80665 m/s² (BIPM / ISO 80000-3)' },
    ],
  },
  related: ['free-fall', 'elastic-collision-1d', 'kinetic-energy', 'projectile-motion'],
  examples: [
    // H 2, e 0.8, n 5: 2*0.8^10 = 0.21474836; dist 2*1.64/0.36 = 9.1111111; time sqrt(4/9.80665)*1.8/0.2 = 5.7479392; keep 0.64
    { values: { H: 2, e: 0.8, n: 5 }, expect: { hn: 0.2147483648, dist: 9.1111111111, time: 5.7479392224, keep: 0.64 }, tolerance: 1e-8 },
    // H 1, e 0.5, n 1: 0.25; dist 1.25/0.75 = 1.6666667; time sqrt(2/9.80665)*3 = 1.3548023
    { values: { H: 1, e: 0.5, n: 1 }, expect: { hn: 0.25, dist: 1.6666666667, time: 1.3548022673 }, tolerance: 1e-8 },
  ],
});
