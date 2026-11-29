import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const COMMON = [24, 30, 60, 120, 144, 240];
const fmt = (n: number) => n.toLocaleString('en-US', { maximumFractionDigits: 2 });

export default defineCalculator({
  slug: 'fps-frame-time',
  title: 'FPS to Frame Time and Slow Motion Calculator',
  category: 'developer',
  description: 'Convert frames per second to milliseconds per frame, count the frames in a clip, and see its slow-motion length at another playback fps.',
  keywords: ['fps to ms calculator', 'frame time calculator', 'fps to frame time', 'slow motion calculator', 'frames per second to milliseconds', '60 fps frame time', 'slow motion fps'],
  updated: '2026-11-29',
  inputs: [
    { id: 'fps', label: 'Frames per second (capture)', type: 'number', default: 60, min: 1, max: 100000, step: 1, suffix: 'fps', info: 'The rate the game renders or the camera records, such as 60 or 120.' },
    { id: 'secs', label: 'Clip length recorded', type: 'number', default: 10, min: 0, step: 0.1, suffix: 's', info: 'How many real seconds you capture.' },
    { id: 'play', label: 'Playback frames per second', type: 'number', default: 24, min: 1, max: 100000, step: 1, suffix: 'fps', info: 'The rate the finished video plays at, such as 24, 30 or 60.' },
  ],
  outputs: [
    { id: 'ms', label: 'Time per frame', format: 'number', precision: 2, suffix: 'ms', primary: true, info: '1000 divided by frames per second.' },
    { id: 'frames', label: 'Total frames in the clip', format: 'number', precision: 1, info: 'Capture fps times the clip length in seconds.' },
    { id: 'slow', label: 'Slow-motion factor', format: 'number', precision: 2, suffix: 'x', info: 'Capture fps divided by playback fps. Above 1 is slower than real time, below 1 is sped up.' },
    { id: 'len', label: 'Playback length', format: 'number', precision: 2, suffix: 's', info: 'Total frames divided by playback fps.' },
    { id: 'playMs', label: 'Time per frame on playback', format: 'number', precision: 2, suffix: 'ms', info: '1000 divided by playback fps.' },
  ],
  compute: (v) => {
    const fps = num(v.fps);
    const secs = num(v.secs);
    const play = num(v.play);
    if (fps === null || secs === null || play === null) return { ms: null };
    if (fps <= 0 || play <= 0) return { ms: null, error: 'Frame rates must be above zero.' };
    if (secs < 0) return { ms: null, error: 'Clip length cannot be negative.' };
    const ms = 1000 / fps;
    const frames = fps * secs;
    const slow = fps / play;
    const len = frames / play;
    const list = [...new Set([...COMMON, fps])].sort((a, b) => a - b);
    const fast = slow < 1;
    return {
      ms,
      frames,
      slow,
      len,
      playMs: 1000 / play,
      chart: {
        type: 'bar' as const,
        title: 'Milliseconds per frame',
        categories: list.map((x) => `${fmt(x)} fps`),
        series: [{ name: 'Milliseconds per frame', values: list.map((x) => 1000 / x) }],
        format: { format: 'number' as const, suffix: ' ms' },
        highlight: list.indexOf(fps),
      },
      tone: 'ok',
      badge: slow === 1 ? 'Real time' : fast ? `${fmt(1 / slow)}x faster` : `${fmt(slow)}x slower`,
      steps: [
        `Time per frame = 1000 / ${fmt(fps)} = ${fmt(ms)} ms.`,
        `Frames = ${fmt(fps)} x ${fmt(secs)} s = ${fmt(frames)}.`,
        `Slow-motion factor = ${fmt(fps)} / ${fmt(play)} = ${fmt(slow)}x, so the clip plays for ${fmt(frames)} / ${fmt(play)} = ${fmt(len)} s.`,
      ],
      note: fast ? 'Playback fps is higher than capture fps, so the clip plays faster than real time.' : 'Slow motion works by capturing at a higher fps than you play back at.',
    };
  },
  content: {
    formula: [
      'Frame time (ms) = 1000 / fps',
      'Total frames = capture fps x seconds',
      'Slow-motion factor = capture fps / playback fps',
      'Playback length = total frames / playback fps',
    ],
    body: [
      'Frame time is how long each frame stays on screen or how long a game has to render it. At 60 fps that is 1000 / 60 = 16.67 ms, and at 24 fps it is 41.67 ms. Hitting 60 fps means finishing all the work for a frame inside about 16.7 ms.',
      'Slow motion is the same idea in reverse. If you record at 120 fps and play the footage at 24 fps, each second of real life is spread over five seconds on screen. The slow-motion factor is capture fps divided by playback fps.',
      'Enter the capture rate, how many real seconds you record and the playback rate. The tool gives frame times, total frames, the slow-motion factor and the playback length.',
    ],
    sections: [
      {
        heading: 'Worked examples',
        paragraphs: [
          '60 fps is 1000 / 60 = 16.67 ms per frame. 24 fps is 1000 / 24 = 41.67 ms per frame.',
          '10 seconds captured at 120 fps is 1,200 frames. Played at 24 fps that is 120 / 24 = 5x slower, and the clip lasts 1,200 / 24 = 50 seconds.',
        ],
      },
    ],
    faq: [
      { q: 'How many milliseconds is 60 fps?', a: '16.67 ms per frame, because 1000 / 60 = 16.67.' },
      { q: 'How many milliseconds is 24 fps?', a: '41.67 ms per frame, because 1000 / 24 = 41.67.' },
      { q: 'How slow is 120 fps footage played at 24 fps?', a: '5 times slower. 120 / 24 = 5, so 10 seconds of real time plays for 50 seconds.' },
      { q: 'What if playback fps is higher than capture fps?', a: 'The slow-motion factor drops below 1 and the clip plays faster than real time.' },
    ],
    sources: [
      { label: 'Frame time in milliseconds is 1000 divided by frames per second, by definition of a frame rate.' },
    ],
  },
  related: ['video-bitrate-size', 'screen-ppi', 'aspect-ratio'],
  examples: [
    // 1000/60 = 16.6667 ms; 60 x 10 = 600 frames; 60/24 = 2.5; 600/24 = 25 s; 1000/24 = 41.6667
    { values: { fps: 60, secs: 10, play: 24 }, expect: { ms: 16.666667, frames: 600, slow: 2.5, len: 25, playMs: 41.666667 }, tolerance: 0.001 },
    // 120 x 10 = 1200 frames; 120/24 = 5; 1200/24 = 50 s; 1000/120 = 8.3333
    { values: { fps: 120, secs: 10, play: 24 }, expect: { ms: 8.333333, frames: 1200, slow: 5, len: 50 }, tolerance: 0.001 },
    { values: { fps: 0, secs: 10, play: 24 }, expect: { error: 'Frame rates must be above zero.' } },
  ],
});
