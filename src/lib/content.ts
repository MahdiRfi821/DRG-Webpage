import siteJson from '../content/site.json';
import profileJson from '../content/profile.json';
import researchJson from '../content/research.json';
import newsJson from '../content/news.json';
import publicationsJson from '../content/publications.json';
import selectedJson from '../content/selected-publications.json';
import coursesJson from '../content/courses.json';
import assistantsJson from '../content/teaching-assistants.json';
import peopleJson from '../content/people.json';
import {
  SiteSchema,
  ProfileSchema,
  ResearchSchema,
  NewsSchema,
  PublicationsSchema,
  SelectedPublicationsSchema,
  CoursesSchema,
  TeachingAssistantsSchema,
  PeopleSchema,
  type NewsItem,
  type Publication,
  type Course,
  type Person,
  type PersonCategory,
  type ResearchProject,
  type ImageRef,
} from '../types/content';

/** Parse with a readable error that names the file at fault. */
function load<T>(file: string, parse: () => T): T {
  try {
    return parse();
  } catch (error) {
    throw new Error(`Invalid content in src/content/${file}\n${String(error)}`);
  }
}

function assertUnique(file: string, ids: string[]) {
  const seen = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) throw new Error(`${file}: duplicate id "${id}". Every id must be unique within the file.`);
    seen.add(id);
  }
}

function assertKnown(file: string, owner: string, field: string, ids: string[], known: Set<string>, target: string) {
  for (const id of ids) {
    if (!known.has(id)) throw new Error(`${file}: "${owner}" lists ${field} "${id}", which is not in ${target}`);
  }
}

export const site = load('site.json', () => SiteSchema.parse(siteJson));
export const profile = load('profile.json', () => ProfileSchema.parse(profileJson));
export const research = load('research.json', () => ResearchSchema.parse(researchJson));
const newsData = load('news.json', () => NewsSchema.parse(newsJson));
const publicationsData = load('publications.json', () => PublicationsSchema.parse(publicationsJson));
const selectedData = load('selected-publications.json', () => SelectedPublicationsSchema.parse(selectedJson));
const coursesData = load('courses.json', () => CoursesSchema.parse(coursesJson));
const assistantsData = load('teaching-assistants.json', () => TeachingAssistantsSchema.parse(assistantsJson));
const peopleData = load('people.json', () => PeopleSchema.parse(peopleJson));

/* ---------- cross-file validation ---------- */

assertUnique('news.json', newsData.items.map((i) => i.id));
assertUnique('publications.json', publicationsData.items.map((i) => i.id));
assertUnique('courses.json', coursesData.courses.map((i) => i.id));
assertUnique('teaching-assistants.json', assistantsData.assistants.map((i) => i.id));
assertUnique('people.json', peopleData.people.map((i) => i.id));
assertUnique('research.json', research.projects.map((i) => i.id));

const publicationIds = new Set(publicationsData.items.map((p) => p.id));
const newsIds = new Set(newsData.items.map((n) => n.id));
const courseIds = new Set(coursesData.courses.map((c) => c.id));

for (const item of newsData.items) {
  if (item.relatedPublication) assertKnown('news.json', item.id, 'relatedPublication', [item.relatedPublication], publicationIds, 'publications.json');
}
assertKnown('selected-publications.json', 'ids', 'id', selectedData.ids, publicationIds, 'publications.json');
for (const a of assistantsData.assistants) {
  assertKnown('teaching-assistants.json', a.id, 'courseId', a.assignments.map((x) => x.courseId), courseIds, 'courses.json');
}
for (const slide of research.featured.slides) {
  if (slide.project) assertKnown('research.json', 'featured slide', 'project', [slide.project], new Set(research.projects.map((r) => r.id)), 'research.json "projects"');
}
for (const p of peopleData.people) assertKnown('people.json', p.id, 'publication', p.publications, publicationIds, 'publications.json');
for (const r of research.projects) {
  assertKnown('research.json', r.id, 'publication', r.publications, publicationIds, 'publications.json');
  assertKnown('research.json', r.id, 'relatedNews', r.relatedNews, newsIds, 'news.json');
}

/* ---------- publications ---------- */

/** The complete database, newest first, then alphabetical. */
export const allPublications: Publication[] = [...publicationsData.items].sort(
  (a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title),
);

export function findPublication(id: string): Publication | undefined {
  return publicationsData.items.find((p) => p.id === id);
}

/** Publications chosen for the homepage, in the order listed in selected-publications.json. */
export function selectedPublications(limit = site.homepage.publicationsLimit): Publication[] {
  return selectedData.ids
    .map((id) => findPublication(id))
    .filter((p): p is Publication => !!p)
    .slice(0, limit);
}

export function doiUrl(doi: string): string {
  return `https://doi.org/${doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '')}`;
}

/** The best single link for a publication's title. */
export function publicationLink(p: Publication): string | undefined {
  return p.url ?? (p.doi ? doiUrl(p.doi) : undefined);
}

/* ---------- news ---------- */

/** Newest first. Partial dates sort as the start of their period. */
export function latestNews(limit = site.homepage.newsLimit): NewsItem[] {
  return [...newsData.items].sort((a, b) => b.date.localeCompare(a.date)).slice(0, limit);
}

export function findNews(id: string): NewsItem | undefined {
  return newsData.items.find((n) => n.id === id);
}

/* ---------- profile: highlights and timelines (derived, never duplicated) ---------- */

export function formatPeriod(start: string, end: string): string {
  return start === end ? start : `${start}–${end}`;
}

export interface Highlight {
  label: string;
  period: string;
  organization: string;
  url?: string;
  note?: string;
  order: number;
}

export function highlights(): Highlight[] {
  const fromPositions = profile.positions.flatMap((p) =>
    p.highlight
      ? [{ label: p.highlight.label ?? p.title, period: formatPeriod(p.start, p.end), organization: p.organization.name, url: p.organization.url, note: p.highlight.note, order: p.highlight.order }]
      : [],
  );
  const fromEducation = profile.education.flatMap((e) =>
    e.highlight
      ? [{ label: e.highlight.label ?? e.degree, period: formatPeriod(e.start, e.end), organization: e.organization.name, url: e.organization.url, note: e.highlight.note, order: e.highlight.order }]
      : [],
  );
  return [...fromPositions, ...fromEducation].sort((a, b) => a.order - b.order);
}

export interface TimelineEntry {
  title: string;
  period: string;
  organization: string;
  url?: string;
  thesisTitle?: string;
  advisor?: string;
  details?: string[];
}

const yearOf = (v: string) => (v === 'present' ? 9999 : Number(v));
/** Most recent first: by end year, then start year. */
const byRecency = (a: { start: string; end: string }, b: { start: string; end: string }) =>
  yearOf(b.end) - yearOf(a.end) || yearOf(b.start) - yearOf(a.start);

export function educationTimeline(): TimelineEntry[] {
  return [...profile.education].sort(byRecency).map((e) => ({
    title: e.degree,
    period: formatPeriod(e.start, e.end),
    organization: e.organization.name,
    url: e.organization.url,
    thesisTitle: e.thesisTitle,
    advisor: e.advisor,
    details: e.details,
  }));
}

export function positionTimeline(category: 'appointment' | 'administrative'): TimelineEntry[] {
  return profile.positions
    .filter((p) => p.category === category)
    .sort(byRecency)
    .map((p) => ({
      title: p.title,
      period: formatPeriod(p.start, p.end),
      organization: p.organization.name,
      url: p.organization.url,
      details: p.details,
    }));
}

/* ---------- research ---------- */

export function projectHref(p: ResearchProject): string | undefined {
  if (p.detailPage) return `/research/${p.id}/`;
  return p.url;
}

/* ---------- teaching ---------- */

const termRank = (t: string) => {
  const [season, year] = t.split(' ');
  return Number(year) * 3 + ({ Spring: 0, Summer: 1, Fall: 2 } as Record<string, number>)[season];
};

export function sortTerms(terms: string[]): string[] {
  return [...terms].sort((a, b) => termRank(a) - termRank(b));
}

export function coursesByLevel(level: Course['level']): Course[] {
  return coursesData.courses
    .filter((c) => c.level === level)
    .map((c) => ({ ...c, terms: sortTerms(c.terms) }));
}

export const allCourses: Course[] = coursesData.courses;

export function findCourse(id: string): Course | undefined {
  return coursesData.courses.find((c) => c.id === id);
}

export const teachingAssistants = assistantsData.assistants;

/* ---------- people ---------- */

export const personCategories: { id: PersonCategory; title: string; label: string }[] = [
  { id: 'postdoc', title: 'Postdoctoral researchers', label: 'Postdoctoral researcher' },
  { id: 'phd', title: 'Ph.D. students', label: 'Ph.D. student' },
  { id: 'msc', title: 'M.Sc. students', label: 'M.Sc. student' },
  { id: 'undergraduate', title: 'Undergraduate students', label: 'Undergraduate student' },
];

export function peopleIn(category: PersonCategory): Person[] {
  return sortedNewestFirst(peopleData.people.filter((p) => p.category === category));
}

/* ---------- featured research carousel ---------- */

export interface ResolvedSlide {
  title: string;
  description?: string;
  image?: ImageRef;
  href?: string;
}

export function featuredSlides(): ResolvedSlide[] {
  return research.featured.slides.map((slide) => {
    const project = slide.project ? research.projects.find((p) => p.id === slide.project) : undefined;
    return {
      title: slide.title ?? project?.title ?? '',
      description: slide.description ?? project?.summary,
      image: slide.image ?? project?.image,
      href: slide.href ?? (project ? projectHref(project) ?? `/research/#${project.id}` : undefined),
    };
  });
}

/* ---------- people: sorting key ---------- */

/** Normalises "2023", "2023-09" or "2023-09-15" to a sortable "20230915"; people without a date return "". */
export function startKey(p: Person): string {
  if (!p.startDate) return '';
  const [y, m = '01', d = '01'] = p.startDate.split('-');
  return `${y}${m}${d}`;
}

/** Newest first; people without a start date come last. Ties keep the order in people.json. */
export function sortedNewestFirst(list: Person[]): Person[] {
  return list
    .map((p, i) => ({ p, i }))
    .sort((a, b) => {
      const ka = startKey(a.p);
      const kb = startKey(b.p);
      if (!ka && !kb) return a.i - b.i;
      if (!ka) return 1;
      if (!kb) return -1;
      return kb.localeCompare(ka) || a.i - b.i;
    })
    .map((x) => x.p);
}
