/** Full dating profile (also used to preview your own). */
import { Ban, Briefcase, Flag, Heart, MapPin, MessageCircle, MoreHorizontal, Send, Share2, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { CommentSheet } from '../components/overlays';
import { Confirm, Sheet } from '../components/Sheet';
import { PromptCard, TrackRow } from '../components/cards';
import { Button, IconButton, ListRow, Tag, Verified } from '../components/ui';
import { visibleIdentity } from '../components/forms';
import { memberById } from '../data/members';
import { distanceLabel, distanceTo } from '../engine/discovery';
import { ageFrom, cx } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { AppState, LikeTarget, Member } from '../types';

export function identityOf(m: Member) {
  const show = (f: 'gender' | 'sexuality' | 'presentation' | 'pronouns') => !m.hidden?.includes(f);
  return {
    gender: show('gender') ? m.gender : [],
    sexuality: show('sexuality') ? m.sexuality : [],
    presentation: show('presentation') ? m.presentation.filter((p) => p !== 'No particular style') : [],
    pronouns: show('pronouns') ? m.pronouns : '',
  };
}

/** Your own profile, shaped like any other member — hidden fields stripped. */
export function meAsMember(state: AppState): Member {
  const me = state.me;
  const id = visibleIdentity(me);
  return {
    id: 'me',
    name: me.name || 'You',
    age: ageFrom(me.dob),
    city: me.city,
    area: me.area,
    localMiles: 0,
    pronouns: id.pronouns,
    job: me.job,
    bio: me.bio,
    photos: me.photos,
    interests: me.interests,
    intentions: me.intentions,
    gender: id.gender,
    sexuality: id.sexuality,
    presentation: id.presentation,
    values: me.values,
    lifestyle: me.lifestyle,
    lore: me.lore.filter((l) => l.featured !== false),
    music: me.music,
    verified: state.verified,
    behaviour: 'pending',
    replies: [],
  };
}

const Block = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="rounded-3xl border border-line bg-white p-4 shadow-card">
    <h3 className="mb-2.5 text-[11px] font-bold tracking-[0.1em] text-mute uppercase">{title}</h3>
    {children}
  </section>
);

export function ProfileBody({ member, viewerInterests, distance, onComment, showMusic = true }: { member: Member; viewerInterests: string[]; distance?: string; onComment?: (t: LikeTarget) => void; showMusic?: boolean }) {
  const id = identityOf(member);
  const [first, ...rest] = member.photos;
  const lifestyle = Object.values(member.lifestyle).filter(Boolean);

  const photo = (p: Member['photos'][number], hero?: boolean) => (
    <figure key={p.id} className="relative overflow-hidden rounded-3xl bg-blush">
      <img src={img(p.src)} alt={p.caption ?? `${member.name}’s photo`} className={cx('w-full object-cover', hero ? 'aspect-[4/5]' : 'aspect-[4/5]')} />
      {p.caption && <figcaption className="absolute bottom-3 left-3 max-w-[70%] rounded-full bg-night/55 px-3 py-1.5 text-[12px] font-medium text-white backdrop-blur">{p.caption}</figcaption>}
      {onComment && (
        <button type="button" aria-label="Comment on this photo" onClick={() => onComment({ kind: 'photo', ref: p.id })} className="absolute right-3 bottom-3 grid size-11 place-items-center rounded-full bg-white text-berry shadow-float transition active:scale-90">
          <MessageCircle className="size-5" />
        </button>
      )}
    </figure>
  );

  const lore = (i: number) => {
    const l = member.lore[i];
    return l ? <PromptCard key={l.promptId} lore={l} onComment={onComment ? () => onComment({ kind: 'lore', ref: l.promptId }) : undefined} /> : null;
  };

  return (
    <div className="space-y-3.5 px-4 pb-6">
      <div>
        <h1 className="flex items-center gap-2 font-serif text-[38px] leading-none">
          {member.name}, {member.age || '—'} {member.verified && <Verified className="size-6 text-berry" />}
        </h1>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-mute">
          <span className="inline-flex items-center gap-1">
            <MapPin className="size-3.5" /> {[member.area, member.city].filter(Boolean).join(', ')}
            {distance && ` · ${distance}`}
          </span>
          {id.pronouns && <span>{id.pronouns}</span>}
          {member.job && (
            <span className="inline-flex items-center gap-1">
              <Briefcase className="size-3.5" /> {member.job}
            </span>
          )}
        </p>
      </div>
      {first && photo(first, true)}
      {member.bio && (
        <Block title="About">
          <p className="text-[14.5px] leading-relaxed">{member.bio}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {member.intentions.map((x) => (
              <Tag key={x} tone="peach">
                {x}
              </Tag>
            ))}
          </div>
        </Block>
      )}
      {lore(0)}
      {rest[0] && photo(rest[0])}
      {id.gender.length + id.sexuality.length + id.presentation.length > 0 && (
        <Block title="Identity">
          <dl className="space-y-2 text-[13.5px]">
            {([['Gender', id.gender], ['Sexuality', id.sexuality], ['Presentation', id.presentation]] as const).map(([k, v]) =>
              v.length ? (
                <div key={k} className="flex gap-3">
                  <dt className="w-24 shrink-0 text-mute">{k}</dt>
                  <dd className="font-semibold">{v.join(', ')}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </Block>
      )}
      {member.interests.length > 0 && (
        <Block title="Interests">
          <div className="flex flex-wrap gap-1.5">
            {member.interests.map((x) => (
              <Tag key={x} tone={viewerInterests.includes(x) ? 'ink' : 'outline'}>
                {viewerInterests.includes(x) ? `★ ${x}` : x}
              </Tag>
            ))}
          </div>
        </Block>
      )}
      {lore(1)}
      {rest[1] && photo(rest[1])}
      {(member.values.length > 0 || lifestyle.length > 0) && (
        <Block title="Values & lifestyle">
          <div className="flex flex-wrap gap-1.5">
            {[...member.values, ...lifestyle].map((x) => (
              <Tag key={x}>{x}</Tag>
            ))}
          </div>
        </Block>
      )}
      {lore(2)}
      {rest.slice(2).map((p) => photo(p))}
      {showMusic && member.music.favouriteSong && (
        <Block title="On Repeat">
          <p className="mb-3 font-serif text-[19px] text-berry italic">Currently playing in my world.</p>
          <div className="space-y-2">
            <TrackRow trackId={member.music.favouriteSong} label="Favourite song" />
            {member.music.moodSong && <TrackRow trackId={member.music.moodSong} label="Current mood" />}
          </div>
          <dl className="mt-3 space-y-1.5 text-[13px]">
            {[['Favourite artist', member.music.favouriteArtist], ['Obsession', member.music.obsession], ['Playlist', member.music.playlist]].map(([k, v]) =>
              v ? (
                <div key={k} className="flex gap-3">
                  <dt className="w-28 shrink-0 text-mute">{k}</dt>
                  <dd className="font-semibold">{v}</dd>
                </div>
              ) : null,
            )}
          </dl>
        </Block>
      )}
    </div>
  );
}

export function ActionDock({ onPass, onComment, onLike, likeLabel = 'Like' }: { onPass: () => void; onComment: () => void; onLike: () => void; likeLabel?: string }) {
  return (
    <div className="flex items-center justify-center gap-4">
      <button type="button" aria-label="Pass" onClick={onPass} className="grid size-14 place-items-center rounded-full border border-line bg-white text-ink shadow-float transition active:scale-90">
        <X className="size-6" strokeWidth={2.4} />
      </button>
      <button type="button" aria-label="Comment" onClick={onComment} className="grid size-12 place-items-center rounded-full border border-line bg-white text-berry shadow-float transition active:scale-90">
        <Send className="size-5" />
      </button>
      <button type="button" aria-label={likeLabel} onClick={onLike} className="brand-gradient grid size-16 place-items-center rounded-full text-white shadow-float transition active:scale-90">
        <Heart className="size-7 fill-current" />
      </button>
    </div>
  );
}

export function SafetyMenu({ open, onClose, id, name, kind = 'member', extra }: { open: boolean; onClose: () => void; id: string; name: string; kind?: 'member' | 'blur' | 'creator'; extra?: ReactNode }) {
  const { openReport, actions, toast } = useApp();
  const nav = useNav();
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Sheet open={open} onClose={onClose} title="Options">
        <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {extra}
          <ListRow
            icon={<Share2 className="size-4" />}
            label="Share with a friend"
            detail="Copies a private safety link"
            onClick={() => {
              void navigator.clipboard?.writeText(`https://web.example/p/${id}`).catch(() => {});
              toast('Safety link copied (demo link)', 'success');
              onClose();
            }}
          />
          <ListRow
            icon={<Flag className="size-4" />}
            label={`Report ${name}`}
            danger
            onClick={() => {
              onClose();
              openReport({ id, name, kind });
            }}
          />
          <ListRow
            icon={<Ban className="size-4" />}
            label={`Block ${name}`}
            danger
            onClick={() => {
              onClose();
              setConfirm(true);
            }}
          />
        </div>
      </Sheet>
      <Confirm
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          actions.block(id, name, kind);
          nav.reset();
        }}
        title={`Block ${name}?`}
        body="You won’t see each other anywhere on WEB. They aren’t told."
        confirmLabel="Block"
        danger
      />
    </>
  );
}

export function MemberScreen({ id }: { id: string }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [menu, setMenu] = useState(false);
  const [commenting, setCommenting] = useState<LikeTarget | null>(null);
  const member = memberById(id);
  if (!member) return null;

  const matched = state.matches.some((m) => m.memberId === id);
  const liked = state.swipes[id] === 'liked';
  const incoming = state.received.find((l) => l.memberId === id);
  const canAct = !matched && !liked;

  return (
    <Screen>
      <TopBar
        title={member.name}
        subtitle={matched ? 'Matched' : incoming ? 'Likes you' : undefined}
        right={
          <IconButton label="More options" onClick={() => setMenu(true)}>
            <MoreHorizontal className="size-5" />
          </IconButton>
        }
      />
      <Scroll>
        {incoming && (
          <div className="mx-4 mb-3 rounded-2xl bg-blush px-4 py-3 text-[13px] text-berry">
            <strong>
              {member.name} liked your {incoming.target.kind === 'lore' ? 'LORE answer' : incoming.target.kind}
            </strong>
            {incoming.comment && <p className="mt-0.5 text-ink">“{incoming.comment}”</p>}
          </div>
        )}
        <ProfileBody member={member} viewerInterests={state.me.interests} distance={distanceLabel(distanceTo(member, state.me.city))} onComment={canAct ? setCommenting : undefined} />
        <div className="flex justify-center gap-5 pb-6 text-[13px] font-semibold text-mute">
          <button type="button" onClick={() => setMenu(true)}>
            Report or block {member.name}
          </button>
        </div>
      </Scroll>
      <div className="safe-bottom shrink-0 border-t border-line bg-cream px-5 py-3">
        {matched ? (
          <Button full size="lg" icon={<MessageCircle className="size-5" />} onClick={() => nav.push({ name: 'chat', key: `m:${id}` })}>
            Message {member.name}
          </Button>
        ) : liked ? (
          <Button full size="lg" variant="soft" icon={<Heart className="size-5 fill-current" />} onClick={nav.pop}>
            Like sent · waiting for {member.name}
          </Button>
        ) : (
          <ActionDock
            likeLabel={incoming ? 'Like back' : 'Like'}
            onPass={() => {
              actions.passMember(id);
              nav.pop();
            }}
            onComment={() => setCommenting({ kind: 'photo', ref: member.photos[0].id })}
            onLike={() => {
              actions.likeMember(id);
              nav.pop();
            }}
          />
        )}
      </div>
      <SafetyMenu open={menu} onClose={() => setMenu(false)} id={id} name={member.name} />
      <CommentSheet member={commenting ? member : null} target={commenting} onClose={() => setCommenting(null)} />
    </Screen>
  );
}

export function ProfilePreview() {
  const { state } = useApp();
  return (
    <Screen>
      <TopBar title="Profile preview" subtitle="This is what others see" />
      <Scroll>
        <ProfileBody member={meAsMember(state)} viewerInterests={[]} showMusic={state.me.music.showOnProfile} />
      </Scroll>
    </Screen>
  );
}
