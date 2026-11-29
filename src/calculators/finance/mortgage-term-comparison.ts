import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { amortizedPayment, money, CURRENCY } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'mortgage-term-comparison',
  title: '15 vs 30 Year Mortgage Calculator',
  seoTitle: '15 vs 30 Year Mortgage Calculator: Side by Side',
  metaDescription: 'Compare a long and a short mortgage side by side: monthly payment, total interest, total paid, interest saved and the extra you pay each month.',
  category: 'finance',
  description: 'Compare a 30-year and a 15-year mortgage side by side with your own rates: monthly payment, total interest, total paid and the interest the shorter loan saves.',
  updated: '2026-11-29',
  keywords: ['15 vs 30 year mortgage calculator', '15 year vs 30 year mortgage', 'mortgage term comparison', 'compare mortgage terms', 'is a 15 year mortgage worth it', 'shorter mortgage term savings'],
  popular: false,
  inputs: [
    { id: 'loan', label: 'Loan amount', type: 'number', prefix: '$', default: 300000, min: 0, step: 5000, info: 'The amount you borrow, after your down payment.' },
    { id: 'longYears', label: 'Long term', type: 'number', suffix: 'years', default: 30, min: 1, max: 50, step: 1, info: 'Length of the longer loan, usually 30 years.' },
    { id: 'longRate', label: 'Long term rate', type: 'number', suffix: '%', default: 6.5, min: 0, max: 30, step: 0.125, info: 'Yearly interest rate quoted for the longer loan. Use a real quote; the default is only an example.' },
    { id: 'shortYears', label: 'Short term', type: 'number', suffix: 'years', default: 15, min: 1, max: 50, step: 1, info: 'Length of the shorter loan, usually 15 years. Must be less than the long term.' },
    { id: 'shortRate', label: 'Short term rate', type: 'number', suffix: '%', default: 5.75, min: 0, max: 30, step: 0.125, info: 'Yearly interest rate quoted for the shorter loan. Short loans usually have a lower rate. The default is only an example.' },
  ],
  outputs: [
    { id: 'saved', label: 'Interest saved by the short term', format: 'currency', primary: true, info: 'Total interest on the long loan minus total interest on the short loan.' },
    { id: 'extra', label: 'Extra per month for the short term', format: 'currency', info: 'Short loan payment minus long loan payment. Negative means the short loan costs less each month.' },
    { id: 'payLong', label: 'Monthly payment, long term', format: 'currency', info: 'Principal and interest only, no taxes or insurance.' },
    { id: 'payShort', label: 'Monthly payment, short term', format: 'currency', info: 'Principal and interest only, no taxes or insurance.' },
    { id: 'intLong', label: 'Total interest, long term', format: 'currency', info: 'Payment × number of months − loan amount.' },
    { id: 'intShort', label: 'Total interest, short term', format: 'currency', info: 'Payment × number of months − loan amount.' },
    { id: 'totalLong', label: 'Total paid, long term', format: 'currency', info: 'Monthly payment × number of months.' },
    { id: 'totalShort', label: 'Total paid, short term', format: 'currency', info: 'Monthly payment × number of months.' },
  ],
  compute: (v) => {
    const loan = num(v.loan), ly = num(v.longYears), lr = num(v.longRate), sy = num(v.shortYears), sr = num(v.shortRate);
    if (loan === null || ly === null || lr === null || sy === null || sr === null) return { saved: null };
    if (loan <= 0 || lr < 0 || sr < 0 || sy < 1 || ly < 1) return { saved: null };
    if (sy >= ly) return { saved: null, error: 'The short term must be fewer years than the long term.' };
    const nL = Math.round(ly * 12), nS = Math.round(sy * 12);
    const payLong = amortizedPayment(loan, lr, nL);
    const payShort = amortizedPayment(loan, sr, nS);
    const totalLong = payLong * nL, totalShort = payShort * nS;
    const intLong = totalLong - loan, intShort = totalShort - loan;
    const saved = intLong - intShort;
    const extra = payShort - payLong;
    const tone = saved > 0 ? 'good' : 'warn';
    const badge = saved > 0 ? (extra > 0 ? 'Costs more monthly, saves interest' : 'Cheaper every way') : 'Short term costs more';
    return {
      saved,
      extra,
      payLong,
      payShort,
      intLong,
      intShort,
      totalLong,
      totalShort,
      tone,
      badge,
      chart: {
        type: 'bar',
        title: 'Principal and interest over the life of each loan',
        categories: [`${ly}-year at ${lr}%`, `${sy}-year at ${sr}%`],
        series: [
          { name: 'Principal', values: [loan, loan] },
          { name: 'Interest', values: [intLong, intShort] },
        ],
        stacked: true,
        format: CURRENCY,
      },
      steps: [
        `${ly}-year: ${money(payLong)} × ${nL} = ${money(totalLong)}, so interest = ${money(intLong)}`,
        `${sy}-year: ${money(payShort)} × ${nS} = ${money(totalShort)}, so interest = ${money(intShort)}`,
        `Interest saved = ${money(intLong)} − ${money(intShort)} = ${money(saved)}; monthly difference = ${money(extra)}`,
      ],
      note: 'Principal and interest only. Taxes, insurance, fees and what you could earn by investing the monthly difference are not counted. Rates are the numbers you enter, not quotes.',
    };
  },
  content: {
    formula: [
      'Payment = P × r ÷ (1 − (1 + r)^−n), with r the monthly rate (annual rate ÷ 12) and n the number of months',
      'Total interest = payment × n − loan amount',
      'Interest saved = long-term interest − short-term interest',
    ],
    body: [
      'A shorter mortgage costs more each month but charges far less interest overall. It also usually carries a lower rate, which widens the gap. This calculator puts both loans next to each other so you can see the trade.',
      'Enter the same loan amount for both, then the rate you were quoted for each term. The default rates are examples, not current offers. Rates change daily, so use a quote from a lender.',
      'The extra monthly cost is the price of the savings. Before choosing the short term, check that the higher payment fits your budget with room to spare, because a missed payment costs more than the interest you save.',
      'A middle path is to take the 30-year loan and make extra payments when you can. That keeps the lower required payment as a safety net. See the extra mortgage payment calculator for that route.',
    ],
    faq: [
      { q: 'How much does a 15-year mortgage save compared with a 30-year?', a: 'It depends on the rates. For $300,000 with 30 years at 6.5% and 15 years at 5.75%, the 30-year loan costs $1,896.20 a month and $382,633.47 in interest. The 15-year loan costs $2,491.23 a month and $148,421.45 in interest. That saves $234,212.02 for $595.03 more per month.' },
      { q: 'Why is the 15-year payment not double the 30-year payment?', a: 'Most of an early payment on a 30-year loan is interest. Halving the term does not double the payment, and a lower rate on the short loan lowers it further. In the example the payment rises by about 31%.' },
      { q: 'Are the rates in the calculator current?', a: 'No. They are example numbers you can edit. Enter the rates from your own quotes.' },
      { q: 'Does it include taxes and insurance?', a: 'No. Only principal and interest. Property tax, home insurance and mortgage insurance are the same for both loans and are left out.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: how do I compare loan options?', url: 'https://www.consumerfinance.gov/owning-a-home/loan-options/' },
    ],
  },
  related: ['mortgage', 'refinance', 'extra-mortgage-payment', 'biweekly-mortgage', 'mortgage-recast', 'mortgage-points'],
  examples: [
    // r = 6.5%/12; payment = 300000 r / (1 - (1+r)^-360) = 1896.2040704789; x 360 = 682,633.4654; interest 382,633.4654
    // 15y at 5.75%: payment 2491.2302610590; x 180 = 448,421.4470; interest 148,421.4470
    // saved 234,212.0184; extra 595.0261905801
    { values: { loan: 300000, longYears: 30, longRate: 6.5, shortYears: 15, shortRate: 5.75 }, expect: { payLong: 1896.2040704789, payShort: 2491.230261059, intLong: 382633.4653724, intShort: 148421.4469906, saved: 234212.0183818, extra: 595.0261905801 }, tolerance: 1e-3 },
    // 0% rate: 120000/360 = 333.3333, 120000/180 = 666.6667, no interest
    { values: { loan: 120000, longYears: 30, longRate: 0, shortYears: 15, shortRate: 0 }, expect: { payLong: 333.3333333333, payShort: 666.6666666667, saved: 0, extra: 333.3333333333 }, tolerance: 1e-3 },
  ],
});
