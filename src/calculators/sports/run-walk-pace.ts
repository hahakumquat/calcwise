import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

/** "6:00" -> 360, "6.5" -> 390 (minutes), or null. */
function parsePace(s: unknown): number | null {
  if (typeof s === 'number') return Number.isFinite(s) && s > 0 ? s * 60 : null;
  if (typeof s !== 'string') return null;
  const t = s.trim();
  const m = t.match(/^(\d{1,2}):([0-5]?\d)$/);
  if (m) { const r = Number(m[1]) * 60 + Number(m[2]); return r > 0 ? r : null; }
  if (/^\d+(\.\d+)?$/.test(t)) { const r = Number(t) * 60; return r > 0 ? r : null; }
  return null;
}
const mmss = (sec: number) => {
  const t = Math.round(sec);
  return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
};
const hms = (sec: number) => {
  const t = Math.round(sec);
  const h = Math.floor(t / 3600);
  return h > 0 ? `${h}:${String(Math.floor((t % 3600) / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : mmss(t);
};
const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'run-walk-pace',
  title: 'Run Walk Pace Calculator',
  category: 'sports',
  description: 'Find your overall pace and finish time for a run/walk interval plan from the distance, interval lengths and your running and walking paces.',
  keywords: ['run walk calculator', 'galloway run walk pace', 'couch to 5k pace', 'run walk finish time', 'run walk interval pace'],
  updated: '2026-12-01',
  inputs: [
    { id: 'dist', label: 'Distance', type: 'number', default: 5, min: 0.1, step: 0.5, info: 'The race or workout distance, in the unit chosen next to it.' },
    { id: 'unit', label: 'Unit', type: 'select', segmented: true, default: 'km', options: [{ value: 'km', label: 'km' }, { value: 'mi', label: 'mi' }], info: 'Kilometres or miles. Paces use the same unit.' },
    { id: 'runSec', label: 'Run interval', type: 'number', default: 60, min: 1, step: 5, suffix: 'sec', info: 'Seconds you run in each cycle.' },
    { id: 'walkSec', label: 'Walk interval', type: 'number', default: 60, min: 0, step: 5, suffix: 'sec', info: 'Seconds you walk in each cycle.' },
    { id: 'runPace', label: 'Run pace per unit', type: 'text', default: '6:00', placeholder: 'm:ss', info: 'Your pace while running, in minutes and seconds per km or mile, for example 6:00.' },
    { id: 'walkPace', label: 'Walk pace per unit', type: 'text', default: '9:00', placeholder: 'm:ss', info: 'Your pace while walking, in minutes and seconds per km or mile, for example 9:00.' },
  ],
  outputs: [
    { id: 'finish', label: 'Finish time', format: 'text', primary: true, info: 'Distance × overall pace.' },
    { id: 'overallPace', label: 'Overall pace', format: 'text', info: 'Cycle length ÷ distance covered per cycle, per km or mile.' },
    { id: 'finishSec', label: 'Finish time (seconds)', format: 'integer', suffix: 'sec', info: 'The finish time in seconds.' },
    { id: 'cycles', label: 'Run/walk cycles', format: 'number', precision: 1, info: 'Distance ÷ distance covered per cycle.' },
    { id: 'perCycle', label: 'Distance per cycle', format: 'number', precision: 4, info: 'Run seconds ÷ run pace plus walk seconds ÷ walk pace, in your unit.' },
  ],
  compute: (v) => {
    const d = num(v.dist), rs = num(v.runSec), ws = num(v.walkSec);
    const rp = parsePace(v.runPace), wp = parsePace(v.walkPace);
    const u = v.unit === 'mi' ? 'mi' : 'km';
    if (d === null || rs === null || ws === null || rp === null || wp === null || d <= 0 || rs <= 0 || ws < 0) return { finish: null };
    const perCycle = rs / rp + ws / wp;
    const cycleSec = rs + ws;
    const overall = cycleSec / perCycle;
    const finishSec = d * overall;
    const cycles = d / perCycle;
    return {
      finish: hms(finishSec),
      overallPace: `${mmss(overall)} per ${u}`,
      finishSec: Math.round(finishSec),
      cycles,
      perCycle,
      tone: 'good',
      badge: `${mmss(overall)} per ${u} overall`,
      note: 'Walk breaks lower fatigue; this is not a claim that they make you faster. Real paces drift with fatigue, hills and heat.',
      chart: {
        type: 'bar',
        title: 'Finish time (minutes): all run, run/walk, all walk',
        categories: ['All run', 'Run/walk', 'All walk'],
        series: [{ name: 'Minutes', values: [+((d * rp) / 60).toFixed(2), +(finishSec / 60).toFixed(2), +((d * wp) / 60).toFixed(2)] }],
        format: { format: 'number', suffix: 'min' },
        highlight: 1,
      },
      steps: [
        `Distance per cycle = ${rs} ÷ ${fmt(rp, 0)} + ${ws} ÷ ${fmt(wp, 0)} = ${fmt(perCycle, 4)} ${u}`,
        `Overall pace = ${cycleSec} s ÷ ${fmt(perCycle, 4)} = ${fmt(overall, 1)} s per ${u} (${mmss(overall)})`,
        `Finish = ${fmt(d)} ${u} × ${mmss(overall)} = ${hms(finishSec)}`,
      ],
    };
  },
  content: {
    formula: ['Distance per cycle = run seconds ÷ run pace (s) + walk seconds ÷ walk pace (s)', 'Overall pace = (run + walk seconds) ÷ distance per cycle', 'Finish time = distance × overall pace'],
    body: [
      'In a run/walk plan you alternate fixed intervals. Each interval covers distance at its own pace, so the overall pace is the total time of a cycle divided by the distance that cycle covers. It is a time-weighted blend, not a simple average of the two paces.',
      'Example: run 60 seconds at 6:00 per km and walk 60 seconds at 9:00 per km. A cycle covers 60 ÷ 360 + 60 ÷ 540 = 0.2778 km in 120 seconds, an overall pace of 7:12 per km. A 5 km distance takes 2,160 seconds, which is 36:00, over 18 cycles.',
      'Walk breaks are popular with first-time racers because they lower fatigue, but this calculator only does the arithmetic. For continuous running see the race time predictor, for even and negative splits see pace splits, and for track repeats see the interval workout time calculator.',
    ],
    faq: [
      { q: 'What is my pace with 1 minute run and 1 minute walk?', a: 'With 6:00 running and 9:00 walking per km, the overall pace is 7:12 per km.' },
      { q: 'How long does a 5K take with run/walk?', a: 'At that 7:12 per km pace, 5 km takes 36:00 and covers 18 run/walk cycles.' },
      { q: 'Why not average 6:00 and 9:00?', a: 'Equal time is not equal distance. You cover more ground per second while running, so the blend sits at 7:12, not 7:30.' },
      { q: 'Do walk breaks make me faster?', a: 'Not by this maths. They can lower fatigue, which may help you hold the paces you enter.' },
    ],
  },
  related: ['interval-workout-time', 'pace-splits', 'race-time-predictor'],
  examples: [
    // 60/360 + 60/540 = 0.27778 km per 120 s; 120/0.27778 = 432 s = 7:12; 5 km = 2160 s = 36:00; 18 cycles
    { values: { dist: 5, unit: 'km', runSec: 60, walkSec: 60, runPace: '6:00', walkPace: '9:00' }, expect: { overallPace: '7:12 per km', finish: '36:00', finishSec: 2160, cycles: 18 }, tolerance: 1e-9 },
  ],
});
