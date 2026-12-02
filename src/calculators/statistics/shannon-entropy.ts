import { defineCalculator } from '../../lib/types';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'shannon-entropy',
  title: 'Shannon Entropy Calculator',
  category: 'statistics',
  description: 'Enter probabilities or counts to get Shannon entropy in bits and nats, the maximum possible entropy and efficiency, with each outcome charted.',
  keywords: ['shannon entropy calculator', 'entropy in bits', 'information entropy', 'entropy of probability distribution', 'uncertainty calculator', 'log2 entropy formula'],
  updated: '2026-12-02',
  inputs: [
    { id: 'data', label: 'Probabilities or counts', type: 'list', default: '0.5, 0.25, 0.25', placeholder: 'e.g. 0.5, 0.25, 0.25 or 9, 1', help: 'At least 2 values, none negative. They do not need to add up to 1.', info: 'One value per outcome. Enter probabilities or raw counts; each value is divided by the total, so 9, 1 and 0.9, 0.1 give the same answer.' },
  ],
  outputs: [
    { id: 'bits', label: 'Entropy (bits)', format: 'number', precision: 6, suffix: 'bits', primary: true, info: 'H = −Σ p × log₂(p). The average number of yes/no questions needed to identify an outcome.' },
    { id: 'nats', label: 'Entropy (nats)', format: 'number', precision: 6, suffix: 'nats', info: 'The same quantity using the natural logarithm. Bits × ln 2.' },
    { id: 'maxBits', label: 'Maximum entropy', format: 'number', precision: 6, suffix: 'bits', info: 'log₂(n) for n outcomes, reached when every outcome is equally likely.' },
    { id: 'efficiency', label: 'Efficiency (H ÷ max)', format: 'percent', precision: 2, info: 'How close the distribution is to uniform. 100% means all outcomes are equally likely.' },
    { id: 'n', label: 'Outcomes', format: 'integer', info: 'How many values you entered.' },
  ],
  compute: (v) => {
    const xs = nums(v.data);
    if (!xs.length) return { bits: null };
    if (xs.length < 2) return { bits: null, error: 'Enter at least 2 values.' };
    if (xs.some((x) => x < 0)) return { bits: null, error: 'Values cannot be negative.' };
    const total = xs.reduce((a, b) => a + b, 0);
    if (total <= 0) return { bits: null, error: 'The values must add up to more than 0.' };
    const p = xs.map((x) => x / total);
    const parts = p.map((q) => (q > 0 ? -q * Math.log2(q) : 0));
    const bits = parts.reduce((a, b) => a + b, 0);
    const maxBits = Math.log2(xs.length);
    const r = (x: number) => +x.toFixed(6);
    return {
      bits, nats: bits * Math.LN2, maxBits, efficiency: bits / maxBits, n: xs.length,
      tone: 'ok',
      badge: `H = ${fmt(r(bits))} bits`,
      note: `${xs.length} outcomes could carry at most ${fmt(r(maxBits))} bits. This distribution carries ${fmt(r(bits))}, or ${fmt(r((bits / maxBits) * 100), 4)}% of that.`,
      chart: {
        type: 'bar',
        title: 'Contribution of each outcome, −p × log₂(p), in bits',
        categories: xs.map((_, i) => `#${i + 1}`),
        series: [{ name: 'Bits', values: parts.map(r) }],
        format: { format: 'number' },
      },
      steps: [
        `Total = ${fmt(r(total))}, so the probabilities are ${p.slice(0, 8).map((q) => fmt(r(q), 5)).join(', ')}${p.length > 8 ? ', …' : ''}`,
        `Each term −p × log₂(p): ${parts.slice(0, 8).map((q) => fmt(r(q), 5)).join(', ')}${parts.length > 8 ? ', …' : ''} (outcomes with p = 0 add 0)`,
        `H = ${fmt(r(bits))} bits = ${fmt(r(bits * Math.LN2))} nats`,
        `Maximum = log₂(${xs.length}) = ${fmt(r(maxBits))} bits, so efficiency = ${fmt(r((bits / maxBits) * 100), 4)}%`,
      ],
    };
  },
  content: {
    formula: ['H = −Σ pᵢ × log₂(pᵢ) (bits)', 'H(nats) = H(bits) × ln 2', 'Maximum H = log₂(n), when all n outcomes are equally likely', 'pᵢ = valueᵢ ÷ total'],
    body: [
      'Shannon entropy measures how uncertain a random outcome is. A fair coin has an entropy of exactly 1 bit: you need one yes/no question to learn the result. A coin that lands heads 99% of the time has far less entropy, because you can almost always guess the answer.',
      'Enter either probabilities or raw counts. The calculator divides each value by the total, so counts such as 9 and 1 are treated as probabilities 0.9 and 0.1. Outcomes with zero probability contribute nothing, by the convention 0 × log 0 = 0.',
      'Entropy is the theoretical limit for lossless compression: on average you cannot encode outcomes in fewer than H bits each. It is also used in decision trees (information gain), in measuring the strength of passwords and in ecology as a diversity index.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: [
          'For probabilities 0.5, 0.25 and 0.25: 0.5 × 1 + 0.25 × 2 + 0.25 × 2 = 1.5 bits. Four equally likely outcomes give log₂(4) = 2 bits, the most possible for four outcomes.',
        ],
      },
    ],
    faq: [
      { q: 'What is the entropy of 0.5, 0.25 and 0.25?', a: '1.5 bits. The terms are 0.5 × 1 = 0.5, then 0.25 × 2 = 0.5 twice, which add up to 1.5. The maximum for 3 outcomes is log₂(3) = 1.585 bits, so the efficiency is 94.64%.' },
      { q: 'What is the entropy of four equally likely outcomes?', a: 'log₂(4) = 2 bits, which is also the maximum for four outcomes, so the efficiency is 100%.' },
      { q: 'What is the entropy of a biased coin with 90% heads?', a: 'Entering 9 and 1 gives about 0.469 bits, compared with 1 bit for a fair coin. In nats that is about 0.325.' },
      { q: 'What is the difference between bits and nats?', a: 'Bits use log base 2 and nats use the natural logarithm. 1 nat = 1 ÷ ln 2 ≈ 1.4427 bits, so bits = nats × 1.4427.' },
      { q: 'Do my values have to add up to 1?', a: 'No. Each value is divided by the total, so counts and unnormalised weights work. Negative values are not allowed.' },
    ],
    sources: [
      { label: 'Entropy (information theory) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Entropy_(information_theory)' },
      { label: 'Shannon, A Mathematical Theory of Communication (Wikipedia)', url: 'https://en.wikipedia.org/wiki/A_Mathematical_Theory_of_Communication' },
    ],
  },
  related: ['probability', 'expected-value', 'standard-deviation', 'binary-search-steps'],
  examples: [
    // 0.5*1 + 0.25*2 + 0.25*2 = 1.5 bits; max log2(3) = 1.5849625; efficiency 0.9463946; nats 1.5*ln2 = 1.0397208
    { values: { data: [0.5, 0.25, 0.25] }, expect: { bits: 1.5, nats: 1.0397207708, maxBits: 1.5849625007, efficiency: 0.9463946, n: 3 }, tolerance: 1e-6 },
    // four equal counts: log2(4) = 2
    { values: { data: [1, 1, 1, 1] }, expect: { bits: 2, efficiency: 1 } },
    // p = .9,.1: -(.9 log2 .9 + .1 log2 .1) = .1368 + .3322 = 0.468996; nats 0.325083
    { values: { data: [9, 1] }, expect: { bits: 0.4689955936, nats: 0.3250829734 }, tolerance: 1e-6 },
  ],
});
