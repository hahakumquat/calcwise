import { CALCULATORS } from './registry';

/** High-intent money calculators (home, loans, tax, retirement, debt) surfaced on the homepage and finance hub. */
const SLUGS = [
  'mortgage',
  'refinance',
  'home-affordability',
  'loan',
  'auto-loan',
  'student-loan-payoff',
  'credit-card-payoff',
  'debt-payoff-planner',
  'take-home-pay',
  'income-tax',
  'retirement',
  'fire-calculator',
];

export const moneyPicks = SLUGS.map((s) => CALCULATORS.find((c) => c.slug === s)).filter((c) => !!c);
