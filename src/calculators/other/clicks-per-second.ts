import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f1 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'clicks-per-second',
  title: 'Clicks Per Second (CPS) Calculator',
  category: 'other',
  description: 'Turn a click count and test length into clicks per second (CPS) and clicks per minute, and see how many clicks you need to beat a target CPS.',
  keywords: ['clicks per second calculator', 'cps test', 'cps calculator', 'click speed test', 'clicks per minute', 'how many clicks to get 10 cps'],
  updated: '2026-12-01',
  inputs: [
    { id: 'clicks', label: 'Clicks counted', type: 'number', default: 84, min: 0, max: 1000000, step: 1, info: 'How many clicks you made in the test, as shown by whatever CPS test you used.' },
    { id: 'secs', label: 'Test length', type: 'number', default: 10, min: 0.1, max: 86400, step: 1, suffix: 's', info: 'How long the test ran, in seconds.' },
    { id: 'target', label: 'Target CPS', type: 'number', default: 10, min: 0.1, max: 1000, step: 0.5, info: 'The speed you want to beat.' },
  ],
  outputs: [
    { id: 'cps', label: 'Clicks per second', format: 'number', precision: 2, primary: true, info: 'Clicks divided by test seconds.' },
    { id: 'perMin', label: 'Clicks per minute', format: 'number', precision: 0, info: 'CPS times 60.' },
    { id: 'needed', label: 'Clicks to beat target in a 5 second test', format: 'number', precision: 0, info: 'Target CPS times 5 seconds.' },
  ],
  compute: (v) => {
    const c = num(v.clicks), s = num(v.secs), t = num(v.target);
    if (c === null || s === null || t === null) return { cps: null, note: 'Fill in every field.' };
    if (s <= 0 || t <= 0) return { cps: null, error: 'Test length and target must be above 0.' };
    if (c < 0) return { cps: null, error: 'Clicks cannot be negative.' };
    const cps = c / s;
    return {
      cps, perMin: cps * 60, needed: t * 5,
      tone: cps >= t ? 'good' : 'ok',
      badge: cps >= t ? 'Target beaten' : `${f1(t - cps)} CPS to go`,
      note: 'This only does the arithmetic on the numbers you enter. It does not capture or record your clicks.',
      chart: { type: 'bar', title: 'Your CPS vs target', categories: ['You', 'Target'], series: [{ name: 'CPS', values: [cps, t] }], format: { format: 'number' }, highlight: 0 },
      steps: [
        `CPS = ${f1(c)} ÷ ${f1(s)} = ${f1(cps)}`,
        `Per minute = ${f1(cps)} × 60 = ${f1(cps * 60)}`,
        `Clicks in 5 seconds to hit ${f1(t)} CPS = ${f1(t)} × 5 = ${f1(t * 5)}`,
      ],
    };
  },
  content: {
    formula: ['CPS = clicks ÷ seconds', 'Clicks per minute = CPS × 60', 'Clicks needed in 5 seconds = target CPS × 5'],
    body: [
      'CPS is clicks per second. Run any click test, note the number of clicks and how long it lasted, and enter both here to get your exact speed.',
      '84 clicks in a 10 second test is 84 ÷ 10 = 8.4 CPS, or 504 clicks a minute. To beat 10 CPS in a 5 second test you need 10 × 5 = 50 clicks.',
      'This is pure arithmetic on a number you type in. There is no click-capture widget and nothing is recorded. For a different kind of speed, see the typing speed calculator.',
    ],
    faq: [
      { q: 'How do I calculate clicks per second?', a: 'Divide your click count by the test length in seconds. 84 clicks in 10 seconds is 8.4 CPS.' },
      { q: 'How many clicks a minute is 8.4 CPS?', a: '504, since 8.4 × 60 = 504.' },
      { q: 'How many clicks do I need for 10 CPS in 5 seconds?', a: '50 clicks.' },
      { q: 'Does this count my clicks?', a: 'No. You enter the count from your own test. Nothing is recorded.' },
    ],
    sources: [],
  },
  related: ['typing-speed', 'bolt-pattern-pcd', 'crop-factor-equivalent', 'flashcards-per-day'],
  examples: [
    // 84/10 = 8.4; 8.4*60 = 504; 10*5 = 50
    { values: { clicks: 84, secs: 10, target: 10 }, expect: { cps: 8.4, perMin: 504, needed: 50 }, tolerance: 1e-9 },
    // 50/5 = 10; 600/min
    { values: { clicks: 50, secs: 5, target: 8 }, expect: { cps: 10, perMin: 600, needed: 40 }, tolerance: 1e-9 },
  ],
});
