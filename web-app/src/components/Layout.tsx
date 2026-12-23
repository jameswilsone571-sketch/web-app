import { ChevronLeft, Compass, EyeOff, Heart, User, Users, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { ReactNode } from 'react';
import { cx } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { Tab } from '../types';
import { IconButton } from './ui';

export function Screen({ children, tone = 'light', className }: { children: ReactNode; tone?: 'light' | 'dark'; className?: string }) {
  return <div className={cx('flex h-full min-h-0 flex-col', tone === 'light' ? 'bg-cream text-ink' : 'blur-bg text-white', className)}>{children}</div>;
}

export function TopBar({ title, subtitle, onBack, right, tone = 'light', close }: { title?: ReactNode; subtitle?: ReactNode; onBack?: () => void; right?: ReactNode; tone?: 'light' | 'dark'; close?: boolean }) {
  const nav = useNav();
  const back = onBack ?? nav.pop;
  return (
    <header className="safe-top flex shrink-0 items-center gap-3 px-4 pt-3 pb-2">
      <IconButton label={close ? 'Close' : 'Back'} onClick={back} className={tone === 'dark' ? 'glass text-white' : undefined}>
        {close ? <X className="size-5" /> : <ChevronLeft className="size-5" />}
      </IconButton>
      <div className="min-w-0 flex-1 text-center">
        {title && <div className="truncate text-[15px] font-bold">{title}</div>}
        {subtitle && <div className={cx('truncate text-[12px]', tone === 'light' ? 'text-mute' : 'text-white/60')}>{subtitle}</div>}
      </div>
      <div className="flex min-w-10 justify-end gap-2">{right}</div>
    </header>
  );
}

export const Scroll = ({ children, className }: { children: ReactNode; className?: string }) => <div className={cx('app-scroll min-h-0 flex-1', className)}>{children}</div>;

export const Footer = ({ children, tone = 'light' }: { children: ReactNode; tone?: 'light' | 'dark' }) => (
  <div className={cx('safe-bottom shrink-0 border-t px-5 pt-3 pb-4', tone === 'light' ? 'border-line bg-cream' : 'border-white/10 bg-night/60 backdrop-blur')}>{children}</div>
);

const TABS: { id: Tab; label: string; icon: typeof Compass }[] = [
  { id: 'discover', label: 'Discover', icon: Compass },
  { id: 'likes', label: 'Likes', icon: Heart },
  { id: 'blur', label: 'Behind the Blur', icon: EyeOff },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'profile', label: 'Profile', icon: User },
];

export function TabBar() {
  const { tab, setTab } = useNav();
  const { state } = useApp();
  const likesBadge = state.received.length + Object.keys(state.unread).filter((k) => k.startsWith('m:')).length;
  const blurBadge = Object.keys(state.unread).filter((k) => k.startsWith('b:')).length;
  const dark = tab === 'blur';
  return (
    <nav aria-label="Main" className={cx('safe-bottom grid shrink-0 grid-cols-5 border-t px-1 pt-1.5 pb-2', dark ? 'border-white/10 bg-night text-white' : 'border-line bg-white')}>
      {TABS.map(({ id, label, icon: Icon }) => {
        const active = tab === id;
        const badge = id === 'likes' ? likesBadge : id === 'blur' ? blurBadge : 0;
        return (
          <button key={id} type="button" onClick={() => setTab(id)} aria-current={active ? 'page' : undefined} className="relative flex flex-col items-center gap-0.5 py-1">
            <span className="relative grid h-7 w-12 place-items-center">
              {active && <motion.span layoutId="tab-pill" className={cx('absolute inset-0 rounded-full', dark ? 'bg-white/12' : 'bg-blush')} transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
              <Icon className={cx('relative size-[21px]', active ? (dark ? 'text-peach' : 'text-berry') : dark ? 'text-white/55' : 'text-mute')} strokeWidth={active ? 2.4 : 1.9} />
              {!!badge && <span className="absolute -top-1 right-1 grid h-4 min-w-4 place-items-center rounded-full bg-ember px-1 text-[9px] font-bold text-white">{badge}</span>}
            </span>
            <span className={cx('text-[10px] leading-tight font-semibold', active ? (dark ? 'text-white' : 'text-ink') : dark ? 'text-white/50' : 'text-mute')}>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

export function ToastHost() {
  const { toasts } = useApp();
  return (
    <div aria-live="polite" className="pointer-events-none absolute inset-x-0 top-12 z-[60] flex flex-col items-center gap-2 px-6">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} initial={{ opacity: 0, y: -16, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -10 }} className="max-w-full rounded-full bg-ink/95 px-4 py-2.5 text-center text-[13px] font-medium text-white shadow-float">
            {t.message}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
