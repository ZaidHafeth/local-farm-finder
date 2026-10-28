import { createContext, use, useState, type ReactNode } from 'react';

import { strings, type Lang } from './i18n';
import { notifyNow } from './notify';
import { parseWeek, type Item } from './parse-week';
import { SAMPLE_FARMS } from './sample-farms';

export type Farm = { id: string; name: string; town: string; items: Item[]; postedAt: Date };
export type Alert = { id: string; farmId: string; count: number; at: Date; read: boolean };

// ponytail: demo state lives in memory on one device; a shared backend comes with real farmers.
function useFarmState() {
  const [lang, setLang] = useState<Lang>('en');
  const [farms, setFarms] = useState<Farm[]>(() => {
    const now = new Date();
    return SAMPLE_FARMS.map(({ text, ...f }) => ({ ...f, items: parseWeek(text, now), postedAt: now }));
  });
  const [following, setFollowing] = useState<string[]>(['green-hollow']);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  const toggleFollow = (farmId: string) =>
    setFollowing(ids => (ids.includes(farmId) ? ids.filter(id => id !== farmId) : [...ids, farmId]));

  const publish = (farmId: string, items: Item[]) => {
    const now = new Date();
    setFarms(list => list.map(f => (f.id === farmId ? { ...f, items, postedAt: now } : f)));
    if (!following.includes(farmId)) return;
    setAlerts(list => [{ id: String(now.getTime()), farmId, count: items.length, at: now, read: false }, ...list]);
    const farm = farms.find(f => f.id === farmId);
    if (farm) notifyNow(strings[lang].posted(farm.name, items.length), items.map(i => i.name).join(', '));
  };

  const markAllRead = () => setAlerts(list => (list.some(a => !a.read) ? list.map(a => ({ ...a, read: true })) : list));

  return { lang, setLang, farms, following, toggleFollow, publish, alerts, markAllRead };
}

const StoreContext = createContext<ReturnType<typeof useFarmState> | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return <StoreContext value={useFarmState()}>{children}</StoreContext>;
}

export function useStore() {
  const store = use(StoreContext);
  if (!store) throw new Error('useStore must be used inside StoreProvider');
  return store;
}
