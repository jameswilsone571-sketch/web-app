import { BadgeCheck, Camera, EyeOff, Flag, HeartHandshake, Lock, MapPin, Phone, ShieldCheck, UserX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useState } from 'react';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Button, ListRow, ProgressBar, SuccessTick } from '../components/ui';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';

const HELP = [
  { name: 'Switchboard LGBT+', number: '0800 0119 100', note: '10am–10pm every day' },
  { name: 'Galop — LGBT+ abuse helpline', number: '0800 999 5428', note: 'Hate crime, domestic and sexual abuse' },
  { name: 'LGBT Foundation', number: '0345 3 30 30 30', note: 'Advice and support' },
  { name: 'Samaritans', number: '116 123', note: '24 hours a day' },
  { name: 'Shout', number: 'Text SHOUT to 85258', note: 'Crisis text line' },
  { name: 'Emergency', number: '999', note: 'If you’re in immediate danger' },
];

export function SafetyScreen() {
  const { state, openReport } = useApp();
  const nav = useNav();
  return (
    <Screen>
      <TopBar title="Safety centre" />
      <Scroll className="px-4 pb-10">
        <div className="brand-gradient rounded-[30px] p-5 text-white">
          <ShieldCheck className="size-7" />
          <h1 className="mt-2 font-serif text-[30px] leading-tight">Your safety comes first.</h1>
          <p className="mt-1.5 text-[13px] text-white/85">WEB is 18+. Block, report and control what others see — any time.</p>
        </div>

        <div className="mt-4 divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          <ListRow icon={<BadgeCheck className="size-4" />} label={state.verified ? 'You’re verified' : 'Verify your profile'} detail={state.verified ? 'Demo verification complete' : 'A quick selfie check'} onClick={() => nav.push({ name: 'verify' })} />
          <ListRow icon={<Lock className="size-4" />} label="Visibility & photo controls" detail="Pause, hide fields, choose who sees photos" onClick={() => nav.push({ name: 'settings', section: 'privacy' })} />
          <ListRow icon={<UserX className="size-4" />} label="Blocked users" detail={`${state.blocked.length} blocked`} onClick={() => nav.push({ name: 'settings', section: 'blocked' })} />
          <ListRow icon={<HeartHandshake className="size-4" />} label="Community guidelines" onClick={() => nav.push({ name: 'legal', doc: 'guidelines' })} />
          <ListRow icon={<Flag className="size-4" />} label="Report a problem" detail="Something not right? Tell us" onClick={() => openReport({ id: 'app', name: 'a problem', kind: 'event' })} />
        </div>

        <div className="mt-4 rounded-3xl border border-line bg-white p-4">
          <p className="flex items-center gap-2 text-[14px] font-bold">
            <EyeOff className="size-4 text-berry" /> Consent-based reveal
          </p>
          <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">Behind the Blur photos are shared only when both people choose to. You can withdraw before then, and end a connection at any time.</p>
        </div>

        <div className="mt-3 rounded-3xl border border-line bg-white p-4">
          <p className="flex items-center gap-2 text-[14px] font-bold">
            <MapPin className="size-4 text-berry" /> Meeting for the first time
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-[13px] text-ink-2">
            <li>Meet somewhere public and tell a friend where.</li>
            <li>Get there and back on your own.</li>
            <li>Video call first if you’d like to.</li>
            <li>Leave whenever you want — no explanation needed.</li>
          </ul>
        </div>

        <h2 className="mt-5 mb-2 px-1 text-[12px] font-bold tracking-[0.08em] text-mute uppercase">Support lines (UK)</h2>
        <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {HELP.map((h) => (
            <a key={h.name} href={h.number.startsWith('Text') ? 'sms:85258?body=SHOUT' : `tel:${h.number.replace(/\s/g, '')}`} className="flex items-center gap-3 px-4 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-blush text-berry">
                <Phone className="size-4" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[13.5px] font-semibold">{h.name}</span>
                <span className="block text-[11.5px] text-mute">{h.note}</span>
              </span>
              <span className="text-right text-[12.5px] font-bold text-berry">{h.number}</span>
            </a>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-mute">Check numbers and hours with each organisation before launch.</p>
      </Scroll>
    </Screen>
  );
}

export function VerifyScreen() {
  const { state, actions } = useApp();
  const nav = useNav();
  const [stage, setStage] = useState<'intro' | 'pose' | 'checking' | 'done'>(state.verified ? 'done' : 'intro');

  useEffect(() => {
    if (stage !== 'checking') return;
    const t = window.setTimeout(() => {
      actions.setVerified(true);
      setStage('done');
    }, 2200);
    return () => window.clearTimeout(t);
  }, [stage, actions]);

  const photo = state.me.photos[0];
  return (
    <Screen>
      <TopBar title="Verification" close />
      <Scroll className="flex flex-col px-7 pb-8 text-center">
        <AnimatePresence mode="wait">
          <motion.div key={stage} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex flex-col items-center pt-4">
            {stage === 'intro' && (
              <>
                <span className="grid size-24 place-items-center rounded-full bg-blush text-berry">
                  <BadgeCheck className="size-12" />
                </span>
                <h1 className="mt-5 font-serif text-[34px] leading-tight">Show it’s really you</h1>
                <p className="mt-2 text-[14px] leading-relaxed text-mute">Copy a simple pose. In the live app we’d compare it with your photos and confirm you’re 18+, then delete the selfie.</p>
                <p className="mt-3 rounded-2xl bg-peach-soft px-4 py-2.5 text-[12.5px] font-medium text-[#8a2b09]">Simulation: your camera isn’t used and nothing is checked.</p>
                <Button size="lg" full className="mt-6" onClick={() => setStage('pose')}>
                  Start
                </Button>
              </>
            )}
            {(stage === 'pose' || stage === 'checking') && (
              <>
                <h1 className="font-serif text-[30px]">Hold up a peace sign ✌️</h1>
                <div className="relative mt-5 size-56">
                  <div className="size-full overflow-hidden rounded-full border-4 border-berry/30 bg-blush">{photo ? <img src={img(photo.src)} alt="" className="size-full object-cover" /> : <Camera className="m-auto mt-20 size-12 text-berry" />}</div>
                  {stage === 'checking' && <motion.div className="absolute inset-x-3 h-1 rounded-full bg-tangerine shadow-[0_0_18px_6px_rgba(255,155,86,0.6)]" initial={{ top: '8%' }} animate={{ top: ['8%', '90%', '8%'] }} transition={{ duration: 1.8, repeat: Infinity }} />}
                </div>
                {stage === 'pose' ? (
                  <Button size="lg" full className="mt-6" icon={<Camera className="size-5" />} onClick={() => setStage('checking')}>
                    Take selfie (simulated)
                  </Button>
                ) : (
                  <div className="mt-6 w-full">
                    <p className="mb-2 text-[13px] font-semibold">Checking…</p>
                    <ProgressBar value={0.85} />
                  </div>
                )}
              </>
            )}
            {stage === 'done' && (
              <>
                <SuccessTick size={92} />
                <h1 className="mt-5 font-serif text-[36px]">You’re verified</h1>
                <p className="mt-2 text-[14px] text-mute">A verified badge now shows on your demo profile.</p>
                <Button size="lg" full className="mt-6" onClick={nav.pop}>
                  Done
                </Button>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </Scroll>
    </Screen>
  );
}
