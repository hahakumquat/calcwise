import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'excess-ira-contribution-penalty',
  title: 'Excess IRA Contribution Penalty Calculator',
  category: 'finance',
  description: 'Put too much in your IRA? See the 6% yearly excise tax on the excess and what it costs to fix it by removing the excess and its earnings in time.',
  keywords: ['excess ira contribution penalty', 'contributed too much to my ira', 'excess contribution 6% tax', 'form 5329 excess contribution', 'remove excess ira contribution', 'over contributed to roth ira'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'limit', label: 'IRA contribution limit for you', type: 'number', prefix: '$', default: 7500, min: 0, step: 100, info: 'Your limit for that tax year, including any catch-up amount for your age. Check irs.gov; it changes by year and is not built in here.' },
    { id: 'contributed', label: 'Total contributed for that year', type: 'number', prefix: '$', default: 9000, min: 0, step: 100, info: 'All your traditional and Roth IRA contributions for the tax year added together, including any you meant for the prior year.' },
    { id: 'earnings', label: 'Earnings on the excess', type: 'number', prefix: '$', default: 120, min: 0, step: 10, info: 'The gain the excess earned while it sat in the account. If it lost money, enter 0. Your IRA custodian works this out when you ask to remove it.' },
    { id: 'rate', label: 'Your marginal tax rate', type: 'number', suffix: '%', default: 22, min: 0, max: 100, step: 1, info: 'The federal bracket the earnings would be taxed at.' },
    {
      id: 'young',
      label: 'Are you under 59½?',
      type: 'select',
      default: 'yes',
      options: [
        { value: 'yes', label: 'Yes, under 59½' },
        { value: 'no', label: 'No, 59½ or older' },
      ],
      info: 'Assumption: earnings removed with the excess are taxed as income and, if you are under 59½, also hit by the 10% early withdrawal tax. Check the IRS rules for your case.',
    },
    { id: 'years', label: 'Years the excess stays in uncorrected', type: 'number', default: 3, min: 1, max: 50, step: 1, info: 'The 6% tax applies for each year the excess is still in the account at year end.' },
  ],
  outputs: [
    { id: 'excess', label: 'Excess contribution', format: 'currency', precision: 2, primary: true, info: 'Contributed − limit, never below zero.' },
    { id: 'yearly', label: 'Penalty for one year', format: 'currency', precision: 2, info: '6% × excess.' },
    { id: 'total', label: 'Penalty if left in for the years entered', format: 'currency', precision: 2, info: '6% × excess × years.' },
    { id: 'fix', label: 'Tax cost of removing it in time', format: 'currency', precision: 2, info: 'Earnings × (marginal rate, plus 10% if under 59½). The excess itself comes back to you and is not taxed again in this model.' },
  ],
  compute: (v) => {
    const limit = num(v.limit);
    const contributed = num(v.contributed);
    const earnings = num(v.earnings);
    const rate = num(v.rate);
    const years = num(v.years);
    if (limit === null || contributed === null || earnings === null || rate === null || years === null) return { excess: null };
    if (limit < 0 || contributed < 0 || earnings < 0 || rate < 0 || rate > 100 || years < 1) return { excess: null };
    const n = Math.round(years);
    const young = v.young !== 'no';
    const excess = Math.max(0, contributed - limit);
    if (excess === 0) {
      return { excess: 0, yearly: 0, total: 0, fix: 0, tone: 'good', badge: 'No excess', note: 'You are at or under the limit you entered, so no 6% excise tax applies. Check that the limit is right for your tax year and age.' };
    }
    const yearly = excess * 0.06;
    const total = yearly * n;
    const fixRate = rate / 100 + (young ? 0.1 : 0);
    const fix = earnings * fixRate;
    const fixPct = Math.round(fixRate * 10000) / 100;
    return {
      excess,
      yearly,
      total,
      fix,
      tone: 'warn',
      badge: `${money(excess)} over the limit`,
      note: `Leaving ${money(excess)} in costs ${money(yearly)} a year, ${money(total)} over ${n} year${n === 1 ? '' : 's'}. Removing it with its earnings by the deadline avoids that and costs about ${money(fix)} in tax on the earnings (assumed ${fixPct}%). Not tax advice.`,
      chart: {
        type: 'bar' as const,
        title: 'Cost of the excess: leave it in or fix it',
        categories: [`Leave in ${n} yr`, 'Remove in time'],
        yFormat: { format: 'currency' as const },
        series: [{ name: 'Cost', values: [total, fix] }],
      },
      steps: [
        `Excess = ${money(contributed)} − ${money(limit)} = ${money(excess)}`,
        `Penalty per year = 6% × ${money(excess)} = ${money(yearly)}`,
        `Penalty over ${n} year${n === 1 ? '' : 's'} = ${money(yearly)} × ${n} = ${money(total)}`,
        `Fix cost = ${money(earnings)} × ${fixPct}% = ${money(fix)}`,
      ],
    };
  },
  content: {
    formula: [
      'Excess = total contributed − limit (never below zero)',
      'Penalty per year = 6% × excess',
      'Penalty over n years = 6% × excess × n',
      'Fix cost = earnings on the excess × (marginal rate + 10% if under 59½)',
    ],
    body: [
      'If you put more into your IRAs than the limit for the year, the extra amount is an excess contribution. It is generally hit by a 6% excise tax for every year it stays in the account at year end. This calculator shows that tax and compares it with the usual fix: take the excess out, together with the earnings it made, before the deadline.',
      'Example: with a $7,500 limit and $9,000 contributed, the excess is $1,500. The 6% tax is $90 for one year and $270 over three years. If you remove it in time and it earned $120, the assumption here is that you pay income tax on those earnings at 22% plus 10% for being under 59½, which is 120 × 32% = $38.40.',
      'The limit is an input, because it changes by year and by age, so look up your figure on irs.gov. The fix cost is a simplified estimate. The deadline is generally your tax filing date including extensions, the rules on how earnings are taxed and which year they fall in can differ, and the 10% add-on is an assumption you can switch off. Another option the IRS describes is to apply the excess to a later year, but the 6% still applies for each year it was over. Everything runs in your browser and nothing is saved. This is not tax advice, so confirm with a tax professional or the IRS publications below.',
    ],
    faq: [
      { q: 'What is the penalty for contributing too much to an IRA?', a: 'A 6% excise tax on the excess for each year it stays in. On a $1,500 excess that is $90 a year, or $270 over three years.' },
      { q: 'How do I fix an excess IRA contribution?', a: 'Ask your custodian to withdraw the excess plus the earnings on it by your tax filing deadline, including extensions. This calculator then shows only the tax on those earnings, about $38.40 on $120 at 22% plus the 10% under 59½ add-on. Check the IRS rules for your case.' },
      { q: 'Is the 6% tax charged every year?', a: 'Yes, for each year the excess is still in the account at year end, until you remove it or it is absorbed by a later year\'s unused limit.' },
      { q: 'How do I report it?', a: 'The 6% tax is figured on IRS Form 5329. The instructions and IRS Publication 590-A explain how.' },
      { q: 'Why is the 10% optional here?', a: 'Earnings you take out before 59½ may be subject to the 10% early withdrawal tax. The calculator lets you turn it off if you are 59½ or older. It is an assumption, so confirm it for your situation.' },
      { q: 'What limit should I enter?', a: 'The IRA limit for your tax year and age from irs.gov, shared across all your traditional and Roth IRAs. It is not built in, so it never goes out of date.' },
    ],
    sources: [
      { label: 'IRS: Publication 590-A, Contributions to Individual Retirement Arrangements (IRAs)', url: 'https://www.irs.gov/publications/p590a' },
      { label: 'IRS: About Form 5329, Additional Taxes on Qualified Plans', url: 'https://www.irs.gov/forms-pubs/about-form-5329' },
    ],
  },
  related: ['roth-ira', 'ira-contribution-pace', 'early-withdrawal-penalty'],
  examples: [
    // excess 9000-7500 = 1500; yearly 1500*0.06 = 90; total 90*3 = 270; fix 120*(0.22+0.10) = 38.40
    { values: { limit: 7500, contributed: 9000, earnings: 120, rate: 22, young: 'yes', years: 3 }, expect: { excess: 1500, yearly: 90, total: 270, fix: 38.4 } },
    // 59.5+: fix 120*0.22 = 26.40
    { values: { limit: 7500, contributed: 9000, earnings: 120, rate: 22, young: 'no', years: 1 }, expect: { excess: 1500, yearly: 90, total: 90, fix: 26.4 } },
    // under limit: no excess
    { values: { limit: 7500, contributed: 7000, earnings: 0, rate: 22, young: 'yes', years: 3 }, expect: { excess: 0, yearly: 0, total: 0 } },
  ],
});
