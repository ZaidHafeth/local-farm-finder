# Local Farm Finder

Small farms (2–30 acres) grow food their neighbors want, but buyers can't see what they have this week.
Here a farmer writes one short text a week, like `Eggs 10 dozen $6 till Saturday`. The app reads each line
(what, how much, the price, how long it stays fresh) and publishes it. Buyers follow farms and get an alert,
old items drop off by themselves, and buyers pay the farmer directly: no store to set up and no fees.

Each farm's list is also an **open feed** that any app, food bank or AI assistant can read.

Idea from Adam (soil and community food), with Jeannette. Starting with farms around Gastonia, North Carolina.

**Try it:** https://local-farm-finder.zaid1.workers.dev. The three farms are made up, and their farm code is `demo`.
A post to a sample farm shows for a day, then the farm goes back to its sample list.

## Open feed

| | |
|---|---|
| `GET /feed.json` | Every farm, with only the items that are still fresh |
| `GET /feed/<farm>.json` | One farm |
| `GET /llms.txt` | How to read the feed, for AI assistants |
| `POST /api/farms/<farm>/week` | `{ code, text }`: a farmer posts this week's list |

Each farm has `id`, `name`, `town`, `timeZone` (read its dates in it), `demo`, `postedAt`, `pay` (Venmo, Cash App, Zelle or cash, with a link when
the farm gave one) and `items`. Each item has `name`, `qty`, `price`, `freshUntil` and `guessed` (true when the farmer
gave no date and the app assumed one week). Anyone may read and reuse it.

## Run your own copy

It runs on Cloudflare's free plan: the web app as static files, plus a small Worker with a D1 database.

```bash
npm install
npx expo export --platform web                                   # build the web app into dist/
npx wrangler d1 migrations apply local-farm-finder --local       # create the database (on this computer)
npx wrangler dev                                                 # app + API at http://localhost:8787
```

To put it online: `npx wrangler d1 migrations apply local-farm-finder --remote`, then `npx wrangler deploy`.

Add a real farm (its farmers post with the code you pick; only its SHA-256 is stored):

```bash
HASH=$(printf '%s' 'the-farm-code' | sha256sum | cut -d' ' -f1)
npx wrangler d1 execute local-farm-finder --remote --command \
  "INSERT INTO farms (id, name, town, pay, code_hash) VALUES ('oak-creek', 'Oak Creek Farm', 'Gastonia', '[{\"method\":\"venmo\",\"handle\":\"oak-creek-farm\"},{\"method\":\"cash\"}]', '$HASH')"
```

## Check

```bash
npm test          # the weekly-text reader and the feed rules
npx tsc --noEmit
npm run lint
```

## How it works

- `src/lib/parse-week.ts` turns lines like `Eggs 20 dozen $6/dozen good 2 weeks` or
  `Huevos 10 docenas $5 hasta el sábado` into items with a "fresh until" date. The app uses it for the preview,
  and the server uses the same code on the farmer's own calendar (`worker/week.js`).
- `worker/index.js` serves the feed and takes posts; `migrations/` holds the database and the sample farms.
- `src/lib/store.tsx` loads the lists, keeps who you follow, and makes an alert when a followed farm posts.
- `src/lib/notify.ts` shows phone notifications, and an optional Monday 7 am reminder for farmers.
  On the web, alerts show inside the app only.

## Not built yet

- Posting by SMS or WhatsApp, so farmers don't need the app at all.
- Push notifications from the server (needs an Expo account and an EAS project).
- Store builds for the App Store and Google Play (EAS Build).

## License

[Mozilla Public License 2.0](LICENSE).
