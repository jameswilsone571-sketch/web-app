import type { DatingProfile } from '../types';

export function completion(me: DatingProfile, verified: boolean) {
  const items = [
    { label: 'Add at least 3 photos', done: me.photos.length >= 3, weight: 20 },
    { label: 'Write a bio', done: me.bio.trim().length > 10, weight: 15 },
    { label: 'Say what you’re looking for', done: me.intentions.length > 0, weight: 10 },
    { label: 'Pick 3+ interests', done: me.interests.length >= 3, weight: 10 },
    { label: 'Add identity details', done: me.gender.length + me.sexuality.length > 0, weight: 10 },
    { label: 'Answer a LORE prompt', done: me.lore.length > 0, weight: 15 },
    { label: 'Add your On Repeat', done: !!me.music.favouriteSong, weight: 5 },
    { label: 'Choose your values', done: me.values.length > 0, weight: 5 },
    { label: 'Verify your photos', done: verified, weight: 10 },
  ];
  return {
    percent: items.reduce((s, i) => s + (i.done ? i.weight : 0), 0),
    missing: items.filter((i) => !i.done).map((i) => i.label),
  };
}
