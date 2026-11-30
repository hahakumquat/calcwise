const { frames, slide, cover, shareCard, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const penny = { path: '/finance/penny-doubling/', set: { start: 0.01, days: 30, mult: 2 } };
const penny14 = { path: '/finance/penny-doubling/', set: { start: 0.01, days: 14, mult: 2 } };
const work = { path: '/everyday/workdays-left-in-year/', set: { start: '2026-11-30', end: '2026-12-31', holidays: 1, pto: 5, hours: 8 } };
const sprint = { path: '/finance/year-end-savings-sprint/', set: { goal: 5000, saved: 1800, paychecks: 2, takeHome: 2400 } };

await frames(dir, [
  { caption: "a penny that doubles for 30 days is *$10.7 million* and i'm still broke T_T" },
  { ...penny, focus: 'form', caption: 'the *setup*', sub: '1 cent on day 1, double it every day, 30 days' },
  { ...penny, focus: 'stage', caption: 'last day: *$5,368,709.12*', sub: 'running total $10,737,418.23. flat 30 cents would have been, well, 30 cents' },
  { ...penny, focus: 'chart', caption: 'it passes $1,000,000 a day on *day 28*', sub: 'the last 3 days do almost all of it' },
  { caption: 'try your *own* number', sub: 'cappycalc.com/finance/penny-doubling' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'december is here. the math is *small and scary* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...penny, caption: '1 cent doubled for 30 days: *$5.37M* on the last day', sub: 'running total $10,737,418.23' });
await slide(out('carousel-3.png'), { ...penny14, caption: 'same penny, only 14 days: *$81.92*', sub: 'total $163.83. the late days do the work' });
await slide(out('carousel-4.png'), { ...work, caption: "december workdays: *23*, and i'll work *18*", sub: '144 hours, PTO is 21.7% of it' });
await slide(out('carousel-5.png'), { ...sprint, caption: '$5,000 goal, $1,800 in, 2 paychecks: *$1,600* each', sub: "that is 66.7% of a $2,400 check, i'm cooked" });
await slide(out('x-1.png'), { ...penny, caption: '1 cent doubled for 30 days = *$5,368,709.12*', sub: 'day 28 is the first day over $1,000,000', size: [1600, 900] });
await done();
