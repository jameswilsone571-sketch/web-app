/**
 * Connect Your Web — an optional, simulated Instagram-connections import.
 * The file is read in the browser only; nothing is uploaded and no real
 * accounts are matched.
 */
import { Check, ChevronDown, Download, FileUp, LockKeyhole, Trash2 } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { InstagramIcon } from '../components/Brand';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { Confirm } from '../components/Sheet';
import { Avatar, Button, ProgressBar, SuccessTick } from '../components/ui';
import { memberById } from '../data/members';
import { cx, downloadText } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';

const SAMPLE_HANDLES = ['lou.makes.things', 'jaz_outside', 'maya.reads', 'tee.on.decks', 'bex.bakes', 'noor.climbs', 'ruby.frames', 'sam.sketches', 'kofi.films', 'isla.swims', 'devi.draws', 'mo.gardens'];

const SAMPLE_JSON = JSON.stringify(
  SAMPLE_HANDLES.map((h, i) => ({ title: '', media_list_data: [], string_list_data: [{ href: `https://www.instagram.com/${h}`, value: h, timestamp: 1700000000 + i * 86400 }] })),
  null,
  2,
);
const SAMPLE_HTML = `<!doctype html><html><body><h1>Following</h1>\n${SAMPLE_HANDLES.map((h) => `<div><a target="_blank" href="https://www.instagram.com/${h}">${h}</a></div>`).join('\n')}\n</body></html>\n`;

const MUTUALS = SAMPLE_HANDLES.slice(0, 8);
const SHARED = [
  { id: 'priya', mutuals: 3, via: ['maya.reads', 'ruby.frames', 'devi.draws'] },
  { id: 'sasha', mutuals: 2, via: ['tee.on.decks', 'lou.makes.things'] },
  { id: 'niamh', mutuals: 2, via: ['kofi.films', 'bex.bakes'] },
  { id: 'kit', mutuals: 1, via: ['noor.climbs'] },
];

export function parseConnections(text: string): string[] {
  const found = new Set<string>();
  try {
    const walk = (node: unknown) => {
      if (Array.isArray(node)) node.forEach(walk);
      else if (node && typeof node === 'object') {
        const o = node as Record<string, unknown>;
        if (Array.isArray(o.string_list_data)) {
          for (const item of o.string_list_data as { value?: string; href?: string }[]) {
            const handle = item.value || item.href?.split('/').filter(Boolean).pop() || (typeof o.title === 'string' ? o.title : '');
            if (handle) found.add(handle);
          }
        } else Object.values(o).forEach(walk);
      }
    };
    walk(JSON.parse(text));
  } catch {
    for (const match of text.matchAll(/instagram\.com\/(?:_u\/)?([A-Za-z0-9._]+)/g)) found.add(match[1]);
  }
  return [...found];
}

const STEPS = ['Reading your file', 'Finding usernames', 'Comparing with members who opted in', 'Building your shared web'];

export function ConnectWebScreen() {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const input = useRef<HTMLInputElement>(null);
  const [consent, setConsent] = useState(false);
  const [processing, setProcessing] = useState<{ fileName: string; count: number } | null>(null);
  const [step, setStep] = useState(0);
  const [error, setError] = useState('');
  const [help, setHelp] = useState(false);
  const [remove, setRemove] = useState(false);
  const done = state.instagram.status === 'done';

  useEffect(() => {
    if (!processing) return;
    if (step >= STEPS.length) {
      actions.setInstagram({ status: 'done', fileName: processing.fileName, accounts: processing.count, at: Date.now() });
      setProcessing(null);
      return;
    }
    const t = window.setTimeout(() => setStep((s) => s + 1), 850);
    return () => window.clearTimeout(t);
  }, [processing, step, actions]);

  const start = (fileName: string, text: string) => {
    const handles = parseConnections(text);
    if (!handles.length) {
      setError('We couldn’t find any usernames in that file. Choose followers_1.json or following.json (or the HTML versions) from your Instagram export.');
      return;
    }
    setError('');
    setStep(0);
    setProcessing({ fileName, count: handles.length });
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    if (/\.zip$/i.test(file.name)) {
      setError('Unzip your download first, then choose followers_1.json or following.json.');
      return;
    }
    if (file.size > 5_000_000) {
      setError('That file is too large for this demo (5 MB max).');
      return;
    }
    start(file.name, await file.text());
  };

  if (processing)
    return (
      <Screen>
        <TopBar title="Connect Your Web" />
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <div className="relative grid size-36 place-items-center">
            {[0, 1, 2].map((i) => (
              <motion.span key={i} className="absolute rounded-full border-2 border-berry/30" initial={{ width: 40, height: 40, opacity: 1 }} animate={{ width: 150, height: 150, opacity: 0 }} transition={{ repeat: Infinity, duration: 2, delay: i * 0.66 }} />
            ))}
            <span className="brand-gradient grid size-16 place-items-center rounded-full text-white">
              <InstagramIcon className="size-7" />
            </span>
          </div>
          <p className="mt-6 font-serif text-[28px] leading-tight">{STEPS[Math.min(step, STEPS.length - 1)]}…</p>
          <p className="mt-1.5 text-[13px] text-mute">
            {step >= 2 ? `Read ${processing.count} accounts from ${processing.fileName}` : processing.fileName}
          </p>
          <div className="mt-5 w-full">
            <ProgressBar value={Math.min(1, (step + 0.6) / STEPS.length)} />
          </div>
          <p className="mt-4 text-[12px] text-mute">Simulation — nothing leaves your device.</p>
        </div>
      </Screen>
    );

  if (done)
    return (
      <Screen>
        <TopBar title="Your web" />
        <Scroll className="px-4 pb-8">
          <div className="flex flex-col items-center pt-2 text-center">
            <SuccessTick size={60} />
            <h1 className="mt-3 font-serif text-[30px] leading-tight">You have 8 mutual Instagram connections.</h1>
            <p className="mt-1.5 text-[12.5px] leading-relaxed text-mute">
              Example result with sample accounts. {state.instagram.fileName} ({state.instagram.accounts ?? 0} account{state.instagram.accounts === 1 ? '' : 's'}) was read on your device, but not matched against real members.
            </p>
          </div>
          <div className="no-scrollbar -mx-4 mt-4 flex gap-3 overflow-x-auto px-4">
            {MUTUALS.map((h) => (
              <div key={h} className="flex w-[70px] shrink-0 flex-col items-center gap-1">
                <Avatar name={h.toUpperCase()} size={54} />
                <span className="w-full truncate text-center text-[10.5px] text-mute">@{h}</span>
              </div>
            ))}
          </div>
          <h2 className="mt-6 mb-2.5 text-[13px] font-bold tracking-[0.08em] text-mute uppercase">People you share connections with</h2>
          <div className="space-y-2.5">
            {SHARED.filter((s) => !state.blocked.some((b) => b.id === s.id)).map((s) => {
              const m = memberById(s.id)!;
              return (
                <button key={s.id} type="button" onClick={() => nav.push({ name: 'member', id: s.id })} className="flex w-full items-center gap-3 rounded-3xl border border-line bg-white p-3 text-left shadow-card">
                  <Avatar src={m.photos[0].src} name={m.name} size={54} />
                  <span className="min-w-0 flex-1">
                    <span className="block font-bold">
                      {m.name}, {m.age}
                    </span>
                    <span className="block truncate text-[12px] text-mute">Via {s.via.map((v) => `@${v}`).join(', ')}</span>
                  </span>
                  <span className="rounded-full bg-blush px-2.5 py-1 text-[11px] font-bold text-berry">
                    {s.mutuals} mutual{s.mutuals > 1 ? 's' : ''}
                  </span>
                </button>
              );
            })}
          </div>
          <p className="mt-4 rounded-2xl bg-peach-soft px-3.5 py-2.5 text-[12px] leading-relaxed text-[#8a2b09]">Only members who also opt in would ever appear here, and no one is told you connected.</p>
          <div className="mt-4 space-y-2">
            <Button full variant="danger" icon={<Trash2 className="size-4" />} onClick={() => setRemove(true)}>
              Delete my Instagram data
            </Button>
          </div>
        </Scroll>
        <Confirm
          open={remove}
          onClose={() => setRemove(false)}
          onConfirm={() => {
            actions.setInstagram({ status: 'none' });
            setConsent(false);
            toast('Instagram data deleted', 'success');
          }}
          title="Delete connection data?"
          body="Your uploaded list and all mutual results will be removed."
          confirmLabel="Delete"
          danger
        />
      </Screen>
    );

  return (
    <Screen>
      <TopBar title="Connect Your Web" subtitle="Optional" />
      <Scroll className="px-5 pb-8">
        <span className="sunset-gradient mt-1 grid size-14 place-items-center rounded-2xl text-white">
          <InstagramIcon className="size-7" />
        </span>
        <h1 className="mt-4 font-serif text-[32px] leading-[1.08]">Find familiar faces and discover shared connections.</h1>

        <div className="mt-4 rounded-3xl border border-line bg-white p-4">
          <p className="flex items-center gap-2 text-[13.5px] font-bold">
            <LockKeyhole className="size-4 text-berry" /> What happens to your file
          </p>
          <ul className="mt-2 space-y-1.5 text-[13px] text-ink-2">
            {['We never ask for your Instagram password.', 'We never log in to or access your account.', 'Only usernames are read, from the file you choose.', 'In this prototype it’s read on your device and never uploaded.', 'Delete the data any time.'].map((t) => (
              <li key={t} className="flex gap-2">
                <Check className="mt-0.5 size-4 shrink-0 text-berry" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <button type="button" onClick={() => setHelp(!help)} aria-expanded={help} className="mt-3 flex w-full items-center justify-between rounded-2xl bg-blush px-4 py-3 text-[13.5px] font-bold text-berry">
          How to get your file
          <ChevronDown className={cx('size-4 transition', help && 'rotate-180')} />
        </button>
        {help && (
          <ol className="mt-2 list-decimal space-y-1.5 rounded-2xl border border-line bg-white py-3 pr-4 pl-8 text-[13px] text-ink-2">
            <li>In Instagram, open your profile, then ☰ and Accounts Center.</li>
            <li>Choose Your information and permissions, then Export your information.</li>
            <li>Create an export for your profile, to your device.</li>
            <li>Customise it: select only “Followers and following”, all time, JSON or HTML.</li>
            <li>Instagram emails you when it’s ready. Unzip it and upload followers_1.json or following.json.</li>
          </ol>
        )}

        <label className="mt-4 flex items-start gap-3 text-[13px] leading-snug text-ink-2">
          <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#a50062]" />
          I want to use this optional feature and understand what is read from my file.
        </label>

        <input
          ref={input}
          type="file"
          accept=".json,.html,.htm,.zip"
          className="hidden"
          onChange={(e) => {
            void onFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <button type="button" disabled={!consent} onClick={() => input.current?.click()} className="mt-3 flex w-full flex-col items-center gap-1.5 rounded-3xl border-2 border-dashed border-berry/35 bg-white px-4 py-6 text-berry disabled:opacity-45">
          <FileUp className="size-7" />
          <span className="text-[14px] font-bold">Upload JSON or HTML file</span>
          <span className="text-[12px] text-mute">followers_1.json or following.html</span>
        </button>
        {error && (
          <p role="alert" className="mt-2 text-[12.5px] font-medium text-ember">
            {error}
          </p>
        )}
        <Button full variant="outline" className="mt-2.5" disabled={!consent} onClick={() => start('sample_followers.json', SAMPLE_JSON)}>
          Try with a sample file
        </Button>
        <div className="mt-3 flex justify-center gap-4 text-[12.5px] font-semibold text-mute">
          <button type="button" className="flex items-center gap-1" onClick={() => downloadText('sample_followers.json', SAMPLE_JSON, 'application/json')}>
            <Download className="size-3.5" /> Sample JSON
          </button>
          <button type="button" className="flex items-center gap-1" onClick={() => downloadText('sample_following.html', SAMPLE_HTML, 'text/html')}>
            <Download className="size-3.5" /> Sample HTML
          </button>
        </div>
      </Scroll>
    </Screen>
  );
}
