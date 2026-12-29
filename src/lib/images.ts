import type { ImageMetadata } from 'astro';

/**
 * Every image in src/assets/images is registered here at build time.
 * Content files refer to images by path relative to that folder, with or
 * without an extension ("profile/kiarash-dolatshahi"). If the file does not
 * exist, getImage() returns undefined and the layout shows a placeholder.
 */
const modules = import.meta.glob<{ default: ImageMetadata }>(
  '/src/assets/images/**/*.{webp,avif,jpg,jpeg,png,svg}',
  { eager: true },
);

const registry = new Map<string, ImageMetadata>();
for (const [path, mod] of Object.entries(modules)) {
  registry.set(path.replace('/src/assets/images/', ''), mod.default);
}

export function findImage(ref: string | undefined): ImageMetadata | undefined {
  if (!ref) return undefined;
  const exact = registry.get(ref);
  if (exact) return exact;
  const stem = ref.replace(/\.[a-z]+$/i, '');
  for (const [key, meta] of registry) {
    if (key.replace(/\.[a-z]+$/i, '') === stem) return meta;
  }
  return undefined;
}

export function isSvg(meta: ImageMetadata): boolean {
  return meta.format === 'svg';
}
