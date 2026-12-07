import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const stat = (id: string, label: string, info: string) => ({ id, label, type: 'number' as const, default: 0, min: 0, step: 1, info });

export default defineCalculator({
  slug: 'fantasy-football-points',
  title: 'Fantasy Football Points Calculator',
  category: 'sports',
  description: 'Turn a stat line into fantasy football points with editable scoring: PPR, half PPR or standard, passing TD value, yardage rates and fumble penalties.',
  metaDescription: 'Convert a stat line to fantasy football points. Edit the scoring (PPR, half PPR, standard, 4 or 6 point passing TDs) and see points by category.',
  updated: '2026-11-28',
  keywords: ['fantasy football points calculator', 'ppr vs standard scoring', 'fantasy football scoring calculator', 'half ppr points', 'fantasy points from stats', 'fantasy football score'],
  inputs: [
    { ...stat('passYd', 'Passing yards', 'Total passing yards in the game.'), default: 300 },
    { ...stat('passTd', 'Passing TDs', 'Touchdown passes thrown.'), default: 2 },
    { ...stat('int', 'Interceptions', 'Interceptions thrown.'), default: 1 },
    { ...stat('rushYd', 'Rushing yards', 'Total rushing yards.'), default: 20 },
    { ...stat('rushTd', 'Rushing TDs', 'Rushing touchdowns.') },
    stat('rec', 'Receptions', 'Catches. They score only when your league pays for receptions.'),
    stat('recYd', 'Receiving yards', 'Total receiving yards.'),
    stat('recTd', 'Receiving TDs', 'Receiving touchdowns.'),
    stat('fum', 'Fumbles lost', 'Fumbles that the other team recovered.'),
    { id: 'recPts', label: 'Points per reception', type: 'select', segmented: true, default: '1', options: [{ value: '0', label: 'Standard (0)' }, { value: '0.5', label: 'Half PPR (0.5)' }, { value: '1', label: 'PPR (1)' }], info: 'How many points your league gives per catch. Leagues differ; pick yours.' },
    { id: 'passTdPts', label: 'Points per passing TD', type: 'select', segmented: true, default: '4', options: [{ value: '4', label: '4 points' }, { value: '6', label: '6 points' }], info: 'Many leagues pay 4, some pay 6. Pick the one your league uses.' },
    { id: 'passYdPts', label: 'Points per passing yard', type: 'number', default: 0.04, min: 0, step: 0.01, info: 'A common setting is 0.04 (1 point per 25 yards). Edit to match your league.' },
    { id: 'intPts', label: 'Points per interception', type: 'number', default: -2, step: 0.5, info: 'Usually negative. A common setting is -2.' },
    { id: 'yd10Pts', label: 'Points per rushing or receiving yard', type: 'number', default: 0.1, min: 0, step: 0.01, info: 'A common setting is 0.1 (1 point per 10 yards).' },
    { id: 'tdPts', label: 'Points per rushing or receiving TD', type: 'number', default: 6, min: 0, step: 1, info: 'A common setting is 6.' },
    { id: 'fumPts', label: 'Points per fumble lost', type: 'number', default: -2, step: 0.5, info: 'Usually negative. A common setting is -2.' },
  ],
  outputs: [
    { id: 'total', label: 'Fantasy points', format: 'number', precision: 2, primary: true, info: 'The sum of each stat times its scoring setting.' },
    { id: 'passing', label: 'Passing points', format: 'number', precision: 2, info: 'Passing yards and touchdowns, minus interceptions.' },
    { id: 'rushing', label: 'Rushing points', format: 'number', precision: 2, info: 'Rushing yards and touchdowns.' },
    { id: 'receiving', label: 'Receiving points', format: 'number', precision: 2, info: 'Receptions, receiving yards and touchdowns.' },
    { id: 'turnovers', label: 'Fumble points', format: 'number', precision: 2, info: 'Fumbles lost times the fumble setting.' },
  ],
  compute: (v) => {
    const ids = ['passYd', 'passTd', 'int', 'rushYd', 'rushTd', 'rec', 'recYd', 'recTd', 'fum', 'passYdPts', 'intPts', 'yd10Pts', 'tdPts', 'fumPts'];
    const x: Record<string, number> = {};
    for (const id of ids) {
      const n = num(v[id]);
      if (n === null) return { total: null };
      x[id] = n;
    }
    const recPts = parseFloat(String(v.recPts));
    const passTdPts = parseFloat(String(v.passTdPts));
    if (!Number.isFinite(recPts) || !Number.isFinite(passTdPts)) return { total: null };
    for (const id of ['passYd', 'passTd', 'int', 'rushYd', 'rushTd', 'rec', 'recYd', 'recTd', 'fum']) {
      if (x[id] < 0) return { total: null, error: 'Stat counts cannot be negative.' };
    }
    const passing = x.passYd * x.passYdPts + x.passTd * passTdPts + x.int * x.intPts;
    const rushing = x.rushYd * x.yd10Pts + x.rushTd * x.tdPts;
    const receiving = x.rec * recPts + x.recYd * x.yd10Pts + x.recTd * x.tdPts;
    const turnovers = x.fum * x.fumPts;
    const total = passing + rushing + receiving + turnovers;
    const t = +total.toFixed(2);
    return {
      total, passing, rushing, receiving, turnovers,
      tone: total < 0 ? 'bad' : 'ok',
      badge: `${t.toFixed(1)} points`,
      note: 'Leagues differ. These scoring settings are yours to change and are not an official standard.',
      chart: {
        type: 'bar',
        title: 'Points by category',
        categories: ['Passing', 'Rushing', 'Receiving', 'Fumbles'],
        series: [{ name: 'Points', values: [passing, rushing, receiving, turnovers].map((p) => +p.toFixed(2)) }],
        format: { format: 'number' },
      },
      steps: [
        `Passing = ${x.passYd} × ${x.passYdPts} + ${x.passTd} × ${passTdPts} + ${x.int} × ${x.intPts} = ${+passing.toFixed(2)}`,
        `Rushing = ${x.rushYd} × ${x.yd10Pts} + ${x.rushTd} × ${x.tdPts} = ${+rushing.toFixed(2)}`,
        `Receiving = ${x.rec} × ${recPts} + ${x.recYd} × ${x.yd10Pts} + ${x.recTd} × ${x.tdPts} = ${+receiving.toFixed(2)}`,
        `Fumbles = ${x.fum} × ${x.fumPts} = ${+turnovers.toFixed(2)}`,
        `Total = ${+passing.toFixed(2)} + ${+rushing.toFixed(2)} + ${+receiving.toFixed(2)} + ${+turnovers.toFixed(2)} = ${t}`,
      ],
    };
  },
  content: {
    formula: ['Points = Σ (stat × scoring setting)', 'Passing = yards × 0.04 + TDs × 4 (or 6) + interceptions × −2', 'Rushing or receiving = yards × 0.1 + TDs × 6, plus receptions × 0, 0.5 or 1'],
    body: [
      'Fantasy football scoring is simple multiplication, but every league sets its own numbers. This calculator starts from a common default and lets you change every setting, so you can score a stat line the way your league does.',
      'The defaults are 0.04 points per passing yard (1 per 25), 4 per passing TD, −2 per interception, 0.1 per rushing or receiving yard (1 per 10), 6 per rushing or receiving TD and −2 per fumble lost. Receptions are 0, 0.5 or 1 point depending on whether the league is standard, half PPR or full PPR.',
      'A quarterback with 300 passing yards, 2 passing TDs, 1 interception and 20 rushing yards scores 12 + 8 − 2 + 2 = 20.0 points. A receiver with 8 catches, 100 yards and 1 TD scores 8 + 10 + 6 = 24.0 in PPR and 16.0 in standard scoring, which shows why catches matter so much more in PPR.',
      'These settings are league choices, not an official standard. Check your own league rules, since some also score bonuses and kicker or defense points that are not included here.',
    ],
    faq: [
      { q: 'How many points is 300 passing yards, 2 TDs and 1 interception?', a: 'With the defaults, 300 × 0.04 = 12, plus 2 × 4 = 8, minus 2 for the interception. With 20 rushing yards (2 points) the total is 20.0 points.' },
      { q: 'What is the difference between PPR and standard scoring?', a: 'PPR gives 1 point per reception, half PPR gives 0.5 and standard gives 0. A receiver with 8 catches, 100 yards and 1 TD scores 24.0 in PPR and 16.0 in standard.' },
      { q: 'Should passing TDs be 4 or 6 points?', a: 'Both are common. It depends on your league, so choose the one in your rules. Six-point passing TDs raise quarterback scores.' },
      { q: 'Are these official fantasy scoring rules?', a: 'No. Leagues differ, and every setting here is editable. The defaults are only a common starting point.' },
      { q: 'Does it include bonuses, kickers or defense?', a: 'No. It covers passing, rushing, receiving and fumbles lost only.' },
    ],
    sources: [],
  },
  related: ['nfl-passer-rating', 'football-rushing-stats', 'training-impulse-trimp'],
  examples: [
    // pass 300*0.04=12 + 2*4=8 + 1*-2 = -2 ; rush 20*0.1=2 -> 20
    { values: { passYd: 300, passTd: 2, int: 1, rushYd: 20, rushTd: 0, rec: 0, recYd: 0, recTd: 0, fum: 0, recPts: '1', passTdPts: '4', passYdPts: 0.04, intPts: -2, yd10Pts: 0.1, tdPts: 6, fumPts: -2 }, expect: { total: 20, passing: 18, rushing: 2, receiving: 0 }, tolerance: 1e-9 },
    // PPR: 8*1 + 100*0.1 + 6 = 24
    { values: { passYd: 0, passTd: 0, int: 0, rushYd: 0, rushTd: 0, rec: 8, recYd: 100, recTd: 1, fum: 0, recPts: '1', passTdPts: '4', passYdPts: 0.04, intPts: -2, yd10Pts: 0.1, tdPts: 6, fumPts: -2 }, expect: { total: 24, receiving: 24 }, tolerance: 1e-9 },
    // standard: 0 + 10 + 6 = 16
    { values: { passYd: 0, passTd: 0, int: 0, rushYd: 0, rushTd: 0, rec: 8, recYd: 100, recTd: 1, fum: 0, recPts: '0', passTdPts: '4', passYdPts: 0.04, intPts: -2, yd10Pts: 0.1, tdPts: 6, fumPts: -2 }, expect: { total: 16 }, tolerance: 1e-9 },
  ],
});
