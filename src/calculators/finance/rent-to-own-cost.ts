import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'rent-to-own-cost',
  title: 'Rent-to-Own True Cost Calculator',
  category: 'finance',
  description: 'See what a rent-to-own home really costs: the option fee, rent above market, credits toward the purchase, and how much you lose if you walk away.',
  keywords: ['rent to own calculator', 'rent to own true cost', 'lease option calculator', 'rent to own credits', 'rent to own worth it'],
  updated: '2026-12-10',
  popular: false,
  inputs: [
    { id: 'fee', label: 'Option fee', type: 'number', prefix: '$', default: 5000, min: 0, step: 500, info: 'The up-front payment for the right to buy later. It is usually not refunded if you do not buy.' },
    { id: 'rent', label: 'Monthly rent', type: 'number', prefix: '$', default: 2200, min: 0, step: 50, info: 'What the rent-to-own contract charges each month.' },
    { id: 'market', label: 'Comparable market rent', type: 'number', prefix: '$', default: 1900, min: 0, step: 50, info: 'What a similar home nearby rents for without a purchase option.' },
    { id: 'credit', label: 'Monthly credit toward purchase', type: 'number', prefix: '$', default: 300, min: 0, step: 25, info: 'The part of each rent payment that counts toward the price.' },
    { id: 'months', label: 'Months in the lease', type: 'number', default: 36, min: 1, max: 120, step: 1, info: 'How long you rent before the option to buy.' },
    { id: 'price', label: 'Agreed purchase price', type: 'number', prefix: '$', default: 350000, min: 1, step: 5000, info: 'The price fixed in the contract.' },
  ],
  outputs: [
    { id: 'effective', label: 'Price you pay if you buy', format: 'currency', precision: 0, primary: true, info: 'Purchase price minus the option fee and rent credits. You still pay the fee and the rent separately; this is what remains to finance.' },
    { id: 'paid', label: 'Total paid before buying', format: 'currency', precision: 0, info: 'Option fee plus all monthly rent.' },
    { id: 'extra', label: 'Rent above market', format: 'currency', precision: 0, info: 'The monthly gap over market rent, times the months.' },
    { id: 'credits', label: 'Total credits', format: 'currency', precision: 0, info: 'Monthly credit times months.' },
    { id: 'forfeited', label: 'Lost if you walk away', format: 'currency', precision: 0, info: 'The option fee plus the rent above market. You lose these if you do not buy. Rent at or below market adds nothing here.' },
  ],
  compute: (v) => {
    const fee = num(v.fee);
    const rent = num(v.rent);
    const market = num(v.market);
    const credit = num(v.credit);
    const months = num(v.months);
    const price = num(v.price);
    if ([fee, rent, market, credit, months, price].some((x) => x === null)) return { effective: null };
    if (fee! < 0 || rent! < 0 || market! < 0 || credit! < 0 || months! < 1 || price! <= 0) return { effective: null };
    const paid = fee! + rent! * months!;
    const extra = (rent! - market!) * months!;
    const credits = credit! * months!;
    const effective = price! - fee! - credits;
    const forfeited = fee! + Math.max(0, extra);
    return {
      effective,
      paid,
      extra,
      credits,
      forfeited,
      chart: {
        type: 'bar',
        title: 'Where the money goes',
        categories: ['Option fee', 'Rent above market', 'Credits kept'],
        series: [{ name: 'Amount', values: [fee!, Math.max(0, extra), credits] }],
        format: { format: 'currency', precision: 0 },
        highlight: 0,
      },
      steps: [
        `Total paid = ${money(fee!, 0)} + ${money(rent!, 0)} × ${months} = ${money(paid, 0)}`,
        `Rent above market = (${money(rent!, 0)} − ${money(market!, 0)}) × ${months} = ${money(extra, 0)}`,
        `Credits = ${money(credit!, 0)} × ${months} = ${money(credits, 0)}`,
        `Price if you buy = ${money(price!, 0)} − ${money(fee!, 0)} − ${money(credits, 0)} = ${money(effective, 0)}`,
        `Lost if you walk away = ${money(fee!, 0)} + ${money(Math.max(0, extra), 0)} = ${money(forfeited, 0)}`,
      ],
      note: credit! > 0 && credit! < Math.max(0, rent! - market!)
        ? 'Your credits are smaller than the rent you pay above market, so you lose ground each month.'
        : 'Check whether credits are lost if you pay late or choose not to buy. Many contracts say so.',
    };
  },
  content: {
    formula: [
      'Total paid = option fee + monthly rent × months',
      'Rent above market = (rent − market rent) × months',
      'Price if you buy = purchase price − option fee − monthly credit × months; lost if you walk away = option fee + rent above market',
    ],
    body: [
      'A rent-to-own deal lets you rent a home with the right to buy it later at a price set today. You pay an option fee, usually more rent than the market, and part of the rent may be credited toward the purchase. The catch is that if you do not buy, the fee and the credits are generally gone.',
      'With the defaults, you pay $5,000 up front and $2,200 a month for 36 months, $84,200 in all. The rent is $300 a month over market, which is $10,800 over three years. You earn $10,800 of credits, so buying at $350,000 leaves $334,200. If you walk away you lose the $5,000 fee plus $10,800 of extra rent, $15,800.',
      'The calculator does not predict what the home will be worth, or whether you will qualify for a mortgage when the lease ends, the biggest risks. Compare the result with saving for a down payment using the mortgage calculator, and read the contract with a real estate attorney.',
    ],
    faq: [
      { q: 'Do I get the option fee back?', a: 'Usually the fee is credited toward the price if you buy, and lost if you do not. Read the contract: some deals do not credit it at all.' },
      { q: 'Why does "rent above market" matter?', a: 'You can always rent a similar home elsewhere for the market rate. The extra you pay is the real price of holding the option.' },
      { q: 'What if I cannot get a mortgage at the end?', a: 'You would normally lose the fee and the credits. That is the biggest risk in rent-to-own, so check your credit and debt level before signing.' },
      { q: 'Is the price fixed?', a: 'Some contracts fix the price today and some set it at the future value. This calculator assumes a fixed price.' },
      { q: 'Does this include repairs?', a: 'No. Some contracts make the tenant responsible for repairs and upkeep, which adds to your cost.' },
    ],
    sources: [
      { label: 'Consumer Financial Protection Bureau: Ask CFPB (homebuying questions)', url: 'https://www.consumerfinance.gov/ask-cfpb/' },
    ],
  },
  related: ['mortgage', 'rent-vs-buy', 'down-payment-savings', 'home-affordability'],
  examples: [
    {
      // python: paid 84200, extra 10800, credits 10800, effective 334200, forfeited 15800
      values: { fee: 5000, rent: 2200, market: 1900, credit: 300, months: 36, price: 350000 },
      expect: { paid: 84200, extra: 10800, credits: 10800, effective: 334200, forfeited: 15800 },
      tolerance: 1e-6,
    },
    {
      // fee 7500, 2000 vs 1800, credit 250, 24 months, 300000
      values: { fee: 7500, rent: 2000, market: 1800, credit: 250, months: 24, price: 300000 },
      expect: { paid: 55500, extra: 4800, credits: 6000, effective: 286500, forfeited: 12300 },
      tolerance: 1e-6,
    },
    {
      values: { fee: 3000, rent: 1500, market: 1500, credit: 0, months: 12, price: 200000 },
      expect: { paid: 21000, extra: 0, credits: 0, effective: 197000, forfeited: 3000 },
      tolerance: 1e-6,
    },
  ],
});
