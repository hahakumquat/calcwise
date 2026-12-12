import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'contract-early-termination-breakeven',
  title: 'Early Termination Fee Break-Even Calculator',
  category: 'finance',
  description: 'Is it worth paying the early termination fee? Compare riding out your contract with cancelling now and switching, and see how fast the fee pays back.',
  keywords: ['early termination fee worth it', 'cancel contract early cost', 'ride out contract or cancel', 'etf break-even calculator', 'cancellation fee calculator'],
  updated: '2026-12-12',
  inputs: [
    { id: 'months', label: 'Months left on contract', type: 'number', default: 14, min: 1, step: 1, info: 'Full months remaining until the contract ends.' },
    { id: 'bill', label: 'Current monthly bill', type: 'number', prefix: '$', default: 80, min: 0, step: 1, info: 'What you pay each month on the current contract.' },
    { id: 'fee', label: 'Early termination fee', type: 'number', prefix: '$', default: 200, min: 0, step: 5, info: 'The one-time fee to cancel today, from your contract or provider.' },
    { id: 'replacement', label: 'Replacement monthly bill', type: 'number', prefix: '$', default: 55, min: 0, step: 1, info: 'What the new deal would cost per month. Use 0 if you would simply quit the service.' },
  ],
  outputs: [
    { id: 'saves', label: 'Saved by cancelling now', format: 'currency', primary: true, info: 'Ride-out cost minus cancel-now cost. Negative means riding it out is cheaper.' },
    { id: 'rideOut', label: 'Cost to ride out', format: 'currency', info: 'Months left × current bill.' },
    { id: 'cancelNow', label: 'Cost to cancel now', format: 'currency', info: 'Fee + months left × replacement bill.' },
    { id: 'breakevenPrice', label: 'Break-even replacement price', format: 'currency', info: '(Months × current bill − fee) ÷ months. A replacement above this loses money.' },
    { id: 'payback', label: 'Fee pays back in', format: 'number', precision: 1, suffix: 'months', info: 'Fee ÷ (current bill − replacement). Only defined when the replacement is cheaper.' },
  ],
  compute: (v) => {
    const vals = [num(v.months), num(v.bill), num(v.fee), num(v.replacement)];
    if (vals.some((x) => x === null)) return { saves: null, note: 'Enter all four values.' };
    const [m, b, f, r] = vals as number[];
    if (m < 1 || [b, f, r].some((x) => x < 0)) return { saves: null, error: 'Months must be at least 1 and money values cannot be negative.' };
    const rideOut = m * b;
    const cancelNow = f + m * r;
    const saves = rideOut - cancelNow;
    const be = (m * b - f) / m;
    const monthly = b - r;
    const payback = monthly > 0 ? f / monthly : null;
    const x = Array.from({ length: Math.min(Math.ceil(m), 60) + 1 }, (_, i) => i);
    return {
      saves, rideOut, cancelNow,
      breakevenPrice: be,
      payback,
      tone: saves > 0 ? 'good' : saves === 0 ? 'ok' : 'warn',
      badge: saves > 0 ? 'Cancelling is cheaper' : saves === 0 ? 'Dead even' : 'Ride it out',
      chart: {
        type: 'line' as const,
        title: 'Total paid over the months left',
        x,
        xLabel: 'Months',
        yFormat: { format: 'currency' as const },
        series: [
          { name: 'Ride it out', values: x.map((i) => b * i) },
          { name: 'Cancel now', values: x.map((i) => f + r * i) },
        ],
      },
      steps: [
        `Ride out = ${fmt(m, 0)} × $${fmt(b)} = $${fmt(rideOut)}`,
        `Cancel now = $${fmt(f)} + ${fmt(m, 0)} × $${fmt(r)} = $${fmt(cancelNow)}`,
        `Saved = $${fmt(rideOut)} − $${fmt(cancelNow)} = $${fmt(saves)}`,
        `Break-even replacement = ($${fmt(rideOut)} − $${fmt(f)}) ÷ ${fmt(m, 0)} = $${fmt(be)}`,
      ],
      note: payback === null
        ? 'The replacement is not cheaper than your current bill, so the fee never pays back.'
        : payback < m
          ? `The fee pays back in ${fmt(payback, 1)} months, before the ${fmt(m, 0)} months left run out.`
          : `The fee takes ${fmt(payback, 1)} months to pay back, longer than the ${fmt(m, 0)} months left.`,
    };
  },
  content: {
    formula: [
      'Ride out = months left × current bill',
      'Cancel now = early termination fee + months left × replacement bill',
      'Break-even replacement price = (months × current bill − fee) ÷ months',
      'Payback months = fee ÷ (current bill − replacement bill)',
    ],
    body: [
      'Paying an early termination fee feels bad, but it is only worth avoiding if riding out the contract costs less overall. This calculator compares the two paths in plain dollars.',
      'The break-even replacement price is the most the new deal can cost per month before cancelling stops making sense. If you plan to quit the service, enter 0 as the replacement bill.',
      'It ignores taxes, equipment returns, promotional credits, a new deal\'s own fees and any price rise later. Check your contract for fees that stack on top of the termination fee.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Is it worth paying the early termination fee?', a: 'With 14 months left at $80, a $200 fee and a $55 replacement, riding out costs $1,120 and cancelling costs $200 + 14 × $55 = $970. Cancelling saves $150.' },
      { q: 'What is the break-even replacement price?', a: '($1,120 − $200) ÷ 14 = $65.71 a month. A replacement above that costs more than riding out the contract.' },
      { q: 'How long until the fee pays back?', a: '$200 ÷ ($80 − $55) = 8.0 months, which is under the 14 months left, so cancelling wins.' },
      { q: 'What if I just quit the service?', a: 'Enter 0 as the replacement bill. Cancelling then costs only the fee.' },
    ],
  },
  related: ['annual-vs-monthly-plan', 'subscription-cost', 'cost-per-use', 'lease-break-cost'],
  examples: [
    // ride out 14*80=1120; cancel 200+14*55=970; saves 150; (1120-200)/14=65.7142857; 200/25=8
    { values: { months: 14, bill: 80, fee: 200, replacement: 55 }, expect: { saves: 150, rideOut: 1120, cancelNow: 970, breakevenPrice: 920 / 14, payback: 8 }, tolerance: 1e-6 },
    // quit: ride out 6*50=300; cancel 100+0=100; saves 200; (300-100)/6=33.3333; 100/50=2
    { values: { months: 6, bill: 50, fee: 100, replacement: 0 }, expect: { saves: 200, rideOut: 300, cancelNow: 100, breakevenPrice: 200 / 6, payback: 2 }, tolerance: 1e-6 },
  ],
});
