import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const fmtN = (n: number) => (+n.toFixed(4)).toLocaleString('en-US', { maximumFractionDigits: 4 });

export default defineCalculator({
  slug: 'ai-api-cost',
  title: 'AI API Cost Calculator',
  category: 'developer',
  description: 'Work out what your tokens cost per request, per day and per month from input and output tokens, request volume and your own price per million tokens.',
  keywords: ['llm api cost calculator', 'cost per million tokens', 'ai api pricing calculator', 'token cost per request', 'monthly llm bill'],
  updated: '2026-12-01',
  inputs: [
    { id: 'inTok', label: 'Input tokens per request', type: 'number', default: 2000, min: 0, step: 100, info: 'Tokens you send each time: the prompt, system instructions and any context. Tokens are not words; about 3/4 of an English word per token is a rough rule of thumb.' },
    { id: 'outTok', label: 'Output tokens per request', type: 'number', default: 500, min: 0, step: 50, info: 'Tokens the model writes back each time. Check your provider usage log for a real average.' },
    { id: 'reqs', label: 'Requests per day', type: 'number', default: 1000, min: 0, step: 100, info: 'How many calls you make on an average day.' },
    { id: 'priceIn', label: 'Price per 1M input tokens', type: 'number', default: 3, min: 0, step: 0.25, prefix: '$', info: 'Your provider price for one million input tokens. The default is an example only; check your provider price page.' },
    { id: 'priceOut', label: 'Price per 1M output tokens', type: 'number', default: 15, min: 0, step: 0.25, prefix: '$', info: 'Your provider price for one million output tokens. The default is an example only; check your provider price page.' },
    { id: 'days', label: 'Days per month', type: 'number', default: 30, min: 1, max: 31, step: 1, info: 'How many days a month the traffic runs.' },
  ],
  outputs: [
    { id: 'perMonth', label: 'Cost per month', format: 'currency', primary: true, info: 'Cost per day × days per month.' },
    { id: 'perRequest', label: 'Cost per request', format: 'currency', precision: 4, info: 'Input tokens ÷ 1,000,000 × input price, plus output tokens ÷ 1,000,000 × output price.' },
    { id: 'per1000', label: 'Cost per 1,000 requests', format: 'currency', info: 'Cost per request × 1,000.' },
    { id: 'perDay', label: 'Cost per day', format: 'currency', info: 'Cost per request × requests per day.' },
    { id: 'outShare', label: 'Share of cost from output', format: 'percent', precision: 1, info: 'Output cost ÷ cost per request. Shows whether trimming prompts or answers would save more.' },
  ],
  compute: (v) => {
    const i = num(v.inTok), o = num(v.outTok), r = num(v.reqs), pi = num(v.priceIn), po = num(v.priceOut), d = num(v.days);
    if (i === null || o === null || r === null || pi === null || po === null || d === null || i < 0 || o < 0 || r < 0 || pi < 0 || po < 0 || d <= 0) return { perMonth: null };
    const inCost = (i / 1e6) * pi, outCost = (o / 1e6) * po;
    const perRequest = inCost + outCost;
    const perDay = perRequest * r;
    const perMonth = perDay * d;
    const per1000 = perRequest * 1000;
    const outShare = perRequest > 0 ? outCost / perRequest : 0;
    return {
      perMonth, perRequest, per1000, perDay, outShare,
      tone: 'ok',
      badge: `$${fmt(perMonth)} a month`,
      note: 'Prices are your own inputs. Check your provider price page; caching, batch discounts and rate tiers are not modelled.',
      chart: {
        type: 'donut',
        title: 'Where the monthly cost goes',
        slices: [
          { label: 'Input tokens', value: +(inCost * r * d).toFixed(6) },
          { label: 'Output tokens', value: +(outCost * r * d).toFixed(6) },
        ],
        format: { format: 'currency' },
        centerLabel: 'per month',
        centerValue: `$${fmt(perMonth)}`,
      },
      steps: [
        `Input = ${fmtN(i)} ÷ 1,000,000 × $${fmt(pi)} = $${fmtN(inCost)}`,
        `Output = ${fmtN(o)} ÷ 1,000,000 × $${fmt(po)} = $${fmtN(outCost)}`,
        `Per request = $${fmtN(perRequest)}; per day = $${fmtN(perRequest)} × ${fmtN(r)} = $${fmt(perDay)}`,
        `Per month = $${fmt(perDay)} × ${fmtN(d)} = $${fmt(perMonth)}`,
      ],
    };
  },
  content: {
    formula: [
      'Cost per request = input tokens ÷ 1,000,000 × input price + output tokens ÷ 1,000,000 × output price',
      'Per day = cost per request × requests per day',
      'Per month = per day × days per month',
    ],
    body: [
      'Language model APIs bill by the token, with separate prices for input and output, quoted per million tokens. Enter your own average tokens per request, how many requests you make, and the two prices from your provider page.',
      'Example: 2,000 input tokens at $3 per million is $0.006, and 500 output tokens at $15 per million is $0.0075. That is $0.0135 per request, $13.50 a day at 1,000 requests, and $405.00 over 30 days. Output is 55.6% of the cost even though it is a quarter of the tokens.',
      'A token is a chunk of text, not a word. About three quarters of an English word per token is a common rule of thumb, but it varies by language, code and tokenizer, so use your usage log for real numbers. For rate limits instead of money, see the API rate limit budget calculator.',
    ],
    faq: [
      { q: 'How much does one request cost?', a: 'With the default numbers it is $0.0135: $0.006 for 2,000 input tokens at $3 per million plus $0.0075 for 500 output tokens at $15 per million.' },
      { q: 'What is the monthly cost at 1,000 requests a day?', a: '$13.50 a day times 30 days is $405.00 a month with the default prices.' },
      { q: 'Why is output so much of the bill?', a: 'Output tokens usually cost more each. With the defaults they are 55.6% of the cost per request, so shorter answers can save more than shorter prompts.' },
      { q: 'Are the default prices real?', a: 'No, they are an example. Prices change and differ by provider and model, so type in the figures from your provider price page.' },
    ],
  },
  related: ['api-rate-limit-budget', 'bandwidth-delay-product', 'cidr-calculator'],
  examples: [
    // in 2000/1e6*3 = 0.006; out 500/1e6*15 = 0.0075; per request 0.0135; day 13.5; month 405; share 0.0075/0.0135
    { values: { inTok: 2000, outTok: 500, reqs: 1000, priceIn: 3, priceOut: 15, days: 30 }, expect: { perRequest: 0.0135, perDay: 13.5, perMonth: 405, per1000: 13.5, outShare: 0.0075 / 0.0135 }, tolerance: 1e-9 },
  ],
});
