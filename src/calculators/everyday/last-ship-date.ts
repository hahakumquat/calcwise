import { defineCalculator } from '../../lib/types';
import { num, parseDate, formatDate, DAY_MS } from '../../lib/math';
import { isoDate } from '../../lib/helpers/everyday';

export default defineCalculator({
  slug: 'last-ship-date',
  title: 'Last Ship Date Calculator',
  category: 'everyday',
  description: 'Find the last day to post a gift so it arrives on time, by stepping back transit and buffer business days from the date you need it.',
  keywords: ['last day to ship for christmas', 'ship by date', 'shipping deadline calculator', 'holiday shipping deadline', 'business days before delivery'],
  updated: '2026-12-01',
  inputs: [
    { id: 'needed', label: 'Needed-by date', type: 'date', default: '2026-12-23', info: 'The day the parcel must be at the door.' },
    { id: 'transit', label: 'Transit business days', type: 'number', default: 5, min: 0, step: 1, suffix: 'days', info: 'The carrier\'s own estimate for your service and route, in business days (Monday to Friday).' },
    { id: 'buffer', label: 'Buffer business days', type: 'number', default: 1, min: 0, step: 1, suffix: 'days', info: 'Extra days for delays. Holiday weeks are busy, so a buffer is wise.' },
  ],
  outputs: [
    { id: 'shipBy', label: 'Ship by', format: 'text', primary: true, info: 'The needed-by date stepped back by transit plus buffer business days.' },
    { id: 'shipByIso', label: 'Ship by (yyyy-mm-dd)', format: 'text', info: 'The same date in year-month-day form.' },
    { id: 'totalDays', label: 'Business days stepped back', format: 'integer', info: 'Transit days plus buffer days.' },
    { id: 'calendarDays', label: 'Calendar days before needed date', format: 'integer', info: 'Calendar days between the ship-by date and the needed-by date.' },
  ],
  compute: (v) => {
    const needed = parseDate(v.needed), t = num(v.transit), b = num(v.buffer);
    if (!needed || t === null || b === null || t < 0 || b < 0) return { shipBy: null };
    const total = Math.round(t + b);
    let d = needed;
    let left = total;
    while (left > 0) {
      d = new Date(d.getTime() - DAY_MS);
      const wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6) left--;
    }
    const calendarDays = Math.round((needed.getTime() - d.getTime()) / DAY_MS);
    const wdNeeded = needed.getUTCDay();
    const weekendNote = wdNeeded === 0 || wdNeeded === 6 ? ' The needed-by date is a weekend, so counting starts from the weekend day.' : '';
    return {
      shipBy: formatDate(d),
      shipByIso: isoDate(d),
      totalDays: total,
      calendarDays,
      tone: 'good',
      badge: `Ship by ${isoDate(d)}`,
      note: 'Ignores public holidays and carrier cut-off times. Check the carrier\'s own deadlines.' + weekendNote,
      chart: {
        type: 'bar',
        title: 'Business days before the needed date',
        categories: ['Transit', 'Buffer'],
        series: [{ name: 'Days', values: [t, b] }],
        format: { format: 'integer', suffix: 'days' },
        highlight: 0,
      },
      steps: [
        `Step back ${t} + ${b} = ${total} business days (Monday to Friday) from ${isoDate(needed)}`,
        `Ship by ${isoDate(d)}, ${calendarDays} calendar days earlier`,
      ],
    };
  },
  content: {
    formula: ['Ship by = needed-by date stepped back (transit + buffer) business days, skipping Saturday and Sunday'],
    body: [
      'Start from the day the parcel must arrive and count backwards, skipping weekends. Use the carrier\'s own transit estimate, then add a buffer for holiday delays.',
      'Example: needed Wednesday 2026-12-23 with 5 transit days and 1 buffer day. Stepping back 6 business days gives Dec 22, 21, 18, 17, 16, 15, so ship by Tuesday 2026-12-15. Needed Friday 2026-12-18 with 3 + 1 days gives Monday 2026-12-14.',
      'This ignores public holidays and carrier cut-off times, so check the carrier. To compare shipping with buying in store, see the ship vs store gift calculator, and for cards see the holiday card cost calculator.',
    ],
    faq: [
      { q: 'What is the last day to ship for 23 December?', a: 'With 5 transit days and a 1 day buffer, ship by Tuesday 2026-12-15.' },
      { q: 'Do weekends count?', a: 'No. Only Monday to Friday are counted as business days.' },
      { q: 'Are holidays included?', a: 'No. Public holidays and carrier cut-off times are not included, so check the carrier.' },
    ],
  },
  related: ['ship-vs-store-gift', 'holiday-card-cost'],
  examples: [
    // Wed 12-23 back 6 bd: 22,21,18,17,16,15 -> 2026-12-15
    { values: { needed: '2026-12-23', transit: 5, buffer: 1 }, expect: { shipByIso: '2026-12-15', totalDays: 6 } },
    // Fri 12-18 back 4 bd: 17,16,15,14 -> Mon 12-14
    { values: { needed: '2026-12-18', transit: 3, buffer: 1 }, expect: { shipByIso: '2026-12-14', totalDays: 4 } },
  ],
});
