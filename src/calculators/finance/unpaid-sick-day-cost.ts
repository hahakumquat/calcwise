import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'unpaid-sick-day-cost',
  title: 'Unpaid Sick Day Cost Calculator',
  category: 'finance',
  description: 'Estimate how much pay you lose when sick days exceed your paid sick leave, before and after tax, and what share of a month\'s pay it is.',
  keywords: ['unpaid sick day cost', 'how much pay do i lose if i call in sick', 'sick day pay calculator', 'lost wages sick days', 'unpaid leave cost'],
  updated: '2026-12-04',
  inputs: [
    { id: 'rate', label: 'Hourly rate', type: 'number', prefix: '$', default: 22, min: 0, step: 0.5, info: 'Your gross pay per hour.' },
    { id: 'hoursDay', label: 'Hours per day', type: 'number', default: 8, min: 0.5, step: 0.5, suffix: 'hours', info: 'Hours you normally work in a day.' },
    { id: 'hoursWeek', label: 'Hours per week', type: 'number', default: 40, min: 1, step: 1, suffix: 'hours', info: 'Used to size a month of pay.' },
    { id: 'days', label: 'Sick days', type: 'number', default: 3, min: 0, step: 1, suffix: 'days', info: 'Working days you are off sick.' },
    { id: 'paidHours', label: 'Paid sick hours available', type: 'number', default: 16, min: 0, step: 1, suffix: 'hours', info: 'Paid sick leave you can use. Enter 0 if none.' },
    { id: 'tax', label: 'Effective tax rate', type: 'number', default: 15, min: 0, max: 60, step: 1, suffix: '%', info: 'Your rough overall tax rate, used for the take-home figure.' },
  ],
  outputs: [
    { id: 'takeHome', label: 'Take-home pay lost', format: 'currency', primary: true, info: 'Gross lost × (1 − tax rate).' },
    { id: 'gross', label: 'Gross pay lost', format: 'currency', info: 'Unpaid hours × hourly rate.' },
    { id: 'unpaid', label: 'Unpaid hours', format: 'number', precision: 2, suffix: 'hours', info: 'Hours needed minus paid sick hours, never below zero.' },
    { id: 'paid', label: 'Hours covered by paid leave', format: 'number', precision: 2, suffix: 'hours', info: 'The smaller of hours needed and paid hours available.' },
    { id: 'share', label: 'Share of a month\'s gross pay', format: 'percent', precision: 2, info: 'Gross lost ÷ (rate × hours per week × 52 ÷ 12).' },
  ],
  compute: (v) => {
    const r = num(v.rate), hd = num(v.hoursDay), hw = num(v.hoursWeek), d = num(v.days), p = num(v.paidHours), t = num(v.tax);
    if ([r, hd, hw, d, p, t].some((x) => x === null)) return { takeHome: null };
    if ((r as number) < 0 || (hd as number) <= 0 || (hw as number) <= 0 || (d as number) < 0 || (p as number) < 0 || (t as number) < 0 || (t as number) > 100) {
      return { takeHome: null, error: 'Enter positive hours and a rate, and a tax rate between 0 and 100.' };
    }
    const R = r as number, HD = hd as number, HW = hw as number, D = d as number, P = p as number, T = (t as number) / 100;
    const needed = D * HD;
    const paid = Math.min(P, needed);
    const unpaid = needed - paid;
    const gross = unpaid * R;
    const takeHome = gross * (1 - T);
    const monthly = R * HW * 52 / 12;
    const share = monthly > 0 ? gross / monthly : 0;
    return {
      takeHome,
      gross,
      unpaid,
      paid,
      share,
      tone: unpaid > 0 ? 'warn' : 'ok',
      badge: unpaid > 0 ? `$${fmt(takeHome)} less take-home` : 'Fully covered by paid sick leave',
      note: `${fmt(D, 0)} sick days is ${fmt(needed, 2)} hours. ${fmt(paid, 2)} are covered by paid leave and ${fmt(unpaid, 2)} are unpaid, costing $${fmt(gross)} before tax.`,
      chart: {
        type: 'bar' as const,
        title: 'Hours covered vs unpaid',
        categories: ['Paid leave', 'Unpaid'],
        series: [{ name: 'Hours', values: [paid, unpaid] }],
        format: { format: 'number' as const },
        highlight: 1,
      },
      steps: [
        `Hours needed = ${fmt(D, 0)} × ${fmt(HD, 2)} = ${fmt(needed, 2)}`,
        `Unpaid = ${fmt(needed, 2)} − ${fmt(paid, 2)} = ${fmt(unpaid, 2)} hours`,
        `Gross lost = ${fmt(unpaid, 2)} × $${fmt(R)} = $${fmt(gross)}; take-home = $${fmt(takeHome)}`,
      ],
    };
  },
  content: {
    formula: [
      'Hours needed = sick days × hours per day',
      'Unpaid hours = hours needed − min(paid hours available, hours needed)',
      'Gross lost = unpaid hours × hourly rate',
      'Take-home lost = gross lost × (1 − effective tax rate)',
    ],
    body: [
      'If your sick leave runs out, every extra day off comes straight out of your paycheck. This calculator shows how many of the hours are covered, how many are not, and what that costs you.',
      'The take-home figure uses a single effective tax rate you choose, so it is an estimate. Your real paycheck depends on your tax bracket, withholding and any benefits.',
      'Rules for paid sick leave differ by employer and location. Enter the hours you actually have. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much pay do 3 unpaid sick days cost at $22 an hour?', a: 'With 16 paid hours available, 24 hours are needed, so 8 are unpaid: $176.00 before tax and $149.60 at a 15% effective rate.' },
      { q: 'What share of a month is that?', a: 'A month of pay at $22 and 40 hours a week is $3,813.33 gross, so $176.00 is 4.62%.' },
      { q: 'What if I have no paid sick leave?', a: 'Enter 0 paid hours. All 24 hours are unpaid: $528.00 gross at $22 an hour.' },
      { q: 'Is the take-home number exact?', a: 'No. It applies one flat effective tax rate to the lost gross pay, so treat it as an estimate.' },
    ],
  },
  related: ['pto-calculator', 'pto-payout-value', 'take-home-pay', 'salary-to-hourly'],
  examples: [
    // needed 24; paid 16; unpaid 8; gross 176; takeHome 149.6; monthly 22*40*52/12=3813.3333; share 0.046154
    { values: { rate: 22, hoursDay: 8, hoursWeek: 40, days: 3, paidHours: 16, tax: 15 }, expect: { unpaid: 8, paid: 16, gross: 176, takeHome: 149.6, share: 0.046154 }, tolerance: 1e-3 },
  ],
});
