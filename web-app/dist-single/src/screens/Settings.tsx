import { ChevronDown, Download, Flag, ShieldOff } from 'lucide-react';
import { useState } from 'react';
import { GoogleIcon, AppleIcon } from '../components/Brand';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Button, EmptyState, Field, Segmented, SuccessTick, TextArea, TextInput, Toggle, ToggleRow } from '../components/ui';
import { cx, downloadText, timeAgo } from '../lib/format';
import { useApp } from '../store/app';
import { useNav, type SettingsSection } from '../store/nav';

const TITLES: Record<SettingsSection, string> = {
  account: 'Account settings',
  notifications: 'Notifications',
  privacy: 'Privacy',
  blocked: 'Blocked users',
  reported: 'Reported users',
  subscription: 'Subscription',
  help: 'Help',
  delete: 'Delete account',
};

const card = 'rounded-3xl border border-line bg-white px-4 divide-y divide-line';

function Account() {
  const { state, actions, toast } = useApp();
  const { account } = state.settings;
  const [email, setEmail] = useState(account.email);
  const [phone, setPhone] = useState(account.phone);
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  return (
    <div className="space-y-5">
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          actions.updateSettings('account', { email, phone });
          toast('Account details saved', 'success');
        }}
      >
        <Field label="Email" error={email && !emailOk ? 'Enter a valid email' : undefined}>
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Phone">
          <TextInput type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
        </Field>
        <Button type="submit" full disabled={!emailOk}>
          Save
        </Button>
      </form>
      <div>
        <h3 className="mb-2 text-[13px] font-bold">Connected sign-in</h3>
        <div className={card}>
          {(['google', 'apple'] as const).map((p) => (
            <div key={p} className="flex items-center gap-3 py-3">
              {p === 'google' ? <GoogleIcon /> : <AppleIcon />}
              <span className="flex-1 text-[14px] font-semibold capitalize">{p}</span>
              <Toggle
                label={`Connect ${p}`}
                checked={account[p]}
                onChange={(v) => {
                  actions.updateSettings('account', { [p]: v });
                  toast(v ? `${p === 'google' ? 'Google' : 'Apple'} connected (simulated)` : 'Disconnected', 'success');
                }}
              />
            </div>
          ))}
        </div>
      </div>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          setCurrent('');
          setNext('');
          toast('Password updated (simulated)', 'success');
        }}
      >
        <h3 className="text-[13px] font-bold">Change password</h3>
        <TextInput type="password" aria-label="Current password" placeholder="Current password" autoComplete="off" value={current} onChange={(e) => setCurrent(e.target.value)} />
        <TextInput type="password" aria-label="New password" placeholder="New password (8+ characters)" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <Button type="submit" variant="secondary" full disabled={!current || next.length < 8}>
          Update password
        </Button>
      </form>
    </div>
  );
}

function Notifications() {
  const { state, actions } = useApp();
  const n = state.settings.notifications;
  const rows: [keyof typeof n, string, string][] = [
    ['likes', 'New likes', 'When someone likes your profile'],
    ['matches', 'Matches', 'When you match'],
    ['messages', 'Messages', 'New messages from matches and connections'],
    ['blur', 'Behind the Blur', 'New connections and your daily set'],
    ['events', 'Community events', 'Events in your city and RSVP reminders'],
    ['news', 'WEB news', 'Product updates and offers'],
  ];
  return (
    <div className={card}>
      {rows.map(([k, label, hint]) => (
        <ToggleRow key={k} label={label} hint={hint} checked={n[k]} onChange={(v) => actions.updateSettings('notifications', { [k]: v })} />
      ))}
    </div>
  );
}

function Privacy() {
  const { state, actions, toast } = useApp();
  const p = state.settings.privacy;
  const set = (patch: Partial<typeof p>) => actions.updateSettings('privacy', patch);
  return (
    <div className="space-y-5">
      <div>
        <h3 className="mb-2 text-[13px] font-bold">Who sees you</h3>
        <div className={card}>
          <ToggleRow label="Pause my profile" hint="Hides you from new people. Matches and chats stay." checked={p.paused} onChange={(paused) => set({ paused })} />
          <div className="py-3">
            <p className="mb-2 text-[14px] font-semibold">My photos are visible to</p>
            <Segmented value={p.photoVisibility} onChange={(photoVisibility) => set({ photoVisibility })} options={[{ id: 'everyone', label: 'Everyone on WEB' }, { id: 'likedOnly', label: 'People I like' }]} />
            <p className="mt-1.5 text-[12px] text-mute">Behind the Blur photos are only ever shared after you both agree.</p>
          </div>
          <ToggleRow label="Take part in Behind the Blur" hint="Turn off to hide your personality card." checked={p.blurParticipation} onChange={(blurParticipation) => set({ blurParticipation })} />
          <ToggleRow label="Hide me from my contacts" hint="Simulated — no contacts are accessed." checked={p.hideContacts} onChange={(hideContacts) => set({ hideContacts })} />
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-[13px] font-bold">What’s shown</h3>
        <div className={card}>
          <ToggleRow label="Show my distance" checked={p.showDistance} onChange={(showDistance) => set({ showDistance })} />
          <ToggleRow label="Show my age" checked={p.showAge} onChange={(showAge) => set({ showAge })} />
          {(['gender', 'sexuality', 'presentation', 'pronouns'] as const).map((f) => (
            <ToggleRow key={f} label={`Show my ${f}`} checked={state.me.show[f]} onChange={(v) => actions.updateMe({ show: { ...state.me.show, [f]: v } })} />
          ))}
          <ToggleRow label="Show when I’m active" checked={p.activeStatus} onChange={(activeStatus) => set({ activeStatus })} />
          <ToggleRow label="Read receipts" checked={p.readReceipts} onChange={(readReceipts) => set({ readReceipts })} />
        </div>
      </div>
      <div className="rounded-3xl bg-blush p-4 text-[13px] leading-relaxed text-ink-2">
        <p className="font-bold text-berry">How your data is used</p>
        <p className="mt-1">Gender, sexuality and presentation are sensitive. They’re only shown when you switch them on, and hidden fields are never used to filter you for others. Your ideal-type answers are private and only shape Behind the Blur scores.</p>
      </div>
      <Button
        variant="secondary"
        full
        icon={<Download className="size-4" />}
        onClick={() => {
          const { me, blurMe, ideal, prefs, settings } = state;
          downloadText('web-my-data.json', JSON.stringify({ profile: { ...me, photos: me.photos.length }, personality: blurMe, idealType: ideal, preferences: prefs, settings }, null, 2), 'application/json');
          toast('Your data export is ready', 'success');
        }}
      >
        Download my data
      </Button>
    </div>
  );
}

function Blocked() {
  const { state, actions, toast } = useApp();
  if (!state.blocked.length) return <EmptyState icon={<ShieldOff className="size-7" />} title="Nobody blocked" body="Block someone from their profile or chat and they’ll appear here." />;
  return (
    <div className={card}>
      {state.blocked.map((b) => (
        <div key={b.id} className="flex items-center gap-3 py-3">
          <div className="flex-1">
            <p className="text-[14px] font-semibold">{b.name}</p>
            <p className="text-[12px] text-mute">Blocked {timeAgo(b.at)} ago</p>
          </div>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              actions.unblock(b.id);
              toast(`${b.name} unblocked`, 'success');
            }}
          >
            Unblock
          </Button>
        </div>
      ))}
    </div>
  );
}

function Reported() {
  const { state } = useApp();
  if (!state.reports.length) return <EmptyState icon={<Flag className="size-7" />} title="No reports" body="Anything you report is listed here with its status." />;
  return (
    <div className="space-y-2.5">
      {state.reports.map((r) => (
        <div key={r.id} className="rounded-3xl border border-line bg-white p-4">
          <div className="flex items-center justify-between gap-2">
            <p className="font-bold">{r.name}</p>
            <span className="rounded-full bg-peach-soft px-2.5 py-1 text-[11px] font-bold text-[#a8320b]">Under review (demo)</span>
          </div>
          <p className="mt-1 text-[13px] text-ink-2">{r.reason}</p>
          {r.details && <p className="mt-1 text-[12.5px] text-mute">“{r.details}”</p>}
          <p className="mt-1 text-[11.5px] text-mute">Sent {timeAgo(r.at)} ago</p>
        </div>
      ))}
    </div>
  );
}

function Subscription() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const plus = state.plan === 'plus';
  return (
    <div className="space-y-3">
      <div className="rounded-3xl border border-line bg-white p-5">
        <p className="text-[12px] font-bold text-mute uppercase">Current plan</p>
        <p className="mt-1 font-serif text-[32px] leading-none">{plus ? 'WEB Plus' : 'WEB Free'}</p>
        <p className="mt-2 text-[13px] text-mute">{plus ? `Billed ${state.billing} · demo, no payment taken` : 'Discover, like, match and message — free.'}</p>
      </div>
      <Button full onClick={() => nav.push({ name: 'plus' })}>
        {plus ? 'Manage Plus features' : 'See WEB Plus'}
      </Button>
      <Button variant="secondary" full onClick={() => toast('No purchases to restore (demo)')}>
        Restore purchases
      </Button>
      {plus && (
        <Button
          variant="danger"
          full
          onClick={() => {
            actions.setPlan('free');
            toast('Plus cancelled — you’re on Free', 'success');
          }}
        >
          Cancel WEB Plus
        </Button>
      )}
    </div>
  );
}

const FAQ: [string, string][] = [
  ['Is Behind the Blur required?', 'No. It’s a separate, optional space. Discover, likes, matching and chat work without it.'],
  ['Do my ideal-type answers change Discover?', 'Never. They only shape Behind the Blur compatibility simulations.'],
  ['When are photos revealed?', 'Only when both of you choose to. Neither person can reveal the other.'],
  ['Do free members see who liked them?', 'Yes. Liking, matching, messaging and seeing your likes are free.'],
  ['How is compatibility calculated?', 'In this prototype, a simple weighted comparison of answers. It’s illustrative, not scientific.'],
  ['How do I delete my account?', 'Profile → Delete account. Everything is removed.'],
];

function Help() {
  const [open, setOpen] = useState<number | null>(0);
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <div className="space-y-5">
      <div className={card}>
        {FAQ.map(([q, a], i) => (
          <div key={q}>
            <button type="button" aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center gap-3 py-3.5 text-left text-[14px] font-semibold">
              <span className="flex-1">{q}</span>
              <ChevronDown className={cx('size-4 shrink-0 text-mute transition', open === i && 'rotate-180')} />
            </button>
            {open === i && <p className="pb-3.5 text-[13px] leading-relaxed text-mute">{a}</p>}
          </div>
        ))}
      </div>
      {sent ? (
        <div className="flex flex-col items-center rounded-3xl border border-line bg-white p-5 text-center">
          <SuccessTick size={52} />
          <p className="mt-3 font-bold">Message sent (simulated)</p>
          <button type="button" className="mt-2 text-[13px] font-bold text-berry" onClick={() => setSent(false)}>
            Send another
          </button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setMessage('');
            setSent(true);
          }}
          className="space-y-2.5"
        >
          <h3 className="text-[13px] font-bold">Contact us</h3>
          <TextArea aria-label="Your message" placeholder="How can we help?" value={message} maxLength={400} onChange={(e) => setMessage(e.target.value)} />
          <Button type="submit" full disabled={message.trim().length < 5}>
            Send
          </Button>
        </form>
      )}
    </div>
  );
}

function Delete() {
  const { actions, toast } = useApp();
  const nav = useNav();
  const [text, setText] = useState('');
  const [sure, setSure] = useState(false);
  return (
    <div className="space-y-4">
      <h2 className="font-serif text-[30px] leading-tight">Delete your account?</h2>
      <p className="text-[14px] leading-relaxed text-ink-2">This permanently removes your profile, photos, matches, chats, Behind the Blur connections, RSVPs and uploaded data. It can’t be undone.</p>
      <p className="rounded-2xl bg-blush px-4 py-3 text-[13px] text-berry">Just need a break? Pause your profile in Privacy instead.</p>
      <label className="flex items-start gap-3 text-[13px]">
        <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} className="mt-0.5 size-5 accent-[#a50062]" />I understand this is permanent.
      </label>
      <Field label="Type DELETE to confirm">
        <TextInput value={text} onChange={(e) => setText(e.target.value.toUpperCase())} autoComplete="off" />
      </Field>
      <Button
        full
        variant="dark"
        disabled={!sure || text !== 'DELETE'}
        onClick={() => {
          nav.reset('discover');
          actions.deleteAccount();
          toast('Your account has been deleted', 'success');
        }}
      >
        Delete my account
      </Button>
      <Button full variant="ghost" onClick={nav.pop}>
        Keep my account
      </Button>
    </div>
  );
}

const PAGES: Record<SettingsSection, () => React.ReactNode> = {
  account: Account,
  notifications: Notifications,
  privacy: Privacy,
  blocked: Blocked,
  reported: Reported,
  subscription: Subscription,
  help: Help,
  delete: Delete,
};

export function SettingsScreen({ section }: { section: SettingsSection }) {
  const Page = PAGES[section];
  return (
    <Screen>
      <TopBar title={TITLES[section]} />
      <Scroll className="px-5 pt-2 pb-10">
        <Page />
      </Scroll>
    </Screen>
  );
}
