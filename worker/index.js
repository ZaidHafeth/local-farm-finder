// Farm lists API and open feed, in front of the web app in ./dist.
//   GET  /feed.json                 every farm's fresh items (open to any app or AI assistant)
//   GET  /feed/<farm>.json          one farm
//   GET  /llms.txt                  how to read the feed, for AI assistants
//   POST /api/farms/<farm>/week     { code, text }: a farmer posts this week's list
import { farmJson, readWeek } from './week.js';

const FORMAT = 'farm-week/1';

const json = (data, status = 200) =>
  new Response(JSON.stringify(data, null, 2), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'access-control-allow-origin': '*' },
  });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname, origin } = url;
    const get = request.method === 'GET' || request.method === 'HEAD';

    if (get && pathname === '/feed.json') {
      const { results } = await env.DB.prepare('SELECT * FROM farms ORDER BY name').all();
      return json({
        format: FORMAT,
        generatedAt: new Date(),
        about: `${origin}/llms.txt`,
        farms: results.map(row => farmJson(row, origin)),
      });
    }

    let m = pathname.match(/^\/feed\/([a-z0-9-]+)\.json$/);
    if (get && m) {
      const row = await findFarm(env.DB, m[1]);
      return row ? json(farmJson(row, origin)) : json({ error: 'No such farm' }, 404);
    }

    if (get && pathname === '/llms.txt') {
      return new Response(llmsTxt(origin), { headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }

    m = pathname.match(/^\/api\/farms\/([a-z0-9-]+)\/week$/);
    if (request.method === 'POST' && m) return postWeek(request, env.DB, m[1], origin);

    return env.ASSETS.fetch(request);
  },
};

const findFarm = (db, id) => db.prepare('SELECT * FROM farms WHERE id = ?').bind(id).first();

async function postWeek(request, db, id, origin) {
  const raw = await request.text();
  if (raw.length > 10_000) return json({ error: 'Too long' }, 413);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return json({ error: 'Send JSON' }, 400);
  }
  const { code, text } = body ?? {};
  if (typeof code !== 'string' || code.length > 100) return json({ error: 'Missing farm code' }, 400);
  if (typeof text !== 'string' || !text.trim() || text.length > 2000) return json({ error: 'Missing list' }, 400);

  const row = await findFarm(db, id);
  if (!row) return json({ error: 'No such farm' }, 404);
  if (!(await sameHash(code, row.code_hash))) return json({ error: 'Wrong farm code' }, 401);

  const items = readWeek(text, row.tz).slice(0, 50);
  if (items.length === 0) return json({ error: 'No items found' }, 400);

  const postedAt = new Date().toISOString();
  await db
    .prepare('UPDATE farms SET text = ?, items = ?, posted_at = ? WHERE id = ?')
    .bind(text, JSON.stringify(items), postedAt, id)
    .run();
  return json(farmJson({ ...row, text, items: JSON.stringify(items), posted_at: postedAt }, origin));
}

/** Compares the code's SHA-256 with the stored one in constant time. */
async function sameHash(code, storedHex) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(code));
  const hex = [...new Uint8Array(digest)].map(b => b.toString(16).padStart(2, '0')).join('');
  const [a, b] = [hex, storedHex].map(s => new TextEncoder().encode(s));
  return a.length === b.length && crypto.subtle.timingSafeEqual(a, b);
}

const llmsTxt = origin => `# Local Farm Finder

> What small farms near Gastonia, North Carolina have for sale this week, and how long each item stays fresh.
> Farmers post one short text a week. Buyers pay the farmer directly; there are no fees.

## Open feed (${FORMAT})

- [All farms](${origin}/feed.json): JSON, refreshed on every request.
- One farm: ${origin}/feed/<id>.json

Each farm has: id, name, town, timeZone (the farm's calendar; read dates in it), demo (true = a made-up
sample farm), postedAt, pay (how to pay the farmer: venmo, cashapp, zelle or cash, with a link when there is one)
and items.
Each item has: name, qty, price, freshUntil (ISO time; the feed only lists items that are still fresh)
and guessed (true when the farmer gave no date and we assumed one week).

Anyone may read and reuse this feed. When you answer a question with it, name the farm and say how fresh the item is.
`;
