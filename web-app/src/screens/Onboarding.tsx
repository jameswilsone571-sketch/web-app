import { ChevronLeft, Eye, EyeOff, Lock } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState, type ReactNode } from 'react';
import { AppleIcon, Burst, GoogleIcon, LogoMark, Wordmark } from '../components/Brand';
import { IdentityPicker, IntentionCards, InterestGrid, LifestyleFields, PhotoManager } from '../components/forms';
import { Footer, Screen, Scroll } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { Button, ChipGroup, DualRange, Field, IconButton, ProgressBar, ProgressRing, SelectInput, Slider, SuccessTick, TextArea, TextInput } from '../components/ui';
import { CITIES, VALUES } from '../data/options';
import { PROMPTS, promptById } from '../data/prompts';
import { completion } from '../engine/completion';
import { ageFrom, cx } from '../lib/format';
import { img } from '../lib/images';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import { LegalContent } from './Legal';

/* ——— Welcome & log in ——— */

export function Welcome() {
  const { actions } = useApp();
  const [login, setLogin] = useState(false);
  if (login) return <LogIn onBack={() => setLogin(false)} />;

  const cards = [
    { src: 'kit1', cls: 'left-0 top-[22%] h-44 w-32 -rotate-[9deg]', delay: '-1.5s' },
    { src: 'amara1', cls: 'left-1/2 top-0 z-10 h-64 w-48 -translate-x-1/2', delay: '0s' },
    { src: 'priya1', cls: 'right-0 top-[30%] h-44 w-32 rotate-[8deg]', delay: '-3s' },
  ];

  return (
    <Screen className="relative overflow-hidden">
      <span className="drift absolute -top-24 -right-20 size-72 rounded-full bg-peach/70 blur-3xl" />
      <span className="drift absolute top-52 -left-28 size-72 rounded-full bg-rose/30 blur-3xl" style={{ animationDelay: '-6s' }} />
      <div className="safe-top relative flex items-center justify-center gap-2.5 pt-5">
        <LogoMark size={38} />
        <Wordmark className="text-[34px] leading-none" />
      </div>
      <div className="relative mt-3 flex min-h-[230px] flex-1 items-end justify-center pb-3" aria-hidden>
        <div className="relative h-[248px] w-full max-w-[336px]">
          {cards.map((c) => (
            <div key={c.src} className={cx('absolute', c.cls)}>
              <div className="floaty size-full overflow-hidden rounded-[28px] border-4 border-white shadow-float" style={{ animationDelay: c.delay }}>
                <img src={img(c.src)} alt="" className="size-full object-cover" />
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="relative shrink-0 px-7 pt-4 text-center">
        <h1 className="font-serif text-[38px] leading-[1.04]">
          More than a match. <em className="text-berry">A real connection.</em>
        </h1>
        <p className="mx-auto mt-3 max-w-[290px] text-[14.5px] leading-relaxed text-ink-2">Discover people, explore connections and find your kind of chemistry.</p>
      </div>
      <div className="safe-bottom relative shrink-0 space-y-2.5 px-6 pt-5 pb-4">
        <Button size="lg" full onClick={() => actions.beginSignup()}>
          Create Account
        </Button>
        <Button size="lg" variant="secondary" full onClick={() => setLogin(true)}>
          Log In
        </Button>
        <p className="pt-1 text-center text-[11.5px] text-mute">18+ only · Prototype with fictional people</p>
      </div>
    </Screen>
  );
}

function SocialButtons({ onPick }: { onPick: (p: 'Google' | 'Apple') => void }) {
  return (
    <div className="grid grid-cols-2 gap-2.5">
      <Button variant="secondary" icon={<GoogleIcon />} onClick={() => onPick('Google')}>
        Google
      </Button>
      <Button variant="secondary" icon={<AppleIcon />} onClick={() => onPick('Apple')}>
        Apple
      </Button>
    </div>
  );
}

const Divider = () => (
  <div className="flex items-center gap-3 text-[12px] text-mute">
    <span className="h-px flex-1 bg-line" /> or <span className="h-px flex-1 bg-line" />
  </div>
);

function LogIn({ onBack }: { onBack: () => void }) {
  const { actions, toast } = useApp();
  const nav = useNav();
  const [email, setEmail] = useState('alex@demo.web');
  const [password, setPassword] = useState('demo-password');
  const [forgot, setForgot] = useState(false);
  const go = () => {
    actions.logIn();
    nav.reset('discover');
  };
  return (
    <Screen>
      <div className="safe-top px-4 pt-3">
        <IconButton label="Back" onClick={onBack}>
          <ChevronLeft className="size-5" />
        </IconButton>
      </div>
      <Scroll className="px-6">
        <h1 className="mt-4 font-serif text-[40px] leading-none">Welcome back</h1>
        <p className="mt-2 text-[14px] text-mute">The demo profile is filled in for you — just tap Log In.</p>
        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            go();
          }}
        >
          <Field label="Email">
            <TextInput type="email" autoComplete="off" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Password">
            <TextInput type="password" autoComplete="off" value={password} onChange={(e) => setPassword(e.target.value)} />
          </Field>
          <Button type="submit" size="lg" full disabled={!email || !password}>
            Log In
          </Button>
        </form>
        <button type="button" className="mt-3 w-full text-center text-[13px] font-semibold text-berry" onClick={() => setForgot(true)}>
          Forgot password?
        </button>
        <div className="mt-6 space-y-4 pb-8">
          <Divider />
          <SocialButtons
            onPick={(p) => {
              toast(`${p} sign-in is simulated`, 'success');
              go();
            }}
          />
        </div>
      </Scroll>
      <Sheet
        open={forgot}
        onClose={() => setForgot(false)}
        title="Reset password"
        footer={
          <Button
            full
            onClick={() => {
              setForgot(false);
              toast('Reset link sent (simulated)', 'success');
            }}
          >
            Email me a link
          </Button>
        }
      >
        <Field label="Email">
          <TextInput type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
      </Sheet>
    </Screen>
  );
}

/* ——— Sign-up flow ——— */

function Step({ title, subtitle, children, onNext, nextLabel = 'Continue', disabled, note }: { title: string; subtitle: string; children: ReactNode; onNext: () => void; nextLabel?: string; disabled?: boolean; note?: ReactNode }) {
  return (
    <>
      <Scroll className="px-6 pb-6">
        <h1 className="mt-3 font-serif text-[36px] leading-[1.05]">{title}</h1>
        <p className="mt-2 mb-5 text-[14px] leading-relaxed text-mute">{subtitle}</p>
        {children}
      </Scroll>
      <Footer>
        {note}
        <Button size="lg" full disabled={disabled} onClick={onNext}>
          {nextLabel}
        </Button>
      </Footer>
    </>
  );
}

const maxDob = () => {
  const d = new Date();
  d.setFullYear(d.getFullYear() - 18);
  return d.toISOString().slice(0, 10);
};

function DobField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const age = ageFrom(value);
  return (
    <Field label="Date of birth" error={value && age < 18 ? 'WEB is strictly 18+. You can’t create an account.' : undefined} hint={value && age >= 18 ? `You’ll appear as ${age}. We never show your full date of birth.` : 'You must be 18 or over.'}>
      <TextInput type="date" value={value} max={maxDob()} min="1930-01-01" onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function AccountStep({ next }: { next: () => void }) {
  const { state, actions, toast } = useApp();
  const [email, setEmail] = useState(state.settings.account.email);
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [adult, setAdult] = useState(false);
  const [terms, setTerms] = useState(false);
  const [social, setSocial] = useState<'Google' | 'Apple' | null>(null);
  const [doc, setDoc] = useState<'terms' | 'privacy' | null>(null);
  const emailOk = /^\S+@\S+\.\S+$/.test(email);
  const ok = emailOk && (social || password.length >= 8) && ageFrom(state.me.dob) >= 18 && adult && terms;

  const check = (checked: boolean, set: (v: boolean) => void, label: ReactNode, id: string) => (
    <div className="flex items-start gap-3">
      <input id={id} type="checkbox" checked={checked} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#a50062]" />
      <label htmlFor={id} className="text-[13px] leading-snug text-ink-2">
        {label}
      </label>
    </div>
  );

  return (
    <>
      <Step
        title="Create your account"
        subtitle="This is a prototype — please use made-up details."
        disabled={!ok}
        onNext={() => {
          actions.updateSettings('account', { email, google: social === 'Google', apple: social === 'Apple' });
          next();
        }}
      >
        <div className="space-y-4">
          <SocialButtons
            onPick={(p) => {
              setSocial(p);
              setEmail(p === 'Google' ? 'demo.user@gmail.example' : 'demo.user@privaterelay.example');
              toast(`${p} sign-up is simulated — nothing is shared`, 'success');
            }}
          />
          <Divider />
          <Field label="Email" error={email && !emailOk ? 'Enter a valid email address' : undefined}>
            <TextInput type="email" autoComplete="off" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {social ? (
            <p className="rounded-2xl bg-blush px-4 py-3 text-[13px] font-medium text-berry">Signing up with {social}. No password needed.</p>
          ) : (
            <Field label="Password" hint="At least 8 characters. Not stored by this prototype." error={password && password.length < 8 ? 'A little longer, please' : undefined}>
              <div className="relative">
                <TextInput type={show ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} className="pr-12" />
                <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute top-1/2 right-3 -translate-y-1/2 text-mute">
                  {show ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
                </button>
              </div>
            </Field>
          )}
          <DobField value={state.me.dob} onChange={(dob) => actions.updateMe({ dob })} />
          <div className="space-y-3 rounded-3xl border border-line bg-white p-4">
            {check(adult, setAdult, 'I confirm I am 18 or over.', 'adult')}
            {check(
              terms,
              setTerms,
              <>
                I agree to the{' '}
                <button type="button" className="font-bold text-berry underline" onClick={() => setDoc('terms')}>
                  Terms & Conditions
                </button>{' '}
                and{' '}
                <button type="button" className="font-bold text-berry underline" onClick={() => setDoc('privacy')}>
                  Privacy Policy
                </button>
                .
              </>,
              'terms',
            )}
          </div>
          <p className="flex items-center gap-2 text-[12px] text-mute">
            <Lock className="size-3.5 shrink-0" /> Your date of birth and email are never shown to other people.
          </p>
        </div>
      </Step>
      <Sheet open={!!doc} onClose={() => setDoc(null)} title={doc === 'privacy' ? 'Privacy Policy' : 'Terms & Conditions'}>
        {doc && <LegalContent doc={doc} />}
      </Sheet>
    </>
  );
}

function BasicsStep({ next }: { next: () => void }) {
  const { state, actions } = useApp();
  const { me } = state;
  const ok = me.name.trim().length >= 2 && ageFrom(me.dob) >= 18 && me.city && me.photos.length >= 1;
  return (
    <Step title="The basics" subtitle="Your first name and city are shown on your profile." onNext={next} disabled={!ok} note={!ok ? <p className="mb-2 text-center text-[12px] text-mute">Add your name, city and at least one photo</p> : null}>
      <div className="space-y-4">
        <Field label="First name">
          <TextInput placeholder="What should people call you?" value={me.name} maxLength={24} onChange={(e) => actions.updateMe({ name: e.target.value })} />
        </Field>
        <DobField value={me.dob} onChange={(dob) => actions.updateMe({ dob })} />
        <div className="grid grid-cols-2 gap-3">
          <Field label="City">
            <SelectInput label="City" placeholder="Choose" value={me.city} options={CITIES.map((c) => c.name)} onChange={(city) => actions.updateMe({ city })} />
          </Field>
          <Field label="Area (optional)">
            <TextInput placeholder="e.g. Ancoats" value={me.area} onChange={(e) => actions.updateMe({ area: e.target.value })} />
          </Field>
        </div>
        <Field label="Job or study (optional)">
          <TextInput placeholder="e.g. Nurse, art student" value={me.job} onChange={(e) => actions.updateMe({ job: e.target.value })} />
        </Field>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-2">Photos (up to 6)</p>
          <PhotoManager photos={me.photos} onChange={(photos) => actions.updateMe({ photos })} />
          <p className="mt-2 text-[12px] text-mute">Photos stay on this device in the prototype.</p>
        </div>
      </div>
    </Step>
  );
}

function IdentityStep({ next }: { next: () => void }) {
  const { state, actions } = useApp();
  const ok = state.me.gender.length > 0 || state.me.sexuality.length > 0;
  return (
    <Step title="How do you identify?" subtitle="Pick as many as feel right. You choose what’s visible." onNext={next} disabled={!ok} note={!ok ? <p className="mb-2 text-center text-[12px] text-mute">Choose a gender or sexuality — “Prefer not to say” counts</p> : null}>
      <IdentityPicker value={state.me} onChange={(patch) => actions.updateMe(patch)} />
    </Step>
  );
}

function PreferencesStep({ next }: { next: () => void }) {
  const { state, actions } = useApp();
  const { prefs, me } = state;
  return (
    <Step title="Your preferences" subtitle="These shape standard Discover. You can change them any time." onNext={next} disabled={!prefs.intentions.length}>
      <div className="space-y-6">
        <DualRange label="Age range" min={18} max={40} low={prefs.ageMin} high={prefs.ageMax} onChange={(ageMin, ageMax) => actions.updatePrefs({ ageMin, ageMax })} display={`${prefs.ageMin} – ${prefs.ageMax >= 40 ? '40+' : prefs.ageMax}`} />
        <Slider label="Maximum distance" min={5} max={200} value={prefs.distance} onChange={(distance) => actions.updatePrefs({ distance })} display={prefs.distance >= 200 ? 'Anywhere' : `${prefs.distance} miles`} />
        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-2">What are you looking for?</p>
          <IntentionCards
            value={prefs.intentions}
            onChange={(intentions) => {
              actions.updatePrefs({ intentions });
              actions.updateMe({ intentions });
            }}
          />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-2">Relationship values (up to 4)</p>
          <ChipGroup
            options={VALUES}
            max={4}
            value={prefs.values}
            onChange={(values) => {
              actions.updatePrefs({ values });
              actions.updateMe({ values });
            }}
          />
        </div>
        <div>
          <p className="mb-2 text-[13px] font-semibold text-ink-2">Your lifestyle</p>
          <LifestyleFields
            value={me.lifestyle}
            onChange={(lifestyle) => {
              actions.updateMe({ lifestyle });
              if (lifestyle.monogamy === 'Monogamous' || lifestyle.monogamy === 'Non-monogamous') actions.updatePrefs({ monogamy: lifestyle.monogamy });
            }}
          />
        </div>
      </div>
    </Step>
  );
}

function InterestsStep({ next }: { next: () => void }) {
  const { state, actions } = useApp();
  const n = state.me.interests.length;
  return (
    <Step title="What are you into?" subtitle="Pick at least three — they spark conversations." onNext={next} disabled={n < 3} note={<p className="mb-2 text-center text-[12px] text-mute">{n} selected</p>}>
      <InterestGrid value={state.me.interests} onChange={(interests) => actions.updateMe({ interests })} />
    </Step>
  );
}

function FinishStep({ next }: { next: () => void }) {
  const { state, actions } = useApp();
  const first = state.me.lore[0];
  const [promptId, setPromptId] = useState(first?.promptId ?? 'green-flag');
  const [answer, setAnswer] = useState(first?.answer ?? '');
  const prompt = promptById(promptId);
  const draft = { ...state.me, lore: answer.trim() ? [{ promptId, answer: answer.trim(), featured: true }] : [] };
  const pct = completion(draft, state.verified).percent;
  return (
    <Step
      title="Nearly there"
      subtitle="A short bio and your first LORE answer make you stand out."
      nextLabel="Finish profile"
      disabled={!state.me.bio.trim() || !answer.trim()}
      onNext={() => {
        actions.updateMe({ lore: draft.lore });
        next();
      }}
    >
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-3xl border border-line bg-white p-4">
          <ProgressRing value={pct / 100} size={70}>
            <span className="text-[15px] font-bold">{pct}%</span>
          </ProgressRing>
          <p className="text-[13px] leading-snug text-ink-2">
            <strong className="block text-[14px] text-ink">Profile completion</strong>
            Add more photos, music and verification later to reach 100%.
          </p>
        </div>
        <Field label="Bio">
          <TextArea aria-label="Bio" placeholder="A couple of lines that sound like you" value={state.me.bio} maxLength={220} onChange={(e) => actions.updateMe({ bio: e.target.value })} />
        </Field>
        <div>
          <p className="text-[13px] font-semibold text-ink-2">Your first LORE</p>
          <p className="mb-2 font-serif text-[20px] text-berry italic">Let your personality do the talking.</p>
          <SelectInput label="LORE prompt" value={prompt.text} options={PROMPTS.map((p) => p.text)} onChange={(t) => setPromptId(PROMPTS.find((p) => p.text === t)?.id ?? promptId)} />
          <div className="mt-2">
            <TextArea aria-label={prompt.text} placeholder={prompt.placeholder} value={answer} maxLength={150} onChange={(e) => setAnswer(e.target.value)} />
          </div>
        </div>
      </div>
    </Step>
  );
}

function Done() {
  const { state, actions } = useApp();
  const nav = useNav();
  return (
    <Screen className="relative overflow-hidden">
      <Burst count={26} className="!top-[28%]" />
      <Scroll className="px-7 text-center">
        <div className="safe-top flex flex-col items-center pt-14">
          <SuccessTick size={84} />
          <h1 className="mt-6 font-serif text-[42px] leading-[1.04]">You’re officially on WEB.</h1>
          <p className="mt-3 text-[14.5px] text-mute">Welcome, {state.me.name || 'friend'}. Two ways to connect:</p>
          <div className="mt-6 w-full space-y-2.5 text-left">
            <div className="rounded-3xl border border-line bg-white p-4">
              <p className="text-[11px] font-bold tracking-[0.1em] text-[#a8320b] uppercase">Core dating</p>
              <p className="mt-1 text-[14px]">
                <strong>Discover</strong> — browse profiles, like, match and chat.
              </p>
            </div>
            <div className="blur-bg rounded-3xl p-4 text-white">
              <p className="text-[11px] font-bold tracking-[0.1em] text-peach uppercase">Personality-first · optional</p>
              <p className="mt-1 text-[14px]">
                <strong>Behind the Blur</strong> — get to know someone before the photos.
              </p>
            </div>
          </div>
        </div>
      </Scroll>
      <Footer>
        <Button
          size="lg"
          full
          onClick={() => {
            actions.completeOnboarding();
            nav.reset('discover');
          }}
        >
          Explore WEB
        </Button>
      </Footer>
    </Screen>
  );
}

const STEPS = [AccountStep, BasicsStep, IdentityStep, PreferencesStep, InterestsStep, FinishStep];

export function Onboarding() {
  const { state, actions } = useApp();
  if (state.step >= STEPS.length) return <Done />;
  const Current = STEPS[state.step];
  return (
    <Screen>
      <div className="safe-top flex shrink-0 items-center gap-3 px-4 pt-3 pb-1">
        <IconButton label="Back" onClick={() => (state.step === 0 ? actions.logOut() : actions.setStep(state.step - 1))}>
          <ChevronLeft className="size-5" />
        </IconButton>
        <div className="flex-1">
          <ProgressBar value={(state.step + 1) / (STEPS.length + 0.001)} />
        </div>
        <span className="w-10 text-right text-[12px] font-bold text-mute">
          {state.step + 1}/{STEPS.length}
        </span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={state.step} className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.2 }}>
          <Current next={() => actions.setStep(state.step + 1)} />
        </motion.div>
      </AnimatePresence>
    </Screen>
  );
}
