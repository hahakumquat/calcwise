import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, moneyDonut } from '../../lib/helpers/finance';
import { FIRE_UPDATED, SOURCES } from '../../lib/helpers/fire';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'withdrawal-tax-gross-up',
  title: 'Gross Withdrawal for a Net Spending Target',
  seoTitle: 'Gross Withdrawal Needed to Net Your Spending',
  metaDescription: 'Find how much to withdraw before tax to net your spending target in retirement, and the portfolio that supports it at your withdrawal rate.',
  updated: FIRE_UPDATED,
  category: 'fire',
  description: 'Work out the pre-tax withdrawal that leaves your spending target after tax, the tax paid, and the portfolio size it implies.',
  keywords: ['gross withdrawal calculator', 'how much to withdraw to net', 'retirement withdrawal after tax', 'gross up retirement withdrawal', 'withdrawal tax gross up'],
  popular: false,
  inputs: [
    { id: 'net', label: 'Net spending you want per year', type: 'number', prefix: '$', default: 60000, min: 0, step: 1000, info: 'What you want to have in hand after tax each year, in today\'s dollars.' },
    { id: 'share', label: 'Taxable share of each withdrawal', type: 'number', suffix: '%', default: 100, min: 0, max: 100, step: 1, info: '100 for a pre-tax account such as a traditional 401(k) or IRA, 0 for Roth, or roughly the gain share for a taxable brokerage account.' },
    { id: 'taxRate', label: 'Tax rate on the taxable part', type: 'number', suffix: '%', default: 15, min: 0, max: 99, step: 0.5, info: 'One flat rate you supply. Real tax uses brackets, so use your expected average rate on this income.' },
    { id: 'swr', label: 'Withdrawal rate', type: 'number', suffix: '%', default: 4, min: 0.1, max: 15, step: 0.05, info: 'The share of the portfolio you withdraw each year, before tax.' },
  ],
  outputs: [
    { id: 'gross', label: 'Gross withdrawal needed', format: 'currency', precision: 2, primary: true, info: 'Net spending divided by (1 minus the effective tax rate).' },
    { id: 'tax', label: 'Tax paid per year', format: 'currency', precision: 2, info: 'Gross withdrawal minus net spending.' },
    { id: 'portfolio', label: 'Portfolio supporting that withdrawal', format: 'currency', precision: 2, info: 'Gross withdrawal divided by the withdrawal rate.' },
    { id: 'noTax', label: 'Portfolio if there were no tax', format: 'currency', precision: 2, info: 'Net spending divided by the withdrawal rate.' },
    { id: 'extra', label: 'Extra portfolio because of tax', format: 'currency', precision: 2, info: 'The difference between the two portfolio sizes.' },
    { id: 'effective', label: 'Effective tax rate on withdrawals', format: 'percent', precision: 2, info: 'Taxable share times the tax rate.' },
  ],
  compute: (v) => {
    const none = { gross: null };
    const net = num(v.net);
    const share = num(v.share);
    const rate = num(v.taxRate);
    const swr = num(v.swr);
    if (net === null || share === null || rate === null || swr === null) return none;
    if (net <= 0 || share < 0 || rate < 0 || swr <= 0) return none;
    const e = (share / 100) * (rate / 100);
    if (e >= 1) return { ...none, error: 'The effective tax rate must be below 100%.' };
    const gross = net / (1 - e);
    const tax = gross - net;
    const portfolio = gross / (swr / 100);
    const noTax = net / (swr / 100);
    const extra = portfolio - noTax;
    const tone = e === 0 ? 'good' : e <= 0.1 ? 'ok' : e <= 0.2 ? 'warn' : 'bad';
    return {
      gross, tax, portfolio, noTax, extra,
      effective: e,
      tone,
      badge: `${money(gross, 0)} gross`,
      note: `To keep ${money(net, 0)} after tax you withdraw ${money(gross, 0)} before tax, of which ${money(tax, 0)} goes to tax. At a ${fmt(swr)}% rate that needs ${money(portfolio, 0)}, which is ${money(extra, 0)} more than ignoring tax. This uses one flat rate with no brackets, deductions or state tax, so check with a tax professional.`,
      chart: moneyDonut('Where the gross withdrawal goes', [{ label: 'Net spending', value: net }, { label: 'Tax', value: tax }], money(gross, 0), 'gross a year'),
      steps: [
        `Effective rate = ${fmt(share)}% × ${fmt(rate)}% = ${fmt(e * 100, 2)}%`,
        `Gross = ${money(net, 0)} ÷ (1 − ${fmt(e, 4)}) = ${money(gross, 2)}`,
        `Tax = ${money(gross, 2)} − ${money(net, 0)} = ${money(tax, 2)}`,
        `Portfolio = ${money(gross, 0)} ÷ ${fmt(swr)}% = ${money(portfolio, 0)} (versus ${money(noTax, 0)} with no tax)`,
      ],
    };
  },
  content: {
    formula: [
      'Effective rate e = taxable share × tax rate',
      'Gross withdrawal = net spending ÷ (1 − e)',
      'Portfolio = gross withdrawal ÷ withdrawal rate',
    ],
    body: [
      'Spending is paid with after-tax money, but a portfolio is sized on what you withdraw before tax. If you want to net $60,000 from a pre-tax account taxed at a flat 15%, you cannot withdraw $60,000. You divide by what is left after tax: $60,000 ÷ 0.85 = $70,588.24, of which $10,588.24 is tax.',
      'At a 4% withdrawal rate that gross figure needs a portfolio of $1,764,705.88, against $1,500,000 if tax were ignored, so tax adds $264,705.88. If only 60% of each withdrawal is taxable, the effective rate is 9%, the gross is $65,934.07 and the portfolio is $1,648,351.65.',
      'This is a simple flat-rate model. It ignores brackets, deductions, state tax and changes in the rules. See a tax professional for your own numbers. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much do I need to withdraw to net $60,000?', a: 'With all of it taxable at a flat 15%, withdraw $70,588.24: $60,000 net plus $10,588.24 of tax.' },
      { q: 'What portfolio does that need at a 4% rate?', a: '$1,764,705.88, which is $264,705.88 more than the $1,500,000 you would need if there were no tax.' },
      { q: 'What if only part of my withdrawals is taxable?', a: 'Set the taxable share. At 60% taxable and a 15% rate, the effective rate is 9%, so the gross is $65,934.07 and the portfolio is $1,648,351.65.' },
      { q: 'What share should I use for Roth or taxable accounts?', a: 'Use 0 for qualified Roth withdrawals. For a taxable brokerage account, use roughly the share of each sale that is gain rather than your original cost.' },
      { q: 'Is this the same as a FIRE number?', a: 'No. A FIRE number sizes a portfolio from your spending. This answers a narrower question: how much to pull out before tax to net that spending, using one flat tax rate.' },
    ],
    sources: [SOURCES.irs525],
  },
  related: ['fire-number', 'safe-withdrawal-rate', 'roth-conversion'],
  examples: [
    // e = .15; gross 60000/.85 = 70588.235; tax 10588.235; portfolio 70588.235/.04 = 1,764,705.88; no tax 1,500,000; extra 264,705.88
    { values: { net: 60000, share: 100, taxRate: 15, swr: 4 }, expect: { gross: 70588.24, tax: 10588.24, portfolio: 1764705.88, noTax: 1500000, extra: 264705.88, effective: 0.15 }, tolerance: 0.0001 },
    // e = .6 * .15 = .09; gross 60000/.91 = 65934.066; portfolio 1,648,351.65
    { values: { net: 60000, share: 60, taxRate: 15, swr: 4 }, expect: { gross: 65934.07, portfolio: 1648351.65, effective: 0.09 }, tolerance: 0.0001 },
    // Roth: no tax
    { values: { net: 60000, share: 0, taxRate: 15, swr: 4 }, expect: { gross: 60000, tax: 0, portfolio: 1500000, extra: 0 } },
  ],
});
