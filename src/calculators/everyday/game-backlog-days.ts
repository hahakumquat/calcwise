import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 0) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'game-backlog-days',
  title: 'Game Backlog Calculator: Days to Finish',
  category: 'everyday',
  description: 'Work out how many days it would take to finish your pile of unplayed games, and whether you ever will if you keep buying new ones every month.',
  keywords: ['game backlog calculator', 'how long to beat my backlog', 'unplayed games', 'pile of shame', 'steam backlog time'],
  updated: '2026-12-04',
  inputs: [
    { id: 'games', label: 'Games in the pile', type: 'number', default: 40, min: 0, step: 1, info: 'How many unplayed or unfinished games you own.' },
    { id: 'hours', label: 'Average hours to finish a game', type: 'number', default: 25, min: 0.1, step: 1, suffix: 'hours', info: 'A rough average. Look up a few titles to get a feel for it.' },
    { id: 'perDay', label: 'Hours played per day', type: 'number', default: 1.5, min: 0.1, step: 0.25, suffix: 'hours', info: 'Your realistic average, including the days you do not play.' },
    { id: 'added', label: 'New games added per month', type: 'number', default: 1, min: 0, step: 1, info: 'Games you buy or are gifted each month.' },
  ],
  outputs: [
    { id: 'days', label: 'Days to clear the pile (no new games)', format: 'integer', suffix: 'days', primary: true, info: 'Total hours ÷ hours per day, rounded up to a whole day.' },
    { id: 'totalHours', label: 'Total hours in the pile', format: 'number', precision: 1, suffix: 'hours', info: 'Games × average hours.' },
    { id: 'monthsClear', label: 'Months to clear (no new games)', format: 'number', precision: 1, suffix: 'months', info: 'Total hours ÷ hours cleared per 30-day month.' },
    { id: 'net', label: 'Net hours cleared per month', format: 'number', precision: 1, suffix: 'hours', info: 'Hours played in 30 days minus hours added by new games. Zero or below means the pile never shrinks.' },
    { id: 'monthsNew', label: 'Months to clear (with new games)', format: 'number', precision: 1, suffix: 'months', info: 'Total hours ÷ net hours cleared per month. Empty if the pile never clears.' },
  ],
  compute: (v) => {
    const g = num(v.games), h = num(v.hours), p = num(v.perDay), a = num(v.added);
    if ([g, h, p, a].some((x) => x === null)) return { days: null };
    if ((g as number) < 0 || (h as number) <= 0 || (p as number) <= 0 || (a as number) < 0) return { days: null, error: 'Hours must be above zero and the game counts cannot be negative.' };
    const G = g as number, H = h as number, P = p as number, A = a as number;
    const totalHours = G * H;
    const days = Math.ceil(totalHours / P - 1e-9);
    const cleared = P * 30;
    const monthsClear = totalHours / cleared;
    const net = cleared - A * H;
    const never = net <= 0 && totalHours > 0;
    const monthsNew = net > 0 ? totalHours / net : null;
    return {
      days,
      totalHours,
      monthsClear,
      net,
      monthsNew,
      tone: never ? 'bad' : monthsNew !== null && monthsNew > 24 ? 'warn' : 'ok',
      badge: never ? 'The pile never clears at this rate' : `${fmt(days)} days if you stop buying`,
      note: never
        ? `You play ${fmt(cleared, 1)} hours a month but add ${fmt(A * H, 1)} hours of new games, so the pile does not shrink.`
        : `Without new games it takes ${fmt(days)} days (${fmt(monthsClear, 1)} months). Adding ${fmt(A)} a month stretches that to ${fmt(monthsNew as number, 1)} months (${fmt((monthsNew as number) / 12, 2)} years).`,
      chart: {
        type: 'bar' as const,
        title: 'Months to clear the pile',
        categories: monthsNew === null ? ['No new games'] : ['No new games', 'With new games'],
        series: [{ name: 'Months', values: monthsNew === null ? [monthsClear] : [monthsClear, monthsNew] }],
        format: { format: 'number' as const, suffix: ' mo' },
        highlight: 0,
      },
      steps: [
        `Total = ${fmt(G)} × ${fmt(H, 1)} h = ${fmt(totalHours, 1)} hours`,
        `Days = ${fmt(totalHours, 1)} ÷ ${fmt(P, 2)} = ${fmt(days)} days`,
        `Cleared per month = ${fmt(P, 2)} × 30 = ${fmt(cleared, 1)} h; added = ${fmt(A)} × ${fmt(H, 1)} = ${fmt(A * H, 1)} h`,
        never ? 'Net is zero or below, so the pile never clears' : `Months = ${fmt(totalHours, 1)} ÷ ${fmt(net, 1)} = ${fmt(monthsNew as number, 1)}`,
      ],
    };
  },
  content: {
    formula: [
      'Total hours = games × average hours to finish',
      'Days = total hours ÷ hours played per day, rounded up',
      'Net per month = hours per day × 30 − new games per month × average hours',
      'Months with new games = total hours ÷ net per month',
    ],
    body: [
      'Enter how many games are waiting, how long a typical one takes and how much you really play. You get the total hours in the pile and how many days it would take to finish them if you stopped buying.',
      'New games change the picture. If the hours you add each month are close to the hours you play, the pile barely shrinks, and if they are higher it grows. The calculator shows that case plainly.',
      'A month is treated as 30 days. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How long would it take to finish 40 games?', a: 'At 25 hours each that is 1,000 hours. Playing 1.5 hours a day takes 667 days, about 22.2 months.' },
      { q: 'What if I keep buying games?', a: 'You clear 45 hours a month but add 25 hours with one new game a month, so the pile shrinks by 20 hours a month. That takes 50 months, about 4.17 years.' },
      { q: 'What if I add more than I play?', a: 'If the hours added are at or above the hours you play, the net is zero or below and the calculator says the pile never clears.' },
      { q: 'Why 30 days to a month?', a: 'It keeps the arithmetic simple. A real month is a little longer, so results are close but not exact.' },
    ],
  },
  related: ['binge-watch-time', 'book-reading-time', 'screen-time-life', 'cost-per-use'],
  examples: [
    // total 40*25 = 1000 h; days ceil(1000/1.5) = 667; cleared 1.5*30 = 45/month; months 1000/45 = 22.2222; net 45 - 25 = 20; monthsNew 1000/20 = 50
    { values: { games: 40, hours: 25, perDay: 1.5, added: 1 }, expect: { totalHours: 1000, days: 667, monthsClear: 22.2222, net: 20, monthsNew: 50 }, tolerance: 1e-3 },
  ],
});
