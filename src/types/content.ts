/**
 * Content schemas. Every JSON file in src/content is validated against these
 * at build time, so a typo or a missing required field fails the build with
 * a readable message instead of silently breaking the page.
 */
import { z } from 'zod';

/* ---------- shared pieces ---------- */

/** Image path relative to src/assets/images, with or without extension. */
const imagePath = z.string().min(1);

export const ImageRefSchema = z.object({
  src: imagePath,
  alt: z.string().min(1),
  /** Optional caption shown under the image (news items). */
  caption: z.string().optional(),
  /** CSS object-position, e.g. "50% 30%". Controls the crop focal point. */
  focal: z.string().optional(),
});

/** An external URL, a mailto: link, or a site-relative path such as "/files/teaching/notes.pdf". */
export const HrefSchema = z
  .string()
  .regex(/^(https?:\/\/|mailto:|\/)/, 'must start with https://, http://, mailto: or / (for files in public/)');

export const LinkSchema = z.object({
  label: z.string().min(1),
  url: HrefSchema,
});

export const OrganizationSchema = z.object({
  name: z.string().min(1),
  url: z.url().optional(),
});

/* ---------- site.json ---------- */

export const NavItemSchema = z.object({
  label: z.string().min(1),
  /** Site path of the page, e.g. "/research/". The base path is added automatically. */
  href: z.string().startsWith('/'),
});

export const PageMetaSchema = z.object({
  /** Page heading and the first part of the browser title. */
  title: z.string(),
  /** Meta description (search results, link previews). */
  description: z.string(),
  /** Short introductory sentence under the heading. */
  lede: z.string().optional(),
});

export const SiteSchema = z.object({
  title: z.string(),
  description: z.string(),
  language: z.string().default('en'),
  /** Optional hint shown nowhere; used for og:locale. */
  locale: z.string().default('en_US'),
  navigation: z.array(NavItemSchema).min(1),
  banner: ImageRefSchema,
  logo: z.object({
    src: imagePath,
    alt: z.string(),
    url: z.url().optional(),
  }),
  homepage: z.object({
    newsLimit: z.number().int().positive().default(5),
    publicationsLimit: z.number().int().positive().default(5),
  }),
  pages: z.object({
    about: PageMetaSchema,
    research: PageMetaSchema,
    publications: PageMetaSchema,
    teaching: PageMetaSchema,
    people: PageMetaSchema,
  }),
  copyrightHolder: z.string(),
});

/* ---------- profile.json ---------- */

const Highlight = z.object({
  /** Position on the homepage. Entries without this field are not shown there. */
  order: z.number(),
  /** Text shown instead of the entry's own title. */
  label: z.string().optional(),
  note: z.string().optional(),
});

/** Optional extra facts shown under an entry, e.g. "Graduated with distinction". */
const Details = z.array(z.string()).default([]);

export const ProfilePlatformSchema = z.enum([
  'linkedin',
  'researchgate',
  'google-scholar',
  'orcid',
  'scopus',
  'github',
  'academia',
  'other',
]);

export const ProfileLinkSchema = z.object({
  platform: ProfilePlatformSchema,
  /** Shown in tooltips and to screen readers. Defaults to the platform name; required for "other". */
  label: z.string().optional(),
  url: z.url(),
});

export const PositionSchema = z.object({
  title: z.string(),
  /** "appointment" = academic appointment; "administrative" = administrative responsibility. */
  category: z.enum(['appointment', 'administrative']).default('appointment'),
  organization: OrganizationSchema,
  start: z.string(),
  end: z.string(),
  details: Details,
  highlight: Highlight.optional(),
});

export const EducationSchema = z.object({
  degree: z.string(),
  organization: OrganizationSchema,
  start: z.string(),
  end: z.string(),
  thesisTitle: z.string().optional(),
  advisor: z.string().optional(),
  /** Any further lines to show under the entry. */
  details: Details,
  highlight: Highlight.optional(),
});

export const AwardSchema = z.object({
  title: z.string(),
  year: z.string(),
  detail: z.string().optional(),
});

export const ProfileSchema = z.object({
  name: z.object({
    full: z.string(),
    display: z.string(),
    family: z.string(),
  }),
  title: z.string(),
  department: z.string(),
  institution: OrganizationSchema,
  location: z.string(),
  /** Short introduction used on the homepage. */
  intro: z.array(z.string()).min(1),
  /** Longer biography for the About page. */
  biography: z.array(z.string()).min(1),
  portrait: ImageRefSchema,
  contact: z.object({
    email: z.email(),
    office: z.string().optional(),
    telephone: z.string().optional(),
    fax: z.string().optional(),
  }),
  positions: z.array(PositionSchema),
  education: z.array(EducationSchema),
  awards: z.array(AwardSchema),
  /** Academic and professional profiles shown as icons. An icon appears only for entries listed here. */
  profiles: z.array(ProfileLinkSchema).default([]),
  /** Journals for which the professor serves as a technical reviewer, in display order. */
  technicalReviewer: z.array(z.string()).default([]),
});

/* ---------- research.json ---------- */

export const ResearchProjectSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'use lowercase letters, digits and hyphens'),
  title: z.string(),
  /** "area" = a broad research area; "project" = a specific project. */
  kind: z.enum(['area', 'project']).default('area'),
  summary: z.string(),
  /** Longer text for the project's own page (when detailPage is true). */
  details: z.array(z.string()).default([]),
  image: ImageRefSchema.optional(),
  keywords: z.array(z.string()).default([]),
  /** ids from publications.json */
  publications: z.array(z.string()).default([]),
  /** ids from news.json */
  relatedNews: z.array(z.string()).default([]),
  links: z.array(LinkSchema).default([]),
  /** External project web page. */
  url: HrefSchema.optional(),
  /** Generate a page at /research/<id>/ and link the card to it. */
  detailPage: z.boolean().default(false),
});

export const FeaturedSlideSchema = z
  .object({
    /** id of a project in "projects": supplies the title, description, image and link unless overridden below. */
    project: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    image: ImageRefSchema.optional(),
    /** Destination: a site path such as "/research/" or a full URL. */
    href: HrefSchema.optional(),
  })
  .refine((s) => s.project || s.title, 'a slide needs either "project" or "title"');

export const ResearchSchema = z.object({
  featured: z
    .object({
      /** Seconds between automatic slide changes. */
      interval: z.number().min(3).max(60).default(8),
      slides: z.array(FeaturedSlideSchema).default([]),
    })
    .default({ interval: 8, slides: [] }),
  interests: z
    .array(
      z.object({
        id: z.string(),
        title: z.string(),
        description: z.string().optional(),
      }),
    )
    .min(1),
  projects: z.array(ResearchProjectSchema).default([]),
});

/* ---------- publications.json ---------- */

export const PublicationTypeSchema = z.enum([
  'journal',
  'conference',
  'report',
  'book',
  'chapter',
  'thesis',
  'preprint',
  'other',
]);

export const PublicationSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'use lowercase letters, digits and hyphens'),
  title: z.string().min(1),
  authors: z.array(z.string()).default([]),
  year: z.number().int().min(1900).max(2100).optional(),
  type: PublicationTypeSchema.default('journal'),
  /** Journal, conference, series or publisher name. */
  venue: z.string().optional(),
  volume: z.string().optional(),
  issue: z.string().optional(),
  /** Page range or article number, e.g. "123-145". */
  pages: z.string().optional(),
  publisher: z.string().optional(),
  /** Bare DOI, e.g. "10.1000/xyz123". The link is built automatically. */
  doi: z.string().optional(),
  abstract: z.string().optional(),
  keywords: z.array(z.string()).default([]),
  /** Publisher page. */
  url: HrefSchema.optional(),
  /** Download link: https:// URL, or "/files/publications/name.pdf" for a file in public/. */
  pdf: HrefSchema.optional(),
  /** Free-form note, e.g. "Accepted for publication" or "Best paper award". */
  note: z.string().optional(),
});

export const PublicationsSchema = z.object({
  items: z.array(PublicationSchema),
});

/** Homepage selection: ids from publications.json, shown in this order. */
export const SelectedPublicationsSchema = z.object({
  ids: z.array(z.string()),
});

/* ---------- news.json ---------- */

export const NewsCategorySchema = z.enum([
  'paper',
  'report',
  'conference',
  'talk',
  'course',
  'appointment',
  'award',
  'other',
]);

export const NewsItemSchema = z.object({
  id: z.string(),
  title: z.string(),
  /** ISO date, partial allowed: "2016", "2016-08" or "2016-08-14". Used for sorting and display. */
  date: z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/),
  /** Optional text shown instead of the formatted date, e.g. "Fall 2016". */
  displayDate: z.string().optional(),
  category: NewsCategorySchema,
  summary: z.string(),
  /** Optional longer text, revealed with a "More" disclosure. */
  details: z.string().optional(),
  image: ImageRefSchema.optional(),
  links: z.array(LinkSchema).default([]),
  /** id of an entry in publications.json. */
  relatedPublication: z.string().optional(),
});

export const NewsSchema = z.object({
  items: z.array(NewsItemSchema),
});

/* ---------- courses.json ---------- */

export const CourseMaterialTypeSchema = z.enum(['syllabus', 'lecture-notes', 'homework', 'supplementary', 'link']);

export const CourseSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/, 'use lowercase letters, digits and hyphens'),
  title: z.string(),
  level: z.enum(['undergraduate', 'graduate']),
  /** Semesters taught, e.g. "Fall 2012" or "Spring 2014". Any order. */
  terms: z
    .array(z.string().regex(/^(Spring|Summer|Fall) \d{4}$/, 'use the form "Fall 2012", "Spring 2014" or "Summer 2015"'))
    .min(1),
  description: z.string().optional(),
  /** External course web page. */
  url: HrefSchema.optional(),
  materials: z
    .array(z.object({ type: CourseMaterialTypeSchema, label: z.string(), url: HrefSchema }))
    .default([]),
});

export const CoursesSchema = z.object({ courses: z.array(CourseSchema) });

/* ---------- teaching-assistants.json ---------- */

export const TeachingAssistantSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  /** Courses this person assisted with, each with the semesters served. */
  assignments: z
    .array(
      z.object({
        /** id of a course in courses.json */
        courseId: z.string(),
        /** e.g. ["Fall 2022", "Spring 2023"] or ["2022–2023"] */
        semesters: z.array(z.string()).min(1),
      }),
    )
    .min(1),
  /** Path inside src/assets/images, e.g. "teaching/ta-first-last". 1:1 photograph. */
  photo: z.string().optional(),
  photoFocal: z.string().optional(),
  url: HrefSchema.optional(),
});

export const TeachingAssistantsSchema = z.object({ assistants: z.array(TeachingAssistantSchema) });

/* ---------- people.json ---------- */

export const PersonCategorySchema = z.enum(['postdoc', 'phd', 'msc', 'undergraduate']);

const PartialDate = z.string().regex(/^\d{4}(-\d{2}(-\d{2})?)?$/, 'use "2023", "2023-09" or "2023-09-15"');

export const PersonHistorySchema = z.object({
  /** e.g. "M.Sc. in Civil Engineering" */
  title: z.string(),
  institution: z.string().optional(),
  start: z.string().optional(),
  end: z.string().optional(),
  thesisTitle: z.string().optional(),
  advisor: z.string().optional(),
});

export const PersonSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  /** Current academic level. */
  category: PersonCategorySchema,
  /** When the person joined the group. Used for "Newest first / Oldest first" sorting. */
  startDate: PartialDate.optional(),
  /** Earlier degrees or positions held in (or before) the group, shown under "Academic history". */
  history: z.array(PersonHistorySchema).default([]),
  /** Overrides the default label for the category, e.g. "Postdoctoral Researcher, 2020–2022". */
  position: z.string().optional(),
  /** Path inside src/assets/images, e.g. "people/person-first-last". 1:1 photograph. */
  photo: z.string().optional(),
  photoFocal: z.string().optional(),
  interests: z.array(z.string()).default([]),
  /** Thesis title or research topic. */
  topic: z.string().optional(),
  /** ids from publications.json */
  publications: z.array(z.string()).default([]),
  links: z
    .object({
      website: HrefSchema.optional(),
      linkedin: HrefSchema.optional(),
      github: HrefSchema.optional(),
      scholar: HrefSchema.optional(),
      orcid: HrefSchema.optional(),
      other: z.array(LinkSchema).default([]),
    })
    .default({ other: [] }),
});

export const PeopleSchema = z.object({ people: z.array(PersonSchema) });

/* ---------- inferred types ---------- */

export type ImageRef = z.infer<typeof ImageRefSchema>;
export type Link = z.infer<typeof LinkSchema>;
export type Organization = z.infer<typeof OrganizationSchema>;
export type NavItem = z.infer<typeof NavItemSchema>;
export type PageMeta = z.infer<typeof PageMetaSchema>;
export type Site = z.infer<typeof SiteSchema>;
export type Position = z.infer<typeof PositionSchema>;
export type Education = z.infer<typeof EducationSchema>;
export type Profile = z.infer<typeof ProfileSchema>;
export type Research = z.infer<typeof ResearchSchema>;
export type ResearchProject = z.infer<typeof ResearchProjectSchema>;
export type PublicationType = z.infer<typeof PublicationTypeSchema>;
export type Publication = z.infer<typeof PublicationSchema>;
export type NewsItem = z.infer<typeof NewsItemSchema>;
export type NewsCategory = z.infer<typeof NewsCategorySchema>;
export type Course = z.infer<typeof CourseSchema>;
export type CourseMaterialType = z.infer<typeof CourseMaterialTypeSchema>;
export type TeachingAssistant = z.infer<typeof TeachingAssistantSchema>;
export type PersonCategory = z.infer<typeof PersonCategorySchema>;
export type Person = z.infer<typeof PersonSchema>;
export type PersonHistory = z.infer<typeof PersonHistorySchema>;
export type ProfileLink = z.infer<typeof ProfileLinkSchema>;
export type FeaturedSlide = z.infer<typeof FeaturedSlideSchema>;
