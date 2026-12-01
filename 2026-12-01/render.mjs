const { frames, slide, cover, done } = await import(process.env.MEDIA_LIB);
const out = (f) => new URL('./' + f, import.meta.url).pathname;
const dir = new URL('.', import.meta.url).pathname;

const day1 = { path: '/everyday/winter-daylight-hours/', set: { lat: 40, date: '2026-12-01' } };
const solstice = { path: '/everyday/winter-daylight-hours/', set: { lat: 40, date: '2026-12-21' } };
const coffee = { path: '/food/coffee-cost-per-cup/', set: { bagPrice: 14, bagGrams: 340, gramsCup: 18, extras: 0.25, cafe: 4.75, cups: 7 } };
const dryer = { path: '/everyday/dryer-balls-vs-sheets/', set: { perWeek: 5, packPrice: 6, packCount: 160, perLoad: 1, setPrice: 18, lasts: 1000 } };
const nog = { path: '/food/eggnog-servings/', set: { guests: 20, share: 70, glasses: 1.5, glassOz: 4, cartonOz: 64, cartonPrice: 5.5, spiritOz: 1 } };

await frames(dir, [
  { caption: 'december gives me *9.5 hours* of daylight and i spent 8 of them at a desk T_T' },
  { ...day1, focus: 'form', caption: 'the *setup*', sub: 'latitude 40, so roughly new york, madrid or beijing, on dec 1' },
  { ...day1, focus: 'stage', caption: 'dec 1: *9.51 hours* of daylight', sub: 'and it loses about a minute by tomorrow' },
  { ...day1, focus: 'chart', caption: "the year's daylight is a *big smile*", sub: 'december is the bottom of the curve' },
  { ...solstice, focus: 'stage', caption: 'dec 21: *9.32 hours*, the shortest day', sub: "5.69 h less than june's longest. then it climbs T_T" },
  { caption: 'check *your* city', sub: 'cappycalc.com/everyday/winter-daylight-hours' },
], { prefix: 'reel' });

await cover(out('carousel-1.png'), { title: 'december is small, cozy and *a little bit of a scam* T_T', sub: '(example inputs, links in the caption)' });
await slide(out('carousel-2.png'), { ...coffee, caption: 'coffee at home: *$0.99* a cup', sub: 'vs $4.75 at the cafe, that is $1,368.21 a year (7 cups a week)' });
await slide(out('carousel-3.png'), { ...dryer, caption: 'dryer balls saves *$5.07* a year', sub: "pays back in 924 loads, i'm saving at the speed of a snail" });
await slide(out('carousel-4.png'), { ...nog, caption: '20 guests = *2 cartons* of eggnog, $11', sub: '21 glasses, 84 fl oz, and 1 bottle if you spike it' });
await slide(out('carousel-5.png'), { ...solstice, caption: 'dec 21: *9.32 hours* of daylight', sub: '5.69 h less than the longest day. it only goes up from here' });
await slide(out('x-1.png'), { ...coffee, caption: 'coffee at home: *$0.99* a cup', sub: '$1,368.21 a year less than a $4.75 cafe cup, 7 a week', size: [1600, 900] });
await done();
