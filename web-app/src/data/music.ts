import type { Track } from '../types';

// Fictional artists and tracks. Previews are synthesised in the browser.
export const TRACKS: Track[] = [
  { id: 't-velvet', title: 'Velvet Hour', artist: 'Marlowe', genre: 'Dream pop', art: { from: '#a50062', to: '#ff9b56', accent: '#ffcc99', style: 'sun' }, synth: { bpm: 86, wave: 'triangle', beat: false, chords: [[57, 60, 64, 71], [53, 57, 60, 64], [60, 64, 67, 71], [55, 59, 62, 69]] } },
  { id: 't-golden', title: 'Golden Thread', artist: 'Sunday Saints', genre: 'Indie soul', art: { from: '#d62900', to: '#ffcc99', accent: '#fff1e6', style: 'orbit' }, synth: { bpm: 94, wave: 'triangle', beat: true, chords: [[62, 66, 69, 73], [59, 62, 66, 69], [55, 59, 62, 66], [57, 61, 64, 67]] } },
  { id: 't-static', title: 'Static Bloom', artist: 'KAIA', genre: 'Alt R&B', art: { from: '#35092a', to: '#d461a6', accent: '#ff9b56', style: 'waves' }, synth: { bpm: 78, wave: 'sine', beat: true, chords: [[52, 55, 59, 62], [48, 52, 55, 59], [50, 53, 57, 60], [47, 50, 54, 57]] } },
  { id: 't-northern', title: 'Northern Glow', artist: 'The Paper Lanterns', genre: 'Indie', art: { from: '#23141c', to: '#c4155a', accent: '#ffcc99', style: 'blocks' }, synth: { bpm: 108, wave: 'triangle', beat: true, chords: [[55, 59, 62, 66], [52, 55, 59, 64], [60, 64, 67, 71], [62, 66, 69, 74]] } },
  { id: 't-honey', title: 'Honey, Stay', artist: 'Juno Park', genre: 'Bedroom pop', art: { from: '#ff9b56', to: '#d461a6', accent: '#ffffff', style: 'sun' }, synth: { bpm: 90, wave: 'sine', beat: false, chords: [[60, 64, 67, 71], [57, 60, 64, 67], [62, 65, 69, 72], [55, 59, 62, 65]] } },
  { id: 't-after', title: 'Afterlight', artist: 'Dusk Choir', genre: 'Electronic', art: { from: '#180810', to: '#a50062', accent: '#d461a6', style: 'orbit' }, synth: { bpm: 116, wave: 'sawtooth', beat: true, chords: [[49, 52, 56, 59], [45, 49, 52, 56], [52, 56, 59, 63], [47, 51, 54, 58]] } },
  { id: 't-salt', title: 'Salt & Sugar', artist: 'Mira Vale', genre: 'Pop', art: { from: '#d461a6', to: '#fcedf1', accent: '#a50062', style: 'waves' }, synth: { bpm: 112, wave: 'triangle', beat: true, chords: [[64, 68, 71, 75], [61, 64, 68, 71], [57, 61, 64, 68], [59, 63, 66, 69]] } },
  { id: 't-tide', title: 'Slow Tide', artist: 'Coastline Club', genre: 'Ambient', art: { from: '#7a0048', to: '#ffcc99', accent: '#fff1e6', style: 'waves' }, synth: { bpm: 70, wave: 'sine', beat: false, chords: [[50, 57, 62, 66], [47, 54, 59, 62], [43, 50, 55, 59], [45, 52, 57, 61]] } },
  { id: 't-cherry', title: 'Cherry Season', artist: 'Neon Orchard', genre: 'Synth pop', art: { from: '#d62900', to: '#d461a6', accent: '#ffcc99', style: 'blocks' }, synth: { bpm: 104, wave: 'sawtooth', beat: true, chords: [[58, 62, 65, 69], [55, 58, 62, 65], [63, 67, 70, 74], [60, 64, 67, 70]] } },
  { id: 't-paper', title: 'Paper Hearts Club', artist: 'Lou Reyes', genre: 'Folk', art: { from: '#c4155a', to: '#ff9b56', accent: '#fff1e6', style: 'sun' }, synth: { bpm: 96, wave: 'triangle', beat: false, chords: [[55, 59, 62, 67], [60, 64, 67, 72], [57, 60, 64, 69], [62, 66, 69, 74]] } },
];

export const trackById = (id: string): Track => TRACKS.find((t) => t.id === id) ?? TRACKS[0];

export const PLAYLISTS = ['Slow Sunday mornings', 'Getting ready chaos', 'Walking home at golden hour', 'Sapphic yearning, vol. 4', 'Kitchen disco'];
