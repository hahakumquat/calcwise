import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'cache-effective-access-time',
  title: 'Cache Effective Access Time Calculator',
  category: 'developer',
  description: 'Work out effective memory access time and speedup from a cache hit rate, cache time and memory time. Includes the formula and a worked example.',
  keywords: ['effective access time formula', 'average memory access time', 'cache hit rate calculator', 'cache speedup', 'amat calculator', 'effective memory access time'],
  updated: '2026-12-01',
  inputs: [
    { id: 'hit', label: 'Cache hit rate', type: 'number', default: 95, min: 0, max: 100, step: 0.1, suffix: '%', info: 'The share of accesses served from the cache.' },
    { id: 'cacheNs', label: 'Cache access time', type: 'number', default: 1, min: 0, step: 0.1, suffix: 'ns', info: 'Time for a hit, in nanoseconds.' },
    { id: 'memNs', label: 'Memory access time', type: 'number', default: 100, min: 0, step: 1, suffix: 'ns', info: 'Time for a miss, in nanoseconds. In this simple model a miss costs this time only.' },
  ],
  outputs: [
    { id: 'eat', label: 'Effective access time', format: 'number', precision: 3, suffix: ' ns', primary: true, info: 'Hit rate times cache time plus miss rate times memory time.' },
    { id: 'speedup', label: 'Speedup vs no cache', format: 'number', precision: 2, suffix: 'x', info: 'Memory time divided by effective access time.' },
    { id: 'miss', label: 'Miss rate', format: 'percent', precision: 2, info: 'One minus the hit rate.' },
  ],
  compute: (v) => {
    const hp = num(v.hit), c = num(v.cacheNs), m = num(v.memNs);
    if (hp === null || c === null || m === null) return { eat: null, note: 'Fill in every field.' };
    if (hp < 0 || hp > 100) return { eat: null, error: 'Hit rate must be between 0 and 100.' };
    if (c < 0 || m < 0) return { eat: null, error: 'Times cannot be negative.' };
    const h = hp / 100;
    const eat = h * c + (1 - h) * m;
    if (eat <= 0) return { eat: null, error: 'Effective time is 0, so speedup is undefined.' };
    const speedup = m / eat;
    const rates = [50, 80, 90, 95, 99, 100];
    const at = (r: number) => (r / 100) * c + (1 - r / 100) * m;
    return {
      eat, speedup, miss: 1 - h,
      tone: speedup >= 10 ? 'good' : speedup >= 2 ? 'ok' : 'warn',
      badge: `${f2(speedup)}x faster`,
      note: 'Simple model: a miss costs the memory time only, with no extra cache lookup time added.',
      chart: { type: 'bar', title: 'Effective access time by hit rate (ns)', categories: rates.map((r) => r + '%'), series: [{ name: 'ns', values: rates.map(at) }], format: { format: 'number' } },
      steps: [
        `Effective time = ${f2(h)} × ${f2(c)} + ${f2(1 - h)} × ${f2(m)} ns`,
        `= ${f2(h * c)} + ${f2((1 - h) * m)} = ${f2(eat)} ns`,
        `Speedup = ${f2(m)} ÷ ${f2(eat)} = ${f2(speedup)}x`,
      ],
    };
  },
  content: {
    formula: ['EAT = hit rate × cache time + (1 − hit rate) × memory time', 'Speedup = memory time ÷ EAT', 'Miss rate = 1 − hit rate'],
    body: [
      'Effective access time is the average time per memory access once you account for both cache hits and misses. This calculator uses the simple textbook model, where a hit costs the cache time and a miss costs the memory time only.',
      'With a 95% hit rate, 1 ns cache and 100 ns memory: 0.95 × 1 + 0.05 × 100 = 0.95 + 5 = 5.95 ns. That is a speedup of 100 ÷ 5.95 = 16.81x over going to memory every time.',
      'The last percent matters a lot. At a 99% hit rate the time drops to 0.99 + 1.00 = 1.99 ns, a 50.25x speedup, because misses are so expensive. Some courses add the cache lookup time to every miss, so check which model your class uses.',
    ],
    faq: [
      { q: 'What is the effective access time formula?', a: 'EAT = h × cache time + (1 − h) × memory time, where h is the hit rate as a fraction.' },
      { q: 'What is the effective access time at 95% hit rate?', a: 'With a 1 ns cache and 100 ns memory it is 5.95 ns, a speedup of 16.81x.' },
      { q: 'Why does 99% beat 95% by so much?', a: 'Misses cost 100 times more than hits here. Cutting misses from 5% to 1% takes the time from 5.95 ns to 1.99 ns.' },
      { q: 'Does a miss include the cache lookup time?', a: 'Not in this model. If yours does, add the cache time to the memory time and use that as the memory time.' },
    ],
    sources: [],
  },
  related: ['amdahls-law', 'api-rate-limit-budget', 'composite-availability'],
  examples: [
    // 0.95*1 + 0.05*100 = 5.95; 100/5.95 = 16.8067
    { values: { hit: 95, cacheNs: 1, memNs: 100 }, expect: { eat: 5.95, speedup: 100 / 5.95, miss: 0.05 }, tolerance: 1e-9 },
    // 0.99 + 1.00 = 1.99; 100/1.99 = 50.2513
    { values: { hit: 99, cacheNs: 1, memNs: 100 }, expect: { eat: 1.99, speedup: 100 / 1.99 }, tolerance: 1e-9 },
  ],
});
