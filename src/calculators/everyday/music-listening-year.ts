import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });

export default defineCalculator({
  slug: 'music-listening-year',
  title: 'Music Listening Hours Per Year',
  category: 'everyday',
  description: 'Turn your daily listening minutes into hours, full days and number of songs per year, plus the share of your waking hours spent with headphones on.',
  keywords: ['music listening hours per year', 'how many hours of music do i listen to', 'listening minutes to days', 'wrapped listening time'],
  updated: '2026-12-04',
  inputs: [
    { id: 'mins', label: 'Minutes listening per day', type: 'number', default: 150, min: 0, step: 5, suffix: 'min', info: 'Your average across a normal day.' },
    { id: 'song', label: 'Average song length', type: 'number', default: 3.5, min: 0.5, step: 0.1, suffix: 'min', info: 'Most songs run 3 to 4 minutes.' },
  ],
  outputs: [
    { id: 'hours', label: 'Hours per year', format: 'number', precision: 1, primary: true, info: 'Minutes per day × 365 ÷ 60.' },
    { id: 'days', label: 'Full days per year', format: 'number', precision: 1, info: 'Yearly hours divided by 24.' },
    { id: 'songs', label: 'Songs per year', format: 'number', precision: 0, info: 'Yearly minutes ÷ song length.' },
    { id: 'share', label: 'Share of waking hours', format: 'percent', precision: 1, info: 'Hours ÷ (16 waking hours × 365).' },
  ],
  compute: (v) => {
    const m = num(v.mins), s = num(v.song);
    if ([m, s].some((x) => x === null)) return { hours: null };
    if ((m as number) < 0 || (m as number) > 1440 || (s as number) <= 0) return { hours: null, error: 'Minutes per day must be 0–1,440 and song length above zero.' };
    const yearMins = (m as number) * 365;
    const hours = yearMins / 60;
    const days = hours / 24;
    const songs = yearMins / (s as number);
    const share = hours / (16 * 365);
    return {
      hours,
      days,
      songs,
      share,
      tone: 'ok',
      badge: `${fmt(days, 1)} days a year`,
      note: `${fmt(m as number, 0)} minutes a day is ${fmt(hours, 1)} hours a year, about ${fmt(days, 1)} full days. Share of waking hours assumes 16 awake hours a day.`,
      chart: {
        type: 'bar' as const,
        title: 'Hours listening',
        categories: ['Per week', 'Per month', 'Per year'],
        series: [{ name: 'Hours', values: [(m as number) * 7 / 60, hours / 12, hours] }],
        format: { format: 'number' as const, precision: 1 },
        highlight: 2,
      },
      steps: [
        `Hours = ${fmt(m as number, 0)} × 365 ÷ 60 = ${fmt(hours, 2)}`,
        `Days = ${fmt(hours, 2)} ÷ 24 = ${fmt(days, 2)}`,
        `Songs = ${fmt(yearMins, 0)} ÷ ${fmt(s as number, 1)} = ${fmt(songs, 0)}`,
      ],
    };
  },
  content: {
    formula: [
      'Hours per year = minutes per day × 365 ÷ 60',
      'Days = hours ÷ 24',
      'Songs = minutes per year ÷ song length',
      'Share of waking hours = hours ÷ (16 × 365)',
    ],
    body: [
      'Listening adds up quietly. A couple of hours a day on commutes, workouts and chores turns into weeks of music over a year.',
      'Type your own daily average and a typical song length. The share of waking hours assumes 16 awake hours a day, which is an assumption, not a measurement.',
      'Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'How much is 150 minutes of music a day?', a: 'It is 912.5 hours a year, or 38.0 full days, about 15,643 songs at 3.5 minutes each.' },
      { q: 'What share of my waking hours is that?', a: 'At 16 waking hours a day, 912.5 hours is 15.6% of 5,840 waking hours.' },
      { q: 'Does this match my streaming recap?', a: 'Not exactly. Recaps count only what the app logs, so your real total may differ.' },
      { q: 'What song length should I use?', a: 'Use 3.5 minutes unless your playlists lean to long tracks or podcasts.' },
    ],
  },
  related: ['screen-time-life', 'playback-speed-time-saved', 'binge-watch-time', 'book-reading-time'],
  examples: [
    // yearMins 54750; hours 912.5; days 38.0208; songs 15642.857; share 912.5/5840=0.15625
    { values: { mins: 150, song: 3.5 }, expect: { hours: 912.5, days: 38.020833, songs: 15642.857143, share: 0.15625 }, tolerance: 1e-4 },
  ],
});
