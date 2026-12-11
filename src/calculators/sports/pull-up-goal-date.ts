import { defineCalculator } from '../../lib/types';
import { num, parseDate, formatDate } from '../../lib/math';
import { addDays } from '../../lib/helpers/health';
import { ceilSafe, isoDate } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 0) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'pull-up-goal-date',
  title: 'Pull-Up Goal Date Calculator',
  category: 'sports',
  description: 'Find the date you could reach your pull-up goal from your current max, how many weeks each extra rep takes and your start date, with total sessions needed.',
  keywords: ['how long to do 10 pull ups', 'pull up goal date', 'pull up progression calculator', 'how many weeks to get more pull ups', 'pull up training plan'],
  updated: '2026-12-11',
  inputs: [
    { id: 'current', label: 'Current max reps', type: 'number', default: 3, min: 0, max: 50, step: 1, info: 'The most strict pull-ups you can do in one set today.' },
    { id: 'goal', label: 'Goal reps', type: 'number', default: 10, min: 1, max: 100, step: 1, info: 'The number of reps you are aiming for. It must be higher than your current max.' },
    { id: 'pace', label: 'Weeks per extra rep', type: 'number', default: 2, min: 0.5, max: 12, step: 0.5, info: 'A planning assumption, not a promise. Progress varies a lot and usually slows as the numbers grow.' },
    { id: 'sessions', label: 'Sessions per week', type: 'number', default: 3, min: 1, max: 7, step: 1, info: 'How many pull-up sessions you plan each week.' },
    { id: 'start', label: 'Start date', type: 'date', default: '2027-01-04', info: 'The day you begin training.' },
  ],
  outputs: [
    { id: 'goalDate', label: 'Date you reach the goal', format: 'text', primary: true, info: 'Start date + weeks needed × 7 days.' },
    { id: 'weekday', label: 'Weekday', format: 'text', info: 'The day of the week of the goal date.' },
    { id: 'weeks', label: 'Weeks needed', format: 'number', precision: 1, suffix: 'weeks', info: 'Reps still to add × weeks per extra rep.' },
    { id: 'totalSessions', label: 'Total training sessions', format: 'integer', info: 'Weeks needed × sessions per week, rounded up.' },
    { id: 'toAdd', label: 'Reps still to add', format: 'integer', info: 'Goal reps − current max reps.' },
  ],
  compute: (v) => {
    const cur = num(v.current), goal = num(v.goal), pace = num(v.pace), per = num(v.sessions);
    const start = parseDate(v.start);
    if (cur === null || goal === null || pace === null || per === null || !start) return { goalDate: null };
    if (cur < 0 || goal < 1 || pace <= 0 || per < 1) return { goalDate: null, error: 'Enter reps of zero or more, a pace above 0 and at least 1 session a week.' };
    if (goal <= cur) return { goalDate: null, error: 'The goal must be higher than your current max.' };
    const toAdd = goal - cur;
    const weeks = toAdd * pace;
    const end = addDays(start, Math.round(weeks * 7));
    const sessions = ceilSafe(weeks * per);
    const xs: number[] = [], ys: number[] = [];
    const steps = Math.min(toAdd, 100);
    for (let i = 0; i <= steps; i++) { xs.push(+(i * pace).toFixed(2)); ys.push(cur + i); }
    const weekday = end.toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
    return {
      goalDate: formatDate(end), weekday, weeks, totalSessions: sessions, toAdd,
      tone: 'good' as const,
      badge: `${fmt(goal)} pull-ups by ${end.toLocaleDateString('en-US', { month: 'long', day: 'numeric', timeZone: 'UTC' })}`,
      note: 'A planning aid, not a promise or medical advice. Rest days matter, so stop if something hurts and ask a clinician or coach if you have concerns.',
      chart: { type: 'line' as const, title: 'Max reps by week', x: xs, xLabel: 'Week', series: [{ name: 'Max reps', values: ys }], yFormat: { format: 'integer' as const } },
      steps: [
        `Reps to add = ${fmt(goal)} − ${fmt(cur)} = ${fmt(toAdd)}`,
        `Weeks = ${fmt(toAdd)} × ${fmt(pace, 1)} = ${fmt(weeks, 1)}`,
        `Goal date = ${isoDate(start)} + ${Math.round(weeks * 7)} days = ${isoDate(end)} (${weekday})`,
        `Sessions = ${fmt(weeks, 1)} × ${fmt(per)} = ${sessions}`,
      ],
    };
  },
  content: {
    formula: [
      'Reps to add = goal − current max',
      'Weeks = reps to add × weeks per extra rep',
      'Goal date = start date + weeks × 7 days; sessions = weeks × sessions per week, rounded up',
    ],
    body: [
      'Pull-up progress is usually slow and uneven, so this calculator turns one planning number, the weeks you expect each extra rep to take, into a date. Going from 3 to 10 reps at 2 weeks per rep is 7 × 2 = 14 weeks.',
      'The pace is an assumption you set, not a promise. Reps often come more slowly near the goal, so try a slower pace for a cautious date. This is a planning aid and not medical advice.',
    ],
    faq: [
      { q: 'Is 2 weeks per rep realistic?', a: 'It varies a lot between people. It is only a planning figure, so adjust it. At 2 weeks per rep, 3 to 10 reps takes 14 weeks; from a 2027-01-04 start that is 2027-04-12, a Monday, with 42 sessions at 3 a week.' },
      { q: 'What if I can do zero?', a: 'Enter 0 as your current max. For 0 to 5 at 1 week per rep and 3 sessions a week, you get 5 weeks, 2027-02-08 and 15 sessions. This page gives no coaching on assisted or negative reps.' },
      { q: 'Why do reps slow down near the goal?', a: 'Each extra rep is a bigger jump in relative effort. Enter a slower pace to allow for it.' },
      { q: 'Do rest days matter?', a: 'Yes. Recovery is part of progress, so the sessions figure is a count, not a target to push through pain.' },
      { q: 'Is this medical advice?', a: 'No. Ask a clinician or qualified coach if you have health concerns.' },
    ],
    sources: [],
  },
  related: ['plank-hold-progression', 'rep-challenge', 'one-rep-max', 'bodyweight-strength-ratio'],
  examples: [
    // add 7; weeks 14; 2027-01-04 + 98 days = 2027-04-12 (Monday); sessions 42
    { values: { current: 3, goal: 10, pace: 2, sessions: 3, start: '2027-01-04' }, expect: { toAdd: 7, weeks: 14, goalDate: 'Mon, April 12, 2027', weekday: 'Monday', totalSessions: 42 } },
    // add 5; weeks 5; + 35 days = 2027-02-08 (Monday); sessions 15
    { values: { current: 0, goal: 5, pace: 1, sessions: 3, start: '2027-01-04' }, expect: { toAdd: 5, weeks: 5, goalDate: 'Mon, February 8, 2027', weekday: 'Monday', totalSessions: 15 } },
  ],
});
