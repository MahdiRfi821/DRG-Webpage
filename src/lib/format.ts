import type { NewsItem } from '../types/content';

const categoryLabels: Record<NewsItem['category'], string> = {
  paper: 'Paper',
  report: 'Report',
  conference: 'Conference',
  talk: 'Talk',
  course: 'Course',
  appointment: 'Appointment',
  award: 'Award',
  other: 'News',
};

export function categoryLabel(category: NewsItem['category']): string {
  return categoryLabels[category];
}

/** "2016-08" -> "August 2016"; "2016" -> "2016"; "2016-08-14" -> "14 August 2016". */
export function formatDate(iso: string, displayDate?: string): string {
  if (displayDate) return displayDate;
  const [y, m, d] = iso.split('-').map(Number);
  if (!m) return String(y);
  const month = new Date(Date.UTC(y, m - 1, 1)).toLocaleString('en-GB', { month: 'long', timeZone: 'UTC' });
  return d ? `${d} ${month} ${y}` : `${month} ${y}`;
}

export const publicationTypeLabels: Record<string, string> = {
  journal: 'Journal article',
  conference: 'Conference paper',
  report: 'Report',
  book: 'Book',
  chapter: 'Book chapter',
  thesis: 'Thesis',
  preprint: 'Preprint',
  other: 'Other',
};

export function initials(name: string): string {
  const parts = name
    .replace(/[(),.]/g, ' ')
    .split(/\s+/)
    .filter((w) => /^[A-Za-zÀ-ÿ]/.test(w));
  if (parts.length === 0) return '';
  const first = parts[0][0];
  const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
  return (first + last).toUpperCase();
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * Light inline markup for content strings, safe to render with set:html.
 *  - Ordinals such as 8th, 1st, 22nd, 3rd become superscripts automatically.
 *  - ^text^ forces a superscript (e.g. "10^th^" or "m^2^"); ~text~ gives a subscript.
 * Everything else is escaped, so no other HTML can get through.
 */
export function rich(text: string): string {
  return escapeHtml(text)
    .replace(/\^([^^\s][^^]*?)\^/g, '<sup>$1</sup>')
    .replace(/~([^~\s][^~]*?)~/g, '<sub>$1</sub>')
    .replace(/(?<![\w.^>])(\d+)(st|nd|rd|th)\b(?![^<]*<\/sup>)/g, '$1<sup>$2</sup>');
}
