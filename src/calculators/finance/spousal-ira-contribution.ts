import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

export default defineCalculator({
  slug: 'spousal-ira-contribution',
  title: 'Spousal IRA Contribution Limit Calculator',
  category: 'finance',
  description: 'See how much a spouse with little or no income can put in an IRA, based on your joint taxable compensation and what the working spouse contributes.',
  keywords: ['spousal ira contribution limit', 'can a stay-at-home spouse have an ira', 'kay bailey hutchison spousal ira', 'spousal ira calculator', 'spousal roth ira', 'ira for non working spouse'],
  updated: '2026-12-12',
  popular: false,
  inputs: [
    { id: 'limit', label: 'IRA contribution limit', type: 'number', prefix: '$', default: 7500, min: 0, step: 100, info: 'Your yearly limit per person for the tax year you are funding. Check irs.gov; it is not built in here.' },
    { id: 'joint', label: 'Joint taxable compensation', type: 'number', prefix: '$', default: 90000, min: 0, step: 1000, info: 'Wages and self-employment income you report on a joint return, for that tax year.' },
    { id: 'working', label: "Working spouse's own IRA contribution", type: 'number', prefix: '$', default: 7500, min: 0, step: 100, info: 'What the working spouse puts in their own IRA (traditional and Roth combined).' },
    { id: 'other', label: "Other spouse's own compensation", type: 'number', prefix: '$', default: 0, min: 0, step: 1000, info: 'Pay of the spouse who would get the spousal IRA. It is already part of the joint figure.' },
  ],
  outputs: [
    { id: 'spousal', label: 'Most the other spouse can contribute', format: 'currency', precision: 0, primary: true, info: 'Smaller of the limit and (joint compensation − working spouse contribution).' },
    { id: 'room', label: 'Joint compensation left after the working spouse', format: 'currency', precision: 0, info: 'Joint compensation − working spouse contribution, never below zero.' },
    { id: 'total', label: 'Both IRAs combined', format: 'currency', precision: 0, info: "Working spouse's contribution + the spousal ceiling." },
  ],
  compute: (v) => {
    const limit = num(v.limit);
    const joint = num(v.joint);
    const working = num(v.working);
    const other = num(v.other) ?? 0;
    if (limit === null || joint === null || working === null) return { spousal: null };
    if (limit < 0 || joint < 0 || working < 0 || other < 0) return { spousal: null };
    const room = Math.max(0, joint - working);
    const spousal = Math.min(limit, room);
    const total = working + spousal;
    const capped = room < limit;
    return {
      spousal,
      room,
      total,
      tone: spousal > 0 ? 'good' : 'warn',
      badge: spousal > 0 ? `Up to ${money(spousal)} for the other spouse` : 'No room for a spousal IRA',
      note: `${capped ? 'Joint pay is the limit here, not the IRA cap.' : 'The IRA cap is the limit here, not joint pay.'} ${other >= limit && other > 0 ? 'The other spouse earns at least the limit, so they may not need the spousal rule. ' : ''}This is a ceiling. Roth eligibility depends on income and is not checked, and the deduction for a traditional IRA is a separate question.`,
      chart: {
        type: 'bar' as const,
        title: 'IRA contributions the household can make',
        categories: ['Working spouse', 'Other spouse (ceiling)'],
        yFormat: { format: 'currency' as const },
        series: [{ name: 'Contribution', values: [working, spousal] }],
      },
      steps: [
        `Room = ${money(joint)} − ${money(working)} = ${money(room)}`,
        `Spousal limit = smaller of ${money(limit)} and ${money(room)} = ${money(spousal)}`,
        `Both IRAs = ${money(working)} + ${money(spousal)} = ${money(total)}`,
      ],
    };
  },
  content: {
    formula: [
      'Room = max(0, joint taxable compensation − working spouse contribution)',
      'Spousal limit = min(IRA limit, room)',
    ],
    body: [
      'A spouse with little or no income can still have an IRA if you file a joint return. The rule, sometimes called the Kay Bailey Hutchison spousal IRA, lets the couple count joint taxable compensation instead of only the earner on the account. The combined contributions to both spouses\' IRAs cannot be more than that joint compensation.',
      'Example: with $90,000 of joint compensation and the working spouse contributing $7,500, room is 90,000 − 7,500 = $82,500. That is more than the $7,500 limit, so the other spouse can contribute up to $7,500. With only $12,000 of joint compensation, room is 12,000 − 7,500 = $4,500, so the other spouse is capped at $4,500.',
      'The limit is an input because it changes by year and by age (50 and over can add a catch-up amount). The result is a ceiling. It does not check Roth income limits, whether a traditional contribution is deductible, or contributions made to other IRAs. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'Can a stay-at-home spouse have an IRA?', a: 'Yes, if you file jointly and the couple has enough taxable compensation. With $90,000 of joint pay and $7,500 contributed by the working spouse, the other spouse can put in up to $7,500.' },
      { q: 'How is the spousal IRA limit worked out?', a: 'It is the smaller of the IRA limit and joint compensation minus the working spouse\'s contribution. With $12,000 of joint pay and $7,500 already contributed, that is $4,500.' },
      { q: 'Do we have to file a joint return?', a: 'Yes. The spousal rule applies to couples who file jointly. See IRS Publication 590-A for the details.' },
      { q: 'Does this check if we can contribute to a Roth IRA?', a: 'No. Roth income limits are not checked, so confirm eligibility before you contribute. The result is a ceiling only.' },
      { q: 'What limit should I enter?', a: 'The IRA limit for your tax year and age, from irs.gov. It is not built in, so it never goes out of date.' },
    ],
    sources: [
      { label: 'IRS Publication 590-A: Contributions to Individual Retirement Arrangements (IRAs)', url: 'https://www.irs.gov/publications/p590a' },
      { label: 'IRS: Retirement topics, IRA contribution limits', url: 'https://www.irs.gov/retirement-plans/plan-participant-employee/retirement-topics-ira-contribution-limits' },
    ],
  },
  related: ['roth-ira', 'traditional-ira-deduction', 'ira-contribution-pace'],
  examples: [
    // room 90000-7500 = 82500; min(7500, 82500) = 7500; total 15000
    { values: { limit: 7500, joint: 90000, working: 7500, other: 0 }, expect: { room: 82500, spousal: 7500, total: 15000 } },
    // room 12000-7500 = 4500; min(7500, 4500) = 4500; total 12000
    { values: { limit: 7500, joint: 12000, working: 7500, other: 0 }, expect: { room: 4500, spousal: 4500, total: 12000 } },
  ],
});
