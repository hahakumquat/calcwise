import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'littles-law',
  title: "Little's Law Calculator (Concurrency)",
  category: 'developer',
  description: "Use Little's law (L = λ × W) to find how many requests are in flight from the arrival rate and response time, and how busy a pool of workers will be.",
  keywords: ["little's law calculator", 'little law concurrency', 'requests in flight calculator', 'connection pool size calculation', 'L = lambda w', 'thread pool utilization', 'queueing theory calculator'],
  updated: '2026-12-02',
  inputs: [
    { id: 'rate', label: 'Arrival rate (requests per second)', type: 'number', default: 50, min: 0, step: 1, info: 'The average number of requests that arrive each second. In steady state this equals throughput.' },
    { id: 'ms', label: 'Average time in system (ms)', type: 'number', default: 200, min: 0, step: 10, suffix: 'ms', info: 'How long a request spends from arrival to completion, including any waiting, in milliseconds.' },
    { id: 'workers', label: 'Workers available (optional)', type: 'number', default: 16, min: 0, step: 1, info: 'Threads, connections or servers that can each handle one request at a time. Leave 0 to skip the utilization check.' },
  ],
  outputs: [
    { id: 'inflight', label: 'Average requests in flight (L)', precision: 3, primary: true, info: 'L = λ × W, with W converted to seconds.' },
    { id: 'util', label: 'Worker utilization', format: 'percent', precision: 1, info: 'L ÷ workers. Above 100% the pool cannot keep up and a queue will grow.' },
    { id: 'maxRate', label: 'Max sustainable rate at this time', precision: 2, info: 'workers ÷ W: the most requests per second the pool can finish at this response time.' },
  ],
  compute: (v) => {
    const rate = num(v.rate), ms = num(v.ms), workers = num(v.workers) ?? 0;
    if (rate === null || ms === null) return { inflight: null };
    if (rate < 0 || ms < 0 || workers < 0) return { inflight: null, error: 'Values cannot be negative.' };
    const w = ms / 1000;
    const L = rate * w;
    const hasPool = workers > 0;
    const util = hasPool ? L / workers : null;
    const maxRate = hasPool && w > 0 ? workers / w : null;
    const over = util !== null && util > 1;
    const base = [rate * 0.5, rate, rate * 1.5, rate * 2].map((r) => +(r * w).toFixed(4));
    return {
      inflight: L, util, maxRate,
      tone: over ? 'warn' : 'ok',
      badge: over ? 'Pool is overloaded' : `${fmt(L, 4)} in flight`,
      note: over
        ? `You need about ${fmt(Math.ceil(L), 4)} workers just to keep up; with ${fmt(workers)} the queue grows and response times climb.`
        : `On average ${fmt(L, 4)} requests are being handled at any moment. Real systems need headroom for bursts, so aim well below 100% utilization.`,
      chart: {
        type: 'bar',
        title: 'Requests in flight as traffic changes',
        categories: ['0.5× load', '1× load', '1.5× load', '2× load'],
        series: [{ name: 'In flight', values: base }],
        format: { format: 'number' },
      },
      steps: [
        `W = ${fmt(ms)} ms ÷ 1000 = ${fmt(w, 6)} s`,
        `L = λ × W = ${fmt(rate)} × ${fmt(w, 6)} = ${fmt(L, 6)}`,
        ...(hasPool ? [`Utilization = ${fmt(L, 6)} ÷ ${fmt(workers)} = ${fmt((util as number) * 100, 4)}%`] : []),
      ],
    };
  },
  content: {
    formula: ['L = λ × W', 'λ: average arrival rate (per second); W: average time in system (seconds); L: average number in system', 'Utilization = L ÷ workers;  max rate = workers ÷ W'],
    body: [
      "Little's law says that in a stable system, the average number of items inside it equals the arrival rate multiplied by the average time each item spends there. It holds for almost any queue, whatever the arrival pattern, which is why engineers use it to size thread pools, database connection pools and server fleets.",
      'For 50 requests per second with a 200 ms response time, W = 0.2 s and L = 50 × 0.2 = 10 requests in flight on average. A pool of 16 workers would be 10 ÷ 16 = 62.5% utilized.',
      'The law needs a steady state: arrivals roughly equal completions over the period you measure. It gives averages, so leave headroom for bursts and slow outliers.',
    ],
    faq: [
      { q: "What is Little's law?", a: 'L = λ × W: the average number of items in a system equals the average arrival rate times the average time each item spends in it.' },
      { q: 'How many requests are in flight at 50 req/s and 200 ms?', a: '50 × 0.2 = 10 requests on average.' },
      { q: 'How big should my connection pool be?', a: 'At least L = λ × W, plus headroom. For 120 req/s and 350 ms, L = 42, so 32 connections are 131.25% utilized and a queue builds up.' },
      { q: 'Does it work if the arrivals are bursty?', a: 'Yes for the averages, as long as the system is stable. It says nothing about peaks, so size above the average.' },
      { q: 'What is the max rate for 16 workers at 200 ms?', a: '16 ÷ 0.2 = 80 requests per second.' },
    ],
    sources: [
      { label: "Little's law (Wikipedia)", url: 'https://en.wikipedia.org/wiki/Little%27s_law' },
    ],
  },
  related: ['api-rate-limit-budget', 'amdahls-law', 'retry-backoff-total-wait', 'uptime-downtime'],
  examples: [
    // L=50*.2=10; util 10/16=.625; max 16/.2=80
    { values: { rate: 50, ms: 200, workers: 16 }, expect: { inflight: 10, util: 0.625, maxRate: 80 }, tolerance: 1e-9 },
    // L=120*.35=42; util 42/32=1.3125; max 32/.35=91.428571
    { values: { rate: 120, ms: 350, workers: 32 }, expect: { inflight: 42, util: 1.3125, maxRate: 91.428571 }, tolerance: 1e-5 },
  ],
});
