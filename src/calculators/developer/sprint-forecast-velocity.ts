import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'sprint-forecast-velocity',
  title: 'Sprint Forecast from Velocity Calculator',
  metaDescription: 'How many sprints to finish your backlog? Enter remaining story points and your last three velocities for expected, optimistic and cautious sprints.',
  category: 'developer',
  description: 'Forecast how many sprints and weeks a backlog will take from remaining story points and your recent velocity.',
  keywords: ['sprint forecast calculator', 'how many sprints to finish backlog', 'velocity forecast', 'story points remaining', 'agile release forecast'],
  updated: '2026-12-11',
  inputs: [
    { id: 'points', label: 'Remaining points', type: 'number', default: 120, min: 0, step: 1, info: 'Story points left in the backlog.' },
    { id: 'v1', label: 'Velocity, sprint 1', type: 'number', suffix: 'pts', default: 22, min: 0, step: 1, info: 'Points completed in the third most recent sprint.' },
    { id: 'v2', label: 'Velocity, sprint 2', type: 'number', suffix: 'pts', default: 24, min: 0, step: 1, info: 'Points completed in the second most recent sprint.' },
    { id: 'v3', label: 'Velocity, sprint 3', type: 'number', suffix: 'pts', default: 26, min: 0, step: 1, info: 'Points completed in the latest sprint.' },
    { id: 'len', label: 'Sprint length', type: 'number', suffix: 'weeks', default: 2, min: 0.5, step: 0.5, info: 'Calendar weeks per sprint.' },
  ],
  outputs: [
    { id: 'sprints', label: 'Sprints needed (average velocity)', format: 'integer', primary: true, info: 'Remaining points ÷ average velocity, rounded up.' },
    { id: 'weeks', label: 'Weeks', format: 'number', precision: 1, suffix: 'weeks', info: 'Sprints × sprint length.' },
    { id: 'avg', label: 'Average velocity', format: 'number', precision: 1, suffix: 'pts/sprint', info: 'Mean of the three velocities.' },
    { id: 'best', label: 'Optimistic sprints', format: 'integer', info: 'Remaining points ÷ highest velocity, rounded up.' },
    { id: 'worst', label: 'Cautious sprints', format: 'integer', info: 'Remaining points ÷ lowest velocity, rounded up.' },
  ],
  compute: (v) => {
    const p = num(v.points), a = num(v.v1), b = num(v.v2), c = num(v.v3), l = num(v.len);
    if ([p, a, b, c, l].some((x) => x === null)) return { sprints: null };
    if (p! < 0 || a! < 0 || b! < 0 || c! < 0 || l! <= 0) return { sprints: null, error: 'Enter remaining points and velocities of 0 or more, and a sprint length above 0.' };
    const hi = Math.max(a!, b!, c!), lo = Math.min(a!, b!, c!);
    const avg = (a! + b! + c!) / 3;
    if (lo <= 0) return { sprints: null, error: 'Every velocity must be above 0 to forecast a finish.' };
    const cnt = (vel: number) => Math.ceil(p! / vel - 1e-9);
    const sprints = cnt(avg), best = cnt(hi), worst = cnt(lo);
    return {
      sprints,
      weeks: sprints * l!,
      avg,
      best,
      worst,
      tone: worst - best > 2 ? 'warn' : 'good',
      badge: `${fmt(best)} to ${fmt(worst)} sprints`,
      note: `Expect about ${fmt(sprints)} sprints (${fmt(+(sprints * l!).toFixed(1))} weeks). Using your best sprint it is ${fmt(best)}, and using your worst it is ${fmt(worst)}. Velocity is a rough guide and scope often changes, so re-run it every sprint.`,
      chart: {
        type: 'bar' as const,
        title: 'Sprints needed',
        categories: ['Optimistic', 'Average', 'Cautious'],
        series: [{ name: 'Sprints', values: [best, sprints, worst] }],
        format: { format: 'integer' },
        highlight: 1,
      },
      steps: [
        `Average velocity = (${fmt(a!)} + ${fmt(b!)} + ${fmt(c!)}) ÷ 3 = ${fmt(+avg.toFixed(2))}`,
        `Sprints = ${fmt(p!)} ÷ ${fmt(+avg.toFixed(2))} = ${fmt(+(p! / avg).toFixed(2))}, rounded up = ${fmt(sprints)}`,
        `Weeks = ${fmt(sprints)} × ${fmt(l!)} = ${fmt(+(sprints * l!).toFixed(1))}`,
        `Optimistic: ${fmt(p!)} ÷ ${fmt(hi)} = ${fmt(+(p! / hi).toFixed(2))} → ${fmt(best)}; cautious: ${fmt(p!)} ÷ ${fmt(lo)} = ${fmt(+(p! / lo).toFixed(2))} → ${fmt(worst)}`,
      ],
    };
  },
  content: {
    formula: [
      'Average velocity = (v1 + v2 + v3) ÷ 3',
      'Sprints = remaining points ÷ velocity, rounded up',
      'Weeks = sprints × sprint length',
    ],
    body: [
      'Velocity is the number of story points a team finishes per sprint. Divide the points left in the backlog by a recent average and you get a first forecast of how many sprints remain. Round up, because a sprint that is only partly needed still takes a whole sprint.',
      'A single number hides the spread, so the calculator also divides by your best and your worst recent sprint. That gives an optimistic and a cautious count, which is a more honest range to share than one date.',
      'This assumes a stable team and a fixed scope. New work, holidays and unplanned incidents all move the date, so refresh the forecast each sprint. Everything runs in your browser and nothing is stored. See also the Little\'s law and retry backoff calculators.',
    ],
    sections: [],
    faq: [
      { q: 'How many sprints for 120 points at velocities of 22, 24 and 26?', a: 'The average is 24, and 120 ÷ 24 = 5 sprints, which is 10 weeks with two-week sprints.' },
      { q: 'What are the optimistic and cautious counts?', a: 'At the best velocity of 26, 120 ÷ 26 = 4.6 so 5 sprints. At the worst velocity of 22, 120 ÷ 22 = 5.45 so 6 sprints.' },
      { q: 'Why three sprints?', a: 'Three recent sprints smooth out one unusual sprint while still reflecting how the team works now. Use the same count each time.' },
      { q: 'Is a velocity forecast a commitment?', a: 'No. It is a planning estimate based on past output and it changes whenever scope or team capacity changes.' },
    ],
    sources: [
      { label: 'Velocity (software development) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Velocity_(software_development)' },
      { label: 'Scrum (software development) (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Scrum_(software_development)' },
    ],
  },
  related: ['littles-law', 'retry-backoff-total-wait', 'uptime-downtime'],
  examples: [
    // avg 24; 120/24 = 5; max 26: 4.615 -> 5; min 22: 5.4545 -> 6; weeks 10
    { values: { points: 120, v1: 22, v2: 24, v3: 26, len: 2 }, expect: { sprints: 5, weeks: 10, avg: 24, best: 5, worst: 6 }, tolerance: 1e-6 },
    // avg (20+30+25)/3 = 25; 100/25 = 4; max 30: 3.33 -> 4; min 20: 5; weeks 4*3 = 12
    { values: { points: 100, v1: 20, v2: 30, v3: 25, len: 3 }, expect: { sprints: 4, weeks: 12, avg: 25, best: 4, worst: 5 }, tolerance: 1e-6 },
  ],
});
