import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

export default defineCalculator({
  slug: 'mm1-queue',
  title: 'M/M/1 Queue Calculator (Wait Time)',
  category: 'developer',
  description: 'Work out utilization, average queue length and average wait for an M/M/1 queue from arrival rate and service rate. See why delays explode near full load.',
  keywords: ['mm1 queue calculator', 'm/m/1 queue', 'queueing theory calculator', 'average wait time queue', 'server utilization', 'queue length formula'],
  updated: '2026-12-06',
  inputs: [
    { id: 'lambda', label: 'Arrival rate (λ)', type: 'number', suffix: 'per second', default: 8, min: 0, step: 0.5, info: 'Average number of requests or customers arriving per unit of time.' },
    { id: 'mu', label: 'Service rate (μ)', type: 'number', suffix: 'per second', default: 10, min: 0, step: 0.5, info: 'Average number one server can finish per unit of time, in the same unit as the arrival rate.' },
  ],
  outputs: [
    { id: 'rho', label: 'Utilization (ρ)', format: 'percent', precision: 1, primary: true, info: 'λ ÷ μ, the share of time the server is busy.' },
    { id: 'l', label: 'Average number in system (L)', precision: 2, info: 'ρ ÷ (1 − ρ), including the one being served.' },
    { id: 'lq', label: 'Average number waiting (Lq)', precision: 2, info: 'ρ² ÷ (1 − ρ).' },
    { id: 'w', label: 'Average time in system (W)', precision: 3, suffix: 's', info: '1 ÷ (μ − λ), waiting plus service. Shown in the time unit of the rates (seconds if the rates are per second).' },
    { id: 'wq', label: 'Average wait in queue (Wq)', precision: 3, suffix: 's', info: 'ρ ÷ (μ − λ), waiting only.' },
  ],
  compute: (v) => {
    const l = num(v.lambda), m = num(v.mu);
    if (l === null || m === null) return { rho: null };
    if (l < 0 || m <= 0) return { rho: null, error: 'The service rate must be above 0 and the arrival rate cannot be negative.' };
    if (l >= m) return { rho: null, error: 'Arrivals are at least as fast as service (ρ ≥ 1), so the queue grows without bound and has no steady state.' };
    const rho = l / m;
    const L = rho / (1 - rho);
    const ys: number[] = [];
    const xs: number[] = [];
    for (let p = 10; p <= 95; p += 5) {
      xs.push(p);
      ys.push(1 / (m * (1 - p / 100)));
    }
    return {
      rho,
      l: L,
      lq: (rho * rho) / (1 - rho),
      w: 1 / (m - l),
      wq: rho / (m - l),
      tone: rho < 0.7 ? 'good' : rho < 0.85 ? 'ok' : 'warn',
      badge: rho < 0.7 ? 'Comfortable load' : rho < 0.85 ? 'Getting busy' : 'Near saturation',
      note: 'Assumes random (Poisson) arrivals, exponential service times and one server. Real systems with bursts or varied job sizes wait longer.',
      chart: {
        type: 'line',
        title: 'Time in system vs utilization',
        x: xs,
        xLabel: 'Utilization (%)',
        yLabel: 'Time in system',
        series: [{ name: 'W', values: ys }],
        markers: [{ x: Math.round(rho * 100 / 5) * 5, label: 'You' }],
      },
      steps: [
        `ρ = ${l} ÷ ${m} = ${rho.toFixed(3)}`,
        `L = ${rho.toFixed(3)} ÷ (1 − ${rho.toFixed(3)}) = ${L.toFixed(2)}`,
        `W = 1 ÷ (${m} − ${l}) = ${(1 / (m - l)).toFixed(3)}`,
      ],
    };
  },
  content: {
    formula: ['ρ = λ ÷ μ', 'L = ρ ÷ (1 − ρ), Lq = ρ² ÷ (1 − ρ)', 'W = 1 ÷ (μ − λ), Wq = ρ ÷ (μ − λ)'],
    body: [
      'An M/M/1 queue has random arrivals, random service times and a single server. It is the simplest model in queueing theory and a useful rule of thumb for a web server, a support desk or a checkout lane.',
      'Enter how many jobs arrive and how many the server can finish in the same time unit. The calculator gives utilization, the average number in the system and waiting, and the average time spent. The rates must be in the same unit; the times then come out in that unit too.',
      'The key lesson is the curve: waiting time grows slowly until utilization passes about 70 to 80%, then shoots up. At 100% there is no steady state at all, so the calculator reports an error when arrivals match or exceed service capacity.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['8 arrivals and 10 services per second give ρ = 0.8. Then L = 0.8 ÷ 0.2 = 4 jobs in the system, Lq = 0.64 ÷ 0.2 = 3.2 waiting, W = 1 ÷ 2 = 0.5 s and Wq = 0.8 ÷ 2 = 0.4 s. Check with Little’s law: L = λ × W = 8 × 0.5 = 4.'] },
    ],
    faq: [
      { q: 'What does M/M/1 mean?', a: 'The first M is random (Markovian) arrivals, the second M is exponential service times, and 1 is one server.' },
      { q: 'What is the average wait at 8 arrivals and 10 services per second?', a: 'Utilization is 80%, the average time in the system is 0.5 s and the average wait in the queue is 0.4 s.' },
      { q: 'Why does the queue blow up near 100% utilization?', a: 'Waiting time is 1 ÷ (μ − λ). As λ approaches μ the gap shrinks to zero, so the wait grows without limit.' },
      { q: 'What if arrivals exceed the service rate?', a: 'The queue grows forever and there is no steady-state average, so the calculator shows an error instead of a number.' },
    ],
    sources: [
      { label: 'Kleinrock, L. (1975). Queueing Systems, Volume 1: Theory. Wiley' },
    ],
  },
  related: ['littles-law', 'retry-backoff-total-wait'],
  examples: [
    { values: { lambda: 8, mu: 10 }, expect: { rho: 0.8, l: 4, lq: 3.2, w: 0.5, wq: 0.4 }, tolerance: 1e-9 },
    { values: { lambda: 5, mu: 10 }, expect: { rho: 0.5, l: 1, lq: 0.5, w: 0.2, wq: 0.1 }, tolerance: 1e-9 },
    // ρ = 0.9; L = 9; Lq = 0.81 / 0.1 = 8.1; W = 1; Wq = 0.9
    { values: { lambda: 9, mu: 10 }, expect: { rho: 0.9, l: 9, lq: 8.1, w: 1, wq: 0.9 }, tolerance: 1e-9 },
  ],
});
