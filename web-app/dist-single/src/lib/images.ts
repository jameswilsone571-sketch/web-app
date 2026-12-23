const modules = import.meta.glob<string>('../assets/photos/*.webp', { eager: true, query: '?url', import: 'default' });

const byKey: Record<string, string> = {};
for (const [path, url] of Object.entries(modules)) {
  const key = path.split('/').pop()!.replace('.webp', '');
  byKey[key] = url;
}

/** Resolve an asset key (or pass through a data/blob URL from uploads). */
export function img(src: string | undefined): string {
  if (!src) return '';
  if (src.startsWith('data:') || src.startsWith('blob:') || src.startsWith('http')) return src;
  return byKey[src] ?? '';
}
