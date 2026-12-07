import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f0 = (n: number) => Math.round(n).toLocaleString('en-US');
const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'inbox-zero-days',
  title: 'Inbox Zero Calculator: Days to Clear',
  category: 'everyday',
  description: 'Find how many days it takes to clear your unread emails, given how many arrive and how many you clear each day, and the pace you need to ever reach zero.',
  keywords: ['inbox zero calculator', 'how long to clear my inbox', 'unread emails days', 'email backlog calculator', 'inbox zero'],
  updated: '2026-12-02',
  inputs: [
    { id: 'unread', label: 'Unread emails now', type: 'number', default: 12400, min: 0, max: 100000000, step: 100, info: 'The unread count your inbox shows today.' },
    { id: 'incoming', label: 'New emails per day', type: 'number', default: 80, min: 0, max: 100000, step: 5, info: 'Roughly how many new messages land in your inbox each day.' },
    { id: 'cleared', label: 'Emails you clear per day', type: 'number', default: 150, min: 0, max: 100000, step: 5, info: 'Read, archived or deleted per day, including the new ones.' },
  ],
  outputs: [
    { id: 'days', label: 'Days to inbox zero', format: 'number', precision: 0, suffix: 'days', primary: true, info: 'Unread emails divided by net clearing per day, rounded up.' },
    { id: 'net', label: 'Net cleared per day', format: 'number', precision: 0, info: 'Cleared per day minus new per day.' },
    { id: 'breakEven', label: 'Break-even clearing rate', format: 'number', precision: 0, suffix: 'per day', info: 'Clearing exactly as many as arrive keeps the pile the same size. You need to beat this.' },
  ],
  compute: (v) => {
    const u = num(v.unread), n = num(v.incoming), c = num(v.cleared);
    if (u === null || n === null || c === null) return { days: null, note: 'Fill in every field.' };
    if (u < 0 || n < 0 || c < 0) return { days: null, error: 'Values cannot be negative.' };
    const net = c - n;
    if (u === 0) return { days: 0, net, breakEven: n, tone: 'good', badge: 'Already at zero', note: 'Nothing unread, so there is nothing to clear.' };
    if (net <= 0) {
      return {
        days: 'Never',
        net,
        breakEven: n,
        tone: 'bad',
        badge: 'Never clears',
        note: `At ${f0(c)} cleared and ${f0(n)} arriving per day the pile does not shrink. You need to clear more than ${f0(n)} a day to get anywhere.`,
        chart: { type: 'bar', title: 'Emails per day', categories: ['Arriving', 'You clear'], series: [{ name: 'Emails per day', values: [n, c] }], format: { format: 'integer' }, highlight: 1 },
      };
    }
    const exact = u / net;
    const days = Math.ceil(exact);
    return {
      days,
      net,
      breakEven: n,
      tone: days <= 30 ? 'good' : 'ok',
      badge: days <= 30 ? 'Within a month' : `${f0(days)} days to go`,
      note: `Clearing ${f0(c)} a day while ${f0(n)} arrive nets ${f0(net)} fewer unread each day, so ${f0(u)} emails take about ${f2(exact)} days, rounded up to ${f0(days)}.`,
      chart: { type: 'bar', title: 'Emails per day', categories: ['Arriving', 'You clear'], series: [{ name: 'Emails per day', values: [n, c] }], format: { format: 'integer' }, highlight: 1 },
      steps: [
        `Net per day = ${f0(c)} − ${f0(n)} = ${f0(net)}`,
        `Days = ${f0(u)} ÷ ${f0(net)} = ${f2(exact)}`,
        `Rounded up = ${f0(days)} days`,
      ],
    };
  },
  content: {
    formula: ['Net cleared per day = cleared per day − new per day', 'Days to inbox zero = unread ÷ net cleared per day, rounded up', 'If net is 0 or less, the inbox never clears'],
    body: [
      'A big unread count feels endless, but the maths is simple. New mail keeps arriving, so only the difference between what you clear and what comes in shrinks the pile. Enter your unread count, how many emails arrive and how many you clear per day to see how long inbox zero will take.',
      'With 12,400 unread, 80 new and 150 cleared per day, you net 70 a day. 12,400 ÷ 70 is about 177.14, so it takes 178 days. If you clear no more than arrive, the pile never shrinks, and the break-even rate shown is the number you need to beat.',
      'This assumes steady numbers every day. Real inboxes are lumpy, and unsubscribing from newsletters lowers the incoming figure, which speeds things up more than most people expect. Everything runs in your browser and nothing is stored.',
    ],
    faq: [
      { q: 'How long will it take to clear 12,400 unread emails?', a: 'With 80 new emails and 150 cleared per day, you net 70 per day, so it takes 178 days (12,400 ÷ 70 = 177.14, rounded up).' },
      { q: 'What if I clear fewer emails than arrive?', a: 'The calculator says the inbox never clears. The unread pile grows or stays the same, and the break-even rate equals the number of new emails per day.' },
      { q: 'Does unsubscribing help?', a: 'Yes. Cutting new emails per day raises your net clearing without any extra effort. Dropping from 80 to 40 a day would take the default example from 70 net to 110 net per day.' },
    ],
    sources: [],
  },
  related: ['real-hourly-wage', 'reading-goal', 'toothpaste-tube-lasts', 'twelve-days-of-christmas'],
  examples: [
    // net = 150 - 80 = 70; 12400 / 70 = 177.14 -> 178
    { values: { unread: 12400, incoming: 80, cleared: 150 }, expect: { days: 178, net: 70, breakEven: 80 }, tolerance: 1e-9 },
    // net = 100; 1000 / 100 = 10 exactly
    { values: { unread: 1000, incoming: 50, cleared: 150 }, expect: { days: 10, net: 100 }, tolerance: 1e-9 },
    // net = 0 -> never
    { values: { unread: 500, incoming: 100, cleared: 100 }, expect: { days: 'Never', net: 0, breakEven: 100 } },
  ],
});
