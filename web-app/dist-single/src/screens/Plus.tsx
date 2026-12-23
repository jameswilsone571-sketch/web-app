/** WEB Plus — placeholder pricing; no payment is taken in the prototype. */
import { BarChart3, Check, Crown, FileBarChart, Minus, Palette, RotateCcw, SlidersHorizontal, Sparkles, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Burst } from '../components/Brand';
import { FactorBars, ScoreRing } from '../components/cards';
import { Footer, Screen, Scroll, TopBar } from '../components/Layout';
import { Sheet } from '../components/Sheet';
import { Button, SectionTitle, SuccessTick, ToggleRow } from '../components/ui';
import { BLUR_MEMBERS } from '../data/blur';
import { batteryLabel, computeCompatibility } from '../engine/compatibility';
import { cx } from '../lib/format';
import { useApp } from '../store/app';
import type { AppState, BlurMember } from '../types';
import { PresentationFilter } from './Filters';

const PRICES: Record<AppState['billing'], { label: string; price: string; per: string; note?: string }> = {
  monthly: { label: '1 month', price: '£9.99', per: 'per month' },
  quarterly: { label: '3 months', price: '£23.99', per: 'every 3 months', note: 'Save 20%' },
  yearly: { label: '12 months', price: '£59.99', per: 'per year', note: 'Save 50%' },
};

const FREE = ['Standard discovery', 'Likes and matching', 'See who liked you', 'Private messaging', 'Basic profile', 'Standard LORE prompts', 'Access to community'];
const PLUS = ['Advanced presentation filters', 'Additional compatibility insights', 'Enhanced discovery customisation', 'Additional profile personalisation', 'Other future premium benefits'];

const COMPARE: [string, boolean, boolean][] = [
  ['Discover, like & match', true, true],
  ['Private messaging', true, true],
  ['See who liked you', true, true],
  ['LORE & community', true, true],
  ['Presentation filters', false, true],
  ['Enhanced discovery preferences', false, true],
  ['Personality insights', false, true],
  ['Compatibility reports', false, true],
  ['Profile analytics', false, true],
  ['Exclusive themes', false, true],
  ['Advanced discovery tools', false, true],
];

const THEMES = [
  { id: 'classic', name: 'Classic', colors: ['#d62900', '#a50062'] },
  { id: 'orchid', name: 'Orchid', colors: ['#b13b86', '#5f1a72'] },
  { id: 'noir', name: 'Noir', colors: ['#5a3a49', '#23141c'] },
  { id: 'terracotta', name: 'Terracotta', colors: ['#c2501b', '#7f2a1d'] },
];

const Panel = ({ icon, title, children }: { icon: ReactNode; title: string; children: ReactNode }) => (
  <section className="rounded-3xl border border-line bg-white p-4 shadow-card">
    <h3 className="mb-3 flex items-center gap-2 text-[14px] font-bold">
      <span className="grid size-8 place-items-center rounded-xl bg-blush text-berry">{icon}</span>
      {title}
    </h3>
    {children}
  </section>
);

function Analytics() {
  const days = [14, 22, 18, 31, 27, 44, 36];
  return (
    <>
      <div className="flex h-24 items-end gap-2" aria-label="Sample profile views over the last 7 days">
        {days.map((v, i) => (
          <div key={i} className="flex flex-1 flex-col items-center gap-1">
            <div className="brand-gradient w-full rounded-t-lg" style={{ height: `${(v / 44) * 80}px` }} />
            <span className="text-[10px] text-mute">{'MTWTFSS'[i]}</span>
          </div>
        ))}
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[['192', 'views'], ['23', 'likes'], ['7', 'comments']].map(([n, l]) => (
          <div key={l} className="rounded-2xl bg-cream py-2">
            <p className="text-[17px] font-extrabold">{n}</p>
            <p className="text-[11px] text-mute">{l}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-[11px] text-mute">Sample data for the prototype.</p>
    </>
  );
}

function PremiumTools() {
  const { state, actions, toast } = useApp();
  const [report, setReport] = useState<BlurMember | null>(null);
  const people = BLUR_MEMBERS.filter((m) => state.connections[m.id] || state.blurSwipes[m.id] === 'interested').slice(0, 3);
  const reportList = people.length ? people : BLUR_MEMBERS.slice(0, 2);
  const passed = Object.values(state.swipes).filter((v) => v === 'passed').length;
  const b = state.blurMe;

  return (
    <div className="space-y-3">
      <Panel icon={<SlidersHorizontal className="size-4" />} title="Presentation filters">
        <PresentationFilter locked={false} value={state.filters.presentation} onChange={(presentation) => actions.setFilters({ ...state.filters, presentation })} onUnlock={() => {}} />
        <p className="mt-2 text-[11.5px] text-mute">Applies to Discover straight away. Only shown presentation is used.</p>
      </Panel>
      <Panel icon={<Sparkles className="size-4" />} title="Enhanced discovery preferences">
        <ToggleRow label="At least 2 shared interests" checked={state.filters.sharedInterestsOnly} onChange={(sharedInterestsOnly) => actions.setFilters({ ...state.filters, sharedInterestsOnly })} />
        <p className="mt-2 text-[11.5px] text-mute">“Verified profiles only” is a free filter — it lives in Discover filters for everyone.</p>
      </Panel>
      <Panel icon={<Sparkles className="size-4" />} title="Personality insights">
        <ul className="space-y-2 text-[13px] leading-snug">
          <li className="rounded-2xl bg-cream p-3">
            You connect best through <strong>{b.communication.slice(0, 2).join(' and ').toLowerCase() || 'conversation'}</strong>.
          </li>
          <li className="rounded-2xl bg-cream p-3">
            Your social battery says <strong>{batteryLabel(b.socialBattery).toLowerCase()}</strong> — plan first dates to match.
          </li>
          <li className="rounded-2xl bg-cream p-3">
            People who share <strong>{b.values[0]?.toLowerCase() || 'your values'}</strong> score highest with you.
          </li>
        </ul>
      </Panel>
      <Panel icon={<FileBarChart className="size-4" />} title="Compatibility reports">
        <div className="space-y-2">
          {reportList.map((m) => {
            const c = computeCompatibility(state.blurMe, state.ideal, m);
            return (
              <button key={m.id} type="button" onClick={() => setReport(m)} className="flex w-full items-center gap-3 rounded-2xl bg-cream p-2.5 text-left">
                <ScoreRing score={c.score} size={44} />
                <span className="flex-1 text-[13px] font-bold">You & {m.displayName}</span>
                <span className="text-[12px] font-bold text-berry">Open</span>
              </button>
            );
          })}
        </div>
      </Panel>
      <Panel icon={<BarChart3 className="size-4" />} title="Profile analytics">
        <Analytics />
      </Panel>
      <Panel icon={<Palette className="size-4" />} title="Exclusive themes">
        <div className="grid grid-cols-4 gap-2">
          {THEMES.map((t) => (
            <button key={t.id} type="button" aria-pressed={state.theme === t.id} onClick={() => actions.setTheme(t.id)} className={cx('flex flex-col items-center gap-1.5 rounded-2xl border p-2', state.theme === t.id ? 'border-ink' : 'border-line')}>
              <span className="size-9 rounded-full" style={{ background: `linear-gradient(135deg, ${t.colors[0]}, ${t.colors[1]})` }} />
              <span className="text-[11px] font-semibold">{t.name}</span>
            </button>
          ))}
        </div>
      </Panel>
      <Panel icon={<RotateCcw className="size-4" />} title="Advanced discovery tools">
        <p className="mb-2.5 text-[13px] text-mute">Rewind: bring back people you passed on.</p>
        <Button
          size="sm"
          variant="outline"
          disabled={!passed}
          onClick={() => {
            actions.restorePassed();
            toast(`${passed} profile${passed > 1 ? 's' : ''} back in Discover`, 'success');
          }}
        >
          {passed ? `Rewind ${passed} pass${passed > 1 ? 'es' : ''}` : 'Nothing to rewind'}
        </Button>
      </Panel>
      <Sheet open={!!report} onClose={() => setReport(null)} title={report ? `You & ${report.displayName}` : ''}>
        {report && (
          <>
            <FactorBars factors={computeCompatibility(state.blurMe, state.ideal, report).factors} />
            <p className="mt-3 text-[11.5px] text-mute">Illustrative simulation, not a scientific assessment.</p>
          </>
        )}
      </Sheet>
    </div>
  );
}

export function PlusScreen() {
  const { state, actions, toast } = useApp();
  const [billing, setBilling] = useState<AppState['billing']>(state.billing);
  const [checkout, setCheckout] = useState(false);
  const [success, setSuccess] = useState(false);
  const plus = state.plan === 'plus';

  return (
    <Screen>
      <TopBar title="WEB Plus" />
      <Scroll className="px-4 pb-8">
        <div className="relative overflow-hidden rounded-[30px] bg-ink p-5 text-white">
          <span className="drift absolute -top-16 -right-12 size-48 rounded-full bg-tangerine/45 blur-3xl" />
          <span className="drift absolute -bottom-20 -left-10 size-52 rounded-full bg-rose/45 blur-3xl" style={{ animationDelay: '-4s' }} />
          <div className="relative">
            <Crown className="size-7 text-peach" />
            <h1 className="mt-2 font-serif text-[38px] leading-none">{plus ? 'You’re on Plus' : 'WEB Plus'}</h1>
            <p className="mt-2 text-[13.5px] text-white/80">{plus ? 'Your extras are below. Thank you for supporting WEB.' : 'A little more control and insight. Liking, matching and messaging stay free.'}</p>
          </div>
        </div>

        {plus ? (
          <>
            <SectionTitle>Your Plus features</SectionTitle>
            <PremiumTools />
            <Button
              variant="ghost"
              full
              className="mt-4"
              onClick={() => {
                actions.setPlan('free');
                toast('Switched to WEB Free', 'success');
              }}
            >
              Switch back to Free
            </Button>
          </>
        ) : (
          <>
            <SectionTitle>Choose your plan</SectionTitle>
            <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Billing period">
              {(Object.keys(PRICES) as AppState['billing'][]).map((k) => (
                <button key={k} type="button" role="radio" aria-checked={billing === k} onClick={() => setBilling(k)} className={cx('rounded-2xl border-2 p-2.5 text-center', billing === k ? 'border-berry bg-blush' : 'border-line bg-white')}>
                  <span className="block text-[11.5px] font-bold text-mute">{PRICES[k].label}</span>
                  <span className="block text-[17px] font-extrabold">{PRICES[k].price}</span>
                  <span className="block h-4 text-[10.5px] font-bold text-berry">{PRICES[k].note}</span>
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-center text-[11px] text-mute">Placeholder pricing — not final.</p>

            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div className="rounded-3xl border border-line bg-white p-3.5">
                <p className="text-[12px] font-bold tracking-wide text-mute uppercase">WEB Free</p>
                <p className="text-[20px] font-extrabold">£0</p>
                <p className="mb-2 text-[11px] font-bold text-berry">Your current plan</p>
                <ul className="space-y-1.5">
                  {FREE.map((f) => (
                    <li key={f} className="flex gap-1.5 text-[11.5px] leading-snug">
                      <Check className="mt-0.5 size-3 shrink-0 text-mute" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl border-2 border-berry bg-white p-3.5">
                <p className="text-[12px] font-bold tracking-wide text-berry uppercase">WEB Plus</p>
                <p className="text-[20px] font-extrabold">{PRICES[billing].price}</p>
                <p className="mb-2 text-[11px] text-mute">{PRICES[billing].per}</p>
                <p className="mb-1.5 text-[11.5px] font-bold">Everything in Free, plus:</p>
                <ul className="space-y-1.5">
                  {PLUS.map((f) => (
                    <li key={f} className="flex gap-1.5 text-[11.5px] leading-snug">
                      <Check className="mt-0.5 size-3 shrink-0 text-berry" /> {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <SectionTitle>Compare</SectionTitle>
            <div className="overflow-hidden rounded-3xl border border-line bg-white">
              <table className="w-full text-[12.5px]">
                <thead>
                  <tr className="bg-blush/60 text-[11px] uppercase">
                    <th className="px-4 py-2.5 text-left font-bold">Feature</th>
                    <th className="w-14 font-bold">Free</th>
                    <th className="w-14 font-bold text-berry">Plus</th>
                  </tr>
                </thead>
                <tbody>
                  {COMPARE.map(([f, free, paid]) => (
                    <tr key={f} className="border-t border-line">
                      <td className="px-4 py-2.5">{f}</td>
                      <td className="text-center">{free ? <Check className="mx-auto size-4" aria-label="Included" /> : <Minus className="mx-auto size-4 text-mute/50" aria-label="Not included" />}</td>
                      <td className="text-center">{paid ? <Check className="mx-auto size-4 text-berry" aria-label="Included" /> : <X className="mx-auto size-4" />}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <SectionTitle>Preview: presentation filter</SectionTitle>
            <div className="rounded-3xl border border-line bg-white p-4">
              <PresentationFilter locked value={[]} onChange={() => {}} onUnlock={() => setCheckout(true)} />
            </div>
          </>
        )}
      </Scroll>
      {!plus && (
        <Footer>
          <Button size="lg" full icon={<Crown className="size-5" />} onClick={() => setCheckout(true)}>
            Upgrade — {PRICES[billing].price}
          </Button>
        </Footer>
      )}

      <Sheet
        open={checkout}
        onClose={() => setCheckout(false)}
        title="Confirm your plan"
        footer={
          <Button
            full
            onClick={() => {
              actions.setPlan('plus', billing);
              setCheckout(false);
              setSuccess(true);
            }}
          >
            Start WEB Plus (demo)
          </Button>
        }
      >
        <div className="rounded-3xl border border-line bg-white p-4">
          <p className="font-bold">WEB Plus · {PRICES[billing].label}</p>
          <p className="mt-1 text-[24px] font-extrabold">{PRICES[billing].price}</p>
          <p className="text-[12.5px] text-mute">{PRICES[billing].per}</p>
        </div>
        <p className="mt-3 rounded-2xl bg-peach-soft px-3.5 py-2.5 text-[12.5px] font-medium text-[#8a2b09]">Prototype only — no payment is taken and no card details are needed. The launch app would use App Store / Google Play billing.</p>
      </Sheet>

      <Sheet
        open={success}
        onClose={() => setSuccess(false)}
        title=""
        footer={
          <Button full onClick={() => setSuccess(false)}>
            Explore Plus
          </Button>
        }
      >
        <div className="relative flex flex-col items-center pb-4 text-center">
          <Burst />
          <SuccessTick />
          <h2 className="mt-4 font-serif text-[34px] leading-none">Welcome to Plus</h2>
          <p className="mt-2 text-[13.5px] text-mute">Presentation filters, insights and themes are unlocked.</p>
        </div>
      </Sheet>
    </Screen>
  );
}
