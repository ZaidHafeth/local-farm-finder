import { Platform } from 'react-native';

import type { Item } from './parse-week';

export type PayMethod = 'venmo' | 'cashapp' | 'zelle' | 'cash';
export type Pay = { method: PayMethod; handle?: string; url?: string };
export type Farm = {
  id: string;
  name: string;
  town: string;
  /** The farm's calendar: dates show as the farmer meant them, wherever the buyer is. */
  timeZone: string;
  demo: boolean;
  postedAt: Date | null;
  pay: Pay[];
  items: Item[];
};

// The web app is served by the same Worker as the API; phone builds call the live one.
const API =
  process.env.EXPO_PUBLIC_API_URL ?? (Platform.OS === 'web' ? '' : 'https://local-farm-finder.zaid1.workers.dev');

export const FEED_URL = `${API}/feed.json`;

type FarmJson = Omit<Farm, 'postedAt' | 'items'> & {
  postedAt: string | null;
  items: (Omit<Item, 'freshUntil'> & { freshUntil: string })[];
};

const toFarm = (f: FarmJson): Farm => ({
  ...f,
  postedAt: f.postedAt ? new Date(f.postedAt) : null,
  items: f.items.map(i => ({ ...i, freshUntil: new Date(i.freshUntil) })),
});

export async function fetchFarms(): Promise<Farm[]> {
  const res = await fetch(FEED_URL);
  if (!res.ok) throw new Error(`Feed answered ${res.status}`);
  return ((await res.json()).farms as FarmJson[]).map(toFarm);
}

export type PostResult = Farm | 'wrong-code' | 'error';

/** Sends this week's text; the server reads it with the same reader as the preview. */
export async function postWeek(farmId: string, code: string, text: string): Promise<PostResult> {
  try {
    const res = await fetch(`${API}/api/farms/${farmId}/week`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ code, text }),
    });
    if (res.status === 401) return 'wrong-code';
    return res.ok ? toFarm(await res.json()) : 'error';
  } catch {
    return 'error';
  }
}
