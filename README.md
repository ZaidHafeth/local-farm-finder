# Local Farm Finder

A weekly list of what small farms (2–30 acres) near Gastonia, NC have for sale, and how long each item stays fresh.
Farmers post the list like a text message. Buyers follow farms and get an alert when a farm posts.
Idea from Adam (soil and community food), with Jeannette.

This is a demo. The farms are made up, and everything lives in memory on one device.

## Run

```bash
npm install
npm run web       # web demo at http://localhost:8081
npx expo start    # phone, with Expo Go
```

## Check

```bash
npm test          # weekly-text reader (src/lib/parse-week.ts)
npx tsc --noEmit
npm run lint
```

## How it works

- `src/lib/parse-week.ts` turns lines like `Eggs 20 dozen $6/dozen good 2 weeks` or
  `Huevos 10 docenas $5 hasta el sábado` into items with a "fresh until" date. Items disappear after that date.
- `src/lib/store.tsx` holds the farms, who you follow, and alerts.
- `src/lib/notify.ts` shows phone notifications: one when a farm you follow posts, and an optional
  Monday 7 am reminder for farmers. On the web, alerts show inside the app only.

## Not built yet

- A shared backend, so farmers and buyers on different phones see the same lists.
- Push notifications from the server (needs an Expo account and an EAS project).
- Store builds for the App Store and Google Play (EAS Build).
