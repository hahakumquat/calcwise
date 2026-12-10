import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

const usd = (n: number) => money(n, 2);

// Federal minimum wage under 29 U.S.C. 206(a)(1). Hard-coded: re-check every year (last checked 2026-12-10).
const MIN_WAGE = 7.25;

// Weeks per pay period used by the Department of Labor to scale the 30 x minimum wage floor.
const WEEKS: Record<string, number> = { weekly: 1, biweekly: 2, semimonthly: 2.1667, monthly: 4.333 };

// Share of disposable earnings that can be taken for child support, alimony and similar orders.
const SUPPORT_PCT: Record<string, number> = { support_other: 50, support_none: 60, support_late_other: 55, support_late_none: 65 };

const RULE_LABEL: Record<string, string> = {
  ordinary: 'Ordinary debt: 25% of disposable pay',
  floor: 'Ordinary debt: pay above 30 x minimum wage',
  protected: 'Protected: pay is at or below the floor',
  support_other: 'Support order: 50% (second family)',
  support_none: 'Support order: 60%',
  support_late_other: 'Support order: 55% (12+ weeks behind)',
  support_late_none: 'Support order: 65% (12+ weeks behind)',
};

export default defineCalculator({
  slug: 'wage-garnishment-limit',
  title: 'Wage Garnishment Limit Calculator (Federal)',
  category: 'finance',
  description: 'Find the most a creditor can take from your paycheck under federal law (CCPA). Covers ordinary debt and child support. State law may set a lower limit.',
  keywords: ['wage garnishment limit', 'how much can they garnish my wages', 'wage garnishment calculator', 'disposable earnings garnishment', 'CCPA garnishment 25%', 'child support garnishment limit', 'federal wage garnishment 30 times minimum wage'],
  updated: '2026-12-10',
  inputs: [
    { id: 'gross', label: 'Gross pay for the pay period', type: 'number', default: 800, min: 0, step: 10, prefix: '$', info: 'Your pay for one pay period before any deductions, including overtime and bonuses.' },
    { id: 'deductions', label: 'Legally required deductions', type: 'number', default: 150, min: 0, step: 10, prefix: '$', info: 'Federal, state and local income tax, Social Security and Medicare, and state disability or unemployment premiums where required. Health insurance, 401(k) and union dues do not count.' },
    { id: 'freq', label: 'Pay frequency', type: 'select', default: 'weekly', options: [
      { value: 'weekly', label: 'Weekly' },
      { value: 'biweekly', label: 'Every two weeks' },
      { value: 'semimonthly', label: 'Twice a month' },
      { value: 'monthly', label: 'Monthly' },
    ], info: 'The protected floor is 30 times the federal minimum wage per week, scaled to your pay period.' },
    { id: 'debt', label: 'Type of debt', type: 'select', default: 'ordinary', options: [
      { value: 'ordinary', label: 'Ordinary consumer debt (cards, loans, medical)' },
      { value: 'support_other', label: 'Child support, supporting another family' },
      { value: 'support_none', label: 'Child support, no other family' },
      { value: 'support_late_other', label: 'Child support, 12+ weeks behind, other family' },
      { value: 'support_late_none', label: 'Child support, 12+ weeks behind, no other family' },
    ], info: 'Ordinary debts use the 25% and minimum wage floor rules. Support orders use higher percentages and have no floor.' },
  ],
  outputs: [
    { id: 'max', label: 'Maximum garnishment per paycheck', format: 'currency', precision: 2, primary: true, info: 'The most the federal law lets a creditor take from this paycheck. Your state may set a lower limit.' },
    { id: 'disposable', label: 'Disposable earnings', format: 'currency', precision: 2, info: 'Gross pay minus legally required deductions. This is the base the federal limits apply to.' },
    { id: 'keep', label: 'You keep (of disposable pay)', format: 'currency', precision: 2, info: 'Disposable earnings minus the maximum garnishment.' },
    { id: 'rule', label: 'Rule that sets the cap', format: 'text', info: 'Which federal limit is the lowest and so decides the cap.' },
  ],
  compute: (v) => {
    const gross = num(v.gross);
    const ded = num(v.deductions);
    if (gross === null || ded === null) return { max: null };
    if (gross < 0 || ded < 0) return { max: null, error: 'Pay and deductions cannot be negative.' };
    if (ded > gross) return { max: null, error: 'Required deductions cannot be more than gross pay.' };
    const freq = String(v.freq);
    const debt = String(v.debt);
    const weeks = WEEKS[freq] ?? 1;
    const disposable = gross - ded;
    const floor = MIN_WAGE * 30 * weeks;
    let max: number;
    let rule: string;
    let steps: string[];
    if (debt === 'ordinary') {
      const quarter = disposable * 0.25;
      const excess = Math.max(0, disposable - floor);
      max = Math.min(quarter, excess);
      rule = excess === 0 ? 'protected' : quarter <= excess ? 'ordinary' : 'floor';
      steps = [
        `Disposable earnings = ${usd(gross)} - ${usd(ded)} = ${usd(disposable)}.`,
        `Limit 1: 25% of ${usd(disposable)} = ${usd(quarter)}.`,
        `Limit 2: ${usd(disposable)} - floor of ${usd(floor)} (30 x $${MIN_WAGE} x ${weeks} wk) = ${usd(excess)}.`,
        `Maximum garnishment = the smaller of the two = ${usd(max)}. You keep ${usd(disposable - max)}.`,
      ];
    } else {
      const pct = SUPPORT_PCT[debt] ?? 50;
      max = (disposable * pct) / 100;
      rule = debt;
      steps = [
        `Disposable earnings = ${usd(gross)} - ${usd(ded)} = ${usd(disposable)}.`,
        `Support order limit = ${pct}% of ${usd(disposable)} = ${usd(max)}. The minimum wage floor does not apply.`,
        `You keep ${usd(disposable - max)}.`,
      ];
    }
    const out: Record<string, unknown> = {
      max,
      disposable,
      keep: disposable - max,
      rule: RULE_LABEL[rule],
      tone: max === 0 ? 'good' : 'warn',
      badge: max === 0 ? 'Fully protected this paycheck' : `Up to ${usd(max)} can be taken`,
      steps,
      note: 'Federal limits only. Your state may protect more of your pay, and some states bar garnishment for consumer debt entirely. Tax levies and student loans follow their own rules. This is general information, not legal advice.',
    };
    if (disposable > 0) {
      out.chart = {
        type: 'donut' as const,
        title: 'Your disposable pay',
        slices: [
          { label: 'You keep', value: disposable - max },
          { label: 'Maximum garnishment', value: max },
        ].filter((s) => s.value > 0),
        format: { format: 'currency' as const, precision: 2 },
      };
    }
    return out as ReturnType<Parameters<typeof defineCalculator>[0]['compute']>;
  },
  content: {
    formula: [
      'Disposable earnings = gross pay - legally required deductions',
      'Floor = $7.25 x 30 x weeks in pay period (1, 2, 2.1667 or 4.333)',
      'Ordinary debt: maximum = smaller of (25% x disposable earnings) and (disposable earnings - floor), never below $0',
      'Support orders: maximum = 50%, 60%, 55% or 65% x disposable earnings',
    ],
    body: [
      'Under the federal Consumer Credit Protection Act (15 U.S.C. 1673), a creditor with a court order can only take part of each paycheck. For ordinary debts such as credit cards, personal loans and medical bills, the cap is the smaller of 25% of your disposable earnings, or whatever you earn above 30 times the federal minimum wage per week.',
      'Disposable earnings means pay left after legally required deductions: income tax, Social Security and Medicare. Voluntary deductions like health insurance or a 401(k) do not reduce it. For child support and alimony the limits are higher, 50% to 65%, and there is no minimum wage floor.',
      'Important: state law may set a lower cap, and some states give much more protection or bar consumer-debt garnishment altogether. Where the two differ, the rule that protects more of your pay applies. This calculator shows the federal limit only. It is not legal advice, so talk to a legal aid office or a lawyer about your case.',
      'The floor uses the $7.25 federal minimum wage, which has not changed since 2009. The Department of Labor scales it by 1 week for weekly pay, 2 for biweekly, 2.1667 for twice a month and 4.333 for monthly.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          'Weekly pay of $800 with $150 of required deductions leaves $650 disposable. 25% is $162.50. Pay above the $217.50 floor is $432.50. The smaller figure wins, so at most $162.50 can be taken and you keep $487.50.',
          'Weekly pay of $300 with $67 of deductions leaves $233 disposable. 25% is $58.25, but only $15.50 sits above the $217.50 floor, so the cap is $15.50. This matches the example in the Department of Labor fact sheet.',
          'Weekly floors: $217.50 weekly, $435.00 every two weeks, $471.25 twice a month and $942.50 monthly. If disposable pay is at or below the floor, ordinary creditors cannot take anything.',
        ],
      },
    ],
    faq: [
      { q: 'How much of my paycheck can be garnished for ordinary debt?', a: 'The smaller of 25% of disposable earnings and the amount above 30 times the federal minimum wage per week. With $800 gross and $150 of required deductions, weekly, that is $162.50.' },
      { q: 'What is the minimum wage floor?', a: 'It is $7.25 x 30 = $217.50 per week. If your weekly disposable pay is $217.50 or less, nothing can be taken for ordinary debt. Biweekly it is $435.00, twice a month $471.25 and monthly $942.50.' },
      { q: 'What counts as disposable earnings?', a: 'Pay after legally required deductions such as income tax, Social Security and Medicare. Health insurance, retirement contributions and union dues are not subtracted. In the default example disposable pay is $650.00.' },
      { q: 'How much can be taken for child support?', a: '50% of disposable pay if you support another family, 60% if you do not. Add 5 points (55% or 65%) if you are more than 12 weeks behind. On $650.00 disposable that is $325.00 to $422.50.' },
      { q: 'Can my state cap garnishment lower than this?', a: 'Yes. States can set lower limits, and a few bar garnishment for consumer debt. The rule that protects more of your pay wins. This calculator shows only the federal cap and is not legal advice.' },
    ],
    sources: [
      { label: 'U.S. Department of Labor, Fact Sheet #30: The Wage Garnishment Provisions of the Consumer Credit Protection Act', url: 'https://www.dol.gov/agencies/whd/fact-sheets/30-cppa' },
      { label: '15 U.S.C. 1673, Restriction on garnishment', url: 'https://www.law.cornell.edu/uscode/text/15/1673' },
      { label: '29 CFR Part 870, Restriction on garnishment', url: 'https://www.ecfr.gov/current/title-29/subtitle-B/chapter-V/subchapter-D/part-870' },
    ],
  },
  related: ['withholding-adjuster', 'debt-payoff-planner'],
  examples: [
    // A: disposable 650; 25% = 162.50; excess over 217.50 = 432.50; max 162.50; keep 487.50
    { values: { gross: 800, deductions: 150, freq: 'weekly', debt: 'ordinary' }, expect: { disposable: 650, max: 162.5, keep: 487.5, rule: 'Ordinary debt: 25% of disposable pay' }, tolerance: 0.001 },
    // B: disposable 233; 25% = 58.25; excess = 233 - 217.50 = 15.50; max 15.50; keep 217.50
    { values: { gross: 300, deductions: 67, freq: 'weekly', debt: 'ordinary' }, expect: { disposable: 233, max: 15.5, keep: 217.5, rule: 'Ordinary debt: pay above 30 x minimum wage' }, tolerance: 0.001 },
    // C: semi-monthly floor 7.25 x 30 x 2.1667 = 471.2573 ; disposable 400 is below -> 0
    { values: { gross: 500, deductions: 100, freq: 'semimonthly', debt: 'ordinary' }, expect: { max: 0, keep: 400, rule: 'Protected: pay is at or below the floor' }, tolerance: 0.001 },
    // D: support, 12+ weeks behind, no other family: 65% x 650 = 422.50
    { values: { gross: 800, deductions: 150, freq: 'weekly', debt: 'support_late_none' }, expect: { max: 422.5, keep: 227.5 }, tolerance: 0.001 },
    // E: monthly: disposable 2400; 25% = 600; floor 7.25 x 30 x 4.333 = 942.4928; excess 1457.51; max 600
    { values: { gross: 3000, deductions: 600, freq: 'monthly', debt: 'ordinary' }, expect: { max: 600, keep: 1800 }, tolerance: 0.001 },
    { values: { gross: 100, deductions: 150, freq: 'weekly', debt: 'ordinary' }, expect: { error: 'Required deductions cannot be more than gross pay.' } },
  ],
});
