import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const label = (k: number) =>
  k < 0 ? 'Poor (worse than chance)' : k <= 0.2 ? 'Slight agreement' : k <= 0.4 ? 'Fair agreement' : k <= 0.6 ? 'Moderate agreement' : k <= 0.8 ? 'Substantial agreement' : 'Almost perfect agreement';

export default defineCalculator({
  slug: 'cohens-kappa',
  title: "Cohen's Kappa Calculator (Inter-Rater)",
  category: 'statistics',
  description: "Calculate Cohen's kappa for two raters from a 2×2 table: observed and chance agreement, kappa, standard error, 95% interval and the Landis-Koch label.",
  keywords: ["cohen's kappa calculator", 'kappa statistic', 'inter-rater agreement', 'inter-rater reliability calculator', 'observed agreement', 'landis koch kappa'],
  updated: '2026-12-02',
  inputs: [
    { id: 'a', label: 'Both say yes', type: 'number', default: 20, min: 0, step: 1, info: 'Number of items that rater 1 and rater 2 both rated yes (positive).' },
    { id: 'b', label: 'Rater 1 yes, rater 2 no', type: 'number', default: 5, min: 0, step: 1, info: 'Items rater 1 rated yes and rater 2 rated no.' },
    { id: 'c', label: 'Rater 1 no, rater 2 yes', type: 'number', default: 10, min: 0, step: 1, info: 'Items rater 1 rated no and rater 2 rated yes.' },
    { id: 'd', label: 'Both say no', type: 'number', default: 15, min: 0, step: 1, info: 'Items both raters rated no (negative).' },
  ],
  outputs: [
    { id: 'kappa', label: "Cohen's kappa", format: 'number', precision: 3, primary: true, info: '(observed agreement − chance agreement) ÷ (1 − chance agreement).' },
    { id: 'po', label: 'Observed agreement', format: 'percent', precision: 1, info: 'Share of items where the raters agree: (a + d) ÷ total.' },
    { id: 'pe', label: 'Agreement expected by chance', format: 'percent', precision: 1, info: 'Agreement expected if each rater answered independently with the same yes rate.' },
    { id: 'se', label: 'Standard error', format: 'number', precision: 4, info: 'Simple large-sample standard error: √(po(1 − po) ÷ (N(1 − pe)²)).' },
    { id: 'lo', label: '95% interval, low', format: 'number', precision: 3, info: 'Kappa − 1.96 × standard error.' },
    { id: 'hi', label: '95% interval, high', format: 'number', precision: 3, info: 'Kappa + 1.96 × standard error.' },
  ],
  compute: (v) => {
    const a = num(v.a), b = num(v.b), c = num(v.c), d = num(v.d);
    if (a === null || b === null || c === null || d === null) return { kappa: null };
    if (a < 0 || b < 0 || c < 0 || d < 0) return { kappa: null, error: 'Counts cannot be negative.' };
    const n = a + b + c + d;
    if (n === 0) return { kappa: null, error: 'Enter at least one rated item.' };
    const po = (a + d) / n;
    const pe = ((a + b) * (a + c) + (c + d) * (b + d)) / (n * n);
    if (pe === 1) return { kappa: null, po, pe, error: 'Both raters gave the same answer to every item, so chance agreement is 100% and kappa is undefined.' };
    const kappa = (po - pe) / (1 - pe);
    const se = Math.sqrt((po * (1 - po)) / (n * (1 - pe) * (1 - pe)));
    const lo = kappa - 1.96 * se, hi = kappa + 1.96 * se;
    return {
      kappa, po, pe, se, lo, hi,
      tone: kappa > 0.6 ? 'good' : kappa > 0.2 ? 'ok' : 'warn',
      badge: label(kappa),
      note: 'Landis and Koch labels are a convention, not a rule, and kappa depends on how common the categories are. The interval uses a simple large-sample formula and is rough for small samples.',
      chart: {
        type: 'bar',
        title: 'Agreement: observed vs chance',
        categories: ['Observed', 'By chance'],
        series: [{ name: 'Agreement', values: [po, pe] }],
        format: { format: 'percent', precision: 1 },
      },
      steps: [
        `N = ${n}; observed agreement = (${a} + ${d}) ÷ ${n} = ${(po * 100).toFixed(1)}%`,
        `Chance agreement = ((${a + b} × ${a + c}) + (${c + d} × ${b + d})) ÷ ${n}² = ${(pe * 100).toFixed(1)}%`,
        `Kappa = (${po.toFixed(4)} − ${pe.toFixed(4)}) ÷ (1 − ${pe.toFixed(4)}) = ${kappa.toFixed(3)}`,
        `95% interval = ${kappa.toFixed(3)} ± 1.96 × ${se.toFixed(4)} = ${lo.toFixed(3)} to ${hi.toFixed(3)}`,
      ],
    };
  },
  content: {
    formula: ['po = (a + d) ÷ N', 'pe = [(a + b)(a + c) + (c + d)(b + d)] ÷ N²', 'κ = (po − pe) ÷ (1 − pe)', 'SE = √(po(1 − po) ÷ (N(1 − pe)²))'],
    body: [
      "Cohen's kappa measures how well two raters agree on a yes/no decision, after removing the agreement you would expect by luck alone. Plain percent agreement can look impressive when one answer is very common; kappa corrects for that.",
      'A kappa of 1 is perfect agreement, 0 is no better than chance, and negative values are worse than chance. Landis and Koch (1977) suggested labels: up to 0.20 slight, 0.21 to 0.40 fair, 0.41 to 0.60 moderate, 0.61 to 0.80 substantial and above 0.80 almost perfect.',
      'This calculator handles two raters and two categories. Kappa is affected by how common each category is, so two studies with the same percent agreement can have different kappas.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Two raters judge 50 items: both yes 20, rater 1 only 5, rater 2 only 10, both no 15. Observed agreement is 35 ÷ 50 = 0.70. Rater 1 says yes to 25 and rater 2 to 30, so chance agreement is (25 × 30 + 25 × 20) ÷ 2500 = 0.50. Kappa = (0.70 − 0.50) ÷ 0.50 = 0.40, a fair agreement.'] },
    ],
    faq: [
      { q: "What is Cohen's kappa for 20, 5, 10, 15?", a: 'Kappa is 0.400. Observed agreement is 70%, chance agreement is 50%, and the standard error is 0.1296, giving a 95% interval of about 0.146 to 0.654.' },
      { q: 'What is a good kappa value?', a: 'By the Landis and Koch convention, 0.61 to 0.80 is substantial and above 0.80 almost perfect. What counts as good depends on the field and the stakes.' },
      { q: 'Why not just use percent agreement?', a: 'Percent agreement counts lucky matches. If 90% of items are yes, two raters guessing yes would agree 81% of the time. Kappa subtracts that.' },
      { q: 'Can kappa be negative?', a: 'Yes. A negative kappa means the raters agree less often than chance would predict.' },
      { q: 'When is kappa undefined?', a: 'When chance agreement is 100%, which happens if both raters give the same single answer to every item.' },
    ],
    sources: [
      { label: 'Cohen J (1960), A coefficient of agreement for nominal scales, Educational and Psychological Measurement 20(1):37-46' },
      { label: 'Landis JR, Koch GG (1977), The measurement of observer agreement for categorical data, Biometrics 33(1):159-174' },
      { label: "Cohen's kappa (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Cohen%27s_kappa' },
    ],
  },
  related: ['chi-square-test', 'relative-risk', 'confidence-interval', 'gamblers-ruin'],
  examples: [
    // N=50, po=.7, pe=(25*30+25*20)/2500=.5, kappa=.4, se=sqrt(.21/12.5)=.129615, lo=.145955, hi=.654045
    { values: { a: 20, b: 5, c: 10, d: 15 }, expect: { kappa: 0.4, po: 0.7, pe: 0.5, se: 0.129615, lo: 0.145955, hi: 0.654045 }, tolerance: 1e-5 },
    // N=100, po=.6, pe=(60*70+40*30)/10000=.54, kappa=.06/.46=.130435
    { values: { a: 45, b: 15, c: 25, d: 15 }, expect: { kappa: 0.130435, po: 0.6, pe: 0.54 }, tolerance: 1e-5 },
  ],
});
