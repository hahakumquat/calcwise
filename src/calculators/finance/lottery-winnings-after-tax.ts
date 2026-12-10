import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const usd = (n: number) => '$' + n.toLocaleString('en-US', { maximumFractionDigits: 0 });

export default defineCalculator({
  slug: 'lottery-winnings-after-tax',
  title: 'Lottery Winnings After Tax Calculator',
  category: 'finance',
  description: 'Estimate what a lottery lump sum is worth after federal and state tax, how much is withheld at payout, and what you may still owe when you file.',
  keywords: ['lottery winnings after tax', 'lottery tax calculator', 'powerball after tax', 'mega millions after tax', 'lump sum lottery taxes', 'how much tax on lottery winnings'],
  updated: '2026-12-10',
  inputs: [
    { id: 'cash', label: 'Cash (lump sum) value', type: 'number', default: 300000000, min: 0, step: 1000, prefix: '$', info: 'The cash option, not the headline annuity figure. It is usually well below the advertised jackpot.' },
    { id: 'fed', label: 'Federal tax rate', type: 'number', default: 37, min: 0, max: 100, step: 0.1, suffix: '%', info: 'Top federal bracket assumption. Check irs.gov for the current top rate.' },
    { id: 'state', label: 'State tax rate', type: 'number', default: 5, min: 0, max: 100, step: 0.1, suffix: '%', info: 'Your state rate on lottery winnings. Some states charge nothing.' },
    { id: 'withhold', label: 'Federal withholding at payout', type: 'number', default: 24, min: 0, max: 100, step: 0.1, suffix: '%', info: 'The share the lottery withholds up front. Check irs.gov for the current rate.' },
    { id: 'shares', label: 'Number of shares', type: 'number', default: 1, min: 1, step: 1, info: 'Set above 1 if a group splits the prize equally.' },
  ],
  outputs: [
    { id: 'takehome', label: 'Take-home after tax', format: 'currency', precision: 0, primary: true, info: 'Cash value minus federal and state tax.' },
    { id: 'fedTax', label: 'Federal tax', format: 'currency', precision: 0, info: 'Cash value times the federal rate.' },
    { id: 'stateTax', label: 'State tax', format: 'currency', precision: 0, info: 'Cash value times the state rate.' },
    { id: 'share', label: 'Share you keep', format: 'percent', precision: 1, info: 'Take-home divided by the cash value.' },
    { id: 'withheld', label: 'Withheld at payout', format: 'currency', precision: 0, info: 'Cash value times the withholding rate.' },
    { id: 'owed', label: 'Extra federal tax owed at filing', format: 'currency', precision: 0, info: 'Federal tax minus the amount withheld, never below zero.' },
    { id: 'each', label: 'Take-home per share', format: 'currency', precision: 0, info: 'Take-home divided by the number of shares.' },
  ],
  compute: (v) => {
    const cash = num(v.cash);
    const fed = num(v.fed);
    const state = num(v.state);
    const wh = num(v.withhold);
    const shares = num(v.shares);
    if (cash === null || fed === null || state === null || wh === null || shares === null) return { takehome: null };
    if (cash < 0) return { takehome: null, error: 'The cash value cannot be negative.' };
    if (fed < 0 || state < 0 || wh < 0 || fed + state > 100) return { takehome: null, error: 'Tax rates must be between 0% and 100%, and federal plus state cannot exceed 100%.' };
    if (!Number.isInteger(shares) || shares < 1) return { takehome: null, error: 'Shares must be a whole number of at least 1.' };
    const fedTax = (cash * fed) / 100;
    const stateTax = (cash * state) / 100;
    const takehome = cash - fedTax - stateTax;
    const withheld = (cash * wh) / 100;
    const owed = Math.max(0, fedTax - withheld);
    return {
      takehome,
      fedTax,
      stateTax,
      share: cash > 0 ? takehome / cash : 0,
      withheld,
      owed,
      each: takehome / shares,
      chart: {
        type: 'bar' as const,
        title: 'Where the cash value goes',
        categories: ['Federal tax', 'State tax', 'Take-home'],
        series: [{ name: 'Amount', values: [fedTax, stateTax, takehome] }],
        format: { format: 'currency' as const, precision: 0 },
        highlight: 2,
      },
      tone: 'ok',
      badge: cash > 0 ? `Keep ${((takehome / cash) * 100).toFixed(1)}%` : undefined,
      steps: [
        `Federal tax = ${usd(cash)} x ${fed}% = ${usd(fedTax)}; state tax = ${usd(cash)} x ${state}% = ${usd(stateTax)}.`,
        `Take-home = ${usd(cash)} - ${usd(fedTax)} - ${usd(stateTax)} = ${usd(takehome)}.`,
        `Withheld at payout = ${usd(withheld)}, so you may owe ${usd(owed)} more at filing.`,
      ],
      note: 'A flat top rate is an approximation: lower brackets apply to the first slice of income, so the real bill is a little lower. This is an estimate, not tax advice.',
    };
  },
  content: {
    formula: [
      'Federal tax = cash value x federal rate',
      'Take-home = cash value - federal tax - state tax',
      'Extra owed at filing = max(0, federal tax - withholding)',
    ],
    body: [
      'Lottery prizes are taxed as ordinary income. The lottery withholds a fixed share before paying you, but a jackpot pushes you into the top bracket, so the withholding usually falls short and the rest is due when you file.',
      'Enter the cash value, not the advertised annuity jackpot, plus your federal and state rates. The calculator shows take-home, the tax split, what was withheld at payout and the likely bill at filing. Set shares above 1 to see what each member of a group keeps.',
      'The rates are editable because they change. Check irs.gov for the current top bracket and federal withholding rate, and your state revenue site for the state rate. A flat top rate slightly overstates the tax, because the first slice of income is taxed at lower rates.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'A $300,000,000 cash prize at 37% federal, 5% state and 24% withholding: federal tax $111,000,000, state tax $15,000,000, take-home $174,000,000 (58%). Withholding is $72,000,000, so about $39,000,000 more is owed at filing.',
          'A $100,000,000 prize split four ways, 37% federal, no state tax: federal tax $37,000,000, take-home $63,000,000, or $15,750,000 each. Withholding of $24,000,000 leaves $13,000,000 owed.',
        ],
      },
    ],
    faq: [
      { q: 'How much tax do you pay on lottery winnings?', a: 'Winnings are taxed as ordinary income. With a 37% federal rate and 5% state rate you keep 58% of the cash value, so $300,000,000 becomes $174,000,000.' },
      { q: 'Why is more tax owed after the lottery withholds some?', a: 'Withholding is a flat share, 24% in the default here, while a big jackpot is taxed at the top rate, 37% here. The 13-point gap is paid when you file: 13% of $300,000,000 is $39,000,000.' },
      { q: 'Should I use the lump sum or the annuity figure?', a: 'Use the cash (lump sum) value. The advertised jackpot is the annuity total, and the cash option is much smaller.' },
      { q: 'Is this exact?', a: 'No. It uses flat rates you enter, ignores deductions and lower brackets, and is not tax advice. Ask a tax professional before you claim a prize.' },
    ],
    sources: [
      { label: 'IRS: gambling and lottery winnings are taxable income, with federal withholding applied at payout. Check irs.gov for the current rates.', url: 'https://www.irs.gov/taxtopics/tc419' },
    ],
  },
  related: ['lottery-odds', 'bonus-tax', 'office-lottery-pool-share'],
  examples: [
    // 300m x .37 = 111m; x .05 = 15m; takehome 174m; 58%; withheld 72m; owed 39m
    { values: { cash: 300000000, fed: 37, state: 5, withhold: 24, shares: 1 }, expect: { fedTax: 111000000, stateTax: 15000000, takehome: 174000000, share: 0.58, withheld: 72000000, owed: 39000000, each: 174000000 }, tolerance: 0.001 },
    // 100m: fed 37m, takehome 63m, withheld 24m, owed 13m, each 15.75m
    { values: { cash: 100000000, fed: 37, state: 0, withhold: 24, shares: 4 }, expect: { fedTax: 37000000, takehome: 63000000, owed: 13000000, each: 15750000 }, tolerance: 0.001 },
    { values: { cash: 1000, fed: 70, state: 40, withhold: 24, shares: 1 }, expect: { error: 'Tax rates must be between 0% and 100%, and federal plus state cannot exceed 100%.' } },
  ],
});
