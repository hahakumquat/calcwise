import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { ceilSafe } from '../../lib/helpers/everyday';

const fmt = (n: number, d = 2) => (+n.toFixed(d)).toLocaleString('en-US', { maximumFractionDigits: d });

export default defineCalculator({
  slug: 'flashcards-per-day',
  title: 'Flashcards Per Day Calculator',
  category: 'other',
  description: 'Find how many flashcard reviews to do each day, and how many minutes it takes, to get through your deck the number of times you want before the exam.',
  keywords: ['how many flashcards a day', 'flashcard study schedule', 'flashcards per day calculator', 'exam flashcard plan', 'study schedule for flashcards'],
  updated: '2026-12-01',
  inputs: [
    { id: 'cards', label: 'Cards in deck', type: 'number', default: 500, min: 1, step: 10, info: 'How many flashcards you need to learn.' },
    { id: 'days', label: 'Days until exam', type: 'number', default: 30, min: 1, step: 1, suffix: 'days', info: 'Calendar days from today to the exam.' },
    { id: 'rest', label: 'Rest days', type: 'number', default: 4, min: 0, step: 1, suffix: 'days', info: 'Days you will not study, such as a day off each week.' },
    { id: 'passes', label: 'Times each card is reviewed', type: 'number', default: 3, min: 1, step: 1, info: 'How many times you want to see every card before the exam.' },
    { id: 'seconds', label: 'Seconds per card', type: 'number', default: 10, min: 1, step: 1, suffix: 's', info: 'How long you spend on one card review on average.' },
  ],
  outputs: [
    { id: 'perDay', label: 'Reviews per day', format: 'integer', primary: true, info: 'Total reviews ÷ study days, rounded up.' },
    { id: 'minutes', label: 'Minutes per day', format: 'number', precision: 1, suffix: 'min', info: 'Reviews per day × seconds per card ÷ 60.' },
    { id: 'studyDays', label: 'Study days', format: 'integer', info: 'Days until the exam minus rest days.' },
    { id: 'total', label: 'Total reviews', format: 'integer', info: 'Cards × times each card is reviewed.' },
  ],
  compute: (v) => {
    const c = num(v.cards), d = num(v.days), r = num(v.rest), p = num(v.passes), s = num(v.seconds);
    if (c === null || d === null || r === null || p === null || s === null || c <= 0 || d <= 0 || r < 0 || p <= 0 || s <= 0) return { perDay: null };
    const studyDays = d - r;
    if (studyDays < 1) return { perDay: null, error: 'There are no study days left. Reduce the rest days or add more days.' };
    const total = c * p;
    const perDay = ceilSafe(total / studyDays);
    const minutes = (perDay * s) / 60;
    return {
      perDay, minutes, studyDays, total,
      tone: minutes <= 30 ? 'good' : minutes <= 60 ? 'ok' : 'warn',
      badge: `${fmt(minutes, 0)} min a day`,
      note: 'Spacing your reviews over several days usually works better than cramming. For hours of study, see the study time planner.',
      chart: {
        type: 'bar',
        title: 'Reviews per day vs total',
        categories: ['Per day', 'Study days'],
        series: [{ name: 'Count', values: [perDay, studyDays] }],
        format: { format: 'integer' },
        highlight: 0,
      },
      steps: [
        `Study days = ${fmt(d, 0)} − ${fmt(r, 0)} = ${fmt(studyDays, 0)}`,
        `Total reviews = ${fmt(c, 0)} × ${fmt(p, 0)} = ${fmt(total, 0)}`,
        `Per day = ${fmt(total, 0)} ÷ ${fmt(studyDays, 0)} = ${fmt(total / studyDays)}, rounded up to ${perDay}`,
        `Time = ${perDay} × ${fmt(s, 0)} s ÷ 60 = ${fmt(minutes)} min`,
      ],
    };
  },
  content: {
    formula: ['Study days = days until exam − rest days', 'Total reviews = cards × times each card is reviewed', 'Per day = ceiling of total reviews ÷ study days', 'Minutes per day = per day × seconds per card ÷ 60'],
    body: [
      'Take the days until the exam, remove rest days, and spread the total reviews over what is left. Total reviews is the deck size times how many times you want to see each card.',
      'Example: 30 days minus 4 rest days is 26 study days. 500 cards reviewed 3 times is 1,500 reviews, and 1,500 ÷ 26 is 57.7, so 58 a day. At 10 seconds a card that is 58 × 10 ÷ 60 = 9.67 minutes a day.',
      'Spreading reviews out over days beats cramming, which is a study tip rather than a promise of results. For planning hours across subjects, see the study time planner.',
    ],
    faq: [
      { q: 'How many flashcards a day for 500 cards in 30 days?', a: 'With 4 rest days and 3 reviews per card, 58 reviews a day (1,500 ÷ 26 rounded up).' },
      { q: 'How long will it take each day?', a: '58 reviews at 10 seconds each is about 9.67 minutes.' },
      { q: 'Do rest days matter?', a: 'Yes. They shrink the number of study days, which raises the daily count.' },
    ],
  },
  related: ['study-time-planner', 'bounce-height-restitution', 'inclined-plane-acceleration'],
  examples: [
    // 30-4=26; 500x3=1500; 1500/26=57.69->58; 58x10/60 = 9.6667
    { values: { cards: 500, days: 30, rest: 4, passes: 3, seconds: 10 }, expect: { studyDays: 26, total: 1500, perDay: 58, minutes: 58 * 10 / 60 }, tolerance: 1e-9 },
  ],
});
