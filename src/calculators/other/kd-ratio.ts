import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const f2 = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'kd-ratio',
  title: 'K/D and KDA Ratio Calculator (Kills Needed)',
  category: 'other',
  description: 'Work out your K/D and KDA ratio, how many more kills you need to reach a target K/D, and how many matches that takes at your usual pace.',
  keywords: ['kd ratio calculator', 'kda calculator', 'k/d calculator', 'kill death ratio', 'how to calculate kd', 'kills needed for kd', 'kda ratio'],
  updated: '2026-12-10',
  inputs: [
    { id: 'kills', label: 'Kills', type: 'number', default: 1200, min: 0, step: 1, info: 'Your total kills.' },
    { id: 'deaths', label: 'Deaths', type: 'number', default: 1000, min: 1, step: 1, info: 'Your total deaths.' },
    { id: 'assists', label: 'Assists', type: 'number', default: 0, min: 0, step: 1, info: 'Your total assists. Leave at 0 if the game has none.' },
    { id: 'target', label: 'Target K/D', type: 'number', default: 1.5, min: 0.01, step: 0.01, info: 'The K/D ratio you want to reach.' },
    { id: 'mk', label: 'Kills per match (pace)', type: 'number', default: 20, min: 0, step: 0.1, info: 'Your average kills in a match from now on.' },
    { id: 'md', label: 'Deaths per match (pace)', type: 'number', default: 8, min: 0, step: 0.1, info: 'Your average deaths in a match from now on.' },
  ],
  outputs: [
    { id: 'kd', label: 'K/D ratio', format: 'number', precision: 2, primary: true, info: 'Kills divided by deaths.' },
    { id: 'kda', label: 'KDA ratio', format: 'number', precision: 2, info: '(Kills + assists) divided by deaths.' },
    { id: 'needed', label: 'Extra kills needed for the target', format: 'number', precision: 0, info: 'Target times deaths, minus kills, if your deaths stay the same.' },
    { id: 'matches', label: 'Matches to reach the target at your pace', format: 'integer', info: 'Rounded up. Blank if your pace is too low to ever reach the target.' },
  ],
  compute: (v) => {
    const k = num(v.kills);
    const d = num(v.deaths);
    const a = num(v.assists);
    const t = num(v.target);
    const mk = num(v.mk);
    const md = num(v.md);
    if (k === null || d === null || a === null || t === null) return { kd: null };
    if (k < 0 || a < 0) return { kd: null, error: 'Kills and assists cannot be negative.' };
    if (d < 1) return { kd: null, error: 'Deaths must be at least 1.' };
    if (t <= 0) return { kd: null, error: 'Target K/D must be above 0.' };
    const kd = k / d;
    const kda = (k + a) / d;
    const needed = Math.max(0, t * d - k);
    let matches: number | null = null;
    let paceMsg = '';
    if (needed === 0) {
      matches = 0;
      paceMsg = 'You are already at or above the target.';
    } else if (mk !== null && md !== null && mk > t * md) {
      matches = Math.ceil((t * d - k) / (mk - t * md));
      paceMsg = `At ${f2(mk)} kills and ${f2(md)} deaths a match it takes ${matches} matches.`;
    } else {
      paceMsg = 'At that pace the target is not reachable: your per-match K/D would have to be above the target.';
    }
    return {
      kd,
      kda,
      needed,
      matches,
      chart: {
        type: 'bar' as const,
        title: 'K/D and KDA vs target',
        categories: ['K/D', 'KDA', 'Target K/D'],
        series: [{ name: 'Ratio', values: [kd, kda, t] }],
        format: { format: 'number' as const, precision: 2 },
        highlight: 0,
      },
      tone: kd >= t ? 'good' : 'ok',
      badge: kd >= t ? 'At or above target' : `${f2(needed)} kills to go`,
      steps: [
        `K/D = ${f2(k)} / ${f2(d)} = ${f2(kd)}; KDA = (${f2(k)} + ${f2(a)}) / ${f2(d)} = ${f2(kda)}.`,
        `Kills needed = ${f2(t)} x ${f2(d)} - ${f2(k)} = ${f2(needed)} with deaths unchanged.`,
        paceMsg,
      ],
      note: 'Kills needed assumes you add no deaths. The match estimate counts the deaths you take on the way.',
    };
  },
  content: {
    formula: [
      'K/D = kills / deaths',
      'KDA = (kills + assists) / deaths',
      'Matches n = (target x deaths - kills) / (kills per match - target x deaths per match)',
    ],
    body: [
      'K/D is kills divided by deaths. KDA adds assists to the kills before dividing, so it is always at least as high as K/D.',
      'To see how far you are from a goal, enter a target K/D. The calculator shows the kills you would need if you never died again, and the number of matches it takes at your real pace of kills and deaths, since every match also adds deaths.',
      'If your per-match kills are no higher than the target times your per-match deaths, the ratio never reaches the target and the tool says so.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '1,200 kills and 1,000 deaths is a 1.2 K/D. To reach 1.5 with no more deaths you need 1.5 x 1,000 - 1,200 = 300 kills. At 20 kills and 8 deaths per match, each match gains 20 - 1.5 x 8 = 8 toward the goal, so 300 / 8 = 37.5, rounded up to 38 matches.',
          '500 kills, 800 deaths and 100 assists: K/D is 0.625 and KDA is 600 / 800 = 0.75.',
        ],
      },
    ],
    faq: [
      { q: 'How do you calculate K/D?', a: 'Divide kills by deaths. 1,200 kills and 1,000 deaths gives 1.2.' },
      { q: 'What is the difference between K/D and KDA?', a: 'KDA adds assists to the top: (kills + assists) / deaths. With 500 kills, 100 assists and 800 deaths, K/D is 0.625 and KDA is 0.75.' },
      { q: 'How many kills do I need to raise my K/D?', a: 'Target K/D x deaths minus current kills. For a 1.5 K/D at 1,000 deaths and 1,200 kills, that is 300 more kills with no new deaths.' },
      { q: 'Why does it take so many matches?', a: 'Each match adds deaths too. Only kills above target x deaths count toward catching up, so a pace of 20 kills and 8 deaths gains 8 per match toward a 1.5 goal.' },
    ],
    sources: [
      { label: 'K/D and KDA are the standard definitions used in shooter and MOBA games: kills / deaths and (kills + assists) / deaths.' },
    ],
  },
  related: ['per-minute-stats', 'shooting-efficiency', 'elo-rating'],
  examples: [
    // K/D 1.2; needed 300; n = 300 / (20 - 12) = 37.5 -> 38
    { values: { kills: 1200, deaths: 1000, assists: 0, target: 1.5, mk: 20, md: 8 }, expect: { kd: 1.2, kda: 1.2, needed: 300, matches: 38 }, tolerance: 0.001 },
    // 500/800 = 0.625; (500+100)/800 = 0.75; needed 1.0*800-500 = 300; pace 10/8 -> 10 > 8 -> 300/2 = 150
    { values: { kills: 500, deaths: 800, assists: 100, target: 1, mk: 10, md: 8 }, expect: { kd: 0.625, kda: 0.75, needed: 300, matches: 150 }, tolerance: 0.001 },
    { values: { kills: 10, deaths: 0, assists: 0, target: 1, mk: 1, md: 1 }, expect: { error: 'Deaths must be at least 1.' } },
  ],
});
