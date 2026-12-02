import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';
import { fmt } from '../../lib/helpers/math-extra';

export default defineCalculator({
  slug: 'nyquist-sampling-rate',
  title: 'Nyquist Sampling Rate Calculator',
  category: 'developer',
  description: 'Find the minimum sampling rate for a signal from its top frequency (the Nyquist rate), then the bit rate and file size of uncompressed audio at your settings.',
  keywords: ['nyquist rate calculator', 'nyquist sampling theorem', 'minimum sampling rate', 'nyquist frequency calculator', 'uncompressed audio bitrate', 'pcm data rate', 'sample rate bit depth file size'],
  updated: '2026-12-02',
  inputs: [
    { id: 'fmax', label: 'Highest frequency in the signal (Hz)', type: 'number', default: 20000, min: 0.001, step: 100, suffix: 'Hz', info: 'The top frequency you need to capture. Human hearing tops out near 20,000 Hz.' },
    { id: 'rate', label: 'Sample rate you will use (Hz)', type: 'number', default: 44100, min: 1, step: 100, suffix: 'Hz', info: 'Samples per second. CD audio uses 44,100 Hz; video audio often uses 48,000 Hz.' },
    { id: 'bits', label: 'Bit depth', type: 'number', default: 16, min: 1, max: 64, step: 1, info: 'Bits per sample. CD audio is 16-bit; studio recording often uses 24-bit.' },
    { id: 'channels', label: 'Channels', type: 'number', default: 2, min: 1, max: 64, step: 1, info: '1 for mono, 2 for stereo.' },
  ],
  outputs: [
    { id: 'nyq', label: 'Minimum sample rate (Nyquist rate)', suffix: ' Hz', precision: 2, primary: true, info: 'Twice the highest frequency. Sampling slower than this causes aliasing.' },
    { id: 'nyqFreq', label: 'Nyquist frequency at your rate', suffix: ' Hz', precision: 2, info: 'Half your sample rate: the highest frequency you can capture without aliasing.' },
    { id: 'bitrate', label: 'Uncompressed bit rate', suffix: ' bps', precision: 0, info: 'sample rate × bit depth × channels, in bits per second.' },
    { id: 'perMin', label: 'Size per minute', suffix: ' MB', precision: 3, info: 'Bit rate × 60 ÷ 8, shown in megabytes (1 MB = 1,000,000 bytes).' },
    { id: 'ok', label: 'Fast enough?', format: 'text', info: 'Yes when your sample rate is at least the Nyquist rate. Practical systems add margin for the anti-aliasing filter.' },
  ],
  compute: (v) => {
    const fmax = num(v.fmax), rate = num(v.rate), bits = num(v.bits), ch = num(v.channels);
    if (fmax === null || rate === null || bits === null || ch === null) return { nyq: null };
    if (fmax <= 0 || rate <= 0 || bits < 1 || ch < 1) return { nyq: null, error: 'Frequency, sample rate, bit depth and channels must all be above 0.' };
    const nyq = 2 * fmax;
    const nyqFreq = rate / 2;
    const bitrate = rate * bits * ch;
    const perMin = (bitrate * 60) / 8 / 1e6;
    const ok = rate >= nyq;
    return {
      nyq, nyqFreq, bitrate, perMin,
      ok: ok ? 'Yes' : 'No: aliasing',
      tone: ok ? 'ok' : 'warn',
      badge: ok ? 'Rate is high enough' : 'Rate is too low',
      note: ok
        ? `Your ${fmt(rate)} Hz rate captures everything up to ${fmt(nyqFreq, 2)} Hz without aliasing.`
        : `At ${fmt(rate)} Hz you can only capture up to ${fmt(nyqFreq, 2)} Hz; frequencies above that fold back as false lower tones. You need at least ${fmt(nyq, 2)} Hz.`,
      chart: {
        type: 'bar',
        title: 'Sample rate vs the Nyquist rate (Hz)',
        categories: ['Needed (2 × fmax)', 'Your rate'],
        series: [{ name: 'Hz', values: [nyq, rate] }],
        format: { format: 'number' },
      },
      steps: [
        `Nyquist rate = 2 × ${fmt(fmax)} = ${fmt(nyq, 2)} Hz`,
        `Nyquist frequency at your rate = ${fmt(rate)} ÷ 2 = ${fmt(nyqFreq, 2)} Hz`,
        `Bit rate = ${fmt(rate)} × ${fmt(bits)} × ${fmt(ch)} = ${fmt(bitrate)} bps`,
        `Per minute = ${fmt(bitrate)} × 60 ÷ 8 = ${fmt(perMin * 1e6)} bytes`,
      ],
    };
  },
  content: {
    formula: ['Nyquist rate = 2 × f_max', 'Nyquist frequency = sample rate ÷ 2', 'Bit rate = sample rate × bit depth × channels', 'Bytes per minute = bit rate × 60 ÷ 8'],
    body: [
      'The Nyquist–Shannon sampling theorem says that to capture a signal without aliasing you must sample at more than twice its highest frequency. That minimum, 2 × f_max, is the Nyquist rate. Half of your actual sample rate is the Nyquist frequency, the ceiling of what you can record.',
      'For audio up to 20,000 Hz the Nyquist rate is 40,000 Hz, which is why CDs use 44,100 Hz: the extra margin leaves room for the anti-aliasing filter. At 16 bits and 2 channels, that is 44,100 × 16 × 2 = 1,411,200 bits per second, or 10,584,000 bytes (about 10.58 MB) per minute.',
      'This covers uncompressed PCM audio only. Compressed formats such as MP3 or AAC use far lower bit rates.',
    ],
    faq: [
      { q: 'What is the Nyquist rate for 20 kHz?', a: '2 × 20,000 = 40,000 Hz.' },
      { q: 'What is the bit rate of CD audio?', a: '44,100 × 16 × 2 = 1,411,200 bits per second, about 10.58 MB per minute.' },
      { q: 'What is the Nyquist frequency at 48,000 Hz?', a: '48,000 ÷ 2 = 24,000 Hz.' },
      { q: 'What happens if I sample too slowly?', a: 'Aliasing: frequencies above half the sample rate fold back as false lower frequencies that cannot be removed afterwards.' },
      { q: 'How big is a minute of 48 kHz 24-bit mono audio?', a: '48,000 × 24 × 1 = 1,152,000 bps, which is 8.64 MB per minute.' },
    ],
    sources: [
      { label: 'Nyquist–Shannon sampling theorem (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Nyquist%E2%80%93Shannon_sampling_theorem' },
      { label: 'Pulse-code modulation (Wikipedia)', url: 'https://en.wikipedia.org/wiki/Pulse-code_modulation' },
    ],
  },
  related: ['video-bitrate-size', 'download-time', 'fps-frame-time', 'decibel-sum'],
  examples: [
    // nyq 40000; nyqFreq 22050; bitrate 44100*16*2=1411200; per min 1411200*60/8/1e6=10.584
    { values: { fmax: 20000, rate: 44100, bits: 16, channels: 2 }, expect: { nyq: 40000, nyqFreq: 22050, bitrate: 1411200, perMin: 10.584 }, tolerance: 1e-9 },
    // 48000*24*1=1152000; /60/8 ... *60/8/1e6 = 8.64
    { values: { fmax: 30000, rate: 48000, bits: 24, channels: 1 }, expect: { nyq: 60000, nyqFreq: 24000, bitrate: 1152000, perMin: 8.64 }, tolerance: 1e-9 },
  ],
});
