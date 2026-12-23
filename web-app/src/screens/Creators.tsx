/** Known Users — fictional creator profiles (10k+ followers + verification). */
import { BadgeCheck, Heart, MoreHorizontal, ShieldCheck, UserRound } from 'lucide-react';
import { useState } from 'react';
import { CreatorCard, KnownBadge, PlatformLabel } from '../components/cards';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { Button, Chip, EmptyState, Field, IconButton, Tag, TextInput } from '../components/ui';
import { creatorById, CREATORS } from '../data/creators';
import { CREATOR_CATEGORIES } from '../data/options';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import { SafetyMenu } from './MemberProfile';

export function CreatorsList() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const [filter, setFilter] = useState('All');
  const [apply, setApply] = useState(false);
  const [handle, setHandle] = useState('');
  const [platform, setPlatform] = useState<'TikTok' | 'Instagram'>('TikTok');
  const [followers, setFollowers] = useState('');
  const blocked = new Set(state.blocked.map((b) => b.id));
  const list = CREATORS.filter((c) => !blocked.has(c.memberId ?? c.id) && (filter === 'All' || c.category === filter));
  const count = Number(followers.replace(/[^\d]/g, ''));
  const applied = state.creatorApplication;

  return (
    <>
      <p className="mb-3 flex gap-2 rounded-2xl bg-blush px-3.5 py-2.5 text-[12.5px] leading-snug text-berry">
        <ShieldCheck className="size-4 shrink-0" />
        Known Users have 10k+ followers on TikTok or Instagram and pass an identity check. Every profile here is fictional.
      </p>
      <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
        {['All', ...CREATOR_CATEGORIES].map((c) => (
          <Chip key={c} selected={filter === c} onClick={() => setFilter(c)} className="shrink-0">
            {c}
          </Chip>
        ))}
      </div>
      <div className="space-y-3">
        {list.map((c) => (
          <CreatorCard
            key={c.id}
            creator={c}
            following={state.following.includes(c.id)}
            onOpen={() => nav.push({ name: 'creator', id: c.id })}
            onFollow={() => {
              actions.toggleFollow(c.id);
              toast(state.following.includes(c.id) ? `Unfollowed ${c.name}` : `Following ${c.name}`, 'success');
            }}
          />
        ))}
        {!list.length && <EmptyState icon={<UserRound className="size-7" />} title="Nobody here yet" body="Try another filter." />}
      </div>
      <div className="mt-4 rounded-3xl border border-dashed border-berry/30 bg-white p-4 text-center">
        <p className="font-serif text-[22px]">Are you a creator?</p>
        <p className="mt-1 text-[12.5px] text-mute">{applied ? `Application for ${applied.handle} received — verification is simulated in this prototype.` : 'Apply for the Known on WEB badge.'}</p>
        <Button size="sm" variant="outline" className="mt-3" onClick={() => setApply(true)}>
          {applied ? 'Update application' : 'Apply'}
        </Button>
      </div>

      <Sheet
        open={apply}
        onClose={() => setApply(false)}
        title="Become a Known User"
        footer={
          <Button
            full
            disabled={!handle.trim() || count < 10000}
            onClick={() => {
              actions.applyCreator(handle.trim().startsWith('@') ? handle.trim() : `@${handle.trim()}`, platform, count);
              setApply(false);
              toast('Application sent (simulated)', 'success');
            }}
          >
            Submit for verification
          </Button>
        }
      >
        <div className="space-y-4">
          <div className="flex gap-2">
            {(['TikTok', 'Instagram'] as const).map((p) => (
              <Chip key={p} selected={platform === p} onClick={() => setPlatform(p)}>
                {p}
              </Chip>
            ))}
          </div>
          <Field label="Your handle">
            <TextInput placeholder="@yourname" value={handle} onChange={(e) => setHandle(e.target.value)} />
          </Field>
          <Field label="Follower count" error={followers && count < 10000 ? 'You need at least 10,000 followers' : undefined} hint="We’d confirm this during verification. Never share your password.">
            <TextInput inputMode="numeric" placeholder="e.g. 15000" value={followers} onChange={(e) => setFollowers(e.target.value)} />
          </Field>
        </div>
      </Sheet>
    </>
  );
}

export function CreatorScreen({ id }: { id: string }) {
  const { state, actions, toast, openReport } = useApp();
  const nav = useNav();
  const [menu, setMenu] = useState(false);
  const [howTo, setHowTo] = useState(false);
  const c = creatorById(id);
  if (!c) return null;
  const following = state.following.includes(id);
  const targetId = c.memberId ?? c.id;

  return (
    <Screen>
      <TopBar
        title={c.name}
        right={
          <IconButton label="More options" onClick={() => setMenu(true)}>
            <MoreHorizontal className="size-5" />
          </IconButton>
        }
      />
      <Scroll className="px-4 pb-8">
        <div className="relative overflow-hidden rounded-[30px]">
          <img src={img(c.image)} alt={c.name} className="aspect-[4/5] w-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 to-transparent p-5 pt-16 text-white">
            <KnownBadge />
            <h1 className="mt-2 font-serif text-[36px] leading-none">{c.name}</h1>
            <p className="mt-1 text-[13px] text-white/80">{c.handle}</p>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl border border-line bg-white p-3">
            <p className="text-[18px] font-extrabold">{(c.followers / 1000).toFixed(1)}k</p>
            <p className="text-[11px] text-mute">{c.platform}</p>
          </div>
          <div className="rounded-2xl border border-line bg-white p-3">
            <p className="text-[18px] font-extrabold">{following ? '✓' : '—'}</p>
            <p className="text-[11px] text-mute">{following ? 'Following' : 'Not following'}</p>
          </div>
          <button type="button" onClick={() => setHowTo(true)} className="rounded-2xl border border-line bg-white p-3">
            <BadgeCheck className="mx-auto size-5 text-berry" />
            <p className="mt-0.5 text-[11px] text-mute">Demo check</p>
          </button>
        </div>
        <p className="mt-4 text-[14.5px] leading-relaxed">{c.bio}</p>
        <p className="mt-2 text-[12.5px] font-semibold text-mute">
          <PlatformLabel creator={c} />
        </p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {c.interests.map((i) => (
            <Tag key={i}>{i}</Tag>
          ))}
        </div>
        <h2 className="mt-5 mb-2 text-[13px] font-bold tracking-[0.08em] text-mute uppercase">Posts about</h2>
        <ul className="space-y-2">
          {c.highlights.map((h) => (
            <li key={h} className="rounded-2xl border border-line bg-white px-4 py-3 text-[13.5px] font-semibold">
              {h}
            </li>
          ))}
        </ul>
        <div className="mt-5 space-y-2">
          <Button
            full
            variant={following ? 'soft' : 'primary'}
            icon={<Heart className={following ? 'size-4 fill-current' : 'size-4'} />}
            onClick={() => {
              actions.toggleFollow(id);
              toast(following ? `Unfollowed ${c.name}` : `Following ${c.name}`, 'success');
            }}
          >
            {following ? 'Following' : `Follow ${c.name}`}
          </Button>
          {c.memberId && (
            <Button full variant="secondary" onClick={() => nav.push({ name: 'member', id: c.memberId! })}>
              View dating profile
            </Button>
          )}
        </div>
        <button type="button" className="mt-4 w-full text-center text-[13px] font-semibold text-mute" onClick={() => openReport({ id: targetId, name: c.name, kind: c.memberId ? 'member' : 'creator' })}>
          Report {c.name}
        </button>
      </Scroll>
      <SafetyMenu open={menu} onClose={() => setMenu(false)} id={targetId} name={c.name} kind={c.memberId ? 'member' : 'creator'} />
      <Sheet open={howTo} onClose={() => setHowTo(false)} title="Known on WEB">
        <p className="text-[14px] leading-relaxed text-ink-2">In the live app this badge would mean 10,000+ followers on TikTok or Instagram, confirmed ownership of the account and a photo identity check. These demo creators are fictional and not verified by anyone.</p>
      </Sheet>
    </Screen>
  );
}
