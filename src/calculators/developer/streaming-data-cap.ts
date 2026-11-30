import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f = (x: number, d = 2) => Number(x.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'streaming-data-cap',
  title: 'Streaming Data Use Calculator',
  seoTitle: 'Streaming Data Use: GB Per Month vs Your Cap',
  metaDescription: 'Estimate how many GB your streaming uses per hour, day and month from the bitrate, and what share of your monthly data cap it takes. Decimal gigabytes.',
  category: 'developer',
  description: 'Turn a streaming bitrate and your viewing hours into GB per month and the share of your data cap, plus how long until the cap runs out.',
  keywords: ['streaming data usage calculator', 'gb per hour streaming', 'data cap calculator', 'how much data does streaming use', 'mbps to gb per hour'],
  updated: '2026-11-30',
  inputs: [
    { id: 'mbps', label: 'Stream bitrate', type: 'number', default: 5, min: 0, step: 0.5, suffix: 'Mbps', info: 'The bitrate of your stream in megabits per second. It varies by service and quality, so check your service. 5 Mbps is a placeholder.' },
    { id: 'hours', label: 'Hours per day', type: 'number', default: 3, min: 0, max: 24, step: 0.5, suffix: 'h', info: 'Average hours of streaming per day.' },
    { id: 'days', label: 'Days per month', type: 'number', default: 30, min: 0, max: 31, step: 1, info: 'How many days a month you stream.' },
    { id: 'cap', label: 'Monthly data cap', type: 'number', default: 1200, min: 0, step: 50, suffix: 'GB', info: 'Your plan\'s monthly cap in decimal gigabytes (1 GB = 1,000 MB).' },
  ],
  outputs: [
    { id: 'month', label: 'Data per month', format: 'number', precision: 1, suffix: 'GB', primary: true, info: 'GB per day times days per month.' },
    { id: 'share', label: 'Share of your cap', format: 'percent', precision: 1, info: 'Monthly streaming data divided by the cap. Over 100% means you pass the cap.' },
    { id: 'perHour', label: 'Data per hour', format: 'number', precision: 2, suffix: 'GB', info: 'Mbps × 3,600 seconds ÷ 8 bits per byte ÷ 1,000 MB per GB.' },
    { id: 'perDay', label: 'Data per day', format: 'number', precision: 2, suffix: 'GB', info: 'GB per hour times hours per day.' },
    { id: 'hoursToCap', label: 'Hours of streaming to reach the cap', format: 'number', precision: 1, suffix: 'h', info: 'Cap divided by GB per hour.' },
    { id: 'daysToCap', label: 'Days to reach the cap', format: 'number', precision: 1, suffix: 'days', info: 'Cap divided by GB per day, at your daily hours.' },
  ],
  compute: (v) => {
    const mbps = num(v.mbps);
    const hours = num(v.hours);
    const days = num(v.days);
    const cap = num(v.cap);
    if (mbps === null || hours === null || days === null || cap === null) return { month: null };
    if (mbps <= 0) return { month: null, error: 'Enter a bitrate above zero.' };
    if (hours < 0 || days < 0) return { month: null, error: 'Hours and days cannot be negative.' };
    if (cap <= 0) return { month: null, error: 'Enter a data cap above zero.' };
    const perHour = (mbps * 3600) / 8 / 1000;
    const perDay = perHour * hours;
    const month = perDay * days;
    const share = month / cap;
    const hoursToCap = cap / perHour;
    const daysToCap = perDay > 0 ? cap / perDay : null;
    return {
      month,
      share,
      perHour,
      perDay,
      hoursToCap,
      daysToCap,
      tone: share > 1 ? 'bad' : share >= 0.75 ? 'warn' : share >= 0.5 ? 'ok' : 'good',
      badge: share > 1 ? 'Over your cap' : `${f(share * 100, 1)}% of your cap`,
      chart: {
        type: 'bar' as const,
        title: 'Monthly streaming data vs your cap (GB)',
        categories: ['Streaming', 'Cap'],
        series: [{ name: 'GB', values: [month, cap] }],
        format: { format: 'number' as const, precision: 0 },
        highlight: 0,
      },
      steps: [
        `GB per hour = ${mbps} × 3,600 ÷ 8 ÷ 1,000 = ${f(perHour)}`,
        `Per day = ${f(perHour)} × ${hours} = ${f(perDay)} GB`,
        `Per month = ${f(perDay)} × ${days} = ${f(month, 1)} GB`,
        `Share of cap = ${f(month, 1)} ÷ ${f(cap)} = ${f(share * 100, 1)}%`,
      ],
      note: share > 1
        ? `Streaming alone would use ${f(month, 1)} GB, ${f(share * 100, 1)}% of a ${f(cap)} GB cap. Other devices on the network add to this.`
        : `Streaming uses about ${f(month, 1)} GB a month, ${f(share * 100, 1)}% of your cap. Other devices on the network add to this.`,
    };
  },
  content: {
    formula: [
      'GB per hour = Mbps × 3,600 ÷ 8 ÷ 1,000',
      'GB per day = GB per hour × hours per day',
      'GB per month = GB per day × days per month',
      'Share of cap = GB per month ÷ cap',
    ],
    body: [
      'Streaming data use comes down to bitrate. A stream at 5 megabits per second moves 5 million bits every second, which is 2.25 GB in an hour once you divide by 8 bits per byte.',
      'Bitrates vary by service and quality setting, so enter the figure for the stream you actually watch. This calculator uses decimal gigabytes (1 GB = 1,000 MB), the way internet plans usually count. Other devices, downloads and updates on your network add to the total.',
      'The hours-to-cap figure shows how much streaming a month of data buys, which helps you decide whether a lower quality setting is worth it.',
    ],
    sections: [
      {
        heading: 'Worked example',
        paragraphs: ['At 5 Mbps, an hour is 2.25 GB. Three hours a day is 6.75 GB, and 30 days is 202.5 GB, 16.9% of a 1,200 GB cap. The cap would last 533.3 hours of streaming, or 177.8 days at 3 hours a day. At 25 Mbps for 4 hours a day, you use 45 GB a day and 1,350 GB a month, 112.5% of the cap, which runs out after 26.7 days.'],
      },
    ],
    faq: [
      { q: 'How many GB per hour is 5 Mbps?', a: '5 × 3,600 ÷ 8 ÷ 1,000 = 2.25 GB per hour.' },
      { q: 'How much data is 3 hours a day for a month?', a: 'At 5 Mbps, 6.75 GB a day and 202.5 GB over 30 days, 16.9% of a 1,200 GB cap.' },
      { q: 'What happens at 25 Mbps for 4 hours a day?', a: '11.25 GB an hour, 45 GB a day and 1,350 GB a month, which is 112.5% of a 1,200 GB cap, reached after 26.7 days.' },
      { q: 'Does this count other devices?', a: 'No. Add the use of other devices on the same connection to the total yourself.' },
    ],
    sources: [],
  },
  related: ['video-bitrate-size', 'download-time'],
  examples: [
    // 5 x 3600 / 8 / 1000 = 2.25; x3 = 6.75; x30 = 202.5; /1200 = .16875; 1200/2.25 = 533.33; 1200/6.75 = 177.78
    { values: { mbps: 5, hours: 3, days: 30, cap: 1200 }, expect: { perHour: 2.25, perDay: 6.75, month: 202.5, share: 0.16875, hoursToCap: 533.33, daysToCap: 177.78 }, tolerance: 0.01 },
    // 25 Mbps = 11.25 GB/h; x4 = 45; x30 = 1350; /1200 = 1.125; 1200/45 = 26.67
    { values: { mbps: 25, hours: 4, days: 30, cap: 1200 }, expect: { perHour: 11.25, perDay: 45, month: 1350, share: 1.125, daysToCap: 26.67 }, tolerance: 0.01 },
  ],
});
