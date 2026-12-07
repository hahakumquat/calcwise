import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'toll-transponder-payback',
  title: 'Toll Transponder Payback Calculator',
  category: 'everyday',
  description: 'Is a toll transponder worth it? Compare it with paying cash or by plate and see your monthly saving, the payback time and your first-year saving.',
  keywords: ['toll transponder worth it', 'ezpass payback', 'toll pass vs pay by plate', 'transponder discount', 'toll savings calculator'],
  updated: '2026-12-01',
  inputs: [
    { id: 'trips', label: 'Trips through tolls a month', type: 'number', default: 40, min: 0, step: 1, info: 'Count each toll you pass through.' },
    { id: 'cash', label: 'Cash or pay-by-plate price per trip', type: 'number', prefix: '$', default: 2.5, min: 0, step: 0.05, info: 'What you pay without a transponder.' },
    { id: 'discount', label: 'Transponder discount', type: 'number', suffix: '%', default: 25, min: 0, max: 100, step: 1, info: 'Check your toll agency for its real discount.' },
    { id: 'price', label: 'Transponder price', type: 'number', prefix: '$', default: 10, min: 0, step: 1, info: 'One-off cost of the device or sticker.' },
    { id: 'fee', label: 'Monthly account fee', type: 'number', prefix: '$', default: 0, min: 0, step: 0.5, info: 'Leave at 0 if your account has no fee.' },
  ],
  outputs: [
    { id: 'saveMonth', label: 'Saving a month', format: 'currency', primary: true, info: '(Cash − pass price) × trips − monthly fee.' },
    { id: 'passTrip', label: 'Pass price per trip', format: 'currency', precision: 3, info: 'Cash price × (1 − discount).' },
    { id: 'cashMonth', label: 'Paying cash a month', format: 'currency', info: 'Cash price × trips.' },
    { id: 'passMonth', label: 'With a pass a month', format: 'currency', info: 'Pass price × trips + monthly fee.' },
    { id: 'payback', label: 'Payback', format: 'number', precision: 2, suffix: 'months', info: 'Transponder price ÷ monthly saving.' },
    { id: 'saveYear', label: 'Saving in year one', format: 'currency', info: 'Monthly saving × 12 − transponder price.' },
  ],
  compute: (v) => {
    const t = num(v.trips), c = num(v.cash), d = num(v.discount), p = num(v.price), f = num(v.fee);
    if ([t, c, d, p, f].some((x) => x === null)) return { saveMonth: null };
    if (t! < 0 || c! < 0 || d! < 0 || d! > 100 || p! < 0 || f! < 0) {
      return { saveMonth: null, error: 'Enter values of 0 or more, with the discount between 0 and 100.' };
    }
    const passTrip = c! * (1 - d! / 100);
    const cashMonth = c! * t!;
    const passMonth = passTrip * t! + f!;
    const saveMonth = cashMonth - passMonth;
    if (saveMonth <= 0) {
      return { saveMonth: null, error: 'The transponder never pays back here: the discount on your trips does not cover the monthly fee. Try more trips, a bigger discount or a lower fee.' };
    }
    const payback = p! / saveMonth;
    const saveYear = saveMonth * 12 - p!;
    return {
      saveMonth,
      passTrip,
      cashMonth,
      passMonth,
      payback,
      saveYear,
      tone: payback <= 12 ? 'good' : 'warn',
      badge: `Pays back in ${fmt(+payback.toFixed(2))} months`,
      chart: {
        type: 'bar',
        title: 'Cost a month',
        categories: ['Cash or plate', 'Transponder'],
        series: [{ name: 'Dollars', values: [+cashMonth.toFixed(2), +passMonth.toFixed(2)] }],
        format: { format: 'currency' },
      },
      steps: [
        `Pass price per trip = $${fmt(c!)} × (1 − ${fmt(d!)}%) = $${fmt(+passTrip.toFixed(3))}`,
        `Cash a month = $${fmt(c!)} × ${fmt(t!)} = $${fmt(+cashMonth.toFixed(2))}`,
        `Pass a month = $${fmt(+passTrip.toFixed(3))} × ${fmt(t!)} + $${fmt(f!)} = $${fmt(+passMonth.toFixed(2))}`,
        `Saving a month = $${fmt(+cashMonth.toFixed(2))} − $${fmt(+passMonth.toFixed(2))} = $${fmt(+saveMonth.toFixed(2))}`,
        `Payback = $${fmt(p!)} ÷ $${fmt(+saveMonth.toFixed(2))} = ${fmt(+payback.toFixed(2))} months`,
        `Year one = $${fmt(+saveMonth.toFixed(2))} × 12 − $${fmt(p!)} = $${fmt(+saveYear.toFixed(2))}`,
      ],
      note: 'Discounts and fees differ by agency and change each year, so check your agency\'s current rates.',
    };
  },
  content: {
    formula: [
      'Pass price per trip = cash price × (1 − discount ÷ 100)',
      'Saving a month = (cash price − pass price) × trips − monthly fee',
      'Payback months = transponder price ÷ saving a month',
      'Year-one saving = saving a month × 12 − transponder price',
    ],
    body: [
      'Most toll agencies charge less per trip when you use a transponder than when they bill by plate or take cash. The device costs a little up front, so the question is how soon the discount covers it.',
      'Enter your own trips and prices. Rates change often, so check your agency before you rely on the discount. If a monthly account fee wipes out the discount, there is no payback and the calculator says so.',
      'Everything runs in your browser and nothing is stored. For the rest of your drive, see the commute cost calculator.',
    ],
    sections: [],
    faq: [
      { q: 'What is the pass price per trip at a 25% discount?', a: '$2.50 × 0.75 is $1.875 a trip.' },
      { q: 'How much do 40 trips a month cost?', a: 'Paying cash is $100.00 a month. With the pass it is $75.00, so you save $25.00 a month.' },
      { q: 'How fast does a $10 transponder pay back?', a: '$10 ÷ $25.00 is 0.40 months, which is about 16 trips.' },
      { q: 'How much do I save in year one?', a: '$25.00 × 12 is $300.00, less the $10 device, so $290.00.' },
    ],
    sources: [],
  },
  related: ['commute-cost', 'gas-cost', 'ereader-payback'],
  examples: [
    // pass 2.5*.75=1.875; cash 100; pass 75; save 25; 10/25=0.4; 25*12-10=290
    { values: { trips: 40, cash: 2.5, discount: 25, price: 10, fee: 0 }, expect: { passTrip: 1.875, cashMonth: 100, passMonth: 75, saveMonth: 25, payback: 0.4, saveYear: 290 }, tolerance: 1e-6 },
    // pass 4*.5=2; cash 80; pass 2*20+2=42; save 38; 15/38=0.394737; 38*12-15=441
    { values: { trips: 20, cash: 4, discount: 50, price: 15, fee: 2 }, expect: { passTrip: 2, cashMonth: 80, passMonth: 42, saveMonth: 38, payback: 0.39473684210526316, saveYear: 441 }, tolerance: 1e-6 },
  ],
});
