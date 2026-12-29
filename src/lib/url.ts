/** Prefix an internal path with the configured base ("/" or "/~name/"). */
export function withBase(path = '/'): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  if (path.startsWith('#')) return `${base}/${path}`;
  if (/^[a-z][a-z0-9+.-]*:/i.test(path)) return path;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
}

export function isExternal(url: string): boolean {
  return /^https?:\/\//i.test(url);
}

/**
 * Turn a link from a content file into a final href.
 * https:// and mailto: links are left alone; "/files/x.pdf" gets the base path.
 */
export function resolveHref(url: string): string {
  return /^(https?:|mailto:)/i.test(url) ? url : withBase(url);
}

/** Attributes for links that leave the site. */
export function externalAttrs(url: string): Record<string, string> {
  return isExternal(url) ? { target: '_blank', rel: 'noopener' } : {};
}
