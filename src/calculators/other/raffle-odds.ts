import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';

/** Chance that none of your `held` tickets is drawn when `prizes` tickets are drawn without replacement from `total`. */
function chanceOfNone(total: number, held: number, prizes: number): number {
  let p = 1;
  for (let i = 0; i < prizes; i++) {
    const left = total - held - i;
    if (left <= 0) return 0;
    p *= left / (total - i);
    if (p < 1e-300) return 0;
  }
  return p;
}

const pct = (p: number) => (p * 100).toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'raffle-odds',
  title: 'Raffle Odds Calculator',
  category: 'other',
  description: 'Work out your chance of winning a raffle from tickets sold, tickets you hold and the number of prizes. Each ticket can win only once.',
  keywords: ['raffle odds', 'raffle odds calculator', 'chance of winning a raffle', 'raffle ticket probability', 'raffle chances', 'odds of winning a raffle'],
  updated: '2026-11-29',
  inputs: [
    { id: 'total', label: 'Total tickets sold', type: 'number', default: 200, min: 1, max: 10000000, step: 1, info: 'Every ticket in the draw, including yours.' },
    { id: 'held', label: 'Tickets you hold', type: 'number', default: 5, min: 0, step: 1, info: 'How many of the tickets are yours. Cannot be more than the total sold.' },
    { id: 'prizes', label: 'Number of prizes', type: 'number', default: 3, min: 1, step: 1, info: 'How many tickets are drawn. Each ticket wins at most once, so a drawn ticket goes back out of the pool.' },
  ],
  outputs: [
    { id: 'atLeastOne', label: 'Chance of winning at least one prize', format: 'percent', precision: 2, primary: true, info: 'The chance that at least one of your tickets is drawn: 1 minus the chance that none of them is.' },
    { id: 'single', label: 'Chance for a single prize', format: 'percent', precision: 2, info: 'Your tickets divided by all tickets: the chance of winning if only one prize were drawn.' },
    { id: 'expected', label: 'Expected prizes won', format: 'number', precision: 3, info: 'The long-run average number of prizes your tickets win: prizes times your tickets divided by tickets sold.' },
    { id: 'oneIn', label: 'Odds: about 1 in', format: 'number', precision: 1, info: 'The chance of at least one prize written as 1 in N. Not shown when the chance is zero.' },
  ],
  compute: (v) => {
    const total = num(v.total);
    const held = num(v.held);
    const prizes = num(v.prizes);
    if (total == null || held == null || prizes == null) return { atLeastOne: null };
    if (!Number.isInteger(total) || total < 1 || total > 1e7) return { atLeastOne: null, error: 'Total tickets must be a whole number from 1 to 10,000,000.' };
    if (!Number.isInteger(held) || held < 0) return { atLeastOne: null, error: 'Tickets you hold must be a whole number, 0 or more.' };
    if (held > total) return { atLeastOne: null, error: 'You cannot hold more tickets than were sold.' };
    if (!Number.isInteger(prizes) || prizes < 1) return { atLeastOne: null, error: 'Prizes must be a whole number, 1 or more.' };
    if (prizes > total) return { atLeastOne: null, error: 'There cannot be more prizes than tickets sold.' };

    const none = chanceOfNone(total, held, prizes);
    const p = Math.min(1, Math.max(0, 1 - none));
    const single = held / total;
    const expected = (prizes * held) / total;
    const oneIn = p > 0 ? 1 / p : null;

    const top = Math.min(total, 10);
    const cats: string[] = [];
    const vals: number[] = [];
    for (let k = 1; k <= top; k++) {
      cats.push(String(k));
      vals.push(1 - chanceOfNone(total, held, k));
    }
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Chance of at least one prize by number of prizes drawn',
      categories: cats,
      series: [{ name: 'Chance of at least one prize', values: vals }],
      format: { format: 'percent' },
      ...(prizes <= top ? { highlight: prizes - 1 } : {}),
    };
    return {
      atLeastOne: p,
      single,
      expected,
      oneIn,
      tone: p >= 0.5 ? 'good' : p > 0 ? 'ok' : 'warn',
      badge: p === 0 ? 'No tickets, no chance' : `${pct(p)}% to win something`,
      chart,
      note: held === 0 ? 'With no tickets held there is no chance to win.' : 'Assumes a fair draw where every ticket is equally likely and a ticket that wins is not drawn again.',
      steps: [
        `Chance none of your ${held} tickets is drawn = ${Array.from({ length: Math.min(prizes, 3) }, (_, i) => `(${total - held - i}/${total - i})`).join(' x ')}${prizes > 3 ? ' x ...' : ''} = ${none.toLocaleString('en-US', { maximumFractionDigits: 4 })}.`,
        `Chance of at least one prize = 1 - ${none.toLocaleString('en-US', { maximumFractionDigits: 4 })} = ${pct(p)}%.`,
        `One prize only: ${held} / ${total} = ${pct(single)}%. Expected prizes = ${prizes} x ${held} / ${total} = ${expected.toLocaleString('en-US', { maximumFractionDigits: 3 })}.`,
      ],
    };
  },
  content: {
    formula: [
      'P(no prize) = (T-h)/T x (T-h-1)/(T-1) x ... for each of the k prizes drawn',
      'P(at least one prize) = 1 - P(no prize)',
      'Expected prizes = k x h / T',
    ],
    body: [
      'Enter how many raffle tickets were sold, how many you bought and how many prizes will be drawn. The calculator gives your chance of winning at least one prize, the chance if there were only one prize, and the average number of prizes your tickets would win.',
      'It assumes each prize is drawn from the tickets still in the pool and that a ticket can win only one prize. That is the usual rule at a party or charity raffle. If winning tickets go back in the drum, your chance is a little different.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'With 200 tickets sold, 5 of them yours and 3 prizes, the chance that none of yours is drawn is (195 x 194 x 193) / (200 x 199 x 198) = 7,301,190 / 7,880,400, about 0.9265. So the chance of at least one prize is 1 - 0.9265 = 0.0735, or 7.35%, about 1 in 13.6.',
          'For a single prize the chance is 5 / 200 = 2.5%. The expected number of prizes is 3 x 5 / 200 = 0.075.',
        ],
      },
      {
        heading: 'Does buying more tickets help?',
        paragraphs: [
          'Yes, in proportion. Doubling your tickets roughly doubles your chance while it is small. The bar chart shows how the chance grows when more prizes are drawn from the same pool.',
        ],
      },
    ],
    faq: [
      { q: 'What are the odds with 5 tickets out of 200 and 3 prizes?', a: 'About 7.35% to win at least one prize, which is roughly 1 in 13.6. For one prize only the chance is 5 / 200 = 2.5%.' },
      { q: 'What does expected prizes mean?', a: 'It is the long-run average if the same raffle were run many times: prizes x your tickets / tickets sold. With 3 prizes and 5 of 200 tickets it is 0.075.' },
      { q: 'Can one ticket win more than one prize?', a: 'Not in this calculator. Each ticket wins at most once, which matches most raffles where the winning ticket is set aside.' },
      { q: 'Is this the same as lottery odds?', a: 'It uses similar maths, but a raffle has a known number of tickets and your own count. See the lottery odds calculator for number-matching games.' },
    ],
  },
  related: ['random-number', 'hypergeometric-probability', 'lottery-odds'],
  examples: [
    // 1 - (195*194*193)/(200*199*198) = 1 - 7,301,190/7,880,400 = 0.073500; single = 5/200; expected = 3*5/200.
    { values: { total: 200, held: 5, prizes: 3 }, expect: { atLeastOne: 1 - (195 * 194 * 193) / (200 * 199 * 198), single: 0.025, expected: 0.075, oneIn: 1 / (1 - (195 * 194 * 193) / (200 * 199 * 198)) } },
    // One prize: 1 - 95/100 = 0.05 = 5/100.
    { values: { total: 100, held: 5, prizes: 1 }, expect: { atLeastOne: 0.05, oneIn: 20 } },
    // Hold every ticket: certain.
    { values: { total: 10, held: 10, prizes: 2 }, expect: { atLeastOne: 1 } },
    // 2 prizes, 10 tickets, hold 1: 1 - (9/10 x 8/9) = 1 - 0.8 = 0.2.
    { values: { total: 10, held: 1, prizes: 2 }, expect: { atLeastOne: 0.2 } },
    { values: { total: 10, held: 11, prizes: 1 }, expect: { error: 'You cannot hold more tickets than were sold.' } },
  ],
});
