import { defineCalculator } from '../../lib/types';
import { sum, normalCdf } from '../../lib/math';
import { fmt, nums } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'mann-whitney-u',
  title: 'Mann-Whitney U Test Calculator',
  category: 'statistics',
  description: 'Compare two independent samples with the Mann-Whitney U test. Get U, the z-score, p-value and rank-biserial effect size, with ranks and a chart.',
  keywords: ['mann whitney u test calculator', 'mann whitney', 'wilcoxon rank sum test', 'u test', 'nonparametric two sample test', 'rank biserial correlation'],
  updated: '2026-12-13',
  inputs: [
    { id: 'a', label: 'Sample A', type: 'list', default: '85, 90, 78, 92, 88', placeholder: 'e.g. 85, 90, 78', info: 'Values from the first group. Separate with commas, spaces or new lines. At least 2 values.' },
    { id: 'b', label: 'Sample B', type: 'list', default: '70, 75, 80, 72, 84, 77', placeholder: 'e.g. 70, 75, 80', info: 'Values from the second group. The groups can be different sizes. At least 2 values.' },
    {
      id: 'alt', label: 'Alternative hypothesis', type: 'select', default: 'two',
      info: 'Two-sided asks whether the groups differ; greater asks whether A tends to be larger than B; less asks whether A tends to be smaller.',
      options: [
        { value: 'two', label: 'Two-sided (different)' },
        { value: 'greater', label: 'A greater than B' },
        { value: 'less', label: 'A less than B' },
      ],
    },
  ],
  outputs: [
    { id: 'p', label: 'p-value (normal approximation)', primary: true, precision: 4, info: 'Chance of a rank split this extreme if both samples came from the same distribution. Uses a continuity-corrected z.' },
    { id: 'u', label: 'U (smaller of U_A and U_B)', precision: 2, info: 'The Mann-Whitney statistic: the smaller of the two U values.' },
    { id: 'uA', label: 'U for sample A', precision: 2, info: 'R_A − nA(nA + 1) / 2, where R_A is the sum of A’s ranks.' },
    { id: 'z', label: 'z-score', precision: 4, info: 'The continuity-corrected standardised distance of U from its mean under the null.' },
    { id: 'effect', label: 'Rank-biserial effect size', precision: 4, info: '1 − 2U ÷ (nA × nB), a fraction from 0 (no separation) to 1 (no overlap). The sign is not shown; see the A-beats-B probability for direction.' },
    { id: 'prob', label: 'P(random A beats random B)', precision: 4, info: 'U_A ÷ (nA × nB): the chance a random A value is larger than a random B value (ties count half).' },
  ],
  compute: (v) => {
    const A = nums(v.a);
    const B = nums(v.b);
    const alt = String(v.alt ?? 'two');
    if (!A.length && !B.length) return { p: null };
    if (A.length < 2 || B.length < 2) return { p: null, error: 'Each sample needs at least 2 values.' };
    const nA = A.length;
    const nB = B.length;
    const N = nA + nB;
    const pool = [...A.map((x) => [x, 0] as [number, number]), ...B.map((x) => [x, 1] as [number, number])].sort((p, q) => p[0] - q[0]);
    let RA = 0;
    let tieTerm = 0;
    let i = 0;
    while (i < N) {
      let j = i;
      while (j + 1 < N && pool[j + 1][0] === pool[i][0]) j++;
      const r = (i + j) / 2 + 1;
      for (let k = i; k <= j; k++) if (pool[k][1] === 0) RA += r;
      const t = j - i + 1;
      tieTerm += t ** 3 - t;
      i = j + 1;
    }
    const uA = RA - (nA * (nA + 1)) / 2;
    const uB = nA * nB - uA;
    const u = Math.min(uA, uB);
    const mean = (nA * nB) / 2;
    const variance = ((nA * nB) / 12) * (N + 1 - tieTerm / (N * (N - 1)));
    if (!(variance > 0)) return { p: null, error: 'All values are identical, so the test cannot separate the groups.' };
    const sd = Math.sqrt(variance);
    let z: number;
    let p: number;
    if (alt === 'greater') {
      z = (uA - mean - 0.5) / sd;
      p = 1 - normalCdf(z);
    } else if (alt === 'less') {
      z = (uA - mean + 0.5) / sd;
      p = normalCdf(z);
    } else {
      z = Math.max(0, (Math.abs(u - mean) - 0.5) / sd);
      p = Math.min(1, 2 * (1 - normalCdf(z)));
    }
    const effect = 1 - (2 * u) / (nA * nB);
    const prob = uA / (nA * nB);
    const RB = (N * (N + 1)) / 2 - RA;
    const sig = p < 0.05;
    return {
      p, u, uA, z, effect, prob,
      tone: sig ? 'good' : p < 0.1 ? 'ok' : 'warn',
      badge: sig ? 'Significant at 5%' : p < 0.1 ? 'Borderline' : 'Not significant at 5%',
      chart: {
        type: 'bar',
        title: 'Average rank in each sample (higher = larger values)',
        categories: ['Sample A', 'Sample B'],
        series: [{ name: 'Mean rank', values: [RA / nA, RB / nB] }],
      },
      steps: [
        `Pool all N = ${N} values and rank them (ties share the average rank)`,
        `R_A = ${fmt(RA)}; U_A = R_A − nA(nA+1)/2 = ${fmt(RA)} − ${fmt((nA * (nA + 1)) / 2)} = ${fmt(uA)}`,
        `U_B = nA × nB − U_A = ${nA * nB} − ${fmt(uA)} = ${fmt(uB)}; U = ${fmt(u)}`,
        `Mean = nA × nB / 2 = ${fmt(mean)}; SD = ${fmt(sd, 4)}${tieTerm > 0 ? ' (tie-corrected)' : ''}`,
        `z = ${fmt(z, 4)} (continuity corrected); p = ${fmt(p, 4)}`,
      ],
      note: `Mean rank: A ${fmt(RA / nA, 2)}, B ${fmt(RB / nB, 2)}.${nA < 8 || nB < 8 ? ' With fewer than about 8 values per group the normal approximation is rough; no exact table is used here.' : ''}`,
    };
  },
  content: {
    formula: ['U_A = R_A − nA(nA + 1) / 2;  U_B = nA·nB − U_A', 'z = (|U − nA·nB/2| − 0.5) / √(nA·nB(N + 1) / 12)', 'Rank-biserial effect = 1 − 2U / (nA·nB)'],
    body: [
      'The Mann-Whitney U test (also called the Wilcoxon rank-sum test) compares two independent groups without assuming a normal distribution. It pools every value, ranks them from smallest to largest, and asks whether one group’s ranks are systematically higher than the other’s.',
      'Paste each sample as a list. The calculator ranks the pooled data (tied values share the average rank), computes U for both groups, and converts U to a z-score using the normal approximation with a continuity correction and a tie correction. Because it works on ranks, it is robust to outliers and suits ordinal data.',
      'It compares whole distributions, not means: a significant result says one group tends to produce larger values. The normal approximation is rough below about 8 values per group, and this page does not use exact tables. The rank-biserial effect size and the probability that a random A beats a random B show how big the difference is, not just whether it is detectable.',
    ],
    faq: [
      { q: 'What do the default samples give?', a: 'A = 85, 90, 78, 92, 88 and B = 70, 75, 80, 72, 84, 77. A’s ranks sum to 43, so U_A = 43 − 15 = 28 and U_B = 2. The mean is 15, the SD is 5.4772, z = 2.2822 and the two-sided p is 0.0225.' },
      { q: 'Does it compare means or medians?', a: 'Neither exactly. It compares the whole distributions through ranks. It tests whether a random value from one group tends to be larger than a random value from the other, which is the probability shown as P(A beats B), 0.9333 for the defaults.' },
      { q: 'When should I use it instead of a t-test?', a: 'When the data are clearly not normal, are ordinal, have outliers, or the samples are small. If the data are roughly normal, the t-test has slightly more power.' },
      { q: 'How are ties handled?', a: 'Tied values get the average of the ranks they span, and the standard deviation is reduced by the standard tie correction.' },
      { q: 'How is the effect size read?', a: 'The rank-biserial value is 1 − 2U ÷ (nA × nB). For the defaults it is 0.8667, meaning very little overlap between the groups. It is always reported as 0 to 1, so check the mean ranks for direction.' },
    ],
    sources: [
      { label: 'Wikipedia: Mann–Whitney U test', url: 'https://en.wikipedia.org/wiki/Mann%E2%80%93Whitney_U_test' },
      { label: 'NIST e-Handbook of Statistical Methods', url: 'https://www.itl.nist.gov/div898/handbook/' },
    ],
  },
  related: ['students-t-distribution', 'spearman-rank-correlation', 'cohens-d', 'p-value'],
  examples: [
    // ranks: 70,72,75,77 (B)=1..4; 78(A)=5; 80(B)=6; 84(B)=7; 85,88,90,92 (A)=8..11. R_A=5+8+9+10+11=43; U_A=43-15=28; U_B=30-28=2
    // sd=sqrt(30*12/12)=sqrt(30)=5.4772; z=(13-0.5)/5.4772=2.2822; p=0.0225; effect=1-4/30=0.8667; prob=28/30
    { values: { a: [85, 90, 78, 92, 88], b: [70, 75, 80, 72, 84, 77], alt: 'two' }, expect: { u: 2, uA: 28, z: 2.2822, p: 0.0225, effect: 0.8667, prob: 0.9333 }, tolerance: 1e-3 },
  ],
});
