import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { CURRENCY } from '../../lib/helpers/finance';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'inflation',
  title: 'Inflation Calculator',
  category: 'finance',
  description: 'See what an amount of money is worth in another year, and how much purchasing power it loses, at an annual inflation rate you choose.',
  keywords: ['inflation', 'purchasing power', 'value of a dollar', 'future value of money', 'real value', 'cost of living'],
  inputs: [
    { id: 'amount', label: 'Amount', type: 'number', prefix: '$', default: 100, min: 0, info: 'The sum of money you want to compare across years.' },
    { id: 'startYear', label: 'From year', type: 'number', default: 2000, step: 1, info: 'The year the amount is from.' },
    { id: 'endYear', label: 'To year', type: 'number', default: 2026, step: 1, info: 'The year you want to express the amount in. It can be earlier than the start year to convert backwards.' },
    { id: 'rate', label: 'Average annual inflation', type: 'number', suffix: '%', default: 2.6, step: 0.1, help: 'U.S. CPI inflation has averaged roughly 2.5–3% a year over recent decades.', info: 'Average yearly inflation over the period. U.S. CPI has averaged around 2.5–3% over recent decades.' },
    { id: 'growth', label: 'Your own yearly return or raise', type: 'number', suffix: '%', step: 0.1, optional: true, placeholder: '0', info: 'Optional. Your savings return or pay raise per year, to see how much it grows after inflation. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'equivalent', label: 'Equivalent amount', format: 'currency', primary: true, info: 'The amount in the \'to\' year that buys the same as the original amount did in the \'from\' year.' },
    { id: 'cumulative', label: 'Cumulative price change', format: 'percent', precision: 2, info: 'How much prices rose (or fell) in total over the whole period.' },
    { id: 'purchasingPower', label: 'Original amount\'s buying power', format: 'currency', help: 'What the original amount buys, measured in start-year money.', info: 'What the original amount is worth in start-year money once inflation over the period is removed.' },
    { id: 'halfLife', label: 'Years to lose half its buying power', format: 'number', precision: 1, suffix: 'years', info: 'ln 2 ÷ ln(1 + inflation): how long until money buys half as much at this inflation rate. Needs inflation above zero.' },
    { id: 'realGrowth', label: 'Your growth after inflation', format: 'percent', precision: 2, info: '(1 + your return) ÷ (1 + inflation) − 1. Shown only when you enter your own return or raise.' },
    { id: 'powerLost', label: 'Purchasing power lost', format: 'percent', precision: 2, info: 'The share of buying power the original amount loses over the period.' },
  ],
  compute: (v) => {
    const amount = num(v.amount);
    const y1 = num(v.startYear);
    const y2 = num(v.endYear);
    const rate = num(v.rate);
    if (amount === null || y1 === null || y2 === null || rate === null || amount < 0 || rate <= -100) return { equivalent: null };
    const years = y2 - y1;
    const factor = (1 + rate / 100) ** years;
    const equivalent = amount * factor;
    const purchasingPower = amount / factor;
    const span = Math.abs(years);
    const stepY = Math.max(1, Math.ceil(span / 100));
    const ks: number[] = [];
    for (let k = 0; k <= span; k += stepY) ks.push(k);
    if (ks[ks.length - 1] !== span) ks.push(span);
    const dir = years >= 0 ? 1 : -1;
    const g = num(v.growth);
    return {
      ...(rate > 0 ? { halfLife: Math.log(2) / Math.log(1 + rate / 100) } : {}),
      ...(g !== null && g > -100 ? { realGrowth: (1 + g / 100) / (1 + rate / 100) - 1 } : {}),
      equivalent,
      cumulative: factor - 1,
      purchasingPower,
      powerLost: 1 - 1 / factor,
      chart: { type: 'line', title: `${money(amount, 0)} from ${y1} over time`, x: ks.map((k) => String(Math.round(y1 + dir * k))), xLabel: 'Year', yFormat: CURRENCY, series: [{ name: 'Equivalent amount', values: ks.map((k) => amount * (1 + rate / 100) ** (dir * k)) }, { name: 'Buying power of the original', values: ks.map((k) => amount / (1 + rate / 100) ** (dir * k)) }] },
      steps: [`Years = ${y2} − ${y1} = ${years}`, `Factor = (1 + ${rate}%)^${years} = ${factor.toFixed(6)}`, `${money(amount)} × ${factor.toFixed(6)} = ${money(equivalent)}`],
      note:
        years >= 0
          ? `${money(amount)} in ${y1} has the same buying power as ${money(equivalent)} in ${y2}.`
          : `${money(amount)} in ${y1} had the same buying power as ${money(equivalent)} in ${y2}.`,
    };
  },
  content: {
    formula: ['Equivalent = amount × (1 + i)^(to year − from year)', 'Purchasing power lost = 1 − 1 ÷ (1 + i)^years'],
    body: [
      'Inflation is the general rise in prices over time. When prices rise, each dollar buys less, so the same amount of money is worth less in the future and was worth more in the past. This calculator compounds an average annual inflation rate across the years you choose.',
      'Use it in either direction. Enter a past year first to see what an old price is in today\'s money, or a future year second to see how much you will need later to match today\'s buying power. Setting the "to" year before the "from" year converts backwards.',
      'Worked example with the default inputs: $100 in 2000 compounded at 2.6% for 26 years. The factor is 1.026^26 = 1.9491, so you need $194.91 in 2026 to match what $100 bought in 2000. Prices rose 94.91% in total, and the original $100 now buys only $51.31 worth of year-2000 goods, a loss of 48.69% of its buying power. At 2.6% inflation, money loses half its buying power in 27.0 years.',
      'Because it uses one average rate, the result is an approximation. Actual inflation varies a lot year to year — U.S. consumer prices rose about 1% in some years of the 2010s and about 8% in 2022. For exact historical comparisons, use the Bureau of Labor Statistics CPI data for the specific years.',
    ],
    faq: [
      { q: 'What inflation rate should I use for planning?', a: 'The U.S. Federal Reserve targets 2% a year over the long run. Many planners use 2.5–3% to stay on the safe side for long-term goals like retirement.' },
      { q: 'Why does a savings account still lose ground to inflation?', a: 'Because what counts is your return after inflation. If prices rise 3% and your account pays 1%, you gain 1.01 ÷ 1.03 − 1 = about −1.94% in buying power each year. Even at 5% growth you only gain 1.05 ÷ 1.03 − 1 = 1.94% in real terms, not 2%. See the real rate of return calculator and the rule of 72.' },
      { q: 'How fast does inflation halve the value of money?', a: 'Divide 72 by the inflation rate. At 3%, prices double — and money\'s buying power halves — in about 24 years.' },
      { q: 'How much does the inflation rate change the answer?', a: 'A lot over long periods. For $100 from 2000 to 2026, an average of 2% gives $167.34, 2.6% gives $194.91 and 3.5% gives $244.60. A single point of difference changes the 26-year result by tens of dollars, so try a few rates.' },
      { q: 'If I get a 4% raise and inflation is 2.6%, am I better off?', a: 'Yes, but by less than 1.4 points. Enter 4 as your own yearly return or raise: 1.04 ÷ 1.026 − 1 = 1.36% growth in real buying power per year. A 2% raise with 2.6% inflation gives 1.02 ÷ 1.026 − 1 = −0.58%, so you slip behind.' },
      { q: 'How do I convert a past price into today\'s money?', a: 'Put the past year in "From year" and this year in "To year". Putting the later year second works forwards; putting it first works backwards: $100 in 2020 was worth $74.41 in 2010 at 3% inflation, because 100 ÷ 1.03^10 = 74.41.' },
    ],
  },
  related: ['real-rate-of-return', 'rule-of-72', 'compound-interest', 'investment', 'retirement', 'cd'],
  examples: [
    { values: { amount: 100, startYear: 2000, endYear: 2026, rate: 3 }, expect: { equivalent: 215.659127 }, tolerance: 1e-6 },
    { values: { amount: 100, startYear: 2020, endYear: 2010, rate: 0 }, expect: { equivalent: 100, powerLost: 0 } },
    // 3% inflation: ln 2 / ln 1.03 = 0.693147 / 0.029559 = 23.45 years; 5% growth: 1.05 / 1.03 - 1 = 0.019417
    { values: { amount: 100, startYear: 2000, endYear: 2026, rate: 3, growth: 5 }, expect: { halfLife: 23.4498, realGrowth: 0.019417 }, tolerance: 1e-4 },
    // 1.02^26 = 1.673418; 1 - 1/1.673418 = 0.402421
    { values: { amount: 100, startYear: 2000, endYear: 2026, rate: 2 }, expect: { equivalent: 167.341811, powerLost: 0.402421 }, tolerance: 1e-5 },
    // Backwards: 100 / 1.03^10 = 100 / 1.343916 = 74.4094
    { values: { amount: 100, startYear: 2020, endYear: 2010, rate: 3 }, expect: { equivalent: 74.409391 }, tolerance: 1e-5 },
    // Defaults: 1.026^26 = 1.949088; 100 x that = 194.91; 100 / that = 51.306; ln 2 / ln 1.026 = 27.0; 4% raise: 1.04 / 1.026 - 1 = 0.013645
    { values: { amount: 100, startYear: 2000, endYear: 2026, rate: 2.6, growth: 4 }, expect: { equivalent: 194.908770, cumulative: 0.949088, purchasingPower: 51.306055, powerLost: 0.486939, halfLife: 27.0046, realGrowth: 0.013645 }, tolerance: 1e-5 },
  ],
});
