import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const k = (n: number, d = 0) => n.toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'writing-goal-pace',
  title: 'Writing Goal Calculator: Words Per Day',
  seoTitle: 'Writing Goal Calculator: Words Per Day',
  metaDescription: 'Find how many words to write per day to finish your novel or draft by a date. Enter target words, words done, days left and writing days per week.',
  category: 'text',
  description: 'Work out the words per writing day and minutes per session needed to hit a word-count goal, from target, words done, days left and days per week.',
  updated: '2026-11-30',
  keywords: ['words per day calculator', 'writing goal calculator', 'novel word count planner', 'how many words per day to write a novel', 'writing pace', 'word count goal'],
  inputs: [
    { id: 'target', label: 'Target word count', type: 'number', suffix: 'words', default: 80000, min: 1, step: 1000, info: 'The total length you want to reach.' },
    { id: 'done', label: 'Words already written', type: 'number', suffix: 'words', default: 0, min: 0, step: 500, info: 'What you have so far.' },
    { id: 'days', label: 'Days left', type: 'number', default: 365, min: 1, step: 1, info: 'Calendar days from today until your deadline.' },
    { id: 'perWeek', label: 'Writing days per week', type: 'number', default: 5, min: 1, max: 7, step: 1, info: 'How many days a week you plan to write.' },
    { id: 'wpm', label: 'Drafting speed', type: 'number', suffix: 'words/min', default: 15, min: 1, step: 1, info: 'An assumption you can edit. Drafting speed differs from person to person.' },
  ],
  outputs: [
    { id: 'perDay', label: 'Words per writing day', precision: 0, suffix: 'words', primary: true, info: 'Words left ÷ writing days.' },
    { id: 'minutes', label: 'Minutes per session', precision: 1, suffix: 'min', info: 'Words per writing day ÷ drafting speed.' },
    { id: 'left', label: 'Words left', precision: 0, suffix: 'words', info: 'Target − words already written.' },
    { id: 'writingDays', label: 'Writing days available', precision: 0, info: 'Days left ÷ 7 × days per week, rounded up.' },
  ],
  compute: (v) => {
    const target = num(v.target), done = num(v.done), days = num(v.days), perWeek = num(v.perWeek), wpm = num(v.wpm);
    if (target === null || done === null || days === null || perWeek === null || wpm === null) return { perDay: null };
    if (done >= target) return { perDay: null, error: 'You have already reached the target. Raise the target or lower the words written.' };
    if (target <= 0 || done < 0 || days < 1 || perWeek < 1 || perWeek > 7 || wpm <= 0) return { perDay: null };
    const left = target - done;
    const writingDays = Math.ceil((days / 7) * perWeek);
    const perDay = left / writingDays;
    const minutes = perDay / wpm;
    return {
      perDay, minutes, left, writingDays,
      tone: 'good',
      badge: `${k(perDay)} words a day`,
      chart: {
        type: 'bar',
        title: 'Total words at each quarter of the plan',
        categories: ['Now', '25%', '50%', '75%', 'Deadline'],
        series: [{ name: 'Words', values: [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(done + left * f)) }],
        format: { format: 'integer' },
        highlight: 4,
      },
      steps: [
        `Words left: ${k(target)} − ${k(done)} = ${k(left)}`,
        `Writing days: ${k(days)} ÷ 7 × ${perWeek} = ${k((days / 7) * perWeek, 2)}, rounded up to ${k(writingDays)}`,
        `Words per writing day: ${k(left)} ÷ ${k(writingDays)} = ${k(perDay, 2)}`,
        `Minutes per session: ${k(perDay, 2)} ÷ ${k(wpm)} = ${k(minutes, 2)}`,
      ],
      note: 'The session time uses your drafting speed, which is an assumption. Editing and planning time are not included.',
    };
  },
  content: {
    formula: [
      'Words left = target − words written',
      'Writing days = ceil(days left ÷ 7 × writing days per week)',
      'Words per writing day = words left ÷ writing days',
      'Minutes per session = words per writing day ÷ words per minute',
    ],
    body: [
      'A big word count feels less scary when it is split into a daily number. Enter your target, what you have already written and how many days you have, and this calculator gives the words to write on each writing day.',
      'Only the days you plan to write count. Five days a week over a year gives 261 writing days, not 365. The result is rounded up to whole days so the plan never falls short.',
      'The minutes per session figure uses a drafting speed you can change. 15 words a minute is a starting assumption, and your own pace may be faster or slower.',
      'To plan reading instead, use the reading goal calculator. To count the words in a piece of text, use the word counter.',
    ],
    faq: [
      { q: 'How many words a day to write an 80,000 word novel in a year?', a: 'With 365 days and 5 writing days a week there are 261 writing days. 80,000 ÷ 261 = 306.51 words per writing day, or about 20.4 minutes at 15 words a minute.' },
      { q: 'How are writing days counted?', a: 'Days left ÷ 7 × writing days per week, rounded up. 365 ÷ 7 × 5 = 260.71, which rounds up to 261.' },
      { q: 'Can I start with words already written?', a: 'Yes. With a 50,000 target and 12,000 done there are 38,000 words left. Over 61 days at 6 days a week that is 53 writing days and 716.98 words per day.' },
      { q: 'Is the drafting speed accurate?', a: 'It is only an assumption. Drafting speed differs by person and by scene, so change it to match your own writing.' },
    ],
  },
  related: ['reading-goal', 'word-counter', 'practice-hours-goal', 'character-counter'],
  examples: [
    // left 80,000; ceil(365/7 x 5) = ceil(260.714) = 261; 80,000/261 = 306.5134; /15 = 20.4342
    { values: { target: 80000, done: 0, days: 365, perWeek: 5, wpm: 15 }, expect: { left: 80000, writingDays: 261, perDay: 306.5134100, minutes: 20.4342273 }, tolerance: 1e-5 },
    // left 38,000; ceil(61/7 x 6) = ceil(52.2857) = 53; 38,000/53 = 716.9811; /20 = 35.8491
    { values: { target: 50000, done: 12000, days: 61, perWeek: 6, wpm: 20 }, expect: { left: 38000, writingDays: 53, perDay: 716.9811321, minutes: 35.8490566 }, tolerance: 1e-5 },
  ],
});
