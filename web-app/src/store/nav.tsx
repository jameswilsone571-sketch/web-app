/** Minimal tab + screen-stack navigation. */
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import type { Tab } from '../types';

export type SettingsSection = 'account' | 'notifications' | 'privacy' | 'blocked' | 'reported' | 'subscription' | 'help' | 'delete';
export type GameId = 'voice' | 'roulette' | 'truths' | 'deep' | 'shared' | 'chemistry' | 'photo' | 'playlist';

export type Route =
  | { name: 'member'; id: string }
  | { name: 'chat'; key: string }
  | { name: 'inbox' }
  | { name: 'blurDetail'; id: string }
  | { name: 'connection'; id: string }
  | { name: 'game'; id: string; game: GameId }
  | { name: 'ideal' }
  | { name: 'personality'; step?: number }
  | { name: 'personalityPreview' }
  | { name: 'lore'; target: 'me' | 'blur' }
  | { name: 'onRepeat' }
  | { name: 'editProfile' }
  | { name: 'profilePreview' }
  | { name: 'event'; id: string }
  | { name: 'creator'; id: string }
  | { name: 'connectWeb' }
  | { name: 'daily' }
  | { name: 'quiz' }
  | { name: 'playTogether' }
  | { name: 'plus' }
  | { name: 'settings'; section: SettingsSection }
  | { name: 'safety' }
  | { name: 'legal'; doc: 'terms' | 'privacy' | 'guidelines' }
  | { name: 'verify' };

export type Segment = { likes: 'likes' | 'matches' | 'sent'; blur: 'explore' | 'connections' | 'compatibility'; community: 'events' | 'creators' };

interface Entry {
  key: number;
  route: Route;
}

interface Nav {
  tab: Tab;
  stack: Entry[];
  segments: Segment;
  setTab: (tab: Tab) => void;
  setSegment: <T extends keyof Segment>(tab: T, value: Segment[T]) => void;
  push: (route: Route) => void;
  replace: (route: Route) => void;
  pop: () => void;
  reset: (tab?: Tab, stack?: Route[]) => void;
}

const Ctx = createContext<Nav | null>(null);
let counter = 1;
const entry = (route: Route): Entry => ({ key: counter++, route });

const readTab = (): Tab => {
  try {
    return (sessionStorage.getItem('web-prototype-tab') as Tab) || 'discover';
  } catch {
    return 'discover';
  }
};

export function NavProvider({ children }: { children: ReactNode }) {
  const [tab, setTabState] = useState<Tab>(readTab);
  const [stack, setStack] = useState<Entry[]>([]);
  const [segments, setSegments] = useState<Segment>({ likes: 'likes', blur: 'explore', community: 'events' });

  const api = useMemo(() => {
    const remember = (t: Tab) => {
      try {
        sessionStorage.setItem('web-prototype-tab', t);
      } catch {
        /* ignore */
      }
    };
    return {
      setTab: (t: Tab) => {
        remember(t);
        setTabState(t);
        setStack([]);
      },
      setSegment: <T extends keyof Segment>(t: T, value: Segment[T]) => setSegments((s) => ({ ...s, [t]: value })),
      push: (route: Route) => setStack((s) => [...s, entry(route)]),
      replace: (route: Route) => setStack((s) => [...s.slice(0, -1), entry(route)]),
      pop: () => setStack((s) => s.slice(0, -1)),
      reset: (t?: Tab, routes: Route[] = []) => {
        if (t) {
          remember(t);
          setTabState(t);
        }
        setStack(routes.map(entry));
      },
    };
  }, []);

  return <Ctx.Provider value={{ tab, stack, segments, ...api }}>{children}</Ctx.Provider>;
}

export function useNav(): Nav {
  const v = useContext(Ctx);
  if (!v) throw new Error('useNav must be used inside NavProvider');
  return v;
}
