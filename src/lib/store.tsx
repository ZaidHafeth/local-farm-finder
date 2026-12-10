import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

import { fetchFarms, postWeek, type Farm } from './api';
import { strings, type Lang } from './i18n';
import { notifyNow } from './notify';

export type { Farm };
export type Alert = { id: string; farmId: string; count: number; at: Date; read: boolean };

function useFarmState() {
  const [lang, setLang] = useState<Lang>('en');
  const [farms, setFarms] = useState<Farm[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [following, setFollowing] = useState<string[]>(['green-hollow']);
  const [alerts, setAlerts] = useState<Alert[]>([]);

  // Screens call this when they open, so the lists are fresh each time.
  const refresh = useCallback(async () => {
    try {
      setFarms(await fetchFarms());
      setStatus('ready');
    } catch {
      // Keep showing the last lists if a later refresh fails.
      setStatus(s => (s === 'ready' ? s : 'error'));
    }
  }, []);

  // Alert when a followed farm has a newer post than the last one this device saw.
  // ponytail: alerts come when the app refreshes; server push needs an Expo account and EAS.
  const seen = useRef<Record<string, number>>({});
  useEffect(() => {
    for (const farm of farms) {
      const at = farm.postedAt?.getTime() ?? 0;
      const last = seen.current[farm.id];
      seen.current[farm.id] = at;
      if (last === undefined || at <= last || !following.includes(farm.id)) continue;
      setAlerts(list => [{ id: `${farm.id}-${at}`, farmId: farm.id, count: farm.items.length, at: new Date(at), read: false }, ...list]);
      notifyNow(strings[lang].posted(farm.name, farm.items.length), farm.items.map(i => i.name).join(', '));
    }
  }, [farms, following, lang]);

  const toggleFollow = (farmId: string) =>
    setFollowing(ids => (ids.includes(farmId) ? ids.filter(id => id !== farmId) : [...ids, farmId]));

  const publish = async (farmId: string, code: string, text: string) => {
    const result = await postWeek(farmId, code, text);
    if (typeof result === 'string') return result;
    setFarms(list => list.map(f => (f.id === result.id ? result : f)));
    return 'ok' as const;
  };

  const markAllRead = () => setAlerts(list => (list.some(a => !a.read) ? list.map(a => ({ ...a, read: true })) : list));

  return { lang, setLang, farms, status, refresh, following, toggleFollow, publish, alerts, markAllRead };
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
