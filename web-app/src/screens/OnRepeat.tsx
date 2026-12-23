import { useState } from 'react';
import { Screen, Scroll, TopBar } from '../components/Layout';
import { TrackCard, TrackRow } from '../components/cards';
import { Sheet } from '../components/Sheet';
import { Button, Field, SectionTitle, SelectInput, TextInput, ToggleRow } from '../components/ui';
import { PLAYLISTS, TRACKS, trackById } from '../data/music';
import { cx } from '../lib/format';
import { useApp } from '../store/app';

export function OnRepeatScreen() {
  const { state, actions, toast } = useApp();
  const music = state.me.music;
  const [picking, setPicking] = useState<'favouriteSong' | 'moodSong' | null>(null);
  const set = (patch: Partial<typeof music>) => actions.updateMe({ music: { ...music, ...patch } });

  return (
    <Screen>
      <TopBar title="On Repeat" />
      <Scroll className="px-5 pb-8">
        <h1 className="font-serif text-[38px] leading-none">On Repeat</h1>
        <p className="mt-2 text-[14px] text-mute">Currently playing in my world.</p>
        <div className="mt-5 grid grid-cols-2 gap-4">
          {music.favouriteSong ? <TrackCard track={trackById(music.favouriteSong)} label="Favourite song" /> : null}
          {music.moodSong ? <TrackCard track={trackById(music.moodSong)} label="Current mood" /> : null}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button size="sm" variant="secondary" onClick={() => setPicking('favouriteSong')}>
            {music.favouriteSong ? 'Change favourite' : 'Pick favourite'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => setPicking('moodSong')}>
            {music.moodSong ? 'Change mood' : 'Pick mood song'}
          </Button>
        </div>

        <SectionTitle>The rest of it</SectionTitle>
        <div className="space-y-4">
          <Field label="Favourite artist">
            <TextInput value={music.favouriteArtist} placeholder="Who do you always go back to?" onChange={(e) => set({ favouriteArtist: e.target.value })} />
          </Field>
          <Field label="Current music obsession">
            <TextInput value={music.obsession} placeholder="e.g. 90s trip-hop" onChange={(e) => set({ obsession: e.target.value })} />
          </Field>
          <Field label="Playlist">
            <SelectInput label="Playlist" placeholder="Choose a playlist" value={music.playlist} options={PLAYLISTS} onChange={(playlist) => set({ playlist })} />
          </Field>
          <div className="rounded-3xl border border-line bg-white px-4">
            <ToggleRow label="Show On Repeat on my profile" checked={music.showOnProfile} onChange={(showOnProfile) => set({ showOnProfile })} />
          </div>
          <Button
            full
            onClick={() => {
              toast(music.showOnProfile ? 'On Repeat added to your profile' : 'Saved (hidden from your profile)', 'success');
            }}
          >
            Save to profile
          </Button>
          <p className="text-center text-[11px] text-mute">Fictional tracks with synthesised previews — no Spotify or licensed audio in this prototype.</p>
        </div>
      </Scroll>
      <Sheet open={!!picking} onClose={() => setPicking(null)} title={picking === 'moodSong' ? 'Current mood song' : 'Favourite song'}>
        <div className="space-y-2">
          {TRACKS.map((t) => (
            <TrackRow
              key={t.id}
              trackId={t.id}
              right={
                <button
                  type="button"
                  onClick={() => {
                    if (picking) set({ [picking]: t.id });
                    setPicking(null);
                  }}
                  className={cx('shrink-0 rounded-full px-3 py-1.5 text-[12px] font-bold', picking && music[picking] === t.id ? 'bg-berry text-white' : 'bg-blush text-berry')}
                >
                  {picking && music[picking] === t.id ? 'Chosen' : 'Choose'}
                </button>
              }
            />
          ))}
        </div>
      </Sheet>
    </Screen>
  );
}
