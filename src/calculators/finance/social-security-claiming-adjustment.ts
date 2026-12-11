import { defineCalculator, type ChartSpec } from '../../lib/types';
import { num } from '../../lib/math';
import { money } from '../../lib/helpers/finance';

/** Monthly retirement benefit at a claim age (in months) for a given full retirement age (in months). */
function benefitAt(pia: number, fraMonths: number, claimMonths: number): { benefit: number; pct: number } {
  const c = Math.min(claimMonths, 70 * 12); // no delay credit after 70
  if (c < fraMonths) {
    const n = fraMonths - c;
    const reduction = (5 / 9) * Math.min(n, 36) + (5 / 12) * Math.max(n - 36, 0);
    return { benefit: pia * (1 - reduction / 100), pct: -reduction };
  }
  const credit = (2 / 3) * (c - fraMonths);
  return { benefit: pia * (1 + credit / 100), pct: credit };
}

const fmtMonths = (m: number) => {
  const y = Math.floor(m / 12);
  const r = m % 12;
  return r ? `${y} years ${r} month${r === 1 ? '' : 's'}` : `${y}`;
};

export default defineCalculator({
  slug: 'social-security-claiming-adjustment',
  title: 'Social Security Claiming Age Calculator',
  category: 'finance',
  description: 'See how claiming Social Security before or after full retirement age cuts or raises your monthly check from age 62 to 70, using SSA rules.',
  keywords: ['social security at 62 calculator', 'social security reduction calculator', 'full retirement age 67', 'delayed retirement credits', 'how much is social security at 62', 'social security claiming age'],
  updated: '2026-12-11',
  inputs: [
    { id: 'pia', label: 'Monthly benefit at full retirement age', type: 'number', prefix: '$', default: 2500, min: 1, step: 10, info: 'Your primary insurance amount (PIA): the monthly benefit your ssa.gov statement shows at full retirement age.' },
    {
      id: 'fra',
      label: 'Full retirement age',
      type: 'select',
      default: '804',
      options: [
        { value: '792', label: '66 (born 1943 to 1954)' },
        { value: '794', label: '66 and 2 months (born 1955)' },
        { value: '796', label: '66 and 4 months (born 1956)' },
        { value: '798', label: '66 and 6 months (born 1957)' },
        { value: '800', label: '66 and 8 months (born 1958)' },
        { value: '802', label: '66 and 10 months (born 1959)' },
        { value: '804', label: '67 (born 1960 or later)' },
      ],
      info: 'Set by your birth year. Anyone born in 1960 or later has a full retirement age of 67.',
    },
    { id: 'claimYears', label: 'Claim age: years', type: 'number', default: 62, min: 62, max: 70, step: 1, suffix: 'years', info: 'The age when benefits start, from 62 to 70.' },
    { id: 'claimMonths', label: 'Claim age: extra months', type: 'number', default: 0, min: 0, max: 11, step: 1, suffix: 'months', info: 'Extra months on top of the years, 0 to 11. Claiming after exactly 70 earns no extra credit.' },
  ],
  outputs: [
    { id: 'benefit', label: 'Monthly benefit at your claim age', format: 'currency', precision: 2, primary: true, info: 'Benefit at full retirement age, reduced for each month early or raised for each month late (up to age 70).' },
    { id: 'pct', label: 'Change from full-age benefit', format: 'percent', precision: 2, info: 'Negative means a permanent reduction for claiming early; positive means delayed retirement credits.' },
    { id: 'diff', label: 'Change per month', format: 'currency', precision: 2, info: 'Monthly benefit at your claim age minus the benefit at full retirement age.' },
    { id: 'yearly', label: 'Yearly benefit', format: 'currency', precision: 2, info: 'Monthly benefit × 12, before cost-of-living raises, taxes and Medicare premiums.' },
  ],
  compute: (v) => {
    const pia = num(v.pia);
    const fraRaw = Number(v.fra);
    const fra = Number.isFinite(fraRaw) && fraRaw > 0 ? fraRaw : null;
    const cy = num(v.claimYears);
    const cm = num(v.claimMonths) ?? 0;
    if (pia === null || fra === null || cy === null) return { benefit: null };
    if (pia <= 0) return { benefit: null, error: 'Enter a monthly benefit above zero.' };
    if (cm < 0 || cm > 11) return { benefit: null, error: 'Extra months must be between 0 and 11.' };
    const claim = Math.round(cy) * 12 + Math.round(cm);
    if (claim < 62 * 12) return { benefit: null, error: 'Retirement benefits cannot start before age 62.' };
    if (claim > 70 * 12) return { benefit: null, error: 'Delayed credits stop at age 70, so enter a claim age of 70 or younger.' };

    const { benefit, pct } = benefitAt(pia, fra, claim);
    const diff = benefit - pia;

    const ages = [62, 63, 64, 65, 66, 67, 68, 69, 70];
    const chart: ChartSpec = {
      type: 'bar',
      title: 'Monthly benefit by claim age',
      categories: ages.map(String),
      series: [{ name: 'Monthly benefit', values: ages.map((a) => benefitAt(pia, fra, a * 12).benefit) }],
      format: { format: 'currency' },
      highlight: Math.floor(claim / 12) - 62,
    };

    const early = claim < fra;
    const late = claim > fra;
    const months = Math.abs(fra - Math.min(claim, 840));
    const steps: string[] = [`Full retirement age ${fmtMonths(fra)}, claim age ${fmtMonths(claim)}`];
    if (early) {
      const n = fra - claim;
      steps.push(`Months early = ${n}`);
      steps.push(`Reduction = 5/9% × ${Math.min(n, 36)}${n > 36 ? ` + 5/12% × ${n - 36}` : ''} = ${+(-pct).toFixed(2)}%`);
    } else if (late) {
      steps.push(`Months late (counted to 70) = ${months}`);
      steps.push(`Credit = 2/3% × ${months} = ${+pct.toFixed(2)}%`);
    } else {
      steps.push('Claiming at full retirement age, so no change');
    }
    steps.push(`Benefit = ${money(pia, 2)} × (1 ${pct < 0 ? '−' : '+'} ${+Math.abs(pct).toFixed(2)}%) = ${money(benefit, 2)}`);

    return {
      benefit,
      pct,
      diff,
      yearly: benefit * 12,
      tone: early ? 'warn' : 'good',
      badge: early ? `${+(-pct).toFixed(2)}% smaller check` : late ? `${+pct.toFixed(2)}% bigger check` : 'Full benefit',
      chart,
      note: 'Applies to your own retirement benefit only. Spousal and survivor benefits use different rules, and working before full retirement age can temporarily withhold benefits. Results before cost-of-living raises.',
      steps,
    };
  },
  content: {
    formula: [
      'Months early n = full retirement age − claim age, in months',
      'Reduction % = 5/9 × min(n, 36) + 5/12 × max(n − 36, 0)',
      'Delay credit % = 2/3 × months past full retirement age (stops at age 70)',
      'Benefit = full-age benefit × (1 − reduction %) or × (1 + credit %)',
    ],
    body: [
      'Your Social Security check depends on when you start it. Claim before your full retirement age and the monthly amount is permanently reduced. Claim after it and delayed retirement credits raise the amount until you turn 70.',
      'Enter the monthly benefit your ssa.gov statement shows at full retirement age, choose your full retirement age by birth year, and set the age you plan to claim. The result shows the adjusted check, the percent change, and a chart of every claim age from 62 to 70.',
      'This page covers your own retirement benefit only. Spousal and survivor benefits follow different rules, and the earnings test can withhold benefits if you work before full retirement age. To see how long you would need to live for waiting to pay off, use the breakeven calculator next.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['Take a $2,500 benefit at a full retirement age of 67. Claiming at 62 is 60 months early: 5/9% × 36 = 20%, plus 5/12% × 24 = 10%, so a 30% cut and $1,750.00 a month. Claiming at 64 is 36 months early, a 20% cut, and $2,000.00. Claiming at 70 is 36 months late: 2/3% × 36 = 24% extra, or $3,100.00. With a full retirement age of 66 and 8 months, claiming at 62 is 56 months early, a 28.33% cut, and $1,791.67.'],
      },
    ],
    faq: [
      { q: 'How much is reduced if I claim at 62?', a: 'With a full retirement age of 67 it is 30%, so a $2,500 benefit becomes $1,750.00 a month. With 66 and 8 months it is 28.33%, or $1,791.67.' },
      { q: 'How is the early reduction calculated?', a: 'Each month early costs 5/9 of 1% for the first 36 months, then 5/12 of 1% for each further month.' },
      { q: 'How much do I gain by waiting past full retirement age?', a: 'Delayed retirement credits add 2/3 of 1% per month, which is 8% a year, until age 70. With a full age of 67, claiming at 70 raises $2,500 to $3,100.00.' },
      { q: 'Is there a gain for waiting after 70?', a: 'No. This calculator stops at age 70 and shows an error for anything older, because credits end there.' },
      { q: 'Does this work for spouses or survivors?', a: 'No. Spousal and survivor benefits use different reduction rules, so use this only for your own retirement benefit.' },
    ],
    sources: [
      { label: 'Social Security Administration: Effect of early or delayed retirement on benefits', url: 'https://www.ssa.gov/benefits/retirement/planner/agereduction.html' },
      { label: 'Social Security Administration: Delayed retirement credits', url: 'https://www.ssa.gov/benefits/retirement/planner/delayret.html' },
    ],
  },
  related: ['social-security-breakeven', 'social-security-cola', 'social-security-taxable'],
  examples: [
    // FRA 67 (804 months), claim 62 = 744: n=60; 5/9×36 = 20, 5/12×24 = 10; 30%; 2500×0.70 = 1750.
    { values: { pia: 2500, fra: '804', claimYears: 62, claimMonths: 0 }, expect: { benefit: 1750, pct: -30, diff: -750, yearly: 21000 } },
    // Claim 64: n=36; 20%; 2500×0.80 = 2000.
    { values: { pia: 2500, fra: '804', claimYears: 64, claimMonths: 0 }, expect: { benefit: 2000, pct: -20 } },
    // Claim 70: 36 months late × 2/3 = 24%; 2500×1.24 = 3100.
    { values: { pia: 2500, fra: '804', claimYears: 70, claimMonths: 0 }, expect: { benefit: 3100, pct: 24 } },
    // FRA 66y8m (800), claim 62 (744): n=56; 20 + 5/12×20 = 28.3333%; 2500×0.716667 = 1791.67 (1791.6667 unrounded).
    { values: { pia: 2500, fra: '800', claimYears: 62, claimMonths: 0 }, expect: { benefit: 1791.6666666666667 } },
  ],
});
