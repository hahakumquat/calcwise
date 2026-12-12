import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'summer-camp-budget',
  title: 'Summer Camp Budget Calculator',
  category: 'finance',
  description: 'Budget summer camp for your kids: weekly fees, sibling discount, extended care and registration, plus the dependent-care FSA saving and a monthly target.',
  keywords: ['summer camp budget', 'how much does summer camp cost', 'summer camp cost calculator', 'day camp budget', 'camp fsa savings'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'kids', label: 'Kids going to camp', type: 'number', default: 2, min: 1, max: 8, step: 1, info: 'The first child pays the full fee. Each other child gets the sibling discount.' },
    { id: 'weeks', label: 'Weeks of camp per child', type: 'number', default: 6, min: 1, max: 14, step: 1, info: 'Weeks each child attends over the summer.' },
    { id: 'fee', label: 'Weekly camp fee per child', type: 'number', prefix: '$', default: 320, min: 0, step: 10, info: 'The full weekly price before any discount.' },
    { id: 'discount', label: 'Sibling discount', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 1, info: 'Percent off the weekly fee for every child after the first. Set this to what your camp offers.' },
    { id: 'care', label: 'Extended care per week per child', type: 'number', prefix: '$', default: 60, min: 0, step: 5, info: 'Before and after care, charged every week for every child.' },
    { id: 'reg', label: 'Registration fee per child', type: 'number', prefix: '$', default: 50, min: 0, step: 5, info: 'One-off sign-up fee for each child.' },
    { id: 'limit', label: 'Dependent-care FSA limit', type: 'number', prefix: '$', default: 5000, min: 0, step: 250, info: 'What you can put in your dependent-care FSA. Check your own plan.' },
    { id: 'rate', label: 'Your tax rate', type: 'number', suffix: '%', default: 25, min: 0, max: 60, step: 1, info: 'Combined marginal rate used to value the FSA saving.' },
  ],
  outputs: [
    { id: 'total', label: 'Total camp cost', format: 'currency', precision: 2, primary: true, info: 'Fees plus extended care and registration.' },
    { id: 'net', label: 'Cost after FSA saving', format: 'currency', precision: 2, info: 'Total minus the tax saving from the FSA.' },
    { id: 'saving', label: 'FSA tax saving', format: 'currency', precision: 2, info: 'The smaller of the total and the FSA limit, times your tax rate.' },
    { id: 'monthly', label: 'To set aside per month for 3 months', format: 'currency', precision: 2, info: 'Total divided by 3 months until registration.' },
    { id: 'fees', label: 'Camp fees', format: 'currency', precision: 2, info: 'Weekly fees after the sibling discount.' },
    { id: 'extras', label: 'Extended care and registration', format: 'currency', precision: 2, info: 'Kids x (weeks x extended care + registration).' },
  ],
  compute: (v) => {
    const kids = num(v.kids);
    const weeks = num(v.weeks);
    const fee = num(v.fee);
    const discount = num(v.discount);
    const care = num(v.care);
    const reg = num(v.reg);
    const limit = num(v.limit);
    const rate = num(v.rate);
    if ([kids, weeks, fee, discount, care, reg, limit, rate].some((x) => x === null)) return { total: null };
    const [k, w, f, d, c, r, l, t] = [kids!, weeks!, fee!, discount!, care!, reg!, limit!, rate!];
    if (k < 1 || w < 0 || f < 0 || c < 0 || r < 0 || l < 0 || d < 0 || d > 100 || t < 0 || t > 100) return { total: null };
    const first = w * f;
    const others = (k - 1) * first * (1 - d / 100);
    const fees = first + others;
    const extras = k * (w * c + r);
    const total = fees + extras;
    const saving = Math.min(total, l) * (t / 100);
    const net = total - saving;
    const monthly = total / 3;
    return {
      total,
      net,
      saving,
      monthly,
      fees,
      extras,
      tone: saving > 0 ? 'good' : 'ok',
      badge: `${money(monthly)} a month for 3 months`,
      note: `Fees come to ${money(fees)} and extended care and registration to ${money(extras)}, a total of ${money(total)}. If the FSA covers up to ${money(l)} at ${fmt(t, 1)}%, you save about ${money(saving)}, so camp nets out at ${money(net)}. Whether your camp and plan qualify is for you to check.`,
      chart: {
        type: 'bar' as const,
        title: 'Where the camp money goes',
        categories: ['Camp fees', 'Extended care', 'Registration', 'FSA saving'],
        series: [{ name: 'Amount', values: [+fees.toFixed(2), +(k * w * c).toFixed(2), +(k * r).toFixed(2), +saving.toFixed(2)] }],
        format: { format: 'currency' as const },
        highlight: 0,
      },
      steps: [
        `Fees = ${fmt(w)} x ${money(f)} = ${money(first)} for child 1, plus ${fmt(k - 1)} other child(ren) at ${fmt(100 - d, 1)}% = ${money(others)}; fees ${money(fees)}`,
        `Extras = ${fmt(k)} x (${fmt(w)} x ${money(c)} + ${money(r)}) = ${money(extras)}; total = ${money(total)}`,
        `FSA saving = min(${money(total)}, ${money(l)}) x ${fmt(t, 1)}% = ${money(saving)}; net = ${money(net)}`,
        `Per month for 3 months = ${money(total)} / 3 = ${money(monthly)}`,
      ],
    };
  },
  content: {
    formula: [
      'Child 1 fee = weeks x weekly fee',
      'Each other child = child 1 fee x (1 - sibling discount)',
      'Extras = kids x (weeks x extended care + registration)',
      'Total = fees + extras',
      'FSA saving = min(total, FSA limit) x tax rate; net = total - saving',
      'Per month = total / 3',
    ],
    body: [
      'Summer camp is paid in a lump over a few months, and sign-ups often open in January or February. This calculator adds up weekly fees, a sibling discount, extended care and registration, then shows how much a dependent-care FSA could save and what to set aside each month.',
      'Example: two kids for 6 weeks at $320 a week. Child 1 is $1,920 and child 2, with a 10% sibling discount, is $1,728. Extended care at $60 a week is $720 and registration at $50 each is $100, so extras are $820 and the total is $4,468. With a $5,000 FSA limit and a 25% tax rate the saving is $1,117, leaving $3,351. Saving over 3 months is $1,489.33 a month.',
      'The sibling discount, FSA limit and tax rate are your own inputs, so check them against your camp and plan. Whether camp costs qualify for the FSA depends on your plan and the camp, and overnight camps usually do not. This is not tax advice. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much does summer camp cost?', a: 'It depends on your inputs. For two kids at 6 weeks, $320 a week, a 10% sibling discount, $60 a week of extended care and $50 registration each, the total is $4,468.' },
      { q: 'How is the sibling discount applied?', a: 'Child 1 pays the full fee. Every other child pays the fee times (1 - discount). In the example, child 2 pays $1,728 instead of $1,920.' },
      { q: 'How much could a dependent-care FSA save?', a: 'The smaller of your total and the FSA limit, times your tax rate. In the example that is $4,468 x 25% = $1,117, so camp nets out at $3,351.' },
      { q: 'Does camp qualify for the FSA?', a: 'Day camp often can, but overnight camp usually cannot, and your plan sets the rules. Check with your plan administrator before relying on the saving.' },
      { q: 'How much should I save each month?', a: 'The calculator divides the total by 3 months until registration. For $4,468 that is $1,489.33 a month.' },
    ],
    sources: [
      { label: 'IRS: Child and Dependent Care Credit', url: 'https://www.irs.gov/taxtopics/tc602' },
    ],
  },
  related: ['dependent-care-fsa', 'child-dependent-care-credit', 'school-break-childcare', 'childcare-vs-work'],
  examples: [
    // child1 6*320=1920; child2 1920*0.9=1728; fees 3648; extras 2*(6*60+50)=820; total 4468; saving min(4468,5000)*.25=1117; net 3351; monthly 4468/3=1489.3333
    { values: { kids: 2, weeks: 6, fee: 320, discount: 10, care: 60, reg: 50, limit: 5000, rate: 25 }, expect: { total: 4468, net: 3351, saving: 1117, monthly: 1489.3333, fees: 3648, extras: 820 }, tolerance: 0.001 },
  ],
});
