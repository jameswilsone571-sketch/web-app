import { ChevronRight, Info, MapPin, MessageCircle, PauseCircle, RotateCcw, SlidersHorizontal, Sparkles } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useTransform } from 'motion/react';
import { useState } from 'react';
import { Burst, LogoMark } from '../components/Brand';
import { PromptCard, TrackRow } from '../components/cards';
import { CommentSheet } from '../components/overlays';
import { Sheet } from '../components/Sheet';
import { Button, EmptyState, IconButton, KindBadge, Tag, Verified } from '../components/ui';
import { activeFilterCount, discoveryDeck, distanceLabel, distanceTo } from '../engine/discovery';
import { cx } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { LikeTarget, Member } from '../types';
import { FiltersSheet } from './Filters';
import { ActionDock, identityOf } from './MemberProfile';

const variants = {
  enter: { scale: 0.96, opacity: 0, y: 16 },
  center: { scale: 1, opacity: 1, y: 0, x: 0, rotate: 0 },
  exit: (dir: number) => ({ x: dir * 460, rotate: dir * 14, opacity: 0, transition: { duration: 0.32 } }),
};

function DeckCard({ member, onLike, onPass, onComment, direction }: { member: Member; onLike: () => void; onPass: () => void; onComment: (t: LikeTarget) => void; direction: number }) {
  const { state } = useApp();
  const nav = useNav();
  const [photo, setPhoto] = useState(0);
  const x = useMotionValue(0);
  const likeOpacity = useTransform(x, [30, 120], [0, 1]);
  const passOpacity = useTransform(x, [-120, -30], [1, 0]);
  const rotate = useTransform(x, [-200, 200], [-6, 6]);
  const id = identityOf(member);
  const current = member.photos[photo] ?? member.photos[0];
  const miles = distanceLabel(distanceTo(member, state.me.city));
  const open = () => nav.push({ name: 'member', id: member.id });
  const shared = member.interests.filter((i) => state.me.interests.includes(i));
  const lore = member.lore[0];

  return (
    <motion.article
      className="absolute inset-0 overflow-hidden rounded-[30px] border border-line bg-white shadow-card"
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      drag="x"
      dragDirectionLock
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.7}
      style={{ x, rotate }}
      onDragEnd={(_, info) => {
        if (info.offset.x > 120) onLike();
        else if (info.offset.x < -120) onPass();
      }}
    >
      <div className="app-scroll h-full">
        <div className="relative aspect-[4/4.9] w-full bg-blush">
          <img src={img(current.src)} alt={`${member.name}, ${current.caption ?? 'profile photo'}`} className="size-full object-cover" draggable={false} />
          <div className="absolute inset-x-3 top-3 flex gap-1.5">
            {member.photos.map((p, i) => (
              <span key={p.id} className={cx('h-1 flex-1 rounded-full', i === photo ? 'bg-white' : 'bg-white/45')} />
            ))}
          </div>
          <motion.button type="button" aria-label="Previous photo" className="absolute inset-y-0 left-0 w-2/5" onTap={() => setPhoto((p) => (p - 1 + member.photos.length) % member.photos.length)} />
          <motion.button type="button" aria-label="Next photo" className="absolute inset-y-0 right-0 w-3/5" onTap={() => setPhoto((p) => (p + 1) % member.photos.length)} />
          <motion.span style={{ opacity: likeOpacity }} className="pointer-events-none absolute top-10 left-5 -rotate-12 rounded-xl border-4 border-white px-3 py-1 text-[22px] font-extrabold tracking-widest text-white">
            LIKE
          </motion.span>
          <motion.span style={{ opacity: passOpacity }} className="pointer-events-none absolute top-10 right-5 rotate-12 rounded-xl border-4 border-white px-3 py-1 text-[22px] font-extrabold tracking-widest text-white">
            PASS
          </motion.span>
          <button type="button" aria-label="Comment on this photo" onClick={() => onComment({ kind: 'photo', ref: current.id })} className="absolute right-3 bottom-[88px] z-10 grid size-11 place-items-center rounded-full bg-white/95 text-berry shadow-float transition active:scale-90">
            <MessageCircle className="size-5" />
          </button>
          <button type="button" onClick={open} className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/85 via-night/45 to-transparent px-5 pt-16 pb-4 text-left text-white">
            <span className="flex items-center gap-2">
              <span className="font-serif text-[36px] leading-none">
                {member.name}, {member.age}
              </span>
              {member.verified && <Verified className="size-5 text-peach" />}
            </span>
            <span className="mt-1.5 flex items-center gap-1.5 text-[13px] font-medium text-white/90">
              <MapPin className="size-3.5" /> {member.city} · {miles}
              {id.pronouns && <span className="text-white/70">· {id.pronouns}</span>}
            </span>
          </button>
        </div>

        <div className="space-y-4 px-4 pt-4 pb-28">
          <p className="text-[15px] leading-relaxed">{member.bio}</p>
          <div className="flex flex-wrap gap-1.5">
            {member.intentions.map((i) => (
              <Tag key={i} tone="peach">
                {i}
              </Tag>
            ))}
            {[...id.gender, ...id.sexuality, ...id.presentation].map((t) => (
              <Tag key={t} tone="outline">
                {t}
              </Tag>
            ))}
          </div>
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-[0.1em] text-mute uppercase">
              Interests {shared.length > 0 && <span className="text-berry">· {shared.length} shared</span>}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {member.interests.map((i) => (
                <Tag key={i} tone={shared.includes(i) ? 'ink' : 'blush'}>
                  {i}
                </Tag>
              ))}
            </div>
          </div>
          {lore && <PromptCard lore={lore} onComment={() => onComment({ kind: 'lore', ref: lore.promptId })} />}
          {member.photos.length > 1 && (
            <div>
              <p className="mb-1.5 text-[11px] font-bold tracking-[0.1em] text-mute uppercase">More photos</p>
              <div className="flex gap-2">
                {member.photos.slice(1).map((p) => (
                  <button key={p.id} type="button" onClick={open} aria-label={`More photos of ${member.name}`} className="h-28 flex-1 overflow-hidden rounded-2xl">
                    <img src={img(p.src)} alt={p.caption ?? ''} className="size-full object-cover" draggable={false} />
                  </button>
                ))}
              </div>
            </div>
          )}
          <div>
            <p className="mb-1.5 text-[11px] font-bold tracking-[0.1em] text-mute uppercase">On Repeat</p>
            <TrackRow trackId={member.music.favouriteSong} />
          </div>
          <Button variant="outline" full onClick={open} icon={<ChevronRight className="size-4" />} className="flex-row-reverse">
            View full profile
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

function WhatsWhat({ open, onClose }: { open: boolean; onClose: () => void }) {
  const nav = useNav();
  return (
    <Sheet open={open} onClose={onClose} title="Two ways to connect">
      <div className="space-y-3">
        <div className="rounded-3xl border border-line bg-white p-4">
          <KindBadge kind="core" />
          <p className="mt-2 text-[14px] leading-relaxed">
            <strong>Discover, Likes & Chat.</strong> Photo-first dating. Browse, like, comment, match and message — free. Your personality answers never filter or reorder this feed.
          </p>
        </div>
        <div className="blur-bg rounded-3xl p-4 text-white">
          <KindBadge kind="personality" />
          <p className="mt-2 text-[14px] leading-relaxed">
            <strong>Behind the Blur.</strong> An optional, slower space: personality first, photos only when you both agree.
          </p>
          <Button
            size="sm"
            variant="light"
            className="mt-3"
            onClick={() => {
              onClose();
              nav.setTab('blur');
            }}
          >
            Take a look
          </Button>
        </div>
      </div>
    </Sheet>
  );
}

export function Discover() {
  const { state, actions } = useApp();
  const nav = useNav();
  const [filters, setFilters] = useState(false);
  const [info, setInfo] = useState(false);
  const [direction, setDirection] = useState(1);
  const [burst, setBurst] = useState(0);
  const [commenting, setCommenting] = useState<{ member: Member; target: LikeTarget } | null>(null);
  const deck = discoveryDeck(state);
  const current = deck[0];
  const count = activeFilterCount(state.filters, state.plan);
  const unread = Object.keys(state.unread).filter((k) => k.startsWith('m:')).length;
  const passed = Object.values(state.swipes).filter((v) => v === 'passed').length;

  const like = (member: Member) => {
    setDirection(1);
    setBurst(Date.now());
    actions.likeMember(member.id);
  };
  const pass = (member: Member) => {
    setDirection(-1);
    actions.passMember(member.id);
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-cream">
      <header className="safe-top flex shrink-0 items-center gap-2 px-4 pt-3 pb-2.5">
        <LogoMark size={34} />
        <div className="min-w-0 flex-1">
          <h1 className="font-serif text-[26px] leading-none">Discover</h1>
          <button type="button" onClick={() => setInfo(true)} className="mt-0.5 flex items-center gap-1" aria-label="What is core dating?">
            <KindBadge kind="core" />
            <Info className="size-3 text-mute" />
          </button>
        </div>
        <IconButton label="Filters" badge={count} onClick={() => setFilters(true)}>
          <SlidersHorizontal className="size-[18px]" />
        </IconButton>
        <IconButton label="Messages" badge={unread} onClick={() => nav.push({ name: 'inbox' })}>
          <MessageCircle className="size-[18px]" />
        </IconButton>
      </header>

      {state.settings.privacy.paused && (
        <div className="mx-4 mb-2 flex items-center gap-2 rounded-2xl bg-peach-soft px-3 py-2 text-[12.5px] font-medium text-[#8a2b09]">
          <PauseCircle className="size-4 shrink-0" />
          <span className="flex-1">Your profile is paused — new people can’t see you.</span>
          <button type="button" className="font-bold underline" onClick={() => actions.updateSettings('privacy', { paused: false })}>
            Resume
          </button>
        </div>
      )}

      <div className="relative min-h-0 flex-1 px-3 pb-2">
        <div className="relative h-full">
          {deck[1] && <div className="absolute inset-x-3 top-2 bottom-0 rounded-[30px] border border-line bg-white opacity-60" />}
          <AnimatePresence custom={direction} initial={false}>
            {current && <DeckCard key={current.id} member={current} direction={direction} onLike={() => like(current)} onPass={() => pass(current)} onComment={(target) => setCommenting({ member: current, target })} />}
          </AnimatePresence>
          {!current && (
            <div className="grid h-full place-items-center rounded-[30px] border border-dashed border-berry/25 bg-white">
              <EmptyState
                icon={<Sparkles className="size-7" />}
                title="You’re all caught up"
                body={count ? 'No one else matches these filters right now. Try widening them.' : 'New people join every day. Check back soon.'}
                action={
                  <div className="flex flex-col gap-2">
                    {passed > 0 && (
                      <Button icon={<RotateCcw className="size-4" />} onClick={actions.restorePassed}>
                        Revisit {passed} passed
                      </Button>
                    )}
                    <Button variant="secondary" onClick={() => setFilters(true)}>
                      Adjust filters
                    </Button>
                  </div>
                }
              />
            </div>
          )}
        </div>
        {current && (
          <div className="pointer-events-none absolute inset-x-[13px] bottom-[9px] z-10 h-24 rounded-b-[29px] bg-gradient-to-t from-white via-white/70 to-transparent" />
        )}
        {current && (
          <div className="pointer-events-none absolute inset-x-0 bottom-4 z-10 flex justify-center">
            <div className="pointer-events-auto">
              <ActionDock onPass={() => pass(current)} onComment={() => setCommenting({ member: current, target: { kind: 'photo', ref: current.photos[0].id } })} onLike={() => like(current)} />
            </div>
          </div>
        )}
        {burst > 0 && <Burst key={burst} />}
      </div>

      <FiltersSheet open={filters} onClose={() => setFilters(false)} />
      <WhatsWhat open={info} onClose={() => setInfo(false)} />
      <CommentSheet member={commenting?.member ?? null} target={commenting?.target ?? null} onClose={() => setCommenting(null)} />
    </div>
  );
}
