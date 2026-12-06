import { defineCalculator } from '../../lib/types';
import { num } from '../../lib/math';

const fmt = (n: number, d = 2) => n.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
const UNIT: Record<string, number> = { kbit: 1e3, mbit: 1e6, gbit: 1e9 };
const LABEL: Record<string, string> = { kbit: 'Kbit/s', mbit: 'Mbit/s', gbit: 'Gbit/s' };

export default defineCalculator({
  slug: 'bandwidth-delay-product',
  title: 'Bandwidth-Delay Product Calculator',
  category: 'developer',
  description: 'Work out how much data fits in flight on a network link, and the throughput a fixed TCP window can reach, from bandwidth and round-trip time.',
  keywords: ['bandwidth delay product calculator', 'BDP calculator', 'tcp window size calculator', 'tcp throughput calculator', 'long fat network'],
  updated: '2026-12-06',
  inputs: [
    { id: 'bw', label: 'Bandwidth', type: 'number', default: 100, min: 0.001, max: 1e7, step: 10, info: 'Link speed in bits per second, in the unit chosen next to it.' },
    { id: 'unit', label: 'Bandwidth unit', type: 'select', default: 'mbit', options: [{ value: 'kbit', label: 'Kbit/s' }, { value: 'mbit', label: 'Mbit/s' }, { value: 'gbit', label: 'Gbit/s' }], info: 'Decimal units: 1 Mbit/s = 1,000,000 bits per second.' },
    { id: 'rtt', label: 'Round-trip time', type: 'number', default: 50, min: 0.001, max: 100000, step: 1, suffix: 'ms', info: 'Time for a packet to reach the other end and the reply to come back, such as the figure from ping.' },
    { id: 'win', label: 'TCP window', type: 'number', default: 65535, min: 1, max: 1e10, step: 1024, suffix: 'bytes', info: 'The receive window in bytes. 65,535 is the largest value without window scaling.' },
  ],
  outputs: [
    { id: 'bdp', label: 'Bandwidth-delay product', format: 'number', precision: 0, suffix: ' bytes', primary: true, info: 'Bytes that must be in flight to keep the link full: bandwidth × RTT ÷ 8.' },
    { id: 'bits', label: 'In bits', format: 'number', precision: 0, suffix: ' bits', info: 'Bandwidth in bits per second × RTT in seconds.' },
    { id: 'kib', label: 'In KiB', format: 'number', precision: 1, suffix: ' KiB', info: 'Bytes divided by 1,024.' },
    { id: 'thr', label: 'Max throughput at this window', format: 'number', precision: 2, suffix: ' Mbit/s', info: 'Window × 8 ÷ RTT, capped at the link bandwidth.' },
    { id: 'util', label: 'Link used', format: 'percent', precision: 1, info: 'Throughput divided by bandwidth.' },
  ],
  compute: (x) => {
    const bw = num(x.bw), rtt = num(x.rtt), win = num(x.win);
    if (bw === null || rtt === null) return { bdp: null };
    if (bw <= 0 || rtt <= 0) return { bdp: null, error: 'Bandwidth and round-trip time must be above 0.' };
    const unit = UNIT[String(x.unit)] ?? 1e6;
    const bps = bw * unit;
    const bits = bps * (rtt / 1000);
    const bdp = bits / 8;
    const out: Record<string, unknown> = { bdp, bits, kib: bdp / 1024 };
    const steps = [`${fmt(bps, 0)} bit/s × ${fmt(rtt / 1000, 4)} s = ${fmt(bits, 0)} bits`, `${fmt(bits, 0)} ÷ 8 = ${fmt(bdp, 0)} bytes (${fmt(bdp / 1024, 1)} KiB)`];
    if (win !== null && win > 0) {
      const raw = (win * 8) / (rtt / 1000);
      const thr = Math.min(raw, bps);
      out.thr = thr / 1e6;
      out.util = thr / bps;
      steps.push(`Window ${fmt(win, 0)} bytes × 8 ÷ ${fmt(rtt / 1000, 4)} s = ${fmt(raw / 1e6)} Mbit/s${raw > bps ? ` (capped at the ${fmt(bw, 0)} ${LABEL[String(x.unit)] ?? ''} link)` : ''}`);
    }
    return {
      ...out,
      chart: {
        type: 'bar' as const,
        title: 'Bytes in flight: window vs needed',
        categories: ['TCP window', 'BDP needed'],
        format: { format: 'number' as const, suffix: ' bytes' },
        highlight: 1,
        series: [{ name: 'Bytes', values: [win !== null && win > 0 ? win : 0, bdp] }],
      },
      steps,
      note: 'Ideal figures: they ignore packet loss, congestion control and protocol overhead. If the window is smaller than the BDP, the sender waits for acknowledgements and the link sits partly idle.',
    };
  },
  content: {
    formula: ['BDP (bits) = bandwidth (bit/s) × round-trip time (s). BDP (bytes) = bits ÷ 8.', 'Max throughput with a fixed window = window (bytes) × 8 ÷ RTT (s), up to the link bandwidth.'],
    body: [
      'The bandwidth-delay product is the amount of data that can be on the wire at once. To keep a link busy, the sender has to be allowed to have that much unacknowledged data in flight, which means the TCP window must be at least as large as the BDP.',
      'Long, fast links need big windows. A 100 Mbit/s link with a 50 ms round trip holds 625,000 bytes in flight, but a plain 65,535-byte window only reaches about 10.5 Mbit/s. Window scaling (RFC 7323) lifts that limit. Everything runs in your browser and nothing is saved.',
    ],
    faq: [
      { q: 'What is the BDP of 100 Mbit/s at 50 ms?', a: '100,000,000 × 0.05 = 5,000,000 bits, which is 625,000 bytes or about 610.4 KiB.' },
      { q: 'How fast can a 65,535-byte window go at 50 ms RTT?', a: '65,535 × 8 ÷ 0.05 = 10,485,600 bit/s, about 10.49 Mbit/s, roughly 10.5% of a 100 Mbit/s link.' },
      { q: 'Why is my long-distance transfer slow on a fast link?', a: 'A high round-trip time makes the BDP large. If the TCP window is smaller than the BDP, throughput is capped at window ÷ RTT no matter how fast the link is.' },
      { q: 'Do I use one-way or round-trip time?', a: 'Round-trip time, such as the figure that ping reports.' },
    ],
    sources: [{ label: 'RFC 7323, TCP Extensions for High Performance', url: 'https://www.rfc-editor.org/rfc/rfc7323' }],
  },
  related: ['download-time', 'monthly-data-transfer', 'littles-law'],
  examples: [
    // 1e8 * 0.05 = 5e6 bits = 625000 bytes; 65535*8/0.05 = 10,485,600 bit/s
    { values: { bw: 100, unit: 'mbit', rtt: 50, win: 65535 }, expect: { bdp: 625000, bits: 5000000, thr: 10.4856, util: 0.104856 }, tolerance: 1e-6 },
    // 1e9 * 0.02 = 2e7 bits = 2,500,000 bytes; huge window caps at link rate 1000 Mbit/s
    { values: { bw: 1, unit: 'gbit', rtt: 20, win: 10000000 }, expect: { bdp: 2500000, thr: 1000, util: 1 }, tolerance: 1e-6 },
  ],
});
