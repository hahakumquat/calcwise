import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'acute-chronic-workload-ratio',
  title: 'Acute:Chronic Workload Ratio Calculator',
  category: 'sports',
  description: 'Compare your latest week of training load with your 4-week average to get the acute:chronic workload ratio (ACWR), a debated heuristic with common bands.',
  keywords: ['acute chronic workload ratio calculator', 'ACWR calculator', 'training load ratio', 'weekly training load spike', 'session RPE workload', 'how fast to increase training'],
  updated: '2026-12-07',
  inputs: [
    { id: 'w1', label: 'Week 1 load (oldest)', type: 'number', default: 300, min: 0, step: 10, info: 'Total training load for the oldest of the four weeks, in minutes or session-RPE points. Use the same unit all four weeks.' },
    { id: 'w2', label: 'Week 2 load', type: 'number', default: 320, min: 0, step: 10, info: 'Total training load for the second week.' },
    { id: 'w3', label: 'Week 3 load', type: 'number', default: 340, min: 0, step: 10, info: 'Total training load for the third week.' },
    { id: 'w4', label: 'Week 4 load (latest)', type: 'number', default: 450, min: 0, step: 10, info: 'Total training load for the most recent week. This is the acute load.' },
  ],
  outputs: [
    { id: 'acwr', label: 'Acute:chronic workload ratio', format: 'number', precision: 2, primary: true, info: 'Latest week divided by the 4-week average.' },
    { id: 'acute', label: 'Acute load (latest week)', format: 'number', precision: 0, info: 'The most recent week of training load.' },
    { id: 'chronic', label: 'Chronic load (4-week average)', format: 'number', precision: 1, info: 'The mean of the four weekly loads.' },
  ],
  compute: (v) => {
    const w = [num(v.w1), num(v.w2), num(v.w3), num(v.w4)];
    if (w.some((x) => x === null)) return { acwr: null };
    const loads = w as number[];
    if (loads.some((x) => x < 0)) return { acwr: null, error: 'Weekly loads cannot be negative.' };
    const chronic = loads.reduce((a, b) => a + b, 0) / 4;
    if (chronic === 0) return { acwr: null, error: 'The 4-week average is 0, so the ratio is undefined. Enter at least one week of training.' };
    const acute = loads[3];
    const acwr = acute / chronic;
    let badge: string;
    let tone: 'good' | 'ok' | 'warn' | 'bad';
    if (acwr < 0.8) { badge = 'Below usual range'; tone = 'ok'; }
    else if (acwr <= 1.3) { badge = 'In the usual range'; tone = 'good'; }
    else if (acwr <= 1.5) { badge = 'A bit high'; tone = 'warn'; }
    else { badge = 'Big jump'; tone = 'bad'; }
    return {
      acwr,
      acute,
      chronic,
      badge,
      tone,
      note: 'The 0.8 to 1.3 and above 1.5 bands are a debated rule of thumb from sports-science research, not a diagnosis or a prediction for you. Use it as a prompt to look at how quickly your load is rising.',
      chart: {
        type: 'bar' as const,
        title: 'Weekly training load',
        categories: ['Week 1', 'Week 2', 'Week 3', 'Week 4 (acute)'],
        series: [{ name: 'Training load', values: loads }],
        format: { format: 'integer' as const },
        highlight: 3,
      },
      steps: [
        `Chronic load = (${loads.map((x) => fmt(x, 1)).join(' + ')}) ÷ 4 = ${fmt(chronic, 1)}`,
        `Acute load = latest week = ${fmt(acute, 1)}`,
        `ACWR = ${fmt(acute, 1)} ÷ ${fmt(chronic, 1)} = ${fmt(acwr, 2)}`,
      ],
    };
  },
  content: {
    formula: ['Chronic load = average of the last 4 weeks', 'Acute load = most recent week', 'ACWR = acute load ÷ chronic load'],
    body: [
      'The acute:chronic workload ratio compares what you did this week with what you have been used to over the past month. A value near 1 means this week looks like your recent average. Above 1 means you did more than usual, below 1 means less.',
      'Sports-science papers have often described a range of about 0.8 to 1.3 as a "sweet spot" and values above 1.5 as a spike. Treat this as a heuristic. The method is debated, including how the ratio is calculated and how well it predicts anything for an individual, and it is not a medical assessment.',
      'Load can be minutes trained or session-RPE points, which is the session length in minutes times a 0 to 10 effort rating. Pick one measure and use it for all four weeks. This version uses simple rolling averages; other versions weight recent weeks more heavily.',
      'It is most useful as a gentle check when ramping up, for example after a break. If a spike appears, a common response is to hold or trim the next week rather than keep climbing.',
    ],
    sections: [
      { heading: 'Worked example', paragraphs: ['Four weeks of 300, 320, 340 and 450 minutes give a chronic load of (300 + 320 + 340 + 450) ÷ 4 = 352.5. The acute load is 450, so the ratio is 450 ÷ 352.5 = 1.28. That is just inside the 0.8 to 1.3 range often quoted, but near its upper edge.'] },
    ],
    faq: [
      { q: 'How do you calculate the acute:chronic workload ratio?', a: 'Divide your latest weekly load by the average of the last four weeks. With loads of 300, 320, 340 and 450 the average is 352.5, so 450 ÷ 352.5 = 1.28.' },
      { q: 'What is a good ACWR?', a: 'Studies have often quoted 0.8 to 1.3 as a sweet spot and above 1.5 as a spike, but this is a debated heuristic and not a diagnosis. Your own history, sleep, stress and recovery matter too.' },
      { q: 'What should I use as training load?', a: 'Minutes trained, distance, or session-RPE (minutes times a 0 to 10 effort score). Use the same measure for all four weeks.' },
      { q: 'Can this predict whether I will get injured?', a: 'No. It only describes how this week compares with your recent average. It is not medical advice, and anyone with pain or health concerns should talk to a qualified professional.' },
    ],
    sources: [
      { label: 'Gabbett (2016), The training-injury prevention paradox (BJSM)', url: 'https://bjsm.bmj.com/content/50/5/273' },
      { label: 'Impellizzeri et al. (2020), Acute:chronic workload ratio, conceptual issues (IJSPP)', url: 'https://journals.humankinetics.com/view/journals/ijspp/15/6/article-p907.xml' },
    ],
  },
  related: ['mileage-build-plan', 'weekly-activity-minutes', 'step-goal-ramp', 'progressive-overload'],
  examples: [
    // chronic = (300+320+340+450)/4 = 1410/4 = 352.5; ACWR = 450/352.5 = 1.2765957
    { values: { w1: 300, w2: 320, w3: 340, w4: 450 }, expect: { acwr: 1.2765957446808511, acute: 450, chronic: 352.5 }, tolerance: 1e-9 },
    // flat load: 400 each week -> ratio 1
    { values: { w1: 400, w2: 400, w3: 400, w4: 400 }, expect: { acwr: 1, chronic: 400 }, tolerance: 1e-9 },
  ],
});
