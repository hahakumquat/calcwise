import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'composite-availability',
  title: 'Composite Availability Calculator (SLA)',
  category: 'developer',
  description: 'Work out the combined availability of components in series or in parallel (redundant) and the downtime per year. Useful for SLA and uptime planning.',
  keywords: ['composite availability calculator', 'series parallel availability', 'sla availability calculator', 'redundancy availability', 'system uptime calculator', 'downtime per year'],
  updated: '2026-12-06',
  inputs: [
    {
      id: 'mode',
      label: 'Layout',
      type: 'select',
      default: 'series',
      segmented: true,
      options: [
        { value: 'series', label: 'Series (all needed)' },
        { value: 'parallel', label: 'Parallel (redundant)' },
      ],
      info: 'Series: the system works only if every component works. Parallel: the system works if at least one component works.',
    },
    { id: 'a', label: 'Availability of each component', type: 'number', suffix: '%', default: 99.9, min: 0, max: 100, step: 0.01, info: 'Uptime percentage of one component, such as 99.9. All components are assumed to be the same.' },
    { id: 'n', label: 'Number of components', type: 'number', default: 3, min: 1, max: 1000, step: 1, info: 'How many components are chained or duplicated.' },
  ],
  outputs: [
    { id: 'avail', label: 'Combined availability', suffix: '%', precision: 5, primary: true, info: 'Series: aⁿ. Parallel: 1 − (1 − a)ⁿ.' },
    { id: 'down', label: 'Downtime per year', suffix: 'min', precision: 1, info: '(1 − availability) × 525,600 minutes per year.' },
    { id: 'hours', label: 'Downtime per year', suffix: 'h', precision: 2, info: 'The same downtime in hours.' },
  ],
  compute: (v) => {
    const a = num(v.a), n = num(v.n);
    if (a === null || n === null) return { avail: null };
    if (a < 0 || a > 100) return { avail: null, error: 'Availability must be between 0 and 100%.' };
    if (!Number.isInteger(n) || n < 1 || n > 1000) return { avail: null, error: 'The number of components must be a whole number from 1 to 1000.' };
    const p = a / 100;
    const A = v.mode === 'parallel' ? 1 - (1 - p) ** n : p ** n;
    const down = (1 - A) * 525600;
    const ns = [1, 2, 3, 4, 5];
    return {
      avail: A * 100,
      down,
      hours: down / 60,
      note: 'Assumes independent failures. Real systems share causes of failure, such as a power or network outage, so true availability is usually lower.',
      chart: {
        type: 'bar',
        title: 'Downtime per year by component count (min)',
        categories: ns.map((k) => `${k}`),
        series: [{ name: 'Downtime', values: ns.map((k) => (1 - (v.mode === 'parallel' ? 1 - (1 - p) ** k : p ** k)) * 525600) }],
        highlight: Math.min(Math.max(n, 1), 5) - 1,
        format: { format: 'number' },
      },
      steps: [
        v.mode === 'parallel' ? `A = 1 − (1 − ${p})^${n} = ${A.toFixed(7)}` : `A = ${p}^${n} = ${A.toFixed(7)}`,
        `Downtime = (1 − ${A.toFixed(7)}) × 525,600 = ${down.toFixed(1)} min`,
      ],
    };
  },
  content: {
    formula: ['Series: A = aⁿ', 'Parallel: A = 1 − (1 − a)ⁿ', 'Downtime per year = (1 − A) × 525,600 minutes'],
    body: [
      'When components are chained in series, every one must be up for the system to work, so availabilities multiply and the total is lower than any single part. When components are duplicated in parallel, the system fails only if all of them fail, so redundancy raises availability.',
      'Enter the availability of one component, how many there are, and whether they are in series or in parallel. The calculator also converts the result to downtime per year.',
      'The model assumes failures are independent. Shared dependencies such as a single data centre or power feed mean real availability is lower than the maths suggests.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Three components in series at 99.9% each: 0.999³ = 0.997003, or 99.7003%, which is about 1,575 minutes (26.2 hours) of downtime a year. Two components in parallel at 99% each: 1 − 0.01² = 0.9999, or 99.99%, about 52.6 minutes of downtime a year.'] },
    ],
    faq: [
      { q: 'How do you calculate availability in series?', a: 'Multiply the availabilities. Three 99.9% components give 99.7003%.' },
      { q: 'How do you calculate availability in parallel?', a: '1 minus the product of the failure probabilities. Two 99% components give 99.99%.' },
      { q: 'How much downtime is 99.9% a year?', a: 'About 525.6 minutes, or 8.76 hours.' },
      { q: 'Why is real availability lower?', a: 'Failures are often correlated through shared dependencies, so independence is an optimistic assumption.' },
    ],
    sources: [
      { label: 'Standard reliability engineering results for series and parallel systems; see Google SRE Book, chapter on service level objectives' },
    ],
  },
  related: ['uptime-downtime', 'mm1-queue', 'littles-law', 'retry-backoff-total-wait'],
  examples: [
    // 0.999^3 = 0.997002999; downtime = 0.002997001 × 525600 = 1575.2237
    { values: { mode: 'series', a: 99.9, n: 3 }, expect: { avail: 99.7002999, down: 1575.2237256 }, tolerance: 1e-4 },
    // 1 − 0.01² = 0.9999; downtime 52.56
    { values: { mode: 'parallel', a: 99, n: 2 }, expect: { avail: 99.99, down: 52.56 }, tolerance: 1e-4 },
  ],
});
