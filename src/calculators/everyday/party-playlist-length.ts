import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'party-playlist-length',
  title: 'Party Playlist Length Calculator',
  category: 'everyday',
  description: 'How many songs do you need for your party? Enter the hours and average song length to get a song count, with a buffer for gaps and talking.',
  keywords: ['how many songs for a party', 'party playlist length', 'how many songs for a 5 hour party', 'playlist length calculator', 'songs per hour'],
  updated: '2026-12-01',
  inputs: [
    { id: 'hours', label: 'Party length', type: 'number', suffix: 'hours', default: 5, min: 0, step: 0.5, info: 'How long the music needs to play.' },
    { id: 'song', label: 'Average song length', type: 'number', suffix: 'min', default: 3.5, min: 0, step: 0.1, info: 'Most pop songs run 3 to 4 minutes.' },
    { id: 'buffer', label: 'Buffer for gaps and talking', type: 'number', suffix: '%', default: 10, min: 0, max: 100, step: 5, info: 'Extra playlist time so the music never runs dry.' },
  ],
  outputs: [
    { id: 'songsBuffer', label: 'Songs to queue', format: 'number', precision: 0, primary: true, info: 'Songs needed once the buffer is added.' },
    { id: 'songs', label: 'Songs with no buffer', format: 'number', precision: 0, info: 'Party minutes ÷ song length, rounded up.' },
    { id: 'minutes', label: 'Party length', format: 'number', precision: 0, suffix: 'min', info: 'Party length in hours × 60 minutes.' },
    { id: 'playlistHours', label: 'Playlist length', format: 'number', precision: 2, suffix: 'hours', info: 'Songs to queue × song length ÷ 60.' },
  ],
  compute: (v) => {
    const h = num(v.hours), s = num(v.song), b = num(v.buffer);
    if ([h, s, b].some((x) => x === null)) return { songsBuffer: null };
    if (h! <= 0 || s! <= 0 || b! < 0 || b! > 100) {
      return { songsBuffer: null, error: 'Enter a party length and song length above 0, with the buffer between 0 and 100.' };
    }
    const minutes = h! * 60;
    const songs = Math.ceil(minutes / s! - 1e-9);
    const withBuffer = (minutes * (1 + b! / 100)) / s!;
    const songsBuffer = Math.ceil(withBuffer - 1e-9);
    const playlistHours = (songsBuffer * s!) / 60;
    return {
      songsBuffer,
      songs,
      minutes,
      playlistHours,
      tone: 'good',
      badge: `About ${fmt(+playlistHours.toFixed(1))} hours of music`,
      chart: {
        type: 'bar',
        title: 'Songs needed',
        categories: ['No buffer', 'With buffer'],
        series: [{ name: 'Songs', values: [songs, songsBuffer] }],
        format: { format: 'number', precision: 0 },
      },
      steps: [
        `Minutes = ${fmt(h!)} hours × 60 = ${fmt(+minutes.toFixed(2))}`,
        `No buffer = ${fmt(+minutes.toFixed(2))} ÷ ${fmt(s!)} = ${fmt(+(minutes / s!).toFixed(2))}, rounded up to ${fmt(songs)} songs`,
        `With buffer = ${fmt(+minutes.toFixed(2))} × ${fmt(+(1 + b! / 100).toFixed(2))} ÷ ${fmt(s!)} = ${fmt(+withBuffer.toFixed(2))}, rounded up to ${fmt(songsBuffer)} songs`,
        `Playlist length = ${fmt(songsBuffer)} × ${fmt(s!)} ÷ 60 = ${fmt(+playlistHours.toFixed(2))} hours`,
      ],
      note: 'Real songs vary in length, so use the average of the tracks you plan to play. Shuffle and crossfade change the total slightly.',
    };
  },
  content: {
    formula: [
      'Minutes = party hours × 60',
      'Songs with no buffer = minutes ÷ song length, rounded up',
      'Songs to queue = minutes × (1 + buffer ÷ 100) ÷ song length, rounded up',
      'Playlist hours = songs to queue × song length ÷ 60',
    ],
    body: [
      'A playlist that ends early is worse than one that runs long. This calculator turns party hours into a song count, then adds a buffer for gaps between tracks, announcements and the odd skipped song.',
      'The default 10% buffer suits most house parties. Raise it if you expect speeches or games, and lower it for a continuous mix. If you do not know your average song length, 3.5 minutes is a fair guess for pop.',
      'Everything runs in your browser and nothing is stored. Planning the food too? Try the party food quantity calculator.',
    ],
    sections: [],
    faq: [
      { q: 'How many songs do I need for a 5 hour party?', a: 'With 3.5 minute songs, 300 minutes is 85.7 songs, so 86 songs with no buffer.' },
      { q: 'How many songs with a 10% buffer?', a: '330 minutes ÷ 3.5 is 94.3, so queue 95 songs.' },
      { q: 'How long is that playlist?', a: '95 songs × 3.5 minutes is about 5.54 hours of music.' },
    ],
    sources: [],
  },
  related: ['party-food-quantity', 'party-seating', 'party-disposables-needed'],
  examples: [
    // 300 min; 300/3.5=85.71 -> 86; 330/3.5=94.29 -> 95; 95*3.5/60=5.5417
    { values: { hours: 5, song: 3.5, buffer: 10 }, expect: { minutes: 300, songs: 86, songsBuffer: 95, playlistHours: 5.541666666666667 }, tolerance: 1e-6 },
    // 360 min; 360/3.5=102.86 -> 103; 432/3.5=123.43 -> 124; 124*3.5/60=7.2333
    { values: { hours: 6, song: 3.5, buffer: 20 }, expect: { minutes: 360, songs: 103, songsBuffer: 124, playlistHours: 7.233333333333333 }, tolerance: 1e-6 },
  ],
});
