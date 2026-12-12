import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money, pct } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'long-term-care-cost-plan',
  title: 'Long-Term Care Cost Calculator: What to Save',
  category: 'finance',
  description: 'Project what long-term care could cost when it starts, compare it with your savings after growth, and see the monthly saving that closes the gap.',
  keywords: ['long term care cost calculator', 'long term care savings calculator', 'how much will long term care cost', 'nursing home cost planning', 'long term care planning', 'care cost inflation'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'cost', label: "Yearly care cost in today's money", type: 'number', prefix: '$', default: 108000, min: 0, step: 1000, info: 'Your own figure. Check local quotes for the kind of care you have in mind; this is not a market average.' },
    { id: 'wait', label: 'Years until care starts', type: 'number', suffix: 'years', default: 20, min: 0, max: 60, step: 1, info: 'Whole years from now. Use 0 if care starts now.' },
    { id: 'years', label: 'Years of care', type: 'number', suffix: 'years', default: 3, min: 1, max: 30, step: 1, info: 'How many years of care you want to plan for. Each year is paid at the start of the year.' },
    { id: 'infl', label: 'Care cost inflation', type: 'number', suffix: '%', default: 4, min: 0, max: 20, step: 0.1, info: 'Your own assumption for how fast care costs rise each year.' },
    { id: 'ret', label: 'Savings return', type: 'number', suffix: '%', default: 5, min: 0, max: 20, step: 0.1, info: 'Your own assumption for the yearly return on money set aside, before tax.' },
    { id: 'saved', label: 'Savings set aside now', type: 'number', prefix: '$', default: 50000, min: 0, step: 1000, optional: true, placeholder: '0', info: 'Money you have already earmarked for care.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Monthly saving needed', format: 'currency', primary: true, info: 'Level monthly saving, earning your return, that covers the shortfall by the time care starts. If care starts now, this is the lump sum needed today.' },
    { id: 'shortfall', label: 'Shortfall at care start', format: 'currency', info: 'Value of the care costs at the start date minus your grown savings, never below zero.' },
    { id: 'first', label: 'Cost of the first year of care', format: 'currency', info: "Today's yearly cost grown by inflation until care starts." },
    { id: 'total', label: 'Total care cost', format: 'currency', info: 'Sum of every year of care at future prices.' },
    { id: 'need', label: 'Cost valued at care start', format: 'currency', info: 'Each year discounted back to the start date at your savings return.' },
    { id: 'grown', label: 'Savings grown to care start', format: 'currency', info: 'Your savings compounded at your return until care starts.' },
  ],
  compute: (v) => {
    const c = num(v.cost);
    const wait = num(v.wait);
    const yrs = num(v.years);
    const infl = num(v.infl);
    const ret = num(v.ret);
    const saved = num(v.saved) ?? 0;
    if (c === null || wait === null || yrs === null || infl === null || ret === null) return { monthly: null };
    if (c < 0 || wait < 0 || yrs < 1 || infl < 0 || ret < 0 || saved < 0) return { monthly: null };
    const y = Math.round(wait);
    const n = Math.round(yrs);
    const i = infl / 100;
    const r = ret / 100;
    const costs: number[] = [];
    let total = 0;
    let need = 0;
    for (let k = 0; k < n; k++) {
      const cost = c * (1 + i) ** (y + k);
      costs.push(cost);
      total += cost;
      need += cost / (1 + r) ** k;
    }
    const grown = saved * (1 + r) ** y;
    const shortfall = Math.max(need - grown, 0);
    const mr = r / 12;
    let monthly: number;
    if (shortfall === 0 || y === 0) monthly = shortfall;
    else if (r === 0) monthly = shortfall / (12 * y);
    else monthly = (shortfall * mr) / ((1 + mr) ** (12 * y) - 1);
    const first = costs[0];
    const covered = shortfall === 0;
    return {
      monthly,
      shortfall,
      first,
      total,
      need,
      grown,
      tone: covered ? 'good' : 'warn',
      badge: covered ? 'Savings cover it' : y === 0 ? `${money(shortfall, 0)} needed now` : `${money(monthly, 0)} a month`,
      chart: {
        type: 'bar' as const,
        title: 'Cost of each year of care at future prices',
        categories: costs.map((_, k) => `Year ${k + 1}`),
        series: [{ name: 'Care cost', values: costs.map((x) => +x.toFixed(2)) }],
        format: { format: 'currency' as const },
      },
      steps: [
        `Cost in care year k = ${money(c, 0)} × (1 + ${infl}%)^(${y} + k), for k = 0 to ${n - 1}`,
        `First year ${money(first)}; all ${n} year${n === 1 ? '' : 's'} total ${money(total)}`,
        `Valued at care start at ${ret}% (each year paid at the start of the year): ${money(need)}`,
        `Savings of ${money(saved, 0)} grow to ${money(grown)} over ${y} year${y === 1 ? '' : 's'}`,
        covered ? 'Grown savings are at least the value of the care costs, so no extra saving is needed' : y === 0 ? `Care starts now, so the shortfall of ${money(shortfall)} is needed as a lump sum` : `Shortfall ${money(shortfall)}; monthly saving = shortfall × (${ret}% ÷ 12) ÷ ((1 + ${ret}% ÷ 12)^${12 * y} − 1) = ${money(monthly)}`,
      ],
      note: covered
        ? `On these assumptions your savings grow to ${money(grown)}, which is at least the ${money(need)} the care costs are worth at the start date, so no extra monthly saving is needed. This is only as reliable as the cost, inflation and return you entered.`
        : y === 0
          ? `Care starts now, so there is no time to grow savings. The shortfall of ${money(shortfall)} would be needed as a lump sum.`
          : `On these assumptions care costs ${money(total)} in total, or ${money(need)} valued at the start date. Your savings grow to ${money(grown)}, leaving a shortfall of ${money(shortfall)}, which would take ${money(monthly)} a month to build. Every figure depends on the cost, inflation and return you entered, so try a few versions.`,
    };
  },
  content: {
    formula: [
      'Cost in care year k = today\'s yearly cost × (1 + inflation)^(years until care + k), k = 0 … years of care − 1',
      'Total cost = sum of the yearly costs',
      'Value at care start A = sum of cost_k ÷ (1 + return)^k (each year paid at the start of the year)',
      'Savings at care start = savings now × (1 + return)^years until care',
      'Shortfall = max(A − savings at care start, 0)',
      'Monthly saving = shortfall × (return ÷ 12) ÷ ((1 + return ÷ 12)^(12 × years until care) − 1)',
    ],
    body: [
      'Long-term care is help with daily living over an extended period. This calculator does not say what care costs or how likely you are to need it. You enter a yearly cost, which you can base on quotes in your area, and it shows what that cost becomes after years of price rises and how much you would need to set aside.',
      'With the defaults, care costs $108,000 a year in today\'s money and starts in 20 years. At 4% a year the first year of care costs $236,641.30. Three years of care total $738,699.48 at those future prices.',
      'Because your savings keep earning during care, the later years are worth less at the start date. At a 5% return the three years are worth $703,184.18 on the day care starts. Your $50,000 grows to $132,664.89 over 20 years, so the shortfall is $570,519.30, which takes $1,388.01 a month to build.',
      'All of this depends on assumptions you control: the cost, the inflation rate, the return and the timing. Taxes, insurance benefits and other income are not included, so treat the result as a planning estimate and try several scenarios.',
    ],
    faq: [
      { q: 'How much does long-term care cost?', a: 'This calculator does not know. You enter a yearly cost, ideally from quotes where you live. With the default of $108,000 a year in today\'s money, the first year of care in 20 years at 4% inflation costs $236,641.30.' },
      { q: 'How much do I need to save each month?', a: 'With the defaults, $1,388.01 a month for 20 years at a 5% return, on top of the $50,000 you already have set aside. That closes a shortfall of $570,519.30.' },
      { q: 'What is the total cost of three years of care?', a: 'At future prices the three years add up to $738,699.48 with the defaults. Valued at the day care starts, using your 5% return, they are worth $703,184.18.' },
      { q: 'Why is the shortfall smaller than the total cost?', a: 'Your existing savings grow to $132,664.89, and money not yet spent keeps earning a return during the care years, so the later years need less up front than their price.' },
      { q: 'What if care starts now?', a: 'Years until care of 0 means there is no time to save or grow money. The shortfall, the cost minus your savings, is shown as a lump sum needed now.' },
      { q: 'What if my return is 0%?', a: 'Savings do not grow and later years are not discounted, so the monthly saving is the shortfall divided by the number of months until care starts.' },
      { q: 'What does this leave out?', a: 'Taxes, insurance benefits, other income, changing care needs and changing returns. Each year of cost is assumed to be paid in full at the start of that year.' },
    ],
    sources: [
      { label: 'ACL: Long-term care.gov, paying for care', url: 'https://acl.gov/ltc' },
      { label: 'Medicare.gov: Long-term care coverage', url: 'https://www.medicare.gov/coverage/long-term-care' },
    ],
  },
  related: ['savings-goal', 'inflation', 'retirement', 'annuity-calculator', 'emergency-fund'],
  examples: [
    // first = 108000 × 1.04^20 = 236,641.30; costs ×1.04 each year; total 738,699.48
    // A = c0 + c1/1.05 + c2/1.05² = 703,184.18; savings 50000 × 1.05^20 = 132,664.89
    // shortfall = 570,519.30; monthly = 570519.30 × (0.05/12) / ((1 + 0.05/12)^240 − 1) = 1,388.01
    { values: { cost: 108000, wait: 20, years: 3, infl: 4, ret: 5, saved: 50000 }, expect: { first: 236641.3, total: 738699.48, need: 703184.18, grown: 132664.89, shortfall: 570519.3, monthly: 1388.01 }, tolerance: 0.0005 },
    // 0% return: shortfall / 240 months; costs 1000 + 1000 = 2000 (no inflation, y=10), saved 0 -> 2000/120
    { values: { cost: 1000, wait: 10, years: 2, infl: 0, ret: 0, saved: 0 }, expect: { shortfall: 2000, monthly: 16.67 }, tolerance: 0.0005 },
  ],
});
