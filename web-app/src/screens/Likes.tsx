import { Heart, Send, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Avatar, Button, EmptyState, KindBadge, Segmented } from '../components/ui';
import { memberById } from '../data/members';
import { promptById } from '../data/prompts';
import { cx, timeAgo } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { Like } from '../types';
import { InboxList } from './Chat';

function describe(like: Like) {
  if (like.target.kind === 'lore') return `your LORE: “${promptById(like.target.ref ?? '').text}”`;
  if (like.target.kind === 'photo') return 'your photo';
  return 'your profile';
}

export function Likes() {
  const { state, actions } = useApp();
  const nav = useNav();
  const segment = nav.segments.likes;
  const unread = Object.keys(state.unread).filter((k) => k.startsWith('m:')).length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-cream">
      <header className="safe-top shrink-0 px-4 pt-3 pb-3">
        <div className="mb-3 flex items-end justify-between">
          <h1 className="font-serif text-[34px] leading-none">Likes</h1>
          <KindBadge kind="core" />
        </div>
        <Segmented
          value={segment}
          onChange={(v) => nav.setSegment('likes', v)}
          options={[
            { id: 'likes', label: 'Likes you', count: state.received.length },
            { id: 'matches', label: 'Chats', count: unread },
            { id: 'sent', label: 'Sent' },
          ]}
        />
      </header>
      <div className="app-scroll min-h-0 flex-1 px-4 pb-6">
        {segment === 'likes' &&
          (state.received.length === 0 ? (
            <EmptyState icon={<Heart className="size-7" />} title="No new likes yet" body="When someone likes you, they’ll show up here — free for every member." action={<Button onClick={() => nav.setTab('discover')}>Go to Discover</Button>} />
          ) : (
            <>
              <p className="mb-3 text-[13px] text-mute">Seeing who likes you is free on WEB. Like back to match.</p>
              <div className="grid grid-cols-2 gap-3">
                <AnimatePresence>
                  {state.received.map((like) => {
                    const m = memberById(like.memberId);
                    if (!m) return null;
                    return (
                      <motion.article layout key={like.memberId} exit={{ opacity: 0, scale: 0.85 }} className="overflow-hidden rounded-3xl border border-line bg-white shadow-card">
                        <button type="button" onClick={() => nav.push({ name: 'member', id: m.id })} className="relative block w-full text-left" aria-label={`View ${m.name}’s profile`}>
                          <img src={img(m.photos[0].src)} alt={m.name} className="aspect-[4/5] w-full object-cover" />
                          <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/80 to-transparent px-3 pt-8 pb-2 text-white">
                            <span className="block text-[16px] font-bold">
                              {m.name}, {m.age}
                            </span>
                            <span className="block text-[11px] text-white/80">
                              {m.city} · {timeAgo(like.at)}
                            </span>
                          </span>
                        </button>
                        <div className="p-2.5">
                          <p className="truncate text-[11.5px] text-mute">Liked {describe(like)}</p>
                          <p className={cx('mt-0.5 line-clamp-2 min-h-[34px] text-[12.5px] leading-snug', like.comment ? 'font-semibold' : 'text-mute italic')}>{like.comment ? `“${like.comment}”` : 'No comment — just a like'}</p>
                          <div className="mt-2 flex gap-2">
                            <button type="button" aria-label={`Pass on ${m.name}`} onClick={() => actions.passMember(m.id)} className="grid h-9 flex-1 place-items-center rounded-full border border-line">
                              <X className="size-4" />
                            </button>
                            <button type="button" aria-label={`Like ${m.name} back`} onClick={() => actions.likeMember(m.id)} className="brand-gradient grid h-9 flex-1 place-items-center rounded-full text-white">
                              <Heart className="size-4 fill-current" />
                            </button>
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </AnimatePresence>
              </div>
            </>
          ))}

        {segment === 'matches' && <InboxList />}

        {segment === 'sent' &&
          (state.sent.length === 0 ? (
            <EmptyState icon={<Send className="size-7" />} title="Nothing sent yet" body="Likes and comments you send from Discover will be listed here." action={<Button onClick={() => nav.setTab('discover')}>Go to Discover</Button>} />
          ) : (
            <ul className="space-y-2.5">
              {state.sent.map((like) => {
                const m = memberById(like.memberId);
                if (!m) return null;
                const matched = state.matches.some((x) => x.memberId === m.id);
                return (
                  <li key={like.memberId}>
                    <button type="button" onClick={() => nav.push(matched ? { name: 'chat', key: `m:${m.id}` } : { name: 'member', id: m.id })} className="flex w-full items-center gap-3 rounded-3xl border border-line bg-white p-3 text-left">
                      <Avatar src={m.photos[0].src} name={m.name} size={52} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] font-bold">{m.name}</span>
                        <span className="block truncate text-[12.5px] text-mute">{like.comment ? `“${like.comment}”` : like.target.kind === 'lore' ? 'You liked their LORE' : 'You liked their profile'}</span>
                      </span>
                      <span className={cx('rounded-full px-2.5 py-1 text-[11px] font-bold', matched ? 'bg-blush text-berry' : 'bg-peach-soft text-[#a8320b]')}>{matched ? 'Matched' : 'Waiting'}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ))}
      </div>
    </div>
  );
}
