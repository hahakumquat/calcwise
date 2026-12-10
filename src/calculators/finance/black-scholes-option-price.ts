import { defineCalculator } from '../../lib/types';
import { num, normalCdf } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'black-scholes-option-price',
  title: 'Black-Scholes Option Price Calculator',
  category: 'finance',
  description: 'Price a European call and put with the Black-Scholes model from the stock price, strike, rate, volatility and time, with deltas and the formula worked out.',
  keywords: ['black scholes calculator', 'option price calculator', 'black scholes call put', 'european option pricing', 'option delta calculator'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'spot', label: 'Stock price', type: 'number', prefix: '$', default: 100, min: 0.01, step: 1, info: 'The current price of the underlying stock.' },
    { id: 'strike', label: 'Strike price', type: 'number', prefix: '$', default: 100, min: 0.01, step: 1, info: 'The price at which the option can be exercised.' },
    { id: 'rate', label: 'Risk-free rate', type: 'number', suffix: '%', default: 5, min: -5, max: 50, step: 0.25, info: 'Yearly continuously compounded rate, often a Treasury yield matching the option’s life.' },
    { id: 'vol', label: 'Volatility', type: 'number', suffix: '%', default: 20, min: 0.1, max: 300, step: 1, info: 'Yearly standard deviation of the stock’s returns, as a percent.' },
    { id: 'years', label: 'Time to expiry (years)', type: 'number', default: 1, min: 0.003, max: 10, step: 0.05, info: 'Use 0.25 for three months and 0.5 for six.' },
  ],
  outputs: [
    { id: 'call', label: 'Call option price', format: 'currency', precision: 4, primary: true, info: 'Theoretical value of one European call per share.' },
    { id: 'put', label: 'Put option price', format: 'currency', precision: 4, info: 'Theoretical value of one European put per share.' },
    { id: 'callDelta', label: 'Call delta', format: 'number', precision: 4, info: 'How much the call price moves for a $1 move in the stock.' },
    { id: 'putDelta', label: 'Put delta', format: 'number', precision: 4, info: 'Call delta minus 1. It is negative.' },
    { id: 'd1', label: 'd1', format: 'number', precision: 4, info: 'Intermediate value used in the formula.' },
    { id: 'd2', label: 'd2', format: 'number', precision: 4, info: 'd1 minus volatility × √time.' },
  ],
  compute: (v) => {
    const S = num(v.spot);
    const K = num(v.strike);
    const r0 = num(v.rate);
    const s0 = num(v.vol);
    const T = num(v.years);
    if ([S, K, r0, s0, T].some((x) => x === null)) return { call: null };
    if (S! <= 0 || K! <= 0 || s0! <= 0 || T! <= 0) return { call: null };
    const r = r0! / 100;
    const sig = s0! / 100;
    const sq = sig * Math.sqrt(T!);
    const d1 = (Math.log(S! / K!) + (r + (sig * sig) / 2) * T!) / sq;
    const d2 = d1 - sq;
    const disc = K! * Math.exp(-r * T!);
    const call = S! * normalCdf(d1) - disc * normalCdf(d2);
    const put = disc * normalCdf(-d2) - S! * normalCdf(-d1);
    const callDelta = normalCdf(d1);
    return {
      call,
      put,
      callDelta,
      putDelta: callDelta - 1,
      d1,
      d2,
      chart: {
        type: 'bar',
        title: 'Option price per share',
        categories: ['Call', 'Put'],
        series: [{ name: 'Price', values: [call, put] }],
        format: { format: 'currency', precision: 2 },
        highlight: 0,
      },
      steps: [
        `d1 = (ln(${S}/${K}) + (${+r.toFixed(4)} + ${+sig.toFixed(4)}²/2) × ${T}) ÷ (${+sig.toFixed(4)} × √${T}) = ${d1.toFixed(4)}`,
        `d2 = d1 − ${+sq.toFixed(4)} = ${d2.toFixed(4)}`,
        `Call = ${S} × N(d1) − ${money(disc, 4)} × N(d2) = ${money(call, 4)}`,
        `Put = ${money(disc, 4)} × N(−d2) − ${S} × N(−d1) = ${money(put, 4)}`,
        `Check: call − put = ${money(call - put, 4)} = stock − discounted strike = ${money(S! - disc, 4)}`,
      ],
      note: 'The model assumes a European option on a stock with no dividends and constant volatility. Real prices differ, and American options can be exercised early.',
    };
  },
  content: {
    formula: [
      'd1 = (ln(S ÷ K) + (r + σ²⁄2) × T) ÷ (σ × √T), d2 = d1 − σ × √T',
      'Call = S × N(d1) − K × e^(−rT) × N(d2)',
      'Put = K × e^(−rT) × N(−d2) − S × N(−d1), where N is the standard normal cumulative distribution',
    ],
    body: [
      'The Black-Scholes model, published by Fischer Black and Myron Scholes in 1973, gives a theoretical price for a European option on a stock that pays no dividends. It needs five inputs: the stock price, the strike, the risk-free rate, the volatility and the time to expiry.',
      'For a $100 stock, a $100 strike, a 5% rate, 20% volatility and one year, d1 = 0.35 and d2 = 0.15. The call is worth $10.4506 and the put $5.5735. Their difference, $4.8771, equals the stock price minus the discounted strike, which is put-call parity and a good check on the answer.',
      'Volatility is the one input you cannot read from a screen. Traders often work backwards from a market price to an implied volatility. For the growth of an investment without options, see the compound interest calculator.',
    ],
    faq: [
      { q: 'What is a European option?', a: 'An option that can only be exercised at expiry. American options can be exercised any time before expiry, which can make them worth more.' },
      { q: 'What does delta mean?', a: 'Delta is how much the option price changes for a $1 change in the stock. A call delta of 0.64 means about $0.64 per $1.' },
      { q: 'Does it include dividends?', a: 'No. For a stock that pays dividends the price changes, so this is a rough guide.' },
      { q: 'Why does my broker show a different price?', a: 'Market prices reflect supply, demand, dividends and early exercise, and use an implied volatility that you cannot see here.' },
      { q: 'What volatility should I use?', a: 'Many people use the stock’s historical volatility or the implied volatility shown by their broker. Higher volatility always makes both calls and puts cost more.' },
    ],
    sources: [
      { label: 'Black and Scholes (1973), The Pricing of Options and Corporate Liabilities, Journal of Political Economy', url: 'https://www.jstor.org/stable/1831029' },
    ],
  },
  related: ['compound-interest', 'cagr-calculator', 'stock-profit-calculator', 'normal-distribution'],
  examples: [
    {
      // python: d1 0.35, d2 0.15, call 10.4506, put 5.5735, delta 0.6368
      values: { spot: 100, strike: 100, rate: 5, vol: 20, years: 1 },
      expect: { d1: 0.35, d2: 0.15, call: 10.4506, put: 5.5735, callDelta: 0.6368 },
      tolerance: 1e-3,
    },
    {
      // 50/55 4% 30% 0.5y: d1 -0.24895, d2 -0.461082, call 2.7057, put 6.6167, delta 0.4017
      values: { spot: 50, strike: 55, rate: 4, vol: 30, years: 0.5 },
      expect: { d1: -0.249, d2: -0.4611, call: 2.7057, put: 6.6167, callDelta: 0.4017 },
      tolerance: 1e-3,
    },
    {
      // 100/90 3% 25% 2y: d1 0.644487, d2 0.290933, call 21.9571, put 6.7159, delta 0.7404
      values: { spot: 100, strike: 90, rate: 3, vol: 25, years: 2 },
      expect: { d1: 0.6445, d2: 0.2909, call: 21.9571, put: 6.7159, callDelta: 0.7404 },
      tolerance: 1e-3,
    },
  ],
});
