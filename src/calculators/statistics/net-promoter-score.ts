import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 1) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'net-promoter-score',
  title: 'Net Promoter Score (NPS) Calculator',
  category: 'statistics',
  description: 'Work out your Net Promoter Score from survey counts: the share of promoters (9-10) minus the share of detractors (0-6), on a scale of -100 to 100.',
  keywords: ['nps calculator', 'net promoter score', 'how to calculate nps', 'promoters minus detractors', 'customer satisfaction score'],
  updated: '2026-12-05',
  inputs: [
    { id: 'promoters', label: 'Promoters (scores 9-10)', type: 'number', default: 50, min: 0, step: 1, info: 'Number of respondents who answered 9 or 10.' },
    { id: 'passives', label: 'Passives (scores 7-8)', type: 'number', default: 30, min: 0, step: 1, info: 'Number of respondents who answered 7 or 8. They count in the total but not in the score.' },
    { id: 'detractors', label: 'Detractors (scores 0-6)', type: 'number', default: 20, min: 0, step: 1, info: 'Number of respondents who answered 0 to 6.' },
  ],
  outputs: [
    { id: 'nps', label: 'Net Promoter Score', format: 'number', primary: true, info: '% promoters − % detractors, from -100 to 100.' },
    { id: 'pctPromoters', label: 'Promoters', format: 'percent', info: 'Promoters ÷ all responses.' },
    { id: 'pctPassives', label: 'Passives', format: 'percent', info: 'Passives ÷ all responses.' },
    { id: 'pctDetractors', label: 'Detractors', format: 'percent', info: 'Detractors ÷ all responses.' },
    { id: 'total', label: 'Total responses', format: 'integer', info: 'Promoters + passives + detractors.' },
  ],
  compute: (v) => {
    const p = num(v.promoters), s = num(v.passives), d = num(v.detractors);
    if ([p, s, d].some((x) => x === null)) return { nps: null };
    const P = p as number, S = s as number, D = d as number;
    if (P < 0 || S < 0 || D < 0) return { nps: null, error: 'Enter counts of zero or more.' };
    const total = P + S + D;
    if (total <= 0) return { nps: null, error: 'Enter at least one response.' };
    const pp = (P / total) * 100, ps = (S / total) * 100, pd = (D / total) * 100;
    const nps = pp - pd;
    return {
      nps, pctPromoters: pp / 100, pctPassives: ps / 100, pctDetractors: pd / 100, total,
      tone: nps >= 50 ? 'good' : nps >= 0 ? 'ok' : 'warn',
      badge: `NPS ${nps > 0 ? '+' : ''}${fmt(nps, 0)}`,
      chart: { type: 'bar' as const, title: 'Share of responses (%)', categories: ['Promoters', 'Passives', 'Detractors'], series: [{ name: 'Share', values: [+pp.toFixed(2), +ps.toFixed(2), +pd.toFixed(2)] }] },
      note: 'What counts as a good score depends on your industry, so compare with your own past surveys. Small samples swing a lot.',
      steps: [
        `Total responses = ${fmt(P, 0)} + ${fmt(S, 0)} + ${fmt(D, 0)} = ${fmt(total, 0)}`,
        `Promoters = ${fmt(P, 0)} ÷ ${fmt(total, 0)} = ${fmt(pp)}%`,
        `Detractors = ${fmt(D, 0)} ÷ ${fmt(total, 0)} = ${fmt(pd)}%`,
        `NPS = ${fmt(pp)} − ${fmt(pd)} = ${fmt(nps)}`,
      ],
    };
  },
  content: {
    formula: [
      'NPS = % promoters − % detractors',
      'Promoters answer 9-10, passives 7-8, detractors 0-6 to "How likely are you to recommend us?"',
    ],
    body: [
      'The Net Promoter Score turns one survey question, "How likely are you to recommend us to a friend or colleague?" answered from 0 to 10, into a single number between -100 and 100. Passives are left out of the subtraction but still count in the total.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How do you calculate NPS?', a: 'Divide promoters (9-10) and detractors (0-6) by all responses, then subtract the detractor percentage from the promoter percentage. With the defaults, 50 promoters and 20 detractors out of 100 responses give 50% − 20% = 30.' },
      { q: 'What is a good NPS?', a: 'Anything above 0 means more promoters than detractors. Benchmarks vary by industry, so the most useful comparison is your own score over time.' },
      { q: 'Do passives matter?', a: 'They do not change the subtraction, but they raise the total, which shrinks both percentages. 50 promoters and 20 detractors with no passives would give 71.4% − 28.6% = 42.9.' },
    ],
    sources: [{ label: 'Reichheld, "The One Number You Need to Grow", Harvard Business Review, 2003', url: 'https://hbr.org/2003/12/the-one-number-you-need-to-grow' }],
  },
  related: ['ab-test', 'sample-size', 'confidence-interval'],
  examples: [
    // 50/30/20 of 100: 50-20 = 30
    { values: { promoters: 50, passives: 30, detractors: 20 }, expect: { nps: 30, total: 100, pctPromoters: 0.5, pctDetractors: 0.2 }, tolerance: 1e-6 },
    // 10/10/80: 10-80 = -70
    { values: { promoters: 10, passives: 10, detractors: 80 }, expect: { nps: -70 }, tolerance: 1e-6 },
    // 50/0/20 of 70: 71.4286-28.5714 = 42.857143
    { values: { promoters: 50, passives: 0, detractors: 20 }, expect: { nps: 42.857143 }, tolerance: 1e-5 },
  ],
});
