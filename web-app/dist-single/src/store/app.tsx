/**
 * App state + actions. Mock data and local state only, persisted for the browser
 * session. Each action maps to what would be an API call in production.
 */
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { blurById } from '../data/blur';
import { memberById } from '../data/members';
import { demoState, loggedOutState, newUserState, STATE_VERSION } from '../data/seed';
import { uid } from '../lib/format';
import type { AppState, BlurProfile, Blocked, DatingProfile, Filters, IdealType, LikeTarget, Message, Plan, Preferences, Settings } from '../types';

const KEY = 'web-prototype-state';

function load(): AppState {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (raw) {
      const s = JSON.parse(raw) as AppState;
      if (s.version === STATE_VERSION) return s;
    }
  } catch {
    /* storage unavailable (sandboxed preview) — start fresh */
  }
  return loggedOutState();
}

export type Overlay = { type: 'match'; memberId: string } | { type: 'connection'; id: string } | null;
export interface ReportTarget {
  id: string;
  name: string;
  kind: Blocked['kind'] | 'event';
}
export interface Toast {
  id: string;
  message: string;
  tone?: 'success' | 'info';
}
export type NewMessage = Pick<Message, 'type' | 'text' | 'ref'>;

const msg = (from: Message['from'], data: NewMessage, at = Date.now()): Message => ({ id: uid(), from, at, ...data });
const sys = (text: string) => msg('system', { type: 'text', text });

function createActions(
  update: (fn: (s: AppState) => AppState) => void,
  get: () => AppState,
  ui: {
    toast: (m: string, tone?: Toast['tone']) => void;
    setOverlay: (o: Overlay) => void;
    later: (fn: () => void, ms: number) => void;
    setTyping: (key: string, on: boolean) => void;
    activeChat: () => string | null;
  },
) {
  const appendMessage = (key: string, message: Message) =>
    update((s) => ({ ...s, chats: { ...s.chats, [key]: [...(s.chats[key] ?? []), message] } }));

  const scheduleReply = (key: string) => {
    const [kind, id] = key.split(':');
    const replies = kind === 'm' ? memberById(id)?.replies : blurById(id)?.replies;
    if (!replies?.length) return;
    ui.later(() => ui.setTyping(key, true), 700);
    ui.later(() => {
      ui.setTyping(key, false);
      update((s) => {
        const thread = s.chats[key];
        if (!thread) return s; // unmatched or blocked meanwhile
        const count = thread.filter((x) => x.from === 'them').length;
        const reply = msg('them', { type: 'text', text: replies[count % replies.length] });
        const unread = ui.activeChat() === key ? s.unread : { ...s.unread, [key]: (s.unread[key] ?? 0) + 1 };
        return { ...s, chats: { ...s.chats, [key]: [...thread, reply] }, unread };
      });
    }, 2400);
  };

  const resolveReveal = (id: string) => {
    ui.later(() => {
      const member = blurById(id);
      if (!member) return;
      update((s) => {
        const c = s.connections[id];
        if (!c || c.myReveal !== 'ready' || c.revealed || c.theirReveal !== 'none') return s;
        const yes = member.revealChoice === 'yes';
        const note = yes ? `You and ${member.displayName} both chose to reveal ✨` : `${member.displayName} isn’t ready to reveal yet. No pressure.`;
        return {
          ...s,
          connections: { ...s.connections, [id]: { ...c, theirReveal: yes ? 'ready' : 'notYet', revealed: yes } },
          chats: { ...s.chats, [`b:${id}`]: [...(s.chats[`b:${id}`] ?? []), sys(note)] },
        };
      });
    }, 2600);
  };

  const match = (memberId: string, comment?: string, target?: LikeTarget) => {
    const member = memberById(memberId);
    if (!member) return;
    update((s) => {
      if (s.matches.some((m) => m.memberId === memberId)) return s;
      const incoming = s.received.find((l) => l.memberId === memberId);
      const thread: Message[] = [sys(`You matched with ${member.name}`)];
      if (incoming) {
        thread.push(sys(`${member.name} liked your ${incoming.target.kind === 'lore' ? 'LORE answer' : incoming.target.kind}`));
        if (incoming.comment) thread.push(msg('them', { type: 'text', text: incoming.comment }, incoming.at));
      }
      if (comment) {
        thread.push(sys(`You commented on their ${target?.kind === 'lore' ? 'LORE answer' : 'photo'}`));
        thread.push(msg('me', { type: 'text', text: comment }));
      }
      return {
        ...s,
        swipes: { ...s.swipes, [memberId]: 'liked' },
        matches: [{ memberId, at: Date.now(), fresh: true }, ...s.matches],
        received: s.received.filter((l) => l.memberId !== memberId),
        chats: { ...s.chats, [`m:${memberId}`]: thread },
      };
    });
    ui.setOverlay({ type: 'match', memberId });
    if (comment) scheduleReply(`m:${memberId}`);
  };

  return {
    resolveReveal,

    // ——— account ———
    beginSignup: () => update(() => newUserState()),
    logIn: () => update((s) => (s.me.name && s.auth === 'out' && !s.flags.deleted ? { ...s, auth: 'in' } : demoState())),
    logOut: () => update((s) => ({ ...s, auth: 'out' })),
    resetDemo: () => update(() => demoState()),
    deleteAccount: () => update(() => ({ ...loggedOutState(), flags: { deleted: true } })),
    setStep: (step: number) => update((s) => ({ ...s, step })),
    completeOnboarding: () =>
      update((s) => ({
        ...s,
        auth: 'in',
        filters: { ...s.filters, ageMin: s.prefs.ageMin, ageMax: s.prefs.ageMax, distance: s.prefs.distance },
        city: s.me.city,
      })),

    // ——— profiles ———
    updateMe: (patch: Partial<DatingProfile>) => update((s) => ({ ...s, me: { ...s.me, ...patch } })),
    updateBlurMe: (patch: Partial<BlurProfile>) => update((s) => ({ ...s, blurMe: { ...s.blurMe, ...patch } })),
    updateIdeal: (patch: Partial<IdealType>) => update((s) => ({ ...s, ideal: { ...s.ideal, ...patch } })),
    updatePrefs: (patch: Partial<Preferences>) => update((s) => ({ ...s, prefs: { ...s.prefs, ...patch } })),
    updateSettings: <K extends keyof Settings>(group: K, patch: Partial<Settings[K]>) =>
      update((s) => ({ ...s, settings: { ...s.settings, [group]: { ...s.settings[group], ...patch } } })),
    setVerified: (verified: boolean) => update((s) => ({ ...s, verified })),
    setFlag: (key: string, value = true) => update((s) => ({ ...s, flags: { ...s.flags, [key]: value } })),

    // ——— standard dating ———
    setFilters: (filters: Filters) => update((s) => ({ ...s, filters })),
    likeMember: (memberId: string, target: LikeTarget = { kind: 'profile' }, comment?: string) => {
      const member = memberById(memberId);
      if (!member) return;
      const isMatch = member.behaviour === 'likesYou' || member.behaviour === 'matchOnLike' || get().received.some((l) => l.memberId === memberId);
      update((s) => ({
        ...s,
        swipes: { ...s.swipes, [memberId]: 'liked' },
        sent: [{ memberId, target, comment, at: Date.now() }, ...s.sent.filter((l) => l.memberId !== memberId)],
      }));
      if (isMatch) match(memberId, comment, target);
      else ui.toast(comment ? `Comment sent to ${member.name}` : `Like sent to ${member.name}`, 'success');
    },
    passMember: (memberId: string) =>
      update((s) => ({ ...s, swipes: { ...s.swipes, [memberId]: 'passed' }, received: s.received.filter((l) => l.memberId !== memberId) })),
    restorePassed: () => update((s) => ({ ...s, swipes: Object.fromEntries(Object.entries(s.swipes).filter(([, v]) => v !== 'passed')) })),
    markMatchSeen: (memberId: string) => update((s) => ({ ...s, matches: s.matches.map((m) => (m.memberId === memberId ? { ...m, fresh: false } : m)) })),
    unmatch: (memberId: string) =>
      update((s) => {
        const chats = { ...s.chats };
        delete chats[`m:${memberId}`];
        return { ...s, chats, matches: s.matches.filter((m) => m.memberId !== memberId), swipes: { ...s.swipes, [memberId]: 'passed' } };
      }),

    // ——— chat ———
    sendMessage: (key: string, data: NewMessage, reply = true) => {
      appendMessage(key, msg('me', data));
      if (reply) scheduleReply(key);
    },
    markRead: (key: string) =>
      update((s) => {
        if (!s.unread[key]) return s;
        const unread = { ...s.unread };
        delete unread[key];
        return { ...s, unread };
      }),

    // ——— Behind the Blur ———
    seeBlurIntro: () => update((s) => ({ ...s, blurIntroSeen: true })),
    blurSwipe: (id: string, choice: 'interested' | 'passed') => {
      const member = blurById(id);
      if (!member) return;
      const connected = choice === 'interested' && member.connects;
      update((s) => ({
        ...s,
        blurSwipes: { ...s.blurSwipes, [id]: choice },
        ...(connected && !s.connections[id]
          ? {
              connections: { ...s.connections, [id]: { id, since: Date.now(), answers: [], myReveal: 'none', theirReveal: 'none', revealed: false } },
              chats: { ...s.chats, [`b:${id}`]: [sys(`You and ${member.displayName} connected behind the blur`)] },
            }
          : {}),
      }));
      if (connected) ui.setOverlay({ type: 'connection', id });
      else if (choice === 'interested') ui.toast(`Interest sent. We’ll tell you if ${member.displayName} is curious too.`, 'success');
    },
    answerFive: (id: string, answer: string) => {
      const member = blurById(id);
      const c = get().connections[id];
      if (!member || !c || c.answers.length >= 5) return;
      const answers = [...c.answers, answer];
      update((s) => {
        const conn = s.connections[id];
        if (!conn) return s;
        const next: AppState = { ...s, connections: { ...s.connections, [id]: { ...conn, answers } } };
        if (answers.length === 5) {
          const key = `b:${id}`;
          next.chats = { ...s.chats, [key]: [...(s.chats[key] ?? []), sys('All five questions answered — chat unlocked'), msg('them', { type: 'text', text: `All five done — that was a good conversation. ${member.replies[0]}` })] };
          next.unread = { ...s.unread, [key]: (s.unread[key] ?? 0) + 1 };
        }
        return next;
      });
    },
    requestReveal: (id: string) => {
      update((s) => {
        const c = s.connections[id];
        if (!c) return s;
        return {
          ...s,
          connections: { ...s.connections, [id]: { ...c, myReveal: 'ready', theirReveal: 'none' } },
          chats: { ...s.chats, [`b:${id}`]: [...(s.chats[`b:${id}`] ?? []), sys('You’re ready to reveal. Photos appear only if you both choose to.')] },
        };
      });
      resolveReveal(id);
    },
    withdrawReveal: (id: string) =>
      update((s) => {
        const c = s.connections[id];
        if (!c || c.revealed) return s;
        return { ...s, connections: { ...s.connections, [id]: { ...c, myReveal: 'none', theirReveal: 'none' } } };
      }),
    continueDating: (id: string) => {
      const member = blurById(id);
      if (!member) return;
      update((s) => ({
        ...s,
        flags: { ...s.flags, [`dating:${id}`]: true },
        chats: { ...s.chats, [`b:${id}`]: [...(s.chats[`b:${id}`] ?? []), sys('You’re both continuing beyond the blur 💞')] },
      }));
    },
    endConnection: (id: string) =>
      update((s) => {
        const connections = { ...s.connections };
        const chats = { ...s.chats };
        const unread = { ...s.unread };
        delete connections[id];
        delete chats[`b:${id}`];
        delete unread[`b:${id}`];
        return { ...s, connections, chats, unread, blurSwipes: { ...s.blurSwipes, [id]: 'passed' } };
      }),

    // ——— games & compatibility ———
    saveQuiz: (answers: number[], type: string) => update((s) => ({ ...s, quiz: { answers, type, takenAt: Date.now() } })),
    resetQuiz: () => update((s) => ({ ...s, quiz: { answers: [] } })),
    nextDay: () => update((s) => ({ ...s, dailyOffset: s.dailyOffset + 1 })),
    addRoulette: (q: string, a: string) => update((s) => ({ ...s, roulette: [{ q, a, at: Date.now() }, ...s.roulette].slice(0, 20) })),
    saveDeep: (q: string, a: string) => update((s) => ({ ...s, deep: { ...s.deep, [q]: a } })),
    saveChemistry: (id: string, answers: number[]) => update((s) => ({ ...s, chemistry: { ...s.chemistry, [id]: answers } })),
    saveCompatGame: (id: string, answers: number[]) => update((s) => ({ ...s, compatGame: { ...s.compatGame, [id]: answers } })),
    saveTruths: (statements: string[], lie: number) => update((s) => ({ ...s, myTruths: { statements, lie } })),

    // ——— community ———
    rsvp: (eventId: string, status: 'going' | 'interested' | null) =>
      update((s) => {
        const rsvps = { ...s.rsvps };
        if (status) rsvps[eventId] = status;
        else delete rsvps[eventId];
        return { ...s, rsvps };
      }),
    setCity: (city: string) => update((s) => ({ ...s, city })),
    toggleFollow: (creatorId: string) =>
      update((s) => ({ ...s, following: s.following.includes(creatorId) ? s.following.filter((x) => x !== creatorId) : [...s.following, creatorId] })),
    applyCreator: (handle: string, platform: string, followers: number) =>
      update((s) => ({ ...s, creatorApplication: { handle, platform, followers, at: Date.now() } })),
    setInstagram: (instagram: AppState['instagram']) => update((s) => ({ ...s, instagram })),

    // ——— plan ———
    setPlan: (plan: Plan, billing?: AppState['billing']) =>
      update((s) => ({
        ...s,
        plan,
        billing: billing ?? s.billing,
        ...(plan === 'free' ? { theme: 'classic', filters: { ...s.filters, presentation: [], sharedInterestsOnly: false } } : {}),
      })),
    setTheme: (theme: string) => update((s) => ({ ...s, theme })),

    // ——— safety ———
    block: (id: string, name: string, kind: Blocked['kind']) => {
      update((s) => {
        const chats = { ...s.chats };
        const connections = { ...s.connections };
        const unread = { ...s.unread };
        for (const key of [`m:${id}`, `b:${id}`]) {
          delete chats[key];
          delete unread[key];
        }
        delete connections[id];
        return {
          ...s,
          chats,
          connections,
          unread,
          blocked: [{ id, name, kind, at: Date.now() }, ...s.blocked.filter((b) => b.id !== id)],
          matches: s.matches.filter((m) => m.memberId !== id),
          received: s.received.filter((l) => l.memberId !== id),
          sent: s.sent.filter((l) => l.memberId !== id),
        };
      });
      ui.toast(`${name} is blocked`, 'success');
    },
    unblock: (id: string) => update((s) => ({ ...s, blocked: s.blocked.filter((b) => b.id !== id) })),
    report: (targetId: string, name: string, reason: string, details: string) =>
      update((s) => ({ ...s, reports: [{ id: uid(), targetId, name, reason, details, at: Date.now() }, ...s.reports] })),
  };
}

export type Actions = ReturnType<typeof createActions>;

interface Store {
  state: AppState;
  actions: Actions;
  typing: Record<string, boolean>;
  toasts: Toast[];
  toast: (message: string, tone?: Toast['tone']) => void;
  overlay: Overlay;
  setOverlay: (o: Overlay) => void;
  reporting: ReportTarget | null;
  openReport: (t: ReportTarget | null) => void;
  setActiveChat: (key: string | null) => void;
}

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(load);
  const [typing, setTypingState] = useState<Record<string, boolean>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [overlay, setOverlay] = useState<Overlay>(null);
  const [reporting, openReport] = useState<ReportTarget | null>(null);
  const stateRef = useRef(state);
  stateRef.current = state;
  const activeChatRef = useRef<string | null>(null);
  const timers = useRef(new Set<number>());

  useEffect(() => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* quota or sandbox — keep state in memory only */
    }
  }, [state]);

  const toast = useMemo(
    () => (message: string, tone?: Toast['tone']) => {
      const id = uid();
      setToasts((t) => [...t.slice(-2), { id, message, tone }]);
      window.setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 2800);
    },
    [],
  );

  const actions = useMemo(() => {
    const later = (fn: () => void, ms: number) => {
      const t = window.setTimeout(() => {
        timers.current.delete(t);
        fn();
      }, ms);
      timers.current.add(t);
    };
    const update = (fn: (s: AppState) => AppState) => setState(fn);
    return createActions(update, () => stateRef.current, {
      toast,
      setOverlay,
      later,
      setTyping: (key, on) => setTypingState((t) => ({ ...t, [key]: on })),
      activeChat: () => activeChatRef.current,
    });
  }, [toast]);

  useEffect(() => {
    // Finish any reveal that was still pending when the page was reloaded
    Object.values(stateRef.current.connections).forEach((c) => {
      if (c.myReveal === 'ready' && c.theirReveal === 'none') actions.resolveReveal(c.id);
    });
    const set = timers.current;
    return () => set.forEach((t) => window.clearTimeout(t));
  }, [actions]);

  const setActiveChat = useMemo(
    () => (key: string | null) => {
      activeChatRef.current = key;
    },
    [],
  );

  const value: Store = { state, actions, typing, toasts, toast, overlay, setOverlay, reporting, openReport, setActiveChat };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp must be used inside AppProvider');
  return v;
}
