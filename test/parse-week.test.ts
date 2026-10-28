import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isFresh, parseWeek } from '../src/lib/parse-week.ts';

// Wednesday 28 Oct 2026, 9am local time.
const now = new Date(2026, 9, 28, 9, 0);
const day = (d: Date) => `${d.getMonth() + 1}/${d.getDate()}`;

test('reads name, quantity, price and a duration', () => {
  const [eggs] = parseWeek('Eggs 20 dozen $6/dozen good 2 weeks', now);
  assert.equal(eggs.name, 'Eggs');
  assert.equal(eggs.qty, '20 dozen');
  assert.equal(eggs.price, '$6/dozen');
  assert.equal(day(eggs.freshUntil), '11/11');
  assert.equal(eggs.guessed, false);
});

test('reads "till <weekday>" and "per"', () => {
  const [tomatoes] = parseWeek('Tomatoes 30 lb $3 per lb till Saturday', now);
  assert.equal(tomatoes.name, 'Tomatoes');
  assert.equal(tomatoes.qty, '30 lb');
  assert.equal(tomatoes.price, '$3/lb');
  assert.equal(day(tomatoes.freshUntil), '10/31');
});

test('reads Spanish', () => {
  const [huevos] = parseWeek('Huevos 10 docenas $5 hasta el sábado', now);
  assert.equal(huevos.name, 'Huevos');
  assert.equal(huevos.qty, '10 docenas');
  assert.equal(day(huevos.freshUntil), '10/31');
});

test('one item per line, skips bullets and a heading line', () => {
  const items = parseWeek('This week:\n- Kale 15 bunches\n• Honey $12 each; Squash today', now);
  assert.deepEqual(items.map(i => i.name), ['Kale', 'Honey', 'Squash']);
  assert.equal(items[1].price, '$12 each');
  assert.equal(day(items[2].freshUntil), '10/28');
});

test('no date means one week, marked as a guess', () => {
  const [kale] = parseWeek('Kale', now);
  assert.equal(day(kale.freshUntil), '11/4');
  assert.equal(kale.guessed, true);
});

test('an item stays fresh until the end of its last day', () => {
  const [squash] = parseWeek('Squash today', now);
  assert.equal(isFresh(squash, new Date(2026, 9, 28, 23, 0)), true);
  assert.equal(isFresh(squash, new Date(2026, 9, 29, 0, 1)), false);
});
