import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (n: number) => (n < 0 ? '-' : '') + '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const pct = (f: number) => `${f >= 0 ? '+' : ''}${+(f * 100).toFixed(2)}%`;

export default defineCalculator({
  slug: 'option-payoff-at-expiry',
  title: 'Option Payoff at Expiry Calculator',
  category: 'finance',
  description: 'See what a long call or put is worth at expiry: breakeven price, profit or loss in dollars, return on premium, maximum loss and a payoff chart.',
  keywords: ['option payoff calculator', 'options profit calculator', 'call option breakeven', 'put option breakeven', 'option profit at expiration', 'long call payoff'],
  updated: '2026-12-10',
  inputs: [
    { id: 'type', label: 'Option type', type: 'select', segmented: true, default: 'call', options: [{ value: 'call', label: 'Call' }, { value: 'put', label: 'Put' }], info: 'A call gains when the stock rises above the strike. A put gains when it falls below.' },
    { id: 'strike', label: 'Strike price', type: 'number', prefix: '$', default: 100, min: 0, step: 0.5, info: 'The price in the option contract.' },
    { id: 'premium', label: 'Premium paid per share', type: 'number', prefix: '$', default: 3.5, min: 0, step: 0.05, info: 'What you paid for the option, quoted per share.' },
    { id: 'contracts', label: 'Contracts', type: 'number', default: 1, min: 1, step: 1, info: 'Whole number of contracts.' },
    { id: 'expiry', label: 'Stock price at expiry', type: 'number', prefix: '$', default: 108, min: 0, step: 0.5, info: 'The what-if price of the stock when the option expires.' },
    { id: 'shares', label: 'Shares per contract', type: 'number', default: 100, min: 1, step: 1, info: 'Standard US equity options cover 100 shares.' },
  ],
  outputs: [
    { id: 'pl', label: 'Profit or loss at expiry', format: 'currency', primary: true, info: '(Intrinsic value - premium) x contracts x shares.' },
    { id: 'ret', label: 'Return on premium', format: 'percent', precision: 2, info: 'Profit or loss divided by the total premium paid. -100% means the premium is lost.' },
    { id: 'breakeven', label: 'Breakeven price', format: 'currency', info: 'Strike + premium for a call, strike - premium for a put.' },
    { id: 'cost', label: 'Total premium paid (max loss)', format: 'currency', info: 'Premium x contracts x shares. The most a long option can lose.' },
    { id: 'maxGain', label: 'Maximum gain', format: 'text', info: 'Unlimited for a call. (Strike - premium) x contracts x shares for a put, if the stock went to $0.' },
    { id: 'itm', label: 'In the money at expiry?', format: 'text', info: 'A call is in the money above the strike, a put below it. In the money does not always mean profit.' },
  ],
  compute: (v) => {
    const isPut = v.type === 'put';
    const k = num(v.strike), prem = num(v.premium), c = num(v.contracts), s = num(v.expiry), sh = num(v.shares);
    if (k === null || prem === null || c === null || s === null || sh === null) return { pl: null };
    if (k <= 0) return { pl: null, error: 'Strike price must be above 0.' };
    if (prem <= 0) return { pl: null, error: 'Premium must be above 0.' };
    if (s < 0) return { pl: null, error: 'Expiry price cannot be negative.' };
    if (c < 1 || !Number.isInteger(c)) return { pl: null, error: 'Contracts must be a whole number of at least 1.' };
    if (sh < 1) return { pl: null, error: 'Shares per contract must be at least 1.' };
    const mult = c * sh;
    const intr = (p: number) => (isPut ? Math.max(k - p, 0) : Math.max(p - k, 0));
    const pl = (intr(s) - prem) * mult;
    const cost = prem * mult;
    const ret = pl / cost;
    const breakeven = isPut ? k - prem : k + prem;
    const itm = isPut ? s < k : s > k;
    const maxGain = isPut ? `${usd(Math.max(k - prem, 0) * mult)}` : 'Unlimited';
    const lo = k * 0.5, hi = k * 1.5;
    const x: number[] = [], y: number[] = [];
    for (let i = 0; i <= 40; i++) {
      const p = lo + ((hi - lo) * i) / 40;
      x.push(+p.toFixed(4));
      y.push((intr(p) - prem) * mult);
    }
    return {
      pl, ret, breakeven, cost, maxGain,
      itm: itm ? 'Yes' : 'No',
      tone: pl > 0 ? 'good' : pl === 0 ? 'ok' : 'bad',
      badge: `${pct(ret)} on premium`,
      chart: {
        type: 'line',
        title: `${isPut ? 'Long put' : 'Long call'} profit or loss at expiry`,
        x, xLabel: 'Stock price at expiry', xFormat: { format: 'currency' },
        yLabel: 'Profit or loss', yFormat: { format: 'currency' },
        series: [{ name: 'Profit or loss', values: y }],
        markers: [{ x: +breakeven.toFixed(4), label: `Breakeven ${usd(breakeven)}` }],
      },
      steps: [
        `Shares covered = ${c} x ${sh} = ${mult}`,
        `Intrinsic value = ${isPut ? `max(${usd(k)} - ${usd(s)}, 0)` : `max(${usd(s)} - ${usd(k)}, 0)`} = ${usd(intr(s))}`,
        `Profit or loss = (${usd(intr(s))} - ${usd(prem)}) x ${mult} = ${usd(pl)}`,
        `Return on premium = ${usd(pl)} ÷ ${usd(cost)} = ${pct(ret)}`,
        `Breakeven = ${usd(k)} ${isPut ? '-' : '+'} ${usd(prem)} = ${usd(breakeven)}`,
      ],
      note: 'Education, not advice. Expiry only: time value, selling early, fees, taxes and early assignment are ignored. Options can lose their whole premium.',
    };
  },
  content: {
    formula: [
      'Call intrinsic value = max(stock price - strike, 0)',
      'Put intrinsic value = max(strike - stock price, 0)',
      'Profit or loss = (intrinsic value - premium) x contracts x shares per contract',
      'Breakeven = strike + premium (call) or strike - premium (put)',
      'Return on premium = profit or loss ÷ (premium x contracts x shares per contract)',
    ],
    body: [
      'A long option is a bet with a fixed price tag. You pay the premium up front, and at expiry the option is worth only its intrinsic value: how far the stock finished past the strike, in your favour. If it finished on the wrong side of the strike, it expires worthless and you lose the whole premium.',
      'This calculator shows that outcome for one stock price at expiry, plus a chart of profit or loss across prices from half the strike to one and a half times the strike. The point where the line crosses zero is your breakeven.',
      'It only looks at the moment of expiry. Before then, an option also has time value, which is why selling early gives a different result. To price an option, see the Black-Scholes calculator.',
    ],
    faq: [
      { q: 'What is the result in the example?', a: 'A call with a $100 strike bought for $3.50, with the stock at $108 at expiry, is worth $8 per share. That is a profit of $4.50 per share, or $450 on one contract, a 128.57% return on the $350 premium. Breakeven is $103.50.' },
      { q: 'Why can I lose 100% even if the stock moved my way?', a: 'To profit, the stock must pass the breakeven, not just the strike. A $100 call bought for $3.50 needs the stock above $103.50. At $102 the option is in the money but you still lose $1.50 per share. Below the strike you lose the full premium.' },
      { q: 'What does a loss look like for a put?', a: 'A put with a $50 strike bought for $2 on 2 contracts costs $400. With the stock at $55 the put expires worthless, so the loss is $400 (-100%). At $44 it is worth $6 per share, a profit of $800 (+200%).' },
      { q: 'What is a contract?', a: 'A standard US equity option contract covers 100 shares, so a $3.50 premium costs $350 per contract. You can change the shares per contract if yours differs.' },
      { q: 'Does this include fees, taxes or selling early?', a: 'No. It shows the result if you hold to expiry, using intrinsic value only. Commissions, taxes, early assignment and the time value you could sell for before expiry are ignored.' },
      { q: 'What is the difference between a call and a put?', a: 'A call gains when the stock rises above the strike, and its upside is unlimited. A put gains when the stock falls below the strike, and its most you can make is (strike - premium) x shares, if the stock went to zero. Neither can lose more than the premium paid.' },
    ],
    sources: [{ label: 'Options Clearing Corporation', url: 'https://www.theocc.com/' }],
  },
  related: ['black-scholes-option-price', 'covered-call-return', 'position-size-calculator', 'breakeven-win-rate'],
  examples: [
    // call K100 prem3.5 1 contract S108: intrinsic 8, (8-3.5)*100 = 450; cost 350; ret 450/350 = 1.285714; breakeven 103.5
    { values: { type: 'call', strike: 100, premium: 3.5, contracts: 1, expiry: 108, shares: 100 }, expect: { pl: 450, cost: 350, ret: 1.285714, breakeven: 103.5 }, tolerance: 0.01 },
    // put K50 prem2 2 contracts S55: intrinsic 0, (0-2)*200 = -400; cost 400; ret -1; breakeven 48
    { values: { type: 'put', strike: 50, premium: 2, contracts: 2, expiry: 55, shares: 100 }, expect: { pl: -400, cost: 400, ret: -1, breakeven: 48 }, tolerance: 0.01 },
    // put S44: intrinsic 6, (6-2)*200 = 800; ret 800/400 = 2
    { values: { type: 'put', strike: 50, premium: 2, contracts: 2, expiry: 44, shares: 100 }, expect: { pl: 800, ret: 2 }, tolerance: 0.01 },
    // call K250 prem6.2 3 contracts S262.5: intrinsic 12.5, (12.5-6.2)*300 = 1890; cost 1860; ret 1890/1860 = 1.016129; breakeven 256.2
    { values: { type: 'call', strike: 250, premium: 6.2, contracts: 3, expiry: 262.5, shares: 100 }, expect: { pl: 1890, cost: 1860, ret: 1.016129, breakeven: 256.2 }, tolerance: 0.01 },
  ],
});
