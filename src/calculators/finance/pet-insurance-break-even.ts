import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (n: number) => (n < 0 ? '-$' : '$') + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'pet-insurance-break-even',
  title: 'Pet Insurance Break-Even Calculator',
  category: 'finance',
  description: 'Is pet insurance worth it? Enter your quote and expected vet bills to see the net benefit for the year and the bills at which the plan breaks even.',
  keywords: ['pet insurance break even', 'is pet insurance worth it', 'pet insurance calculator', 'pet insurance cost vs benefit', 'dog insurance worth it', 'cat insurance worth it'],
  updated: '2026-11-28',
  inputs: [
    { id: 'monthly', label: 'Monthly premium', type: 'number', prefix: '$', default: 55, min: 0, step: 1, info: 'The monthly price from your own quote. Nothing is looked up for you.' },
    { id: 'deductible', label: 'Annual deductible', type: 'number', prefix: '$', default: 250, min: 0, step: 25, info: 'What you pay in covered bills each year before reimbursement starts.' },
    { id: 'pct', label: 'Reimbursement percent', type: 'number', suffix: '%', default: 80, min: 1, max: 100, step: 5, info: 'The share of covered bills above the deductible that the plan pays.' },
    { id: 'limit', label: 'Annual limit', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'The most the plan pays in a year, from your policy.' },
    { id: 'bills', label: 'Expected covered vet bills for the year', type: 'number', prefix: '$', default: 1800, min: 0, step: 100, info: 'Your own guess at the covered bills in one year. Try a quiet year and a bad year.' },
  ],
  outputs: [
    { id: 'net', label: 'Net benefit for the year', format: 'currency', primary: true, info: 'Amount reimbursed minus the year of premiums. Negative means you pay more in premiums than you get back.' },
    { id: 'reimbursed', label: 'Reimbursed', format: 'currency', info: 'Smaller of the annual limit and (bills − deductible) × reimbursement percent.' },
    { id: 'premiumYear', label: 'Premiums per year', format: 'currency', info: 'Monthly premium × 12.' },
    { id: 'breakEven', label: 'Break-even covered bills', format: 'currency', info: 'Deductible + yearly premium ÷ reimbursement percent. At this bill total the reimbursement equals the premiums.' },
  ],
  compute: (v) => {
    const monthly = num(v.monthly);
    const ded = num(v.deductible);
    const pctRaw = num(v.pct);
    const limit = num(v.limit);
    const bills = num(v.bills);
    if (monthly === null || ded === null || pctRaw === null || limit === null || bills === null) return { net: null };
    if (monthly < 0 || ded < 0 || limit < 0 || bills < 0) return { net: null, error: 'Money amounts cannot be negative.' };
    if (pctRaw < 1 || pctRaw > 100) return { net: null, error: 'Reimbursement must be between 1% and 100%.' };
    const pct = pctRaw / 100;
    const premiumYear = monthly * 12;
    const uncapped = Math.max(0, bills - ded) * pct;
    const reimbursed = Math.min(limit, uncapped);
    const net = reimbursed - premiumYear;
    const reachable = premiumYear <= limit;
    const breakEven = reachable ? ded + premiumYear / pct : null;
    const worth = net >= 0;
    return {
      net, reimbursed, premiumYear, breakEven,
      tone: worth ? 'good' : 'warn',
      badge: worth ? `On these bills, you come out ${usd(net)} ahead` : `On these bills, premiums cost ${usd(-net)} more than you get back`,
      note: 'Insurance protects against rare big bills, so a negative expected net is not the whole story. Exclusions, waiting periods and pre-existing conditions vary, so check the policy.',
      chart: {
        type: 'bar',
        title: 'Premiums vs reimbursement',
        categories: ['Premiums per year', 'Reimbursed'],
        series: [{ name: 'Dollars', values: [premiumYear, reimbursed] }],
        format: { format: 'currency' },
      },
      steps: [
        `Premiums per year: ${usd(monthly)} × 12 = ${usd(premiumYear)}`,
        `Covered after deductible: ${usd(bills)} − ${usd(ded)} = ${usd(Math.max(0, bills - ded))}`,
        `Reimbursed: ${usd(Math.max(0, bills - ded))} × ${pctRaw}% = ${usd(uncapped)}${uncapped > limit ? `, capped at the ${usd(limit)} limit` : ''}`,
        `Net: ${usd(reimbursed)} − ${usd(premiumYear)} = ${usd(net)}`,
        reachable
          ? `Break-even bills: ${usd(ded)} + ${usd(premiumYear)} ÷ ${pctRaw}% = ${usd(breakEven as number)}`
          : `Break-even: the yearly premiums (${usd(premiumYear)}) are more than the annual limit (${usd(limit)}), so the plan can never pay back its premiums in a year.`,
      ],
    };
  },
  content: {
    formula: [
      'Premiums per year = monthly premium × 12',
      'Reimbursed = smaller of (annual limit, (bills − deductible) × reimbursement %)',
      'Net benefit = reimbursed − premiums per year',
      'Break-even bills = deductible + premiums per year ÷ reimbursement %',
    ],
    body: [
      'Pet insurance is a trade: a steady monthly premium in return for help with vet bills. In a year with small bills you will probably pay more in premiums than you get back. In a year with a big bill, the plan can pay back many times its cost.',
      'Enter the numbers from your own quote: premium, deductible, reimbursement percent and annual limit. Nothing is looked up for you. Then enter the covered vet bills you expect for the year, and the calculator shows your net benefit and the break-even bill total.',
      'With a $55 monthly premium, a $250 deductible, 80% reimbursement and $1,800 of bills, premiums are $660. The plan pays (1,800 − 250) × 0.8 = $1,240, so you come out $580 ahead. Break-even is 250 + 660 ÷ 0.8 = $1,075 in covered bills. At only $600 of bills the plan pays $280 and you are $380 behind. At $15,000 of bills the plan would pay $11,800 but is capped at $10,000, for a net of $9,340.',
      'A negative result in a quiet year is not a reason to skip cover by itself. Insurance exists for the rare large bill, so think about whether you could pay one from savings. See the emergency fund calculator for that side of the choice.',
    ],
    faq: [
      { q: 'How do you calculate the pet insurance break-even?', a: 'Break-even bills = deductible + yearly premiums ÷ reimbursement percent. With a $250 deductible, $660 of premiums and 80% reimbursement that is 250 + 660 ÷ 0.8 = $1,075 of covered bills.' },
      { q: 'What is the result in the example?', a: 'At $55 a month, a $250 deductible, 80% reimbursement, a $10,000 limit and $1,800 of bills, premiums are $660 and the plan reimburses $1,240. The net is +$580.' },
      { q: 'What happens if bills are small?', a: 'You pay more in premiums than you get back. With $600 of bills the plan pays (600 − 250) × 0.8 = $280 against $660 of premiums, a net of -$380.' },
      { q: 'What does the annual limit do?', a: 'It caps the reimbursement. With $15,000 of bills the uncapped payout is $11,800, but a $10,000 limit holds it to $10,000, so the net is $9,340.' },
      { q: 'What does this leave out?', a: 'Exclusions, waiting periods, pre-existing conditions, premium increases as your pet ages, and per-condition limits. The figures are only as good as the quote you enter, so check the policy.' },
    ],
    sources: [],
  },
  related: ['pet-lifetime-cost', 'emergency-fund', 'extended-warranty-worth-it', 'life-insurance-dime'],
  examples: [
    // premium 660; (1800-250)*0.8=1240; net 580; breakEven 250+660/0.8=1075
    { values: { monthly: 55, deductible: 250, pct: 80, limit: 10000, bills: 1800 }, expect: { premiumYear: 660, reimbursed: 1240, net: 580, breakEven: 1075 }, tolerance: 0.001 },
    // (600-250)*0.8=280; net -380
    { values: { monthly: 55, deductible: 250, pct: 80, limit: 10000, bills: 600 }, expect: { reimbursed: 280, net: -380 }, tolerance: 0.001 },
    // 14750*0.8=11800 capped 10000; net 9340
    { values: { monthly: 55, deductible: 250, pct: 80, limit: 10000, bills: 15000 }, expect: { reimbursed: 10000, net: 9340 }, tolerance: 0.001 },
  ],
});
