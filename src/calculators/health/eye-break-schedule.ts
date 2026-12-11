import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'eye-break-schedule',
  title: 'Eye Break Schedule (20-20-20 Rule)',
  category: 'health',
  description: 'Plan screen breaks with the 20-20-20 rule. Enter hours at a screen to see how many eye breaks to take and how long you spend looking away.',
  keywords: ['20-20-20 rule calculator', 'eye break schedule', 'how many eye breaks per day', 'screen break reminder', 'digital eye strain breaks'],
  updated: '2026-12-11',
  inputs: [
    { id: 'hours', label: 'Screen hours per day', type: 'number', suffix: 'h', default: 8, min: 0, max: 24, step: 0.5, info: 'Hours you spend looking at a screen in a day.' },
    { id: 'interval', label: 'Minutes between breaks', type: 'number', suffix: 'min', default: 20, min: 1, step: 1, info: 'The 20-20-20 rule uses 20 minutes. Set your own if you prefer.' },
    { id: 'seconds', label: 'Seconds per break', type: 'number', suffix: 's', default: 20, min: 1, step: 1, info: 'How long you look at something far away. The rule of thumb is 20 seconds.' },
  ],
  outputs: [
    { id: 'breaks', label: 'Eye breaks per day', format: 'integer', primary: true, info: 'Screen minutes ÷ minutes between breaks, rounded down to whole breaks.' },
    { id: 'breakMinutes', label: 'Time looking away', format: 'number', precision: 1, suffix: 'min', info: 'Breaks × seconds per break ÷ 60.' },
    { id: 'perHour', label: 'Breaks per hour', format: 'number', precision: 1, info: '60 ÷ minutes between breaks.' },
  ],
  compute: (v) => {
    const h = num(v.hours), i = num(v.interval), s = num(v.seconds);
    if (h === null || i === null || s === null) return { breaks: null };
    if (h <= 0 || h > 24 || i <= 0 || s <= 0) return { breaks: null, error: 'Enter screen hours between 0 and 24, and minutes and seconds above 0.' };
    const breaks = Math.floor(Math.round(((h * 60) / i) * 1e9) / 1e9);
    const breakMinutes = (breaks * s) / 60;
    const perHour = 60 / i;
    const screenMinutes = h * 60;
    return {
      breaks, breakMinutes, perHour,
      tone: 'ok',
      badge: `${fmt(breaks)} breaks, ${fmt(+breakMinutes.toFixed(1))} min away`,
      note: 'The 20-20-20 rule (every 20 minutes, look at something 20 feet away for 20 seconds) is a popular rule of thumb, not medical advice. If your eyes hurt or your vision changes, see an eye care professional.',
      chart: {
        type: 'donut',
        title: 'Screen time versus looking away',
        slices: [
          { label: 'On screen', value: Math.max(screenMinutes - breakMinutes, 0) },
          { label: 'Looking away', value: breakMinutes },
        ],
        format: { format: 'number' },
        centerLabel: 'Breaks',
        centerValue: fmt(breaks),
      },
      steps: [
        `Screen minutes = ${fmt(h)} × 60 = ${fmt(+screenMinutes.toFixed(1))}`,
        `Breaks = ${fmt(+screenMinutes.toFixed(1))} ÷ ${fmt(i)} = ${fmt(breaks)} (whole breaks)`,
        `Looking away = ${fmt(breaks)} × ${fmt(s)} s ÷ 60 = ${fmt(+breakMinutes.toFixed(2))} min`,
      ],
    };
  },
  content: {
    formula: ['Breaks = screen hours × 60 ÷ minutes between breaks (whole breaks)', 'Time looking away = breaks × seconds per break ÷ 60'],
    body: [
      'The 20-20-20 rule is a popular rule of thumb for screen fatigue: every 20 minutes, look at something about 20 feet (6 metres) away for at least 20 seconds. This calculator turns your screen day into a schedule.',
      'Over an 8 hour day that is 24 breaks, adding up to 8 minutes of looking away. Change the interval or break length if another routine suits you better.',
      'This is a planning aid, not a medical claim. Everything runs in your browser and nothing is stored.',
    ],
    sections: [],
    faq: [
      { q: 'How many 20-20-20 breaks in an 8 hour day?', a: '8 × 60 ÷ 20 = 24 breaks, and 24 × 20 seconds = 8 minutes of looking away.' },
      { q: 'What about 6 hours with a break every 30 minutes?', a: '6 × 60 ÷ 30 = 12 breaks, which is 4 minutes of looking away at 20 seconds each.' },
      { q: 'Does the 20-20-20 rule prevent eye strain?', a: 'It is a widely shared habit for comfort, but this calculator makes no medical claim. Talk to an eye care professional about symptoms.' },
      { q: 'Are partial breaks counted?', a: 'No. The count is rounded down to whole breaks.' },
    ],
    sources: [
      { label: 'American Academy of Ophthalmology: Computer vision syndrome', url: 'https://www.aao.org/eye-health/tips-prevention/computer-usage' },
    ],
  },
  related: ['screen-time-life', 'pomodoro-planner', 'sleep-debt'],
  examples: [
    // 8*60/20 = 24 breaks; 24*20/60 = 8 min; 60/20 = 3 per hour
    { values: { hours: 8, interval: 20, seconds: 20 }, expect: { breaks: 24, breakMinutes: 8, perHour: 3 }, tolerance: 1e-9 },
    // 6*60/30 = 12 breaks; 12*20/60 = 4 min; 60/30 = 2 per hour
    { values: { hours: 6, interval: 30, seconds: 20 }, expect: { breaks: 12, breakMinutes: 4, perHour: 2 }, tolerance: 1e-9 },
  ],
});
