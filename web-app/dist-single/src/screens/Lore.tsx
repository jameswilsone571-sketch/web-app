/** LORE: browse, choose, write, edit, favourite, preview. */
import { Eye, Pencil, Plus, Star, Trash2 } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { PromptCard } from '../components/cards';
import { Sheet } from '../components/Sheet';
import { Button, Chip, Segmented, SectionTitle, TextArea } from '../components/ui';
import { PROMPT_CATEGORIES, PROMPTS, promptById } from '../data/prompts';
import { cx } from '../lib/format';
import { useApp } from '../store/app';
import { useNav } from '../store/nav';
import type { LoreAnswer } from '../types';

export function LoreScreen({ target }: { target: 'me' | 'blur' }) {
  const { state, actions, toast } = useApp();
  const nav = useNav();
  const [who, setWho] = useState<'me' | 'blur'>(target);
  const [category, setCategory] = useState('Basics');
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState('');
  const [preview, setPreview] = useState(false);

  const answers: LoreAnswer[] = who === 'me' ? state.me.lore : state.blurMe.lore;
  const save = (lore: LoreAnswer[]) => (who === 'me' ? actions.updateMe({ lore }) : actions.updateBlurMe({ lore }));
  const featured = answers.filter((a) => a.featured !== false);

  const open = (promptId: string) => {
    setDraft(answers.find((a) => a.promptId === promptId)?.answer ?? '');
    setEditing(promptId);
  };
  const submit = () => {
    if (!editing || !draft.trim()) return;
    const exists = answers.some((a) => a.promptId === editing);
    save(exists ? answers.map((a) => (a.promptId === editing ? { ...a, answer: draft.trim() } : a)) : [...answers, { promptId: editing, answer: draft.trim(), featured: featured.length < 3 }]);
    setEditing(null);
    toast('LORE saved', 'success');
  };
  const toggleFeature = (a: LoreAnswer) => {
    const on = a.featured !== false;
    if (!on && featured.length >= 3) {
      toast('Your profile shows up to 3. Unfavourite one first.');
      return;
    }
    save(answers.map((x) => (x.promptId === a.promptId ? { ...x, featured: !on } : x)));
  };

  const prompt = editing ? promptById(editing) : null;
  const list = PROMPTS.filter((p) => p.category === category);

  return (
    <Screen>
      <TopBar
        title="LORE"
        right={
          <button type="button" className="flex items-center gap-1 text-[13px] font-bold text-berry" onClick={() => setPreview(true)}>
            <Eye className="size-4" /> Preview
          </button>
        }
      />
      <Scroll className="px-4 pb-8">
        <h1 className="px-1 font-serif text-[34px] leading-[1.05]">Let your personality do the talking.</h1>
        <div className="mt-4">
          <Segmented value={who} onChange={setWho} options={[{ id: 'me', label: 'Dating profile' }, { id: 'blur', label: 'Behind the Blur' }]} />
        </div>

        <SectionTitle>Your answers · {featured.length}/3 on profile</SectionTitle>
        {answers.length === 0 && <p className="rounded-3xl border border-dashed border-berry/25 bg-white p-5 text-center text-[13.5px] text-mute">Choose a prompt below to write your first one.</p>}
        <div className="space-y-3">
          <AnimatePresence initial={false}>
            {answers.map((a) => (
              <motion.div key={a.promptId} layout initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }}>
                <PromptCard
                  lore={a}
                  footer={
                    <div className="mt-3 flex items-center gap-2 border-t border-line pt-3">
                      <button type="button" aria-pressed={a.featured !== false} onClick={() => toggleFeature(a)} className={cx('flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold', a.featured !== false ? 'bg-peach-soft text-[#a8320b]' : 'bg-[#f5eef0] text-mute')}>
                        <Star className={cx('size-3.5', a.featured !== false && 'fill-current')} /> {a.featured !== false ? 'On profile' : 'Favourite'}
                      </button>
                      <span className="flex-1" />
                      <button type="button" aria-label="Edit answer" onClick={() => open(a.promptId)} className="grid size-9 place-items-center rounded-full bg-blush text-berry">
                        <Pencil className="size-4" />
                      </button>
                      <button
                        type="button"
                        aria-label="Remove answer"
                        onClick={() => {
                          save(answers.filter((x) => x.promptId !== a.promptId));
                          toast('Removed');
                        }}
                        className="grid size-9 place-items-center rounded-full bg-blush text-ember"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    </div>
                  }
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <SectionTitle>Browse prompts</SectionTitle>
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-3">
          {PROMPT_CATEGORIES.map((c) => (
            <Chip key={c} selected={c === category} onClick={() => setCategory(c)} className="shrink-0">
              {c}
            </Chip>
          ))}
        </div>
        <div className="divide-y divide-line overflow-hidden rounded-3xl border border-line bg-white">
          {list.map((p) => {
            const used = answers.some((a) => a.promptId === p.id);
            return (
              <button key={p.id} type="button" onClick={() => open(p.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
                <span className="flex-1 font-serif text-[19px] leading-snug">{p.text}</span>
                <span className={cx('grid size-8 shrink-0 place-items-center rounded-full', used ? 'bg-peach-soft text-[#a8320b]' : 'bg-blush text-berry')}>{used ? <Pencil className="size-3.5" /> : <Plus className="size-4" />}</span>
              </button>
            );
          })}
        </div>
        {who === 'blur' && (
          <Button variant="outline" full className="mt-4" onClick={() => nav.push({ name: 'personalityPreview' })}>
            Preview my Behind the Blur card
          </Button>
        )}
      </Scroll>

      <Sheet
        open={!!editing}
        onClose={() => setEditing(null)}
        title={answers.some((a) => a.promptId === editing) ? 'Edit your answer' : 'Write your answer'}
        footer={
          <Button full disabled={!draft.trim()} onClick={submit}>
            Save to {who === 'me' ? 'profile' : 'Behind the Blur'}
          </Button>
        }
      >
        {prompt && (
          <>
            <p className="font-serif text-[24px] leading-snug text-berry">{prompt.text}</p>
            <div className="mt-3">
              <TextArea aria-label={prompt.text} placeholder={prompt.placeholder} value={draft} maxLength={150} onChange={(e) => setDraft(e.target.value)} />
            </div>
          </>
        )}
      </Sheet>

      <Sheet open={preview} onClose={() => setPreview(false)} title="As others see it">
        <div className={cx('space-y-3', who === 'blur' && 'blur-bg -mx-2 rounded-3xl p-3 text-white')}>
          {featured.map((a) => (
            <PromptCard key={a.promptId} lore={a} tone={who === 'blur' ? 'dark' : 'light'} />
          ))}
          {!featured.length && <p className="py-4 text-center text-[13px] opacity-70">Favourite up to three answers to show them.</p>}
        </div>
      </Sheet>
    </Screen>
  );
}
