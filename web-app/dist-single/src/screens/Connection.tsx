/** A Behind the Blur connection: Connect → Play → Talk → Reveal → Continue. */
import { ChevronDown, Lock, LockOpen, MessageCircle, MoreHorizontal, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { CompatibilityCard } from '../components/cards';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Confirm } from '../components/Sheet';
import { Button, IconButton, ListRow, TextArea } from '../components/ui';
import { blurById } from '../data/blur';
import { FIVE_QUESTIONS } from '../data/games';
import { computeCompatibility } from '../engine/compatibility';
import { cx } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { BlurMember, Connection } from '../types';
import { RevealAvatar, stageOf, StageTrack } from './Blur';
import { GAMES, gameStatus } from './Games';
import { SafetyMenu } from './MemberProfile';

const SAMPLES = ['A really good flat white and a window seat.', 'Snacks first, then let me ramble.', 'Market, long walk, nap, cooking with music.', 'I finally went freelance this year.', 'When someone notices I’ve gone quiet.'];

function Answered({ member, index, answer }: { member: BlurMember; index: number; answer: string }) {
  return (
    <div className="glass rounded-3xl p-4">
      <p className="text-[12px] font-semibold text-white/55">
        {index + 1}. {FIVE_QUESTIONS[index]}
      </p>
      <p className="mt-2 text-[13.5px]">
        <span className="font-bold text-peach">You </span>
        {answer}
      </p>
      <motion.p initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-1.5 text-[13.5px]">
        <span className="font-bold text-rose">{member.displayName} </span>
        {member.fiveAnswers[index]}
      </motion.p>
    </div>
  );
}

function FiveQuestions({ member, connection }: { member: BlurMember; connection: Connection }) {
  const { actions } = useApp();
  const [text, setText] = useState('');
  const i = connection.answers.length;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-[13px] font-bold tracking-[0.08em] text-white/55 uppercase">Play · 5 questions</h2>
        <span className="flex gap-1" aria-label={`${i} of 5 answered`}>
          {FIVE_QUESTIONS.map((q, n) => (
            <span key={q} className={cx('h-1.5 w-6 rounded-full', n < i ? 'bg-peach' : 'bg-white/15')} />
          ))}
        </span>
      </div>
      {i > 0 && <Answered member={member} index={i - 1} answer={connection.answers[i - 1]} />}
      <motion.div key={i} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} className="rounded-3xl bg-white p-4 text-ink">
        <p className="text-[11px] font-bold tracking-[0.1em] text-berry uppercase">Question {i + 1} of 5</p>
        <p className="mt-1.5 font-serif text-[23px] leading-snug">{FIVE_QUESTIONS[i]}</p>
        <div className="mt-3">
          <TextArea aria-label="Your answer" placeholder="Your answer…" value={text} maxLength={160} onChange={(e) => setText(e.target.value)} />
        </div>
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <button type="button" className="text-[12.5px] font-bold text-berry" onClick={() => setText(SAMPLES[i])}>
            Use a sample answer
          </button>
          <Button
            size="sm"
            disabled={!text.trim()}
            onClick={() => {
              actions.answerFive(member.id, text.trim());
              setText('');
            }}
          >
            {i === 4 ? 'Finish & unlock chat' : 'Send answer'}
          </Button>
        </div>
      </motion.div>
      <p className="text-center text-[12px] text-white/50">You’ll see {member.displayName}’s answer after you send yours.</p>
    </div>
  );
}

export function ConnectionScreen({ id }: { id: string }) {
  const { state, actions } = useApp();
  const nav = useNav();
  const [menu, setMenu] = useState(false);
  const [end, setEnd] = useState(false);
  const [showAnswers, setShowAnswers] = useState(false);
  const member = blurById(id);
  const connection = state.connections[id];
  if (!member || !connection)
    return (
      <Screen tone="dark">
        <TopBar tone="dark" title="Connection ended" />
      </Screen>
    );

  const thread = state.chats[`b:${id}`];
  const stage = stageOf(connection, thread);
  const unlocked = connection.answers.length >= 5;
  const compat = computeCompatibility(state.blurMe, state.ideal, member);
  const dating = state.flags[`dating:${id}`];

  return (
    <Screen tone="dark">
      <TopBar
        tone="dark"
        title={member.displayName}
        subtitle={connection.revealed ? 'Revealed' : 'Photos hidden until you both choose'}
        right={
          <IconButton label="More options" className="glass text-white" onClick={() => setMenu(true)}>
            <MoreHorizontal className="size-5" />
          </IconButton>
        }
      />
      <Scroll className="px-4 pb-8">
        <div className="flex flex-col items-center pt-1">
          <button type="button" onClick={() => nav.push({ name: 'blurDetail', id })} aria-label={`View ${member.displayName}’s profile`}>
            <RevealAvatar member={member} revealed={connection.revealed} className="size-28 ring-2 ring-white/20" />
          </button>
          <p className="mt-2.5 font-serif text-[28px] leading-none">
            {member.displayName}, {member.age}
          </p>
        </div>
        <div className="glass mt-4 rounded-3xl px-2 py-3.5">
          <StageTrack current={stage} />
        </div>

        <div className="mt-4 space-y-4">
          {!unlocked ? (
            <FiveQuestions member={member} connection={connection} />
          ) : (
            <>
              <div className="rounded-3xl bg-white p-4 text-ink">
                <p className="flex items-center gap-2 text-[11px] font-bold tracking-[0.1em] text-berry uppercase">
                  <Sparkles className="size-3.5" /> {stage >= 5 ? (dating ? 'Continuing' : 'Revealed') : 'Chat unlocked'}
                </p>
                <p className="mt-1.5 font-serif text-[23px] leading-snug">
                  {stage === 3 ? `Say hello to ${member.displayName}.` : stage === 4 ? 'Keep talking. Reveal when it feels right.' : dating ? 'You’re getting to know each other, pictures and all.' : 'You can see each other now.'}
                </p>
                <div className="mt-3 flex gap-2">
                  <Button full size="sm" icon={<MessageCircle className="size-4" />} onClick={() => nav.push({ name: 'chat', key: `b:${id}` })}>
                    Open chat
                  </Button>
                  <Button full size="sm" variant="outline" disabled={stage < 4} icon={stage >= 5 ? <LockOpen className="size-4" /> : <Lock className="size-4" />} onClick={() => nav.push({ name: 'game', id, game: 'photo' })}>
                    {stage >= 5 ? 'Photos' : connection.myReveal === 'ready' ? 'Pending' : 'Reveal'}
                  </Button>
                </div>
                {stage === 3 && <p className="mt-2 text-[11.5px] text-mute">Reveal opens once you’ve chatted.</p>}
              </div>
              <button type="button" onClick={() => setShowAnswers(!showAnswers)} className="glass flex w-full items-center justify-between rounded-2xl px-4 py-3 text-[13px] font-semibold">
                Your five answers, side by side
                <ChevronDown className={cx('size-4 transition', showAnswers && 'rotate-180')} />
              </button>
              {showAnswers && connection.answers.map((a, i) => <Answered key={i} member={member} index={i} answer={a} />)}
            </>
          )}

          <div>
            <h2 className="mb-2.5 text-[13px] font-bold tracking-[0.08em] text-white/55 uppercase">Games together</h2>
            <div className="grid grid-cols-2 gap-2.5">
              {GAMES.map(({ id: game, title, icon: Icon }) => (
                <button key={game} type="button" disabled={!unlocked} onClick={() => nav.push({ name: 'game', id, game })} className="glass relative flex min-h-[104px] flex-col items-start justify-between rounded-3xl p-3.5 text-left transition active:scale-[0.97] disabled:opacity-45">
                  <span className="grid size-9 place-items-center rounded-xl bg-white/10 text-peach">{unlocked ? <Icon className="size-[18px]" /> : <Lock className="size-4" />}</span>
                  <span>
                    <span className="block text-[13.5px] leading-tight font-bold">{title}</span>
                    <span className="mt-0.5 block text-[11px] text-white/55">{unlocked ? gameStatus(state, id, game) : 'Answer 5 questions'}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>

          <CompatibilityCard score={compat.score} title={`${compat.score}% personality compatibility`} body={compat.summary} onClick={() => nav.push({ name: 'blurDetail', id })} />
        </div>
      </Scroll>

      <SafetyMenu
        open={menu}
        onClose={() => setMenu(false)}
        id={id}
        name={member.displayName}
        kind="blur"
        extra={
          <ListRow
            icon={<X className="size-4" />}
            label="End connection"
            detail="Removes it for both of you"
            onClick={() => {
              setMenu(false);
              setEnd(true);
            }}
          />
        }
      />
      <Confirm
        open={end}
        onClose={() => setEnd(false)}
        onConfirm={() => {
          actions.endConnection(id);
          nav.reset();
        }}
        title="End this connection?"
        body="Your answers and chat will disappear for both of you."
        confirmLabel="End connection"
        danger
      />
    </Screen>
  );
}
