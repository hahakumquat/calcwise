import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { growthCharts, monthIdx, yr } from '../../lib/helpers/finance';
import { money, MONTH_S, pct, toYears } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'cd',
  title: 'CD Calculator',
  category: 'finance',
  description: 'Calculate a certificate of deposit\'s maturity value, interest earned and APY.',
  keywords: ['certificate of deposit', 'CD rates', 'CD interest', 'APY', 'maturity value', 'CD ladder'],
  inputs: [
    { id: 'deposit', label: 'Deposit', type: 'number', prefix: '$', default: 10000, min: 0, step: 500, info: 'The amount you put into the CD at opening.' },
    { id: 'rate', label: 'Rate', type: 'number', suffix: '%', default: 4.25, min: 0, step: 0.05, info: 'The rate the bank quotes. Most CDs are advertised by APY.' },
    {
      id: 'rateType',
      info: 'APY already includes compounding. Pick \'Interest rate\' if the bank quotes a nominal rate plus a compounding schedule.',
      label: 'Rate is quoted as',
      type: 'select',
      segmented: true,
      default: 'apy',
      options: [
        { value: 'apy', label: 'APY' },
        { value: 'apr', label: 'Interest rate' },
      ],
    },
    {
      id: 'compounding',
      info: 'How often the bank adds interest. Daily is most common for CDs.',
      label: 'Compounding',
      type: 'select',
      default: '365',
      showWhen: { input: 'rateType', is: 'apr' },
      options: [
        { value: '365', label: 'Daily' },
        { value: '12', label: 'Monthly' },
        { value: '4', label: 'Quarterly' },
        { value: '2', label: 'Semiannually' },
        { value: '1', label: 'Annually' },
      ],
    },
    { id: 'term', label: 'Term', type: 'number', unit: 'time', units: ['mo', 'yr'], defaultUnit: 'mo', default: 12, min: 0, info: 'How long the money is locked in, e.g. 6, 12 or 60 months.' },
    { id: 'taxRate', label: 'Your tax rate on interest', type: 'number', suffix: '%', default: 24, min: 0, max: 100, step: 1, optional: true, info: 'Your marginal tax rate on interest income. Set 0 for a CD held in an IRA. Simplification: tax is applied to the total interest, not year by year.' },
    { id: 'inflation', label: 'Expected inflation', type: 'number', suffix: '%', default: 3, step: 0.1, optional: true, info: 'Expected yearly inflation, used to turn the after-tax yield into a real (purchasing-power) yield.' },
  ],
  outputs: [
    { id: 'maturity', label: 'Value at maturity', format: 'currency', primary: true, info: 'What the CD will be worth when the term ends, with all interest added.' },
    { id: 'interest', label: 'Interest earned', format: 'currency', info: 'Total interest earned over the term.' },
    { id: 'apy', label: 'APY', format: 'percent', precision: 3, info: 'The yearly yield including compounding — the figure to compare across banks.' },
    { id: 'afterTaxInterest', label: 'Interest after tax', format: 'currency', info: 'Interest earned minus tax at your rate, with tax applied to the total interest (a simplification).' },
    { id: 'afterTaxApy', label: 'After-tax APY', format: 'percent', precision: 3, info: 'The yearly yield you keep after tax.' },
    { id: 'realYield', label: 'Real yield after tax and inflation', format: 'percent', precision: 3, info: '(1 + after-tax APY) ÷ (1 + inflation) − 1. Below zero means your purchasing power shrinks.' },
  ],
  compute: (v) => {
    const P = num(v.deposit);
    const rate = num(v.rate);
    const termS = num(v.term);
    if (P === null || rate === null || termS === null || P < 0 || rate < 0 || termS <= 0) return { maturity: null };
    const t = toYears(termS);
    const k = Number(v.compounding) || 365;
    const apy = v.rateType === 'apr' ? (1 + rate / 100 / k) ** k - 1 : rate / 100;
    const maturity = P * (1 + apy) ** t;
    const idx = monthIdx(Math.max(1, Math.round(t * 12)));
    const interest = maturity - P;
    const tax = (num(v.taxRate) ?? 0) / 100;
    const infl = (num(v.inflation) ?? 0) / 100;
    const afterTaxInterest = interest * (1 - tax);
    const afterTaxApy = P > 0 ? ((P + afterTaxInterest) / P) ** (1 / t) - 1 : null;
    const realYield = afterTaxApy !== null ? (1 + afterTaxApy) / (1 + infl) - 1 : null;
    return {
      maturity,
      interest,
      apy,
      afterTaxInterest,
      afterTaxApy,
      realYield,
      chart: growthCharts(idx.map(yr), idx.map(() => P), idx.map((m) => P * (1 + apy) ** (m / 12)), 'Deposit', 'Interest'),
      steps: [
        v.rateType === 'apr' ? `APY = (1 + ${rate}% ÷ ${k})^${k} − 1 = ${pct(apy, 4)}` : `APY = ${rate}%`,
        `Maturity = ${money(P)} × (1 + ${pct(apy, 4)})^${+t.toFixed(4)} years = ${money(maturity)}`,
        `After tax: ${money(interest)} × (1 − ${+(tax * 100).toFixed(2)}%) = ${money(afterTaxInterest)}${afterTaxApy !== null ? `; after-tax APY ${pct(afterTaxApy, 3)}` : ''}${realYield !== null ? `; real yield at ${+(infl * 100).toFixed(2)}% inflation ${pct(realYield, 3)}` : ''}`,
      ],
      note: `Interest of ${money(maturity - P)} is taxable as ordinary income in the year it is credited, unless the CD is in an IRA.`,
    };
  },
  content: {
    formula: ['Maturity = deposit × (1 + APY)^years', 'APY = (1 + r/k)^k − 1 when the bank quotes a rate r compounded k times a year'],
    body: [
      'A certificate of deposit pays a fixed rate for a fixed term in exchange for leaving your money untouched. Most banks advertise CDs by their annual percentage yield (APY), which already includes compounding, so the maturity value is simply the deposit grown at the APY for the length of the term.',
      'If your bank instead quotes an interest rate and a compounding schedule, choose "Interest rate" and the calculator converts it to APY. Daily compounding is the most common, and gives a slightly higher APY than the quoted rate — 4.00% compounded daily is a 4.081% APY.',
      'Withdrawing before maturity usually triggers an early-withdrawal penalty, often several months of interest. A CD ladder — splitting money across CDs that mature at different times — keeps some cash available every few months while still earning CD rates.',
      'Worked example with the default inputs: $10,000 at a 4.25% APY for 12 months. The maturity value is 10,000 × 1.0425 = $10,425.00, so the interest is $425.00. At a 24% tax rate you keep $323.00 of it, which is an after-tax APY of 3.23%. With 3% inflation the real yield is 1.0323 ÷ 1.03 − 1 = 0.22%, so your purchasing power barely grows. Over 5 years at the same APY, $10,000 becomes 10,000 × 1.0425^5 = $12,313.47.',
      'Next step: to compare a CD with other ways to grow savings, use the compound interest calculator. To see what inflation does to the result, use the inflation calculator, and to plan toward a target amount, use the savings goal calculator.',
    ],
    faq: [
      { q: 'What do the default inputs give?', a: 'A $10,000 CD at 4.25% APY for 12 months matures at $10,425.00, with $425.00 of interest. After 24% tax you keep $323.00, an after-tax APY of 3.23%, and at 3% inflation the real yield is about 0.22%.' },
      { q: 'How much does a 5-year CD earn at 4.25% APY?', a: '$10,000 grows to $12,313.47 in 5 years, which is $2,313.47 of interest, because it compounds as 10,000 × 1.0425^5. A 6-month CD at the same APY earns $210.29. In practice longer CDs often pay a different rate, so enter the rate each bank actually quotes for that term.' },
      { q: 'Are CDs safe?', a: 'CDs at FDIC-insured banks (or NCUA-insured credit unions) are protected up to $250,000 per depositor, per institution, per ownership category.' },
      { q: 'Is CD interest taxed each year?', a: 'Yes, in a regular account interest is taxed as ordinary income in the year it is credited, even if you cannot withdraw it until maturity (banks send a 1099-INT). This calculator simplifies by taxing the total interest once. In an IRA the tax is deferred or avoided, so set the tax rate to 0. For example, 10,000 at 4.25% APY for 12 months earns 425.00; at 24% tax you keep 323.00, an after-tax APY of 3.23%.' },
      { q: 'Can a CD lose to inflation?', a: 'Yes. If the after-tax yield is below inflation, your purchasing power falls even though the balance grows. At 3% inflation, a 4.25% APY taxed at 24% is an after-tax 3.23%, a real yield of only about 0.22%; at 4% inflation it would be negative.' },
      { q: 'Is a CD better than a high-yield savings account?', a: 'A CD locks in the rate, which helps when rates may fall, but ties up the money. A savings account lets you withdraw any time but its rate can change. Compare the APYs and how soon you might need the cash.' },
    ],
  },
  related: ['compound-interest', 'savings-goal', 'simple-interest', 'inflation'],
  examples: [
    { values: { deposit: 10000, rate: 4.5, rateType: 'apy', compounding: '365', term: 12 * MONTH_S }, expect: { maturity: 10450, interest: 450, apy: 0.045 } },
    { values: { deposit: 1000, rate: 12, rateType: 'apr', compounding: '12', term: 24 * MONTH_S }, expect: { apy: 0.12682503, maturity: 1269.73464853 } },
    // after-tax: interest 425, tax 24% = 102, keep 323 -> 3.23%; real = 1.0323 / 1.03 - 1
    { values: { deposit: 10000, rate: 4.25, rateType: 'apy', compounding: '365', term: 12 * MONTH_S, taxRate: 24, inflation: 3 }, expect: { interest: 425, afterTaxInterest: 323, afterTaxApy: 0.0323, realYield: 0.0022330097 } },
    // 20,000 at 5%, 24 months: 22,050; interest 2,050; keep 78% = 1,599; (21599/20000)^0.5 - 1
    { values: { deposit: 20000, rate: 5, rateType: 'apy', compounding: '365', term: 24 * MONTH_S, taxRate: 22, inflation: 3 }, expect: { maturity: 22050, interest: 2050, afterTaxInterest: 1599, afterTaxApy: 0.039206 } },
    // 10,000 at 4.25% APY for 60 months: 1.0425^5 = 1.2313466; maturity 12,313.47, interest 2,313.47
    { values: { deposit: 10000, rate: 4.25, rateType: 'apy', compounding: '365', term: 60 * MONTH_S }, expect: { maturity: 12313.47, interest: 2313.47, apy: 0.0425 }, tolerance: 0.01 },
    // 4% quoted, compounded daily: (1 + 0.04/365)^365 - 1 = 4.0808%; 10,000 x 1.040808 = 10,408.08 after a year
    { values: { deposit: 10000, rate: 4, rateType: 'apr', compounding: '365', term: 12 * MONTH_S, taxRate: 0, inflation: 0 }, expect: { apy: 0.040808, maturity: 10408.08, interest: 408.08 }, tolerance: 0.0001 },
  ],
});
