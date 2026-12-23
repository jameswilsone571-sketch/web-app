/**
 * Tiny WebAudio synth for On Repeat previews, so the prototype can "play"
 * fictional tracks without Spotify or any licensed audio.
 */
import { useSyncExternalStore } from 'react';
import type { Track } from '../types';

export const PREVIEW_SECONDS = 30;

interface Playback {
  id: string | null;
  startedAt: number;
}

let playback: Playback = { id: null, startedAt: 0 };
const listeners = new Set<() => void>();
let ctx: AudioContext | null = null;
let out: GainNode | null = null;
let timer: number | undefined;
let stopTimer: number | undefined;

const emit = () => listeners.forEach((l) => l());
const freq = (midi: number) => 440 * 2 ** ((midi - 69) / 12);

function tone(at: number, f: number, len: number, gain: number, type: OscillatorType) {
  if (!ctx || !out) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(gain, at + Math.min(0.18, len / 3));
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len + 0.05);
}

function kick(at: number) {
  if (!ctx || !out) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(120, at);
  o.frequency.exponentialRampToValueAtTime(45, at + 0.14);
  g.gain.setValueAtTime(0.22, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + 0.22);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + 0.25);
}

export function stopAudio() {
  window.clearInterval(timer);
  window.clearTimeout(stopTimer);
  if (ctx) {
    void ctx.close().catch(() => {});
    ctx = null;
    out = null;
  }
  if (playback.id) {
    playback = { id: null, startedAt: 0 };
    emit();
  }
}

export function playTrack(track: Track) {
  stopAudio();
  playback = { id: track.id, startedAt: Date.now() };
  emit();
  stopTimer = window.setTimeout(stopAudio, PREVIEW_SECONDS * 1000);
  try {
    ctx = new AudioContext();
  } catch {
    return; // visual-only playback if audio is unavailable
  }
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 2300;
  out = ctx.createGain();
  out.gain.value = 0.7;
  out.connect(filter).connect(ctx.destination);

  const { bpm, chords, wave, beat } = track.synth;
  const spb = 60 / bpm;
  let step = 0; // eighth notes
  let nextAt = ctx.currentTime + 0.08;
  const schedule = () => {
    if (!ctx) return;
    while (nextAt < ctx.currentTime + 0.6) {
      const bar = Math.floor(step / 8);
      const chord = chords[bar % chords.length];
      const eighth = step % 8;
      if (eighth === 0) {
        chord.forEach((n) => tone(nextAt, freq(n), spb * 4.2, wave === 'sawtooth' ? 0.018 : 0.035, wave));
        tone(nextAt, freq(chord[0] - 12), spb * 3.6, 0.09, 'sine');
      }
      const arp = chord[[0, 2, 1, 3, 2, 3, 1, 2][eighth] % chord.length] + 12;
      tone(nextAt, freq(arp), spb * 0.55, 0.035, 'sine');
      if (beat && eighth % 4 === 0) kick(nextAt);
      if (beat && eighth % 2 === 1) tone(nextAt, 7000, 0.04, 0.006, 'square');
      nextAt += spb / 2;
      step++;
    }
  };
  schedule();
  timer = window.setInterval(schedule, 150);
}

export function toggleTrack(track: Track) {
  if (playback.id === track.id) stopAudio();
  else playTrack(track);
}

const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const usePlayback = () => useSyncExternalStore(subscribe, () => playback);

/** Read a short line aloud with the browser's speech engine (voice intros). */
export function speak(text: string, onDone: () => void): () => void {
  let done = false;
  const finish = () => {
    if (!done) {
      done = true;
      onDone();
    }
  };
  const fallback = window.setTimeout(finish, Math.max(4000, text.length * 85));
  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'en-GB';
    const voice = synth.getVoices().find((v) => v.lang === 'en-GB' && /female|serena|kate|martha|sonia|libby/i.test(v.name)) ?? synth.getVoices().find((v) => v.lang === 'en-GB');
    if (voice) u.voice = voice;
    u.rate = 0.97;
    u.onend = () => {
      window.clearTimeout(fallback);
      finish();
    };
    synth.speak(u);
  } catch {
    /* fallback timer handles it */
  }
  return () => {
    window.clearTimeout(fallback);
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
    done = true;
  };
}
