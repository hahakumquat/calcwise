import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f = (n: number) => +n.toFixed(3);

function hms(sec: number): string {
  const t = Math.round(sec);
  if (t < 60) return `${t} s`;
  const h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60), s = t % 60;
  return [h ? `${h} h` : '', m ? `${m} m` : '', s ? `${s} s` : ''].filter(Boolean).join(' ');
}

export default defineCalculator({
  slug: 'retry-backoff-total-wait',
  title: 'Retry Backoff Total Wait Calculator',
  category: 'developer',
  description: 'Calculate the delay of each exponential backoff retry and the total wait before giving up, with an optional maximum delay cap. Jitter not modelled.',
  keywords: ['exponential backoff calculator', 'retry backoff total wait', 'how long will 5 retries take', 'retry delay calculator', 'backoff with max delay', 'exponential backoff formula'],
  updated: '2026-12-01',
  inputs: [
    { id: 'first', label: 'First delay', type: 'number', default: 1, min: 0, max: 100000, step: 0.1, suffix: 's', info: 'The wait before the first retry, in seconds.' },
    { id: 'mult', label: 'Multiplier', type: 'number', default: 2, min: 1, max: 100, step: 0.1, info: 'Each delay is the previous one times this. 2 doubles it.' },
    { id: 'retries', label: 'Number of retries', type: 'number', default: 5, min: 1, max: 60, step: 1, info: 'How many retries before you give up.' },
    { id: 'cap', label: 'Max delay cap', type: 'number', default: 30, min: 0, max: 1000000, step: 1, suffix: 's', info: 'No single delay will exceed this. Enter 0 for no cap.' },
  ],
  outputs: [
    { id: 'total', label: 'Total wait before giving up', format: 'number', precision: 3, suffix: ' s', primary: true, info: 'The sum of all retry delays, in seconds.' },
    { id: 'readable', label: 'In hours, minutes and seconds', format: 'text', info: 'The total wait written out, rounded to whole seconds.' },
    { id: 'last', label: 'Last delay', format: 'number', precision: 3, suffix: ' s', info: 'The delay before the final retry.' },
  ],
  compute: (v) => {
    const first = num(v.first), mult = num(v.mult), n = num(v.retries), cap = num(v.cap) ?? 0;
    if (first === null || mult === null || n === null) return { total: null, note: 'Fill in every field.' };
    if (first < 0 || cap < 0) return { total: null, error: 'Delay and cap cannot be negative.' };
    if (mult < 1) return { total: null, error: 'Multiplier must be at least 1.' };
    if (n < 1 || n > 60 || !Number.isInteger(n)) return { total: null, error: 'Retries must be a whole number from 1 to 60.' };
    const delays: number[] = [];
    for (let i = 0; i < n; i++) {
      const d = first * Math.pow(mult, i);
      delays.push(cap > 0 ? Math.min(d, cap) : d);
    }
    const total = delays.reduce((a, b) => a + b, 0);
    const last = delays[n - 1];
    const capped = cap > 0 && first * Math.pow(mult, n - 1) > cap;
    return {
      total, readable: hms(total), last,
      tone: total > 120 ? 'warn' : 'ok',
      badge: hms(total),
      note: 'Jitter is not modelled, so this is the worst case without it. Real waits are usually shorter if you add random jitter.' + (capped ? ' The cap limits at least the last delay.' : ''),
      chart: { type: 'bar', title: 'Delay before each retry (s)', categories: delays.map((_, i) => `#${i + 1}`), series: [{ name: 'Delay', values: delays }], format: { format: 'number' } },
      steps: [
        `Delay n = min(${f(first)} × ${f(mult)}^(n − 1), ${cap > 0 ? f(cap) : 'no cap'})`,
        `Delays: ${delays.slice(0, 12).map(f).join(', ')}${delays.length > 12 ? ', …' : ''}`,
        `Total = ${f(total)} s (${hms(total)})`,
      ],
    };
  },
  content: {
    formula: ['Delay n = min(first delay × multiplier^(n − 1), cap)', 'Total wait = sum of the delays for n = 1 to retries', 'Last delay = delay at the final retry'],
    body: [
      'Exponential backoff spaces retries further and further apart so a struggling service gets room to recover. Enter your first delay, multiplier, number of retries and an optional cap, and you will see each delay and the total time spent waiting.',
      'With a 1 second first delay, a multiplier of 2 and 5 retries, the delays are 1, 2, 4, 8 and 16 seconds, a total of 31 seconds. With a 10 second cap they become 1, 2, 4, 8 and 10, a total of 25 seconds.',
      'This counts waiting only, not the time each attempt itself takes. Jitter is not modelled, so the total is the worst case without it. For request limits, see the API rate limit budget calculator.',
    ],
    faq: [
      { q: 'How long will 5 retries take with exponential backoff?', a: 'With a 1 second first delay and a multiplier of 2, 31 seconds: 1 + 2 + 4 + 8 + 16.' },
      { q: 'What changes with a 10 second cap?', a: 'The delays become 1, 2, 4, 8 and 10, so the total is 25 seconds.' },
      { q: 'What does 0 mean for the cap?', a: 'No cap. Delays grow by the multiplier every retry.' },
      { q: 'Does this include jitter?', a: 'No. Jitter is not modelled, so the total is the worst case without it.' },
    ],
    sources: [],
  },
  related: ['api-rate-limit-budget', 'cache-effective-access-time'],
  examples: [
    // 1+2+4+8+16 = 31; last 16
    { values: { first: 1, mult: 2, retries: 5, cap: 0 }, expect: { total: 31, last: 16, readable: '31 s' }, tolerance: 1e-9 },
    // 1+2+4+8+10 = 25; last 10
    { values: { first: 1, mult: 2, retries: 5, cap: 10 }, expect: { total: 25, last: 10 }, tolerance: 1e-9 },
  ],
});
