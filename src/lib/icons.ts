import { siAcademia, siGithub, siGooglescholar, siLinkedin, siOrcid, siResearchgate } from 'simple-icons';
import type { ProfileLink } from '../types/content';

/** Icon paths come from the Simple Icons set (24×24 viewBox). */
const platforms: Record<string, { label: string; path: string }> = {
  linkedin: { label: 'LinkedIn', path: siLinkedin.path },
  researchgate: { label: 'ResearchGate', path: siResearchgate.path },
  'google-scholar': { label: 'Google Scholar', path: siGooglescholar.path },
  orcid: { label: 'ORCID', path: siOrcid.path },
  github: { label: 'GitHub', path: siGithub.path },
  academia: { label: 'Academia.edu', path: siAcademia.path },
  scopus: { label: 'Scopus', path: '' },
  other: { label: 'Profile', path: '' },
};

/** A neutral "link" glyph for platforms without a brand icon. */
const genericPath =
  'M10.6 13.4a1 1 0 0 1 0-1.4l3.5-3.5a3 3 0 0 1 4.2 4.2l-2 2-1.4-1.4 2-2a1 1 0 0 0-1.4-1.4L12 13.4a1 1 0 0 1-1.4 0Zm2.8-2.8a1 1 0 0 1 0 1.4L9.9 15.5a3 3 0 1 1-4.2-4.2l2-2 1.4 1.4-2 2a1 1 0 1 0 1.4 1.4L12 10.6a1 1 0 0 1 1.4 0Z';

export interface ResolvedProfileLink {
  label: string;
  url: string;
  path: string;
  host: string;
}

export function resolveProfileLinks(links: ProfileLink[]): ResolvedProfileLink[] {
  return links.map((l) => {
    const meta = platforms[l.platform];
    return {
      label: l.label ?? meta.label,
      url: l.url,
      path: meta.path || genericPath,
      host: new URL(l.url).hostname.replace(/^www\./, ''),
    };
  });
}
