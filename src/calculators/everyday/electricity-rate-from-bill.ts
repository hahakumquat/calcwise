import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'electricity-rate-from-bill',
  title: 'Electricity Rate From Your Bill',
  category: 'everyday',
  description: 'Find your real cost per kWh from an electric bill, with and without fixed charges, and see what a bill would be at a different amount of usage.',
  keywords: ['electricity rate from bill', 'what is my rate per kwh', 'cost per kwh from bill', 'effective electricity rate', 'blended electricity rate', 'electric bill fixed charges'],
  updated: '2026-11-30',
  inputs: [
    { id: 'bill', label: 'Bill total', type: 'number', prefix: '$', default: 186.4, min: 0, step: 0.01, info: 'The total amount due on one electric bill, in dollars.' },
    { id: 'fixed', label: 'Fixed charges', type: 'number', prefix: '$', default: 14.5, min: 0, step: 0.01, info: 'Charges that do not change with usage, such as a connection or service fee. They are listed on the bill. Use 0 if none.' },
    { id: 'kwh', label: 'kWh used', type: 'number', default: 820, min: 0, step: 1, suffix: 'kWh', info: 'The kWh used in the billing period, from the usage line on the bill.' },
    { id: 'other', label: 'Check a bill at this many kWh', type: 'number', default: 1000, min: 0, step: 10, suffix: 'kWh', optional: true, info: 'Optional. Enter another month, or a guess, to see what the bill would be at that usage. Leave blank to skip.' },
  ],
  outputs: [
    { id: 'variable', label: 'Rate per kWh (without fixed charges)', format: 'currency', precision: 4, primary: true, info: '(Bill − fixed charges) ÷ kWh. Use this as the price in appliance cost calculators.' },
    { id: 'allIn', label: 'All-in rate per kWh', format: 'currency', precision: 4, info: 'Bill ÷ kWh. Fixed charges spread over every kWh.' },
    { id: 'fixedShare', label: 'Fixed charges share of the bill', format: 'percent', precision: 2, info: 'Fixed charges ÷ bill total.' },
    { id: 'billAt', label: 'Bill at the other usage', format: 'currency', info: 'Fixed charges + rate per kWh × the kWh you entered. Assumes one flat rate.' },
  ],
  compute: (v) => {
    const bill = num(v.bill), fixed = num(v.fixed) ?? 0, kwh = num(v.kwh), other = num(v.other);
    if (bill === null || kwh === null) return { variable: null };
    if (bill < 0 || fixed < 0 || (other !== null && other < 0)) return { variable: null, error: 'Amounts cannot be negative.' };
    if (kwh <= 0) return { variable: null, error: 'kWh used must be more than 0.' };
    if (fixed > bill) return { variable: null, error: 'Fixed charges cannot be more than the bill total.' };
    const variable = (bill - fixed) / kwh;
    const allIn = bill / kwh;
    const fixedShare = bill > 0 ? fixed / bill : 0;
    const billAt = other === null ? null : fixed + variable * other;
    const usage = [0, 0.25, 0.5, 0.75, 1, 1.25, 1.5].map((m) => Math.round(kwh * m));
    return {
      variable,
      allIn,
      fixedShare,
      billAt,
      tone: 'ok',
      badge: `${fmt(variable * 100, 1)} cents per kWh`,
      note: `Your energy rate is about $${fmt(variable, 4)} per kWh. Counting the $${fmt(fixed)} of fixed charges, the all-in rate is $${fmt(allIn, 4)} per kWh. A tiered or time-of-use plan would make the real rate vary, so this is an average for this bill.`,
      chart: {
        type: 'line' as const,
        title: 'Bill by kWh used',
        x: usage,
        xLabel: 'kWh',
        yFormat: { format: 'currency' as const },
        series: [{ name: 'Bill', values: usage.map((k) => fixed + variable * k) }],
        markers: [{ x: Math.round(kwh), label: 'This bill' }],
      },
      steps: [
        `Rate per kWh = ($${fmt(bill)} − $${fmt(fixed)}) ÷ ${fmt(kwh, 0)} = $${fmt(variable, 4)}`,
        `All-in rate = $${fmt(bill)} ÷ ${fmt(kwh, 0)} = $${fmt(allIn, 4)}`,
        `Fixed share = $${fmt(fixed)} ÷ $${fmt(bill)} = ${fmt(fixedShare * 100)}%`,
        ...(billAt === null ? [] : [`Bill at ${fmt(other as number, 0)} kWh = $${fmt(fixed)} + $${fmt(variable, 4)} × ${fmt(other as number, 0)} = $${fmt(billAt)}`]),
      ],
    };
  },
  content: {
    formula: [
      'Rate per kWh = (bill − fixed charges) ÷ kWh used',
      'All-in rate = bill ÷ kWh used',
      'Bill at X kWh = fixed charges + rate per kWh × X',
    ],
    body: [
      'Most appliance cost calculators ask for your price per kWh, but a bill shows a total, not one clean number. This page works the price out for you. Take the bill total, subtract the fixed charges that do not depend on usage, and divide what is left by the kWh you used.',
      'The all-in rate divides the whole bill by kWh instead. It is higher, because the fixed charges are spread across every unit. Use the rate without fixed charges when you ask what a single appliance costs to run, since turning a device off does not remove the fixed charge. Use the all-in rate to compare your bill month to month.',
      'Many plans have tiers, time-of-use prices or taxes added per kWh, so one bill gives an average rather than an exact price. Check your own bill and your provider for the details. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do I find my rate per kWh from my bill?', a: 'Subtract the fixed charges from the bill total and divide by the kWh used. For a $186.40 bill with $14.50 of fixed charges and 820 kWh, that is $171.90 ÷ 820 = $0.2096 per kWh.' },
      { q: 'What is the all-in rate?', a: 'The bill total divided by kWh, with fixed charges included. The same bill gives $186.40 ÷ 820 = $0.2273 per kWh.' },
      { q: 'How much of my bill is fixed?', a: 'Fixed charges divided by the bill total. In the example, $14.50 ÷ $186.40 is 7.78% of the bill.' },
      { q: 'What would my bill be at 1,000 kWh?', a: 'Add the fixed charges to the rate times the usage: $14.50 + $0.2096 × 1,000 = $224.13, assuming one flat rate with no tiers.' },
    ],
  },
  related: ['electricity-cost', 'hot-tub-cost', 'electric-blanket-cost', 'heating-cost'],
  examples: [
    // variable = (186.40 − 14.50) / 820 = 171.90 / 820 = 0.209634; all-in = 186.40 / 820 = 0.227317; share = 14.50 / 186.40 = 0.077790; at 1,000 kWh = 14.50 + 209.634 = 224.13
    { values: { bill: 186.4, fixed: 14.5, kwh: 820, other: 1000 }, expect: { variable: 0.209634, allIn: 0.227317, fixedShare: 0.07779, billAt: 224.13 }, tolerance: 1e-4 },
  ],
});
