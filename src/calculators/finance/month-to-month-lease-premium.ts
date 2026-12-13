import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'month-to-month-lease-premium',
  title: 'Month-to-Month Lease Premium Calculator',
  category: 'finance',
  description: 'Compare a 12-month lease with month-to-month rent for the time you will stay, including an early break fee, and find the stay length where the lease wins.',
  keywords: ['month to month rent premium', 'month to month vs lease', 'is month to month worth it', 'month-to-month lease premium calculator', 'lease vs month to month cost', 'break even months lease'],
  updated: '2026-12-13',
  popular: false,
  inputs: [
    { id: 'leaseRent', label: 'Lease rent', type: 'number', prefix: '$', default: 1800, min: 0, step: 50, info: 'Monthly rent on the fixed-term lease.' },
    { id: 'm2mRent', label: 'Month-to-month rent', type: 'number', prefix: '$', default: 2000, min: 0, step: 50, info: 'Monthly rent if you go month to month instead.' },
    { id: 'stay', label: 'Months you will stay', type: 'number', default: 6, min: 0, step: 1, suffix: 'months', info: 'How long you expect to live there.' },
    { id: 'leaseLen', label: 'Lease length', type: 'number', default: 12, min: 1, step: 1, suffix: 'months', info: 'Term of the fixed lease.' },
    { id: 'feeMonths', label: 'Early break fee', type: 'number', default: 2, min: 0, step: 0.5, suffix: 'months of lease rent', info: 'Charged only if you leave before the lease ends. Enter 0 if none. Check your lease.' },
  ],
  outputs: [
    { id: 'diff', label: 'Month-to-month cheaper by (negative: lease cheaper)', format: 'currency', precision: 2, primary: true, info: 'Lease path cost minus month-to-month cost for your stay.' },
    { id: 'leaseCost', label: 'Lease path cost', format: 'currency', precision: 2, info: 'Rent for your stay plus any break fee.' },
    { id: 'm2mCost', label: 'Month-to-month cost', format: 'currency', precision: 2, info: 'Month-to-month rent × months you stay.' },
    { id: 'premium', label: 'Premium per month', format: 'currency', precision: 2, info: 'Month-to-month rent minus lease rent.' },
    { id: 'premiumPct', label: 'Premium as % of lease rent', format: 'percent', precision: 2, info: 'Premium ÷ lease rent.' },
    { id: 'breakEven', label: 'Break-even stay (months)', format: 'number', precision: 2, info: 'Lease rent × lease length ÷ month-to-month rent. Stay at least this long and the full lease is cheaper.' },
  ],
  compute: (v) => {
    const lr = num(v.leaseRent);
    const mr = num(v.m2mRent);
    const stay = num(v.stay);
    const len = num(v.leaseLen);
    const fm = num(v.feeMonths);
    if (lr === null || mr === null || stay === null || len === null || fm === null) return { diff: null };
    if (lr <= 0 || mr <= 0 || stay < 0 || len <= 0 || fm < 0) return { diff: null };
    const early = stay < len;
    const leaseCost = lr * stay + (early ? fm * lr : 0);
    const m2mCost = mr * stay;
    const diff = leaseCost - m2mCost;
    const premium = mr - lr;
    const premiumPct = premium / lr;
    const breakEven = (lr * len) / mr;
    const m2mWins = diff > 0;
    const fullLease = lr * len;
    const m2mFull = mr * len;
    const longer = stay > len ? ' Your stay is longer than the lease, so this assumes the same lease rent continues.' : '';
    return {
      diff,
      leaseCost,
      m2mCost,
      premium,
      premiumPct,
      breakEven,
      tone: diff === 0 ? 'ok' : m2mWins ? 'good' : 'warn',
      badge: stay > len ? 'Stay is longer than the lease' : diff === 0 ? 'Both cost the same' : m2mWins ? 'Month-to-month is cheaper' : 'The lease is cheaper',
      note: `Over ${stay} months the lease path costs ${money(leaseCost)} and month-to-month costs ${money(m2mCost)}, so ${diff === 0 ? 'they cost the same' : m2mWins ? `month-to-month is cheaper by ${money(diff)}` : `the lease is cheaper by ${money(-diff)}`}. The premium is ${money(premium)} a month. Stay ${breakEven.toFixed(2)} months or longer and the full lease (${money(fullLease)}) beats month-to-month (${money(m2mFull)} for ${len} months).${longer} Break fees and sublet rules vary by lease and state, so read yours.`,
      chart: {
        type: 'bar',
        title: `Cost over ${stay} months`,
        categories: ['Lease path', 'Month-to-month'],
        series: [{ name: 'Cost', values: [leaseCost, m2mCost] }],
        format: { format: 'currency', precision: 0 },
      },
      steps: [
        `Lease path = ${money(lr)} × ${stay}${early ? ` + ${fm} × ${money(lr)} break fee` : ' (no break fee)'} = ${money(leaseCost)}`,
        `Month-to-month = ${money(mr)} × ${stay} = ${money(m2mCost)}`,
        `Premium = ${money(mr)} - ${money(lr)} = ${money(premium)} a month (${(premiumPct * 100).toFixed(2)}% of lease rent)`,
        `Break-even stay = ${money(lr)} × ${len} ÷ ${money(mr)} = ${breakEven.toFixed(2)} months`,
      ],
    };
  },
  content: {
    formula: [
      'Lease path = lease rent × months stayed + (break fee months × lease rent, only if stay < lease length)',
      'Month-to-month = month-to-month rent × months stayed',
      'Premium = month-to-month rent - lease rent',
      'Break-even stay = lease rent × lease length ÷ month-to-month rent',
    ],
    body: [
      'Landlords often charge more for month-to-month rent than for a fixed lease, in return for your freedom to leave on short notice. This calculator prices both for the time you expect to stay, including any fee for breaking the lease early.',
      'Example: a 12-month lease at $1,800 versus $2,000 month-to-month, staying 6 months with a 2-month break fee. The lease path costs $14,400 (6 × $1,800 + 2 × $1,800) and month-to-month costs $12,000, so month-to-month is cheaper by $2,400. The premium is $200 a month, 11.11% of lease rent.',
      'The break-even stay is $1,800 × 12 ÷ $2,000 = 10.80 months. Stay that long or longer and the full lease ($21,600) is cheaper than 12 months of month-to-month ($24,000). Break fees, sublet rules and notice periods differ by lease and state, so check yours. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is month-to-month cheaper than a lease?', a: 'It depends on how long you stay. With the example ($1,800 lease, $2,000 month-to-month, 6 months, 2-month break fee) month-to-month is cheaper by $2,400. Stay 10.80 months or more and the lease wins.' },
      { q: 'How is the break-even stay calculated?', a: 'Lease rent × lease length ÷ month-to-month rent. In the example, $1,800 × 12 ÷ $2,000 = 10.80 months: the full lease ($21,600) costs less than 12 months of month-to-month ($24,000).' },
      { q: 'What is the month-to-month premium?', a: 'The monthly rent difference. In the example it is $200 a month, or 11.11% of the lease rent. This page does not claim what a typical premium is, so enter your own quotes.' },
      { q: 'What if I stay longer than the lease?', a: 'The page shows "stay is longer than the lease" and no break fee applies. It assumes the lease rent continues, which may not be true if the landlord raises it at renewal.' },
      { q: 'Do break fees and sublet rules matter?', a: 'Yes. They vary by lease and state, so read yours. You may be able to sublet or negotiate instead of paying a fee, which the calculator does not model.' },
    ],
    sources: [],
  },
  related: ['lease-break-cost', 'rent-increase-impact', 'renew-vs-move', 'sublet-rent-recovery'],
  examples: [
    // lease 6x1800 + 2x1800 = 14400; m2m 6x2000 = 12000; diff 2400; premium 200; pct 200/1800 = 0.1111; break-even 1800*12/2000 = 10.8
    { values: { leaseRent: 1800, m2mRent: 2000, stay: 6, leaseLen: 12, feeMonths: 2 }, expect: { leaseCost: 14400, m2mCost: 12000, diff: 2400, premium: 200, premiumPct: 200 / 1800, breakEven: 10.8 }, tolerance: 1e-6 },
    // stay 12 (no fee): lease 21600; m2m 24000; diff -2400
    { values: { leaseRent: 1800, m2mRent: 2000, stay: 12, leaseLen: 12, feeMonths: 2 }, expect: { leaseCost: 21600, m2mCost: 24000, diff: -2400 }, tolerance: 1e-6 },
  ],
});
