import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'commuter-benefit-tax-savings',
  title: 'Commuter Benefit Tax Savings Calculator',
  category: 'finance',
  description: 'See what pre-tax transit and parking benefits really save you each month and year after federal, payroll and state tax, with an editable monthly limit.',
  keywords: ['commuter benefits worth it', 'pre-tax transit savings', 'commuter benefit calculator', 'pre-tax parking savings', 'transit benefit tax savings'],
  updated: '2026-12-01',
  inputs: [
    { id: 'transit', label: 'Monthly transit cost', type: 'number', default: 120, min: 0, step: 5, prefix: '$', info: 'What you spend a month on transit passes or vanpool.' },
    { id: 'parking', label: 'Monthly parking cost', type: 'number', default: 0, min: 0, step: 5, prefix: '$', info: 'What you spend a month on work parking.' },
    { id: 'limit', label: 'Monthly pre-tax limit per type (editable)', type: 'number', default: 340, min: 0, step: 5, prefix: '$', info: 'The most you can set aside pre-tax each month for each type. The default is a labelled example; check the current figure at IRS.gov (Publication 15-B) because it changes by year.' },
    { id: 'fed', label: 'Federal marginal rate', type: 'number', default: 22, min: 0, max: 50, step: 1, suffix: '%', info: 'Your top federal income tax bracket.' },
    { id: 'fica', label: 'Payroll (FICA) rate', type: 'number', default: 7.65, min: 0, max: 15.3, step: 0.05, suffix: '%', info: 'Social Security plus Medicare withheld from your pay. 7.65% is the usual employee share; it can be lower if you are over the Social Security wage limit.' },
    { id: 'state', label: 'State income tax rate', type: 'number', default: 5, min: 0, max: 20, step: 0.5, suffix: '%', info: 'Your state marginal rate, or 0 if none or if your state does not allow the exclusion.' },
  ],
  outputs: [
    { id: 'monthly', label: 'Tax saved per month', format: 'currency', primary: true, info: 'Eligible amount × (federal + payroll + state rate).' },
    { id: 'annual', label: 'Tax saved per year', format: 'currency', info: 'Monthly saving × 12.' },
    { id: 'eligible', label: 'Eligible pre-tax amount per month', format: 'currency', info: 'Transit up to the limit plus parking up to the limit.' },
    { id: 'discount', label: 'Effective discount', format: 'percent', precision: 2, info: 'Tax saved ÷ eligible amount. It equals your combined rate.' },
    { id: 'netCost', label: 'Commute cost after tax savings', format: 'currency', info: 'Transit plus parking spend minus the monthly tax saving.' },
  ],
  compute: (v) => {
    const t = num(v.transit), p = num(v.parking), l = num(v.limit), f = num(v.fed), fi = num(v.fica), s = num(v.state);
    if (t === null || p === null || l === null || f === null || fi === null || s === null || t < 0 || p < 0 || l < 0 || f < 0 || fi < 0 || s < 0) return { monthly: null };
    const eligible = Math.min(t, l) + Math.min(p, l);
    const rate = (f + fi + s) / 100;
    const monthly = eligible * rate;
    const annual = monthly * 12;
    const discount = eligible > 0 ? monthly / eligible : 0;
    const netCost = t + p - monthly;
    return {
      monthly, annual, eligible, discount, netCost,
      tone: monthly > 0 ? 'good' : 'ok',
      badge: `$${fmt(annual, 0)} a year`,
      note: 'Check your employer plan and state rules, because not all of these apply everywhere. Pre-tax dollars can lower your Social Security wages slightly, which is not modelled. Not tax advice.',
      chart: {
        type: 'donut',
        title: 'Monthly commute spend: what you really pay',
        slices: [
          { label: 'You pay after tax savings', value: +Math.max(0, netCost).toFixed(2) },
          { label: 'Tax saved', value: +monthly.toFixed(2) },
        ],
        format: { format: 'currency' },
        centerLabel: 'saved a month',
        centerValue: `$${fmt(monthly)}`,
      },
      steps: [
        `Eligible = min($${fmt(t)}, $${fmt(l)}) + min($${fmt(p)}, $${fmt(l)}) = $${fmt(eligible)}`,
        `Combined rate = ${fmt(f, 2)}% + ${fmt(fi, 2)}% + ${fmt(s, 2)}% = ${fmt(f + fi + s, 2)}%`,
        `Monthly saving = $${fmt(eligible)} × ${fmt(rate, 4)} = $${fmt(monthly)}; per year = $${fmt(annual)}`,
        `Commute cost after savings = $${fmt(t + p)} − $${fmt(monthly)} = $${fmt(netCost)}`,
      ],
    };
  },
  content: {
    formula: ['Eligible = min(transit, limit) + min(parking, limit)', 'Monthly saving = eligible × (federal + payroll + state rate)', 'Annual saving = monthly saving × 12', 'Discount = monthly saving ÷ eligible'],
    body: [
      'Pre-tax commuter benefits let you pay for transit or parking with money taken out before tax, so each dollar avoids federal income tax, payroll tax and usually state tax. The saving is your combined rate times the amount you route through the plan, up to the monthly limit for each type.',
      'Example: $120 a month of transit at 22% federal, 7.65% payroll and 5% state is 120 × 0.3465 = $41.58 a month, or $498.96 a year, an effective discount of 34.65%. At the limit of $340 for one type the saving would be 340 × 0.3465 = $117.81 a month.',
      'The limit is an editable input. The default is a labelled example, so check the current figure at IRS.gov (Publication 15-B) and with your employer plan, as limits change by year and some employers or states do not allow all of these. Pre-tax dollars lower your Social Security wages slightly, which is not modelled. For pass versus pay-per-ride see the transit pass break-even calculator, for other pre-tax accounts see the pre-tax contribution cost calculator, and for working from home see the remote work savings calculator.',
    ],
    faq: [
      { q: 'How much do commuter benefits save on $120 a month?', a: 'At 22% federal, 7.65% payroll and 5% state, $120 saves $41.58 a month, which is $498.96 a year.' },
      { q: 'What is the effective discount?', a: 'It equals your combined rate: 22% + 7.65% + 5% is 34.65% with the defaults.' },
      { q: 'What is the monthly limit?', a: 'The default of $340 per type is an editable example. Check the current figure at IRS.gov (Publication 15-B), because it changes by year.' },
      { q: 'Is the payroll tax saving always there?', a: 'Not always. Above the Social Security wage limit the rate falls, so lower the payroll rate. Some employers and states also treat these benefits differently, so check your plan.' },
    ],
    sources: [{ label: 'IRS Publication 15-B, Employer\'s Tax Guide to Fringe Benefits (check the current edition)', url: 'https://www.irs.gov/publications/p15b' }],
  },
  related: ['transit-pass-break-even', 'remote-work-savings', 'pretax-contribution-cost', 'fund-distribution-tax', 'round-up-savings', 'unemployment-benefit-runway'],
  examples: [
    // eligible 120; rate 0.22+0.0765+0.05 = 0.3465; 120 x 0.3465 = 41.58; x12 = 498.96; net 120 - 41.58 = 78.42
    { values: { transit: 120, parking: 0, limit: 340, fed: 22, fica: 7.65, state: 5 }, expect: { eligible: 120, monthly: 41.58, annual: 498.96, discount: 0.3465, netCost: 78.42 }, tolerance: 1e-9 },
    // transit 500 capped at 340: 340 x 0.3465 = 117.81
    { values: { transit: 500, parking: 0, limit: 340, fed: 22, fica: 7.65, state: 5 }, expect: { eligible: 340, monthly: 117.81 }, tolerance: 1e-9 },
  ],
});
