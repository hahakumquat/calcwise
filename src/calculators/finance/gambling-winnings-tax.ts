import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { asStatus, FILING_STATUS_OPTIONS, money, STANDARD_DEDUCTION } from '../../lib/helpers/finance';

const usd = (n: number) => money(n, 0);

export default defineCalculator({
  slug: 'gambling-winnings-tax',
  title: 'Gambling Winnings Tax and 90% Loss Cap (2026)',
  category: 'finance',
  description: 'See how the 2026 rule limiting gambling loss deductions to 90% changes your tax. Enter winnings, losses and your rate to estimate the extra tax you owe.',
  keywords: ['gambling winnings tax', 'gambling loss deduction 2026', '90% gambling loss limit', 'sports betting tax calculator', 'one big beautiful bill gambling losses', 'do I owe tax if I broke even gambling'],
  updated: '2026-12-10',
  inputs: [
    { id: 'winnings', label: 'Total gambling winnings', type: 'number', default: 10000, min: 0, step: 100, prefix: '$', info: 'All winnings for the year, from sportsbooks, casinos, poker and similar. Winnings are fully taxable.' },
    { id: 'losses', label: 'Total wagering losses', type: 'number', default: 10000, min: 0, step: 100, prefix: '$', info: 'Losses you can document for the same year. They are only deductible if you itemize.' },
    { id: 'status', label: 'Filing status', type: 'select', default: 'single', options: FILING_STATUS_OPTIONS, info: 'Sets the standard deduction you would otherwise take.' },
    { id: 'other', label: 'Other itemized deductions', type: 'number', default: 0, min: 0, step: 100, prefix: '$', info: 'Mortgage interest, state and local tax up to the cap, charity and so on, before any gambling losses.' },
    { id: 'rate', label: 'Marginal federal rate', type: 'number', default: 24, min: 0, max: 100, step: 0.1, suffix: '%', info: 'The bracket the extra income would fall in. Check your bracket on irs.gov.' },
    { id: 'state', label: 'State tax rate', type: 'number', default: 0, min: 0, max: 100, step: 0.1, suffix: '%', info: 'Applied to the full winnings. This tool assumes your state allows no loss deduction, which is not true everywhere.' },
  ],
  outputs: [
    { id: 'total', label: 'Total tax on winnings', format: 'currency', precision: 0, primary: true, info: 'Federal plus state tax caused by the winnings.' },
    { id: 'deductible', label: 'Deductible losses (90% rule)', format: 'currency', precision: 0, info: 'The smaller of your winnings and 90% of your losses.' },
    { id: 'gain', label: 'Extra deduction gained by itemizing', format: 'currency', precision: 0, info: 'How much more your deduction is with the losses than without. It is zero when itemizing still does not beat the standard deduction.' },
    { id: 'added', label: 'Added taxable income', format: 'currency', precision: 0, info: 'Winnings minus the extra deduction gained.' },
    { id: 'fed', label: 'Federal tax', format: 'currency', precision: 0, info: 'Added taxable income times your marginal rate.' },
    { id: 'stateTax', label: 'State tax', format: 'currency', precision: 0, info: 'Winnings times the state rate.' },
    { id: 'extra', label: 'Extra tax from the 90% rule', format: 'currency', precision: 0, info: 'Federal tax now minus what it would be if 100% of losses were deductible, as in 2025.' },
  ],
  compute: (v) => {
    const win = num(v.winnings);
    const loss = num(v.losses);
    const other = num(v.other);
    const rate = num(v.rate);
    const st = num(v.state);
    if (win === null || loss === null || other === null || rate === null || st === null) return { total: null };
    if (win < 0 || loss < 0 || other < 0) return { total: null, error: 'Winnings, losses and deductions cannot be negative.' };
    if (rate < 0 || st < 0 || rate + st > 100) return { total: null, error: 'Tax rates must be between 0% and 100%, and federal plus state cannot exceed 100%.' };
    const std = STANDARD_DEDUCTION[asStatus(v.status)];
    const baseDed = Math.max(other, std);
    const calc = (deductible: number) => {
      const gain = Math.max(other + deductible, std) - baseDed;
      const added = win - gain;
      return { gain, added, fed: (added * rate) / 100 };
    };
    const deductible = Math.min(win, 0.9 * loss);
    const now = calc(deductible);
    const old = calc(Math.min(win, loss));
    const stateTax = (win * st) / 100;
    const total = now.fed + stateTax;
    const extra = now.fed - old.fed;
    const keep = win - total;
    return {
      total,
      deductible,
      gain: now.gain,
      added: now.added,
      fed: now.fed,
      stateTax,
      extra,
      chart: {
        type: 'bar' as const,
        title: 'Federal tax on the winnings',
        categories: ['No loss deduction', '2025 rule (100%)', '2026 rule (90%)'],
        series: [{ name: 'Federal tax', values: [(win * rate) / 100, old.fed, now.fed] }],
        format: { format: 'currency' as const, precision: 0 },
        highlight: 2,
      },
      tone: extra > 0 ? 'warn' : 'ok',
      badge: extra > 0 ? `90% rule costs ${usd(extra)}` : 'No extra cost from 90% rule',
      steps: [
        `Deductible losses = min(${usd(win)}, 90% x ${usd(loss)}) = ${usd(deductible)}.`,
        `Deduction with losses = max(${usd(other)} + ${usd(deductible)}, ${usd(std)} standard) = ${usd(Math.max(other + deductible, std))}; without them = ${usd(baseDed)}; gain = ${usd(now.gain)}.`,
        `Added taxable income = ${usd(win)} - ${usd(now.gain)} = ${usd(now.added)}; federal tax = ${usd(now.added)} x ${rate}% = ${usd(now.fed)}.`,
        `Under the 2025 rule (100% of losses) federal tax would be ${usd(old.fed)}, so the 90% cap costs ${usd(extra)}. After tax you keep ${usd(keep)} of the winnings, before counting your losses.`,
      ],
      note: 'Estimate only, not tax advice. It ignores state loss rules, Form W-2G withholding, and professional gamblers, who are taxed differently. Losses are only deductible if you itemize and can document them.',
    };
  },
  content: {
    formula: [
      'Deductible losses = min(winnings, 0.9 x losses)',
      'Extra deduction = max(other itemized + deductible losses, standard) - max(other itemized, standard)',
      'Added taxable income = winnings - extra deduction',
      'Federal tax = added taxable income x marginal rate',
    ],
    body: [
      'Gambling winnings are taxable income, and you can only deduct losses if you itemize. From tax year 2026, IRC section 165(d), as amended by Public Law 119-21 (section 70114), limits that deduction to 90% of your losses, and never more than your winnings. Before 2026 it was 100%.',
      'That means you can break even over the year and still owe tax. Lose $10,000 and win $10,000 and only $9,000 is deductible, so $1,000 of the winnings stays taxable once itemizing beats the standard deduction. If you take the standard deduction, losses do no good at all.',
      'Enter winnings, losses, your filing status, other itemized deductions and your marginal rate. The calculator finds how much itemizing really adds beyond the standard deduction, then compares the result with the 2025 rule so you can see what the cap costs.',
      'Scope: this is a federal estimate with a flat state rate on the full winnings. It does not model state loss rules, Form W-2G withholding, or professional gamblers who report on Schedule C. It is not tax advice.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'Single, $10,000 won, $10,000 lost, no other deductions, 24% rate. Deductible losses are $9,000, but $9,000 is below the $16,100 standard deduction, so itemizing gains nothing. Added income is $10,000 and federal tax is $2,400. The 2025 rule gives the same $2,400, so the cap costs $0.',
          'Same bets, but you have $20,000 of other itemized deductions. Deductible losses are $9,000, so the deduction rises from $20,000 to $29,000, a gain of $9,000. Added income is $1,000 and federal tax is $240. Under the 2025 rule the gain would be $10,000 and the tax $0, so the 90% rule costs $240.',
          'Single, $30,000 won and lost, no other deductions, 24%. Deductible losses are $27,000, which beats the $16,100 standard deduction by $10,900. Added income is $19,100 and federal tax is $4,584. The 2025 rule would give $3,864, so the cap costs $720.',
        ],
      },
    ],
    faq: [
      { q: 'Can I still owe tax if I broke even gambling?', a: 'Yes. With $10,000 of winnings and $10,000 of losses, only $9,000 of losses is deductible in 2026, and only if you itemize. With the standard deduction the full $10,000 is taxed, which is $2,400 at 24%.' },
      { q: 'What is the 90% gambling loss rule?', a: 'For tax years starting in 2026, IRC 165(d) as amended by P.L. 119-21 section 70114 lets you deduct the smaller of your winnings and 90% of your wagering losses. It was 100% of losses, up to winnings, before.' },
      { q: 'How much does the 90% rule cost me?', a: 'It only costs money if itemizing beats your standard deduction. At $10,000 won and lost with $20,000 of other itemized deductions, it adds $240 of federal tax at 24%. With no other deductions it adds $0.' },
      { q: 'Do I need to itemize to deduct gambling losses?', a: 'Yes. Losses go on Schedule A, so they only help when your total itemized deductions exceed the standard deduction. For a single filer that is $16,100 in this calculator.' },
      { q: 'Does this cover state tax, W-2G or professional gamblers?', a: 'No. State tax is a flat rate on the full winnings with no loss deduction, and states differ. W-2G withholding is a payment, not extra tax. Professional gamblers follow different rules. Ask a tax professional.' },
    ],
    sources: [
      { label: 'IRS Topic No. 419, Gambling income and losses', url: 'https://www.irs.gov/taxtopics/tc419' },
      { label: '26 U.S.C. 165(d), Wagering losses', url: 'https://www.law.cornell.edu/uscode/text/26/165' },
      { label: 'Public Law 119-21 (2025 reconciliation act), section 70114, 90% limit on wagering losses from 2026', url: 'https://www.congress.gov/bill/119th-congress/house-bill/1/text' },
    ],
  },
  related: ['lottery-winnings-after-tax', 'standard-vs-itemized'],
  examples: [
    // A: deductible = min(10000, 9000) = 9000; 9000 < 16100 so gain 0; added 10000; fed 2400; 2025 rule also 2400; extra 0
    { values: { winnings: 10000, losses: 10000, status: 'single', other: 0, rate: 24, state: 0 }, expect: { deductible: 9000, gain: 0, added: 10000, fed: 2400, stateTax: 0, total: 2400, extra: 0 }, tolerance: 0.001 },
    // B: other 20000; gain = 29000 - 20000 = 9000; added 1000; fed 240; 2025: gain 10000, tax 0; extra 240
    { values: { winnings: 10000, losses: 10000, status: 'single', other: 20000, rate: 24, state: 0 }, expect: { deductible: 9000, gain: 9000, added: 1000, fed: 240, total: 240, extra: 240 }, tolerance: 0.001 },
    // C: 30000/30000: deductible 27000; gain 27000 - 16100 = 10900; added 19100; fed 4584; 2025: gain 13900, added 16100, fed 3864; extra 720
    { values: { winnings: 30000, losses: 30000, status: 'single', other: 0, rate: 24, state: 0 }, expect: { deductible: 27000, gain: 10900, added: 19100, fed: 4584, extra: 720 }, tolerance: 0.001 },
    // D: state 5% of 10000 = 500; total 2400 + 500 = 2900
    { values: { winnings: 10000, losses: 10000, status: 'single', other: 0, rate: 24, state: 5 }, expect: { stateTax: 500, total: 2900 }, tolerance: 0.001 },
    { values: { winnings: -1, losses: 10000, status: 'single', other: 0, rate: 24, state: 0 }, expect: { error: 'Winnings, losses and deductions cannot be negative.' } },
  ],
});
