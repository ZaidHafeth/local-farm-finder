// The rules behind the open feed, kept apart from the routes so they can be tested.
import { parseWeek } from '../src/lib/parse-week.ts';
import { offsetMinutes } from '../src/lib/time-zone.ts';

const DAY = 86_400_000;

/**
 * Reads a farmer's text on the farm's calendar. The reader uses this machine's clock (UTC on Cloudflare,
 * local time under `wrangler dev`), so shift it to the farm's wall time, read the list, then shift each
 * "fresh until" back.
 */
export function readWeek(text, timeZone, now = new Date()) {
  // ponytail: one shift for the whole list, so a "fresh until" past a daylight-saving change is an hour off.
  const shift = (offsetMinutes(timeZone, now) - now.getTimezoneOffset()) * 60_000;
  return parseWeek(text, new Date(now.getTime() - shift)).map(item => ({
    ...item,
    freshUntil: new Date(item.freshUntil.getTime() + shift),
  }));
}

/** The list to show for a database row right now: the last post, or the sample list for a quiet demo farm. */
export function currentWeek(row, now = new Date()) {
  const postedAt = row.posted_at ? new Date(row.posted_at) : null;
  // ponytail: anyone can post to a demo farm with the code "demo"; reverting after a day bounds misuse.
  // Add per-IP rate limits if the demo gets abused.
  if (row.sample && (!postedAt || now.getTime() - postedAt.getTime() > DAY)) {
    return { postedAt: null, items: readWeek(row.sample, row.tz, now) };
  }
  const items = JSON.parse(row.items).map(i => ({ ...i, freshUntil: new Date(i.freshUntil) }));
  return { postedAt, items };
}

const PAY_URL = {
  venmo: h => `https://venmo.com/u/${encodeURIComponent(h)}`,
  cashapp: h => `https://cash.app/$${encodeURIComponent(h.replace(/^\$/, ''))}`,
};

/** One farm as the open feed shows it: only items that are still fresh. */
export function farmJson(row, origin, now = new Date()) {
  const { postedAt, items } = currentWeek(row, now);
  return {
    id: row.id,
    name: row.name,
    town: row.town,
    timeZone: row.tz,
    demo: Boolean(row.sample),
    url: `${origin}/feed/${row.id}.json`,
    postedAt,
    pay: JSON.parse(row.pay).map(({ method, handle }) => ({
      method,
      ...(handle && { handle }),
      ...(handle && PAY_URL[method] && { url: PAY_URL[method](handle) }),
    })),
    items: items.filter(i => now.getTime() <= i.freshUntil.getTime()),
  };
}
