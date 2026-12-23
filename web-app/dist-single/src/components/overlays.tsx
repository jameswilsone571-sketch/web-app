/** Global moments: match, blur connection, report/block, comment-with-like. */
import { AnimatePresence, motion } from 'motion/react';
import { Heart, ShieldCheck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { blurById } from '../data/blur';
import { memberById } from '../data/members';
import { PROBLEM_REASONS, REPORT_REASONS } from '../data/options';
import { promptById } from '../data/prompts';
import { cx } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { LikeTarget, Member } from '../types';
import { BlurOrb, Burst } from './Brand';
import { Sheet } from './Sheet';
import { Button, SuccessTick, TextArea, ToggleRow } from './ui';

export function MatchOverlay() {
  const { overlay, setOverlay, state, actions } = useApp();
  const nav = useNav();
  const member = overlay?.type === 'match' ? memberById(overlay.memberId) : undefined;
  const mine = state.me.photos[0]?.src;

  const open = () => {
    if (!member) return;
    setOverlay(null);
    actions.markMatchSeen(member.id);
    nav.reset(undefined, [{ name: 'chat', key: `m:${member.id}` }]);
  };

  return (
    <AnimatePresence>
      {member && (
        <motion.div role="dialog" aria-label="It's a match" className="brand-gradient absolute inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-8 text-center text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <span className="drift absolute -top-24 -left-24 size-72 rounded-full bg-tangerine/40 blur-3xl" />
          <span className="drift absolute -right-24 -bottom-24 size-80 rounded-full bg-rose/50 blur-3xl" style={{ animationDelay: '-5s' }} />
          <Burst count={28} className="!top-[36%]" />
          <div className="relative flex h-48 w-full justify-center">
            <motion.img src={img(mine)} alt="You" initial={{ x: -120, rotate: -20, opacity: 0 }} animate={{ x: 14, rotate: -8, opacity: 1 }} transition={{ type: 'spring', delay: 0.1 }} className="h-44 w-32 rounded-3xl border-4 border-white object-cover shadow-float" />
            <motion.img src={img(member.photos[0].src)} alt={member.name} initial={{ x: 120, rotate: 20, opacity: 0 }} animate={{ x: -14, rotate: 8, opacity: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="h-44 w-32 rounded-3xl border-4 border-white object-cover shadow-float" />
            <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.45 }} className="absolute bottom-0 left-1/2 grid size-14 -translate-x-1/2 place-items-center rounded-full bg-white text-ember shadow-float">
              <Heart className="size-7 fill-current" />
            </motion.span>
          </div>
          <motion.h2 initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.35 }} className="mt-9 font-serif text-[52px] leading-none">
            IT’S A MATCH!
          </motion.h2>
          <p className="mt-3 text-[16px] text-white/90">Looks like there’s a connection.</p>
          <p className="mt-1 text-[13px] text-white/70">
            You and {member.name} liked each other.
          </p>
          <div className="relative mt-9 w-full space-y-2.5">
            <Button variant="light" size="lg" full onClick={open}>
              Send a Message
            </Button>
            <Button
              variant="glass"
              size="lg"
              full
              onClick={() => {
                setOverlay(null);
                if (nav.stack.length) nav.reset('discover');
              }}
            >
              Keep Discovering
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConnectionOverlay() {
  const { overlay, setOverlay, state } = useApp();
  const nav = useNav();
  const member = overlay?.type === 'connection' ? blurById(overlay.id) : undefined;
  return (
    <AnimatePresence>
      {member && (
        <motion.div role="dialog" aria-label="Connection found" className="blur-bg absolute inset-0 z-50 flex flex-col items-center justify-center px-8 text-center text-white" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <Burst count={22} className="!top-[34%]" />
          <div className="relative flex h-36 w-56 items-center justify-center">
            <motion.div initial={{ x: -70, opacity: 0 }} animate={{ x: 18, opacity: 1 }} transition={{ type: 'spring', delay: 0.1 }}>
              <BlurOrb palette={['#ff9b56', '#d62900', '#ffcc99']} className="size-32 rounded-full ring-2 ring-white/40" />
            </motion.div>
            <motion.div initial={{ x: 70, opacity: 0 }} animate={{ x: -18, opacity: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
              <BlurOrb palette={member.palette} className="size-32 rounded-full ring-2 ring-white/40" />
            </motion.div>
          </div>
          <h2 className="mt-8 font-serif text-[44px] leading-[1.05]">You’ve found a connection!</h2>
          <p className="mt-3 text-[14.5px] text-white/75">
            {state.blurMe.displayName || state.me.name || 'You'} & {member.displayName} are both curious. Answer five questions to unlock chat. Photos stay blurred until you both choose.
          </p>
          <div className="mt-8 w-full space-y-2.5">
            <Button
              variant="light"
              size="lg"
              full
              onClick={() => {
                setOverlay(null);
                nav.reset('blur', [{ name: 'connection', id: member.id }]);
              }}
            >
              Start the 5 questions
            </Button>
            <Button
              variant="glass"
              size="lg"
              full
              onClick={() => {
                setOverlay(null);
                nav.reset('blur');
              }}
            >
              Keep exploring
            </Button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ReportSheet() {
  const { reporting, openReport, actions } = useApp();
  const nav = useNav();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(true);
  const [done, setDone] = useState(false);
  const target = reporting;
  const canBlock = !!target && target.kind !== 'event';
  const isProblem = target?.kind === 'event';
  const reasons = isProblem ? PROBLEM_REASONS : REPORT_REASONS;

  useEffect(() => {
    if (target) {
      setReason('');
      setDetails('');
      setAlsoBlock(true);
      setDone(false);
    }
  }, [target]);

  const submit = () => {
    if (!target) return;
    actions.report(target.id, target.name, reason, details);
    setDone(true);
  };

  const finish = () => {
    if (target && canBlock && alsoBlock && target.kind !== 'event') {
      actions.block(target.id, target.name, target.kind);
      nav.reset();
    }
    openReport(null);
  };

  return (
    <Sheet
      open={!!target}
      onClose={() => (done ? finish() : openReport(null))}
      title={done ? 'Report received' : isProblem ? 'Report a problem' : `Report ${target?.name ?? ''}`}
      footer={
        done ? (
          <Button full onClick={finish}>
            Done
          </Button>
        ) : (
          <Button full disabled={!reason} onClick={submit}>
            Send report
          </Button>
        )
      }
    >
      {done ? (
        <div className="flex flex-col items-center py-4 text-center">
          <SuccessTick />
          <p className="mt-4 text-[14px] leading-relaxed text-mute">Thank you for looking out for the community. In the live app our safety team would review this, usually within 24 hours. You can see it under Profile → Reported.</p>
          {canBlock && alsoBlock && <p className="mt-2 text-[13px] font-semibold text-berry">{target?.name} will be blocked when you close this.</p>}
        </div>
      ) : (
        <>
          <p className="mb-3 flex items-center gap-2 text-[13px] text-mute">
            <ShieldCheck className="size-4 text-berry" /> {isProblem ? 'Reports are private. Only our safety team sees them.' : 'Reports are private. They’re never told who reported them.'}
          </p>
          <div className="space-y-2" role="radiogroup" aria-label="Reason">
            {reasons.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={reason === r} onClick={() => setReason(r)} className={cx('flex w-full items-center justify-between rounded-2xl border px-4 py-3 text-left text-[13.5px] font-medium', reason === r ? 'border-berry bg-blush text-berry' : 'border-line bg-white')}>
                {r}
                <span className={cx('size-4 shrink-0 rounded-full border-2', reason === r ? 'border-[5px] border-berry' : 'border-[#d9c6cc]')} />
              </button>
            ))}
          </div>
          <div className="mt-3">
            <TextArea aria-label="Details" placeholder="Anything else we should know? (optional)" value={details} onChange={(e) => setDetails(e.target.value)} maxLength={400} />
          </div>
          {canBlock && <ToggleRow label={`Also block ${target?.name}`} hint="You won’t see each other anywhere on WEB." checked={alsoBlock} onChange={setAlsoBlock} />}
        </>
      )}
    </Sheet>
  );
}

export function CommentSheet({ member, target, onClose }: { member: Member | null; target: LikeTarget | null; onClose: () => void }) {
  const { actions } = useApp();
  const [text, setText] = useState('');
  const open = !!member && !!target;
  useEffect(() => {
    if (open) setText('');
  }, [open]);

  const photo = target?.kind === 'photo' ? member?.photos.find((p) => p.id === target.ref) : member?.photos[0];
  const lore = target?.kind === 'lore' ? member?.lore.find((l) => l.promptId === target.ref) : undefined;

  const send = () => {
    if (!member || !target) return;
    onClose();
    actions.likeMember(member.id, target, text.trim() || undefined);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={target?.kind === 'lore' ? 'Comment on their LORE' : 'Comment on this photo'}
      footer={
        <Button full onClick={send} icon={<Heart className="size-4 fill-current" />}>
          {text.trim() ? 'Send like with comment' : 'Send like'}
        </Button>
      }
    >
      {member && (
        <>
          {lore ? (
            <div className="rounded-3xl border border-line bg-white p-4">
              <p className="text-[11px] font-bold tracking-[0.1em] text-berry uppercase">{promptById(lore.promptId).text}</p>
              <p className="mt-1.5 font-serif text-[20px] leading-snug">{lore.answer}</p>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <img src={img(photo?.src)} alt="" className="h-28 w-[90px] rounded-2xl object-cover" />
              <div>
                <p className="font-serif text-[22px]">{member.name}</p>
                <p className="text-[12.5px] text-mute">{photo?.caption}</p>
              </div>
            </div>
          )}
          <div className="mt-3">
            <TextArea aria-label="Your comment" placeholder={`Say something to ${member.name}…`} value={text} onChange={(e) => setText(e.target.value)} maxLength={180} />
          </div>
        </>
      )}
    </Sheet>
  );
}
