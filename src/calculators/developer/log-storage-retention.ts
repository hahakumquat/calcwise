import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'log-storage-retention',
  title: 'Log Storage and Retention Calculator',
  category: 'developer',
  description: 'Estimate log storage and cost. Enter events per day, bytes per event, retention days, compression and replicas to get GB stored and monthly storage cost.',
  keywords: ['log storage calculator', 'log retention storage size', 'how much storage for logs', 'log volume per day', 'logging cost estimate'],
  updated: '2026-12-01',
  inputs: [
    { id: 'events', label: 'Log events per day', type: 'number', default: 5000000, min: 0, step: 100000, info: 'Average number of log lines or events written each day.' },
    { id: 'bytes', label: 'Average event size', type: 'number', suffix: 'bytes', default: 500, min: 1, step: 50, info: 'Average size of one event including fields and metadata.' },
    { id: 'days', label: 'Retention', type: 'number', suffix: 'days', default: 30, min: 1, step: 1, info: 'How long you keep logs before deleting them.' },
    { id: 'compression', label: 'Compression ratio', type: 'number', suffix: ': 1', default: 5, min: 1, step: 0.5, info: 'Raw size ÷ stored size. Use 1 for no compression.' },
    { id: 'replicas', label: 'Copies stored', type: 'number', default: 2, min: 1, step: 1, info: 'Total copies kept, including the original.' },
    { id: 'price', label: 'Storage price', type: 'number', prefix: '$', suffix: '/GB-month', default: 0.023, min: 0, step: 0.001, info: 'Per GB per month, from your provider or your own hardware cost.' },
  ],
  outputs: [
    { id: 'stored', label: 'Storage needed', format: 'number', precision: 1, suffix: 'GB', primary: true, info: 'Raw per day × days ÷ compression × copies.' },
    { id: 'perDay', label: 'Raw logs per day', format: 'number', precision: 2, suffix: 'GB', info: 'Events × bytes ÷ 1,000,000,000.' },
    { id: 'raw', label: 'Raw logs over retention', format: 'number', precision: 1, suffix: 'GB', info: 'Raw per day × retention days.' },
    { id: 'cost', label: 'Storage cost per month', format: 'currency', info: 'Storage needed × price per GB-month.' },
  ],
  compute: (v) => {
    const e = num(v.events), b = num(v.bytes), d = num(v.days), c = num(v.compression), r = num(v.replicas), p = num(v.price);
    if ([e, b, d, c, r, p].some((x) => x === null)) return { stored: null };
    if (e! < 0 || b! < 1 || d! < 1 || c! < 1 || r! < 1 || p! < 0) return { stored: null, error: 'Enter events and price of 0 or more, event size, retention, compression and copies of at least 1.' };
    const perDay = (e! * b!) / 1e9;
    const raw = perDay * d!;
    const compressed = raw / c!;
    const stored = compressed * r!;
    const cost = stored * p!;
    return {
      stored,
      perDay,
      raw,
      cost,
      chart: {
        type: 'bar',
        title: 'Storage at each step (GB)',
        categories: ['Raw logs', 'After compression', 'With copies'],
        series: [{ name: 'GB', values: [+raw.toFixed(3), +compressed.toFixed(3), +stored.toFixed(3)] }],
        format: { format: 'number' },
      },
      tone: 'good',
      badge: `${fmt(+stored.toFixed(1))} GB for ${fmt(d!)} days`,
      steps: [
        `Raw per day = ${fmt(e!)} × ${fmt(b!)} bytes ÷ 1e9 = ${fmt(+perDay.toFixed(3))} GB`,
        `Raw over ${fmt(d!)} days = ${fmt(+raw.toFixed(3))} GB, after ${fmt(c!)}:1 compression = ${fmt(+compressed.toFixed(3))} GB`,
        `With ${fmt(r!)} copies = ${fmt(+stored.toFixed(3))} GB, cost = ${fmt(+cost.toFixed(3))} per month`,
      ],
      note: 'Uses decimal gigabytes (1 GB = 1,000,000,000 bytes) and steady volume. Indexes, overhead and traffic spikes add to this, so keep headroom.',
    };
  },
  content: {
    formula: [
      'Raw per day (GB) = events per day × bytes per event ÷ 1,000,000,000',
      'Storage needed = raw per day × retention days ÷ compression ratio × copies',
      'Monthly cost = storage needed × price per GB-month',
    ],
    body: [
      'Log storage grows with how much you write each day and how long you keep it. Compression shrinks the data, and each extra copy for safety multiplies it again.',
      'Measure your real average event size and daily volume from your logging system, then enter your own compression ratio and price.',
      'Everything runs in your browser and nothing is stored. See also the disk fill time and monthly data transfer calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How much raw log data is 5 million events of 500 bytes a day?', a: '5,000,000 × 500 = 2,500,000,000 bytes, which is 2.5 GB per day.' },
      { q: 'How much storage for 30 days at 5:1 compression with 2 copies?', a: '2.5 × 30 = 75 GB raw. 75 ÷ 5 = 15 GB compressed. 15 × 2 = 30 GB stored.' },
      { q: 'What does that cost at $0.023 per GB-month?', a: '30 × $0.023 = $0.69 per month.' },
      { q: 'What if I do not compress or copy?', a: 'Set compression to 1 and copies to 1. With 100,000 events of 1,000 bytes for 90 days, you store 0.1 × 90 = 9 GB.' },
    ],
    sources: [],
  },
  related: ['disk-fill-time', 'monthly-data-transfer', 'cloud-storage-vs-drive'],
  examples: [
    // perDay 5e6*500/1e9 = 2.5; raw 2.5*30 = 75; /5 = 15; *2 = 30; cost 30*0.023 = 0.69
    { values: { events: 5000000, bytes: 500, days: 30, compression: 5, replicas: 2, price: 0.023 }, expect: { stored: 30, perDay: 2.5, raw: 75, cost: 0.69 }, tolerance: 1e-6 },
    // perDay 1e5*1000/1e9 = 0.1; raw 0.1*90 = 9; no compression/copies -> 9; cost 9*0.1 = 0.9
    { values: { events: 100000, bytes: 1000, days: 90, compression: 1, replicas: 1, price: 0.1 }, expect: { stored: 9, perDay: 0.1, raw: 9, cost: 0.9 }, tolerance: 1e-6 },
  ],
});
