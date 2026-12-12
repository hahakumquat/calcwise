import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'lease-buyout-equity',
  title: 'Lease Buyout Equity Calculator',
  category: 'finance',
  description: 'Find your equity if you buy out your leased car: compare the buyout price, fees and sales tax with the current market value to see if buying makes sense.',
  keywords: ['lease buyout calculator', 'should I buy my leased car', 'lease buyout equity', 'lease buyout vs market value', 'car lease buyout cost'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'residual', label: 'Buyout price (residual)', type: 'number', prefix: '$', default: 18000, min: 0, step: 250, info: 'The purchase price in your lease contract, or a payoff quote from the lessor.' },
    { id: 'fee', label: 'Purchase or dealer fee', type: 'number', prefix: '$', default: 350, min: 0, step: 25, info: 'The purchase option fee and any dealer or title fees.' },
    { id: 'taxPct', label: 'Sales tax on the buyout', type: 'number', suffix: '%', default: 7, min: 0, max: 20, step: 0.25, info: 'Tax rate applied to the buyout price. Rules vary by state, so check yours.' },
    { id: 'market', label: 'Current market value', type: 'number', prefix: '$', default: 21000, min: 0, step: 250, info: 'What a similar car sells for now, from listings or a trade-in offer.' },
  ],
  outputs: [
    { id: 'equity', label: 'Equity (market value minus total cost)', format: 'currency', precision: 0, primary: true, info: 'Positive means the car is worth more than the buyout costs.' },
    { id: 'total', label: 'Total cost to buy out', format: 'currency', precision: 0, info: 'Buyout price plus fee plus sales tax.' },
    { id: 'tax', label: 'Sales tax', format: 'currency', precision: 0, info: 'Buyout price × tax rate.' },
  ],
  compute: (v) => {
    const residual = num(v.residual);
    const fee = num(v.fee);
    const pct = num(v.taxPct);
    const market = num(v.market);
    if ([residual, fee, pct, market].some((x) => x === null)) return { equity: null };
    const [r, f, p, m] = [residual!, fee!, pct!, market!];
    if ([r, f, p, m].some((x) => x < 0) || r <= 0) return { equity: null };
    const tax = (r * p) / 100;
    const total = r + f + tax;
    const equity = m - total;
    const positive = equity >= 0;
    return {
      equity,
      total,
      tax,
      tone: positive ? ('good' as const) : ('warn' as const),
      badge: positive ? 'Positive equity: buy it or sell it' : 'Negative equity: turn it in',
      note: positive
        ? `Buying out costs ${money(total, 0)} in total and the car is worth ${money(m, 0)}, so you have about ${money(equity, 0)} of equity. You could keep the car, or buy it and sell it, or trade it in, to capture that. Check how your state taxes the buyout.`
        : `Buying out costs ${money(total, 0)} but the car is worth ${money(m, 0)}, so you would pay about ${money(-equity, 0)} more than it is worth. Turning the car in is usually cheaper unless you want to keep it. Check how your state taxes the buyout.`,
      chart: {
        type: 'bar' as const,
        title: 'Total buyout cost vs market value',
        categories: ['Total buyout cost', 'Market value'],
        series: [{ name: 'Amount', values: [+total.toFixed(2), +m.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 1,
      },
      steps: [
        `Tax = ${money(r, 0)} × ${fmt(p)}% = ${money(tax)}`,
        `Total = ${money(r, 0)} + ${money(f, 0)} + ${money(tax)} = ${money(total)}`,
        `Equity = ${money(m, 0)} - ${money(total)} = ${money(equity)}`,
      ],
    };
  },
  content: {
    formula: [
      'Sales tax = buyout price × tax rate',
      'Total cost = buyout price + fee + sales tax',
      'Equity = market value - total cost',
    ],
    body: [
      'At the end of a lease you can buy the car for the residual price set in your contract. If the car is worth more than that price plus fees and tax, you have equity. If it is worth less, buying out costs more than the car is worth.',
      'Example: a buyout price of $18,000 with a $350 fee and 7% sales tax adds $1,260 of tax, so the total is $19,610. If the car is worth $21,000 on the market, equity is $1,390. That is the case to buy it and keep it, or sell it. If the market value were below $19,610, equity would be negative and returning the car would usually make sense.',
      'Tax rules differ by state, and some states tax the lease payments rather than the buyout, so check yours. Market value is an estimate and should come from real listings or offers. This is not financial advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Should I buy my leased car?', a: 'Consider it if the market value is above the total buyout cost, which means positive equity. In the example the equity is $1,390. Also consider whether you want the car and its condition.' },
      { q: 'How is equity worked out here?', a: 'Market value minus the buyout price, fee and tax. In the example, $21,000 - $19,610 = $1,390.' },
      { q: 'What if equity is negative?', a: 'The car costs more to buy than it is worth, so turning it in is usually cheaper unless you plan to keep it anyway.' },
      { q: 'Is sales tax charged on a lease buyout?', a: 'It depends on the state. Some tax the buyout price, others do not. Check your state rules or ask the dealer, then enter your own rate.' },
      { q: 'Where do I find the market value?', a: 'Check similar cars in local listings, or get trade-in offers. Your own mileage and condition change the figure.' },
    ],
    sources: [],
  },
  related: ['car-lease-vs-buy', 'lease-break-cost', 'lease-mileage-overage'],
  examples: [
    // tax 18000*0.07 = 1260; total 18000+350+1260 = 19610; equity 21000-19610 = 1390
    { values: { residual: 18000, fee: 350, taxPct: 7, market: 21000 }, expect: { equity: 1390, total: 19610, tax: 1260 }, tolerance: 0.001 },
    // negative: market 17000 -> 17000-19610 = -2610
    { values: { residual: 18000, fee: 350, taxPct: 7, market: 17000 }, expect: { equity: -2610, total: 19610, tax: 1260 }, tolerance: 0.001 },
  ],
});
