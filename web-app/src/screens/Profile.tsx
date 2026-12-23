import { Ban, BadgeCheck, Bell, BookOpen, CircleHelp, CreditCard, Crown, Disc3, Eye, FileText, Flag, HeartHandshake, KeyRound, Link2, Lock, LogOut, Pencil, RotateCcw, ScrollText, Shield, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { InstagramIcon } from '../components/Brand';
import { Confirm } from '../components/Sheet';
import { Avatar, Button, ListRow, PlusBadge, ProgressRing, Verified } from '../components/ui';
import { trackById } from '../data/music';
import { profileReady } from '../engine/compatibility';
import { completion } from '../engine/completion';
import { ageFrom } from '../lib/format';
import { useApp } from '../store/app';
import { useNav, type Route } from '../store/nav';

export function ProfileTab() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const [logout, setLogout] = useState(false);
  const { me } = state;
  const c = completion(me, state.verified);
  const plus = state.plan === 'plus';

  const tile = (route: Route, icon: React.ReactNode, title: string, detail: string, badge?: React.ReactNode) => (
    <button type="button" onClick={() => nav.push(route)} className="flex flex-col items-start gap-2.5 rounded-3xl border border-line bg-white p-3.5 text-left shadow-card transition active:scale-[0.97]">
      <span className="grid size-10 place-items-center rounded-2xl bg-blush text-berry">{icon}</span>
      <span className="w-full">
        <span className="block text-[14px] font-bold">{title}</span>
        <span className="block truncate text-[11.5px] text-mute">{detail}</span>
        {badge}
      </span>
    </button>
  );

  const group = (title: string, children: React.ReactNode) => (
    <section className="mt-5">
      <h2 className="mb-2 px-1 text-[12px] font-bold tracking-[0.08em] text-mute uppercase">{title}</h2>
      <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">{children}</div>
    </section>
  );

  return (
    <div className="flex h-full min-h-0 flex-col bg-cream">
      <div className="app-scroll min-h-0 flex-1 px-4 pb-8">
        <header className="safe-top flex items-center justify-between pt-3 pb-4">
          <h1 className="font-serif text-[34px] leading-none">Profile</h1>
          {plus && <PlusBadge />}
        </header>

        <div className="flex items-center gap-4">
          <button type="button" onClick={() => nav.push({ name: 'editProfile' })} aria-label="Edit profile">
            <ProgressRing value={c.percent / 100} size={100} stroke={5}>
              <Avatar src={me.photos[0]?.src} name={me.name || 'You'} size={82} />
            </ProgressRing>
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 font-serif text-[30px] leading-none">
              <span className="truncate">
                {me.name || 'You'}
                {me.dob && `, ${ageFrom(me.dob)}`}
              </span>
              {state.verified && <Verified />}
            </p>
            <p className="mt-1 text-[13px] text-mute">{[me.area, me.city].filter(Boolean).join(', ')}</p>
            <p className="mt-1 text-[12.5px] font-bold text-berry">{c.percent}% complete</p>
          </div>
        </div>
        {c.missing.length > 0 && (
          <button type="button" onClick={() => nav.push(c.missing[0] === 'Verify your photos' ? { name: 'verify' } : c.missing[0] === 'Answer a LORE prompt' ? { name: 'lore', target: 'me' } : c.missing[0] === 'Add your On Repeat' ? { name: 'onRepeat' } : { name: 'editProfile' })} className="mt-3 flex w-full items-center gap-2 rounded-2xl bg-peach-soft px-3.5 py-2.5 text-left text-[12.5px] font-semibold text-[#8a2b09]">
            <Sparkles className="size-4 shrink-0" /> Next: {c.missing[0]}
          </button>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button icon={<Pencil className="size-4" />} onClick={() => nav.push({ name: 'editProfile' })}>
            Edit profile
          </Button>
          <Button variant="secondary" icon={<Eye className="size-4" />} onClick={() => nav.push({ name: 'profilePreview' })}>
            Preview
          </Button>
        </div>
        {!state.verified && (
          <Button variant="soft" full className="mt-2" icon={<BadgeCheck className="size-4" />} onClick={() => nav.push({ name: 'verify' })}>
            Get verified
          </Button>
        )}

        <h2 className="mt-6 mb-2 px-1 text-[12px] font-bold tracking-[0.08em] text-mute uppercase">Show your personality</h2>
        <div className="grid grid-cols-2 gap-2.5">
          {tile({ name: 'lore', target: 'me' }, <BookOpen className="size-5" />, 'LORE', `${me.lore.length} answered`)}
          {tile({ name: 'onRepeat' }, <Disc3 className="size-5" />, 'On Repeat', me.music.favouriteSong ? trackById(me.music.favouriteSong).title : 'Add music')}
          {tile(
            { name: 'personality' },
            <HeartHandshake className="size-5" />,
            'Personality-First',
            profileReady(state.blurMe) ? 'Ready · Behind the Blur' : 'Not set up yet',
            <span className="mt-1.5 inline-block rounded-full bg-plum px-2 py-0.5 text-[9.5px] font-bold tracking-[0.06em] whitespace-nowrap text-peach uppercase">Personality-first</span>,
          )}
          {tile({ name: 'connectWeb' }, state.instagram.status === 'done' ? <InstagramIcon className="size-5" /> : <Link2 className="size-5" />, 'Connect Your Web', state.instagram.status === 'done' ? '8 mutual connections' : 'Optional')}
        </div>

        <button type="button" onClick={() => nav.push({ name: 'plus' })} className="mt-4 flex w-full items-center gap-3 rounded-3xl bg-ink p-4 text-left text-white shadow-float">
          <span className="sunset-gradient grid size-11 shrink-0 place-items-center rounded-2xl">
            <Crown className="size-5" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block font-serif text-[22px] leading-none">{plus ? 'You’re on WEB Plus' : 'WEB Plus'}</span>
            <span className="mt-1 block text-[12px] text-white/70">{plus ? 'Filters, insights, themes and more' : 'Extra filters and insights. Matching stays free.'}</span>
          </span>
        </button>

        {group(
          'Settings',
          <>
            <ListRow icon={<KeyRound className="size-4" />} label="Account settings" detail={state.settings.account.email || 'Email, phone, sign-in'} onClick={() => nav.push({ name: 'settings', section: 'account' })} />
            <ListRow icon={<Bell className="size-4" />} label="Notifications" onClick={() => nav.push({ name: 'settings', section: 'notifications' })} />
            <ListRow icon={<Lock className="size-4" />} label="Privacy" detail={state.settings.privacy.paused ? 'Profile paused' : 'Visibility and data'} onClick={() => nav.push({ name: 'settings', section: 'privacy' })} />
            <ListRow icon={<CreditCard className="size-4" />} label="Subscription" detail={plus ? 'WEB Plus' : 'Free plan'} onClick={() => nav.push({ name: 'settings', section: 'subscription' })} />
          </>,
        )}
        {group(
          'Safety',
          <>
            <ListRow icon={<Shield className="size-4" />} label="Safety centre" detail="Tips, support lines, verification" onClick={() => nav.push({ name: 'safety' })} />
            <ListRow icon={<Ban className="size-4" />} label="Blocked users" detail={`${state.blocked.length} blocked`} onClick={() => nav.push({ name: 'settings', section: 'blocked' })} />
            <ListRow icon={<Flag className="size-4" />} label="Reported users" detail={`${state.reports.length} report${state.reports.length === 1 ? '' : 's'}`} onClick={() => nav.push({ name: 'settings', section: 'reported' })} />
          </>,
        )}
        {group(
          'Support',
          <>
            <ListRow icon={<CircleHelp className="size-4" />} label="Help" onClick={() => nav.push({ name: 'settings', section: 'help' })} />
            <ListRow icon={<HeartHandshake className="size-4" />} label="Community guidelines" onClick={() => nav.push({ name: 'legal', doc: 'guidelines' })} />
            <ListRow icon={<ScrollText className="size-4" />} label="Terms & Conditions" onClick={() => nav.push({ name: 'legal', doc: 'terms' })} />
            <ListRow icon={<FileText className="size-4" />} label="Privacy Policy" onClick={() => nav.push({ name: 'legal', doc: 'privacy' })} />
          </>,
        )}
        {group(
          'Account',
          <>
            <ListRow icon={<LogOut className="size-4" />} label="Log out" onClick={() => setLogout(true)} />
            <ListRow
              icon={<RotateCcw className="size-4" />}
              label="Reset demo data"
              detail="Start the prototype over with sample data"
              onClick={() => {
                actions.resetDemo();
                nav.reset('discover');
                toast('Demo data reset', 'success');
              }}
            />
            <ListRow icon={<Trash2 className="size-4" />} label="Delete account" danger onClick={() => nav.push({ name: 'settings', section: 'delete' })} />
          </>,
        )}
      </div>
      <Confirm open={logout} onClose={() => setLogout(false)} onConfirm={actions.logOut} title="Log out?" body="You can log back in any time." confirmLabel="Log out" />
    </div>
  );
}
