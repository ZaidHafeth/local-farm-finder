// A machine clock that is not UTC (like `wrangler dev` in Jordan), to show the reader doesn't depend on it.
process.env.TZ = 'Asia/Amman';

import assert from 'node:assert/strict';
import { test } from 'node:test';

import { currentWeek, farmJson, readWeek } from '../worker/week.js';

const NC = 'America/New_York';

test("reads 'today' on the farmer's calendar, not the server's", () => {
  // 11 pm Wednesday in North Carolina (summer time, UTC-4) is already Thursday in UTC.
  const [lettuce] = readWeek('Lettuce $3 today', NC, new Date('2026-10-29T03:00:00Z'));
  assert.equal(lettuce.freshUntil.toISOString(), '2026-10-29T03:59:59.999Z'); // end of Wednesday there
});

test('reads a weekday as the end of that day for the farmer', () => {
  // Thursday 10 December, 9 am in North Carolina (winter time, UTC-5).
  const [pumpkins] = readWeek('Pumpkins $5 each till Saturday', NC, new Date('2026-12-10T14:00:00Z'));
  assert.equal(pumpkins.freshUntil.toISOString(), '2026-12-13T04:59:59.999Z');
});

const now = new Date('2026-10-28T14:00:00Z');
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();
const posted = JSON.stringify([{ name: 'Eggs', freshUntil: '2026-11-05T00:00:00Z', guessed: false }]);
const demo = { id: 'd', name: 'D', town: 'T', tz: NC, pay: '[]', sample: 'Honey $12 each good 8 weeks', items: '[]', posted_at: null };

test('a demo farm shows its sample list until someone posts, and again a day later', () => {
  assert.equal(currentWeek(demo, now).items[0].name, 'Honey');
  assert.equal(currentWeek({ ...demo, items: posted, posted_at: hoursAgo(2) }, now).items[0].name, 'Eggs');
  assert.equal(currentWeek({ ...demo, items: posted, posted_at: hoursAgo(25) }, now).items[0].name, 'Honey');
});

test('a real farm keeps its post, and the feed drops items that are no longer fresh', () => {
  const items = JSON.stringify([
    { name: 'Eggs', freshUntil: '2026-11-05T00:00:00Z', guessed: false },
    { name: 'Lettuce', freshUntil: '2026-10-27T00:00:00Z', guessed: false },
  ]);
  const farm = farmJson({ ...demo, sample: null, items, posted_at: hoursAgo(72) }, 'https://x', now);
  assert.equal(farm.demo, false);
  assert.deepEqual(farm.items.map(i => i.name), ['Eggs']);
});

test('pay links only when the farm gave a handle', () => {
  const pay = JSON.stringify([{ method: 'venmo', handle: 'two-pines' }, { method: 'cashapp', handle: '$TwoPines' }, { method: 'venmo' }, { method: 'cash' }]);
  assert.deepEqual(farmJson({ ...demo, pay }, 'https://x', now).pay, [
    { method: 'venmo', handle: 'two-pines', url: 'https://venmo.com/u/two-pines' },
    { method: 'cashapp', handle: '$TwoPines', url: 'https://cash.app/$TwoPines' },
    { method: 'venmo' },
    { method: 'cash' },
  ]);
});
