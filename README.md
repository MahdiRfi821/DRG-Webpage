# Kiarash M. Dolatshahi: academic website

A static academic website built with [Astro](https://astro.build), TypeScript and Tailwind CSS.
Pages: **Home, About, Research, Publications, Teaching, People**, plus optional individual research-project pages.

The production build is plain HTML, CSS, JavaScript and image files. It needs no Node.js server, database or backend.

---

## 1. Everyday commands

Run these in a terminal, inside the project folder (the one containing `package.json`). Node.js 22 or newer is required.

| Task | Command |
|---|---|
| Install dependencies (once) | `npm install` |
| **Start** the local development server | `npm run dev` then open <http://localhost:4321/> |
| **Stop** the development server | press `Ctrl + C` in the terminal where it is running |
| Build the production website | `npm run build` |
| Preview the built website | `npm run preview`, then open <http://localhost:4321/~dolatshahi/> (stop it with `Ctrl + C`) |

While `npm run dev` is running, saving any content or image file updates the page in the browser automatically.

`npm run build` first type-checks and **validates every content file**. If something is wrong, for example a misspelled field or a publication id that does not exist, the build stops and names the file and the problem.

**The finished website is the `dist/` folder.** Upload its *contents* to the hosting directory.

## 2. Production address and base path

The project is already configured for the final address, **https://sina.sharif.edu/~dolatshahi/**:

* `site` = `https://sina.sharif.edu` and `base` = `/~dolatshahi/` (see `astro.config.mjs`).
* Canonical links, Open Graph URLs, `sitemap-index.xml` and the `Sitemap:` line in `robots.txt` use that address.
* Every internal link, image, font and script is built with the base path, so the built site works when it is served from `/~dolatshahi/`.
* `npm run dev` deliberately serves from the root (<http://localhost:4321/>) so local work is simple. `npm run build` and `npm run preview` use the real base path (preview opens at <http://localhost:4321/~dolatshahi/>).

To build for a different address, copy `.env.example` to `.env` and set `SITE_URL` and `SITE_BASE`.

**Upload:** run `npm run build`, then copy everything **inside** `dist/` into the `~dolatshahi` web folder (`public_html`) on the server. Every page is an ordinary `…/index.html`, so no server configuration is needed.

---

## 3. Where content lives

All editable text is in `src/content/`. You never need to edit a component to add an entry. Every file is validated at build time against `src/types/content.ts`.

| File | Content |
|---|---|
| `site.json` | Site title, navigation, banner and logo references, titles and descriptions of each page, copyright holder |
| `profile.json` | Name, affiliation, homepage introduction, About-page biography, contact details, **academic profile links**, positions, education (with optional thesis and advisor), awards, technical-reviewer journals, portrait reference |
| `research.json` | Research interests (homepage and About), the research cards, and the featured carousel (Research page) |
| `news.json` | News and announcements |
| `publications.json` | The **complete** publication database |
| `selected-publications.json` | Which publications appear on the **homepage** (a list of ids) |
| `courses.json` | Courses, semesters and course materials |
| `teaching-assistants.json` | Teaching assistants |
| `people.json` | Postdocs, Ph.D., M.Sc. and undergraduate students |

Rules that apply everywhere:

* Every `id` must be unique within its file, using lowercase letters, digits and hyphens.
* Optional fields can simply be left out. Nothing is displayed for a missing field.
* To **remove** an entry, delete its `{ … }` block (mind the commas between entries).
* Links may be `https://…` addresses or, for files you host yourself, paths such as `/files/publications/my-paper.pdf` (see §5).

---

## 4. Images

Images live in `src/assets/images/`. Astro resizes them, converts them to WebP and creates responsive sizes automatically, so you can provide one good original (`.webp`, `.jpg`, `.png` or `.avif`; `.svg` for the logo).
A content file refers to an image by its path inside that folder; the extension is optional, so `"news/news-epfl-course"` finds `news-epfl-course.webp`, `.jpg` or `.png`.

| Image | File | Ratio | Suggested size |
|---|---|---|---|
| Banner | `src/assets/images/banners/sharif-campus-banner.webp` | shallow strip (about 4.6:1 on desktop, 3:1 on phones) | 2520 × 1080 px, keep the subject in the middle band |
| Professor's portrait | `src/assets/images/profile/kiarash-dolatshahi.webp` | 4:5 | 1200 × 1500 px |
| Sharif logo | `src/assets/images/university/sharif-logo.svg` | any | SVG preferred; raster at least 400 px tall |
| News photograph | `src/assets/images/news/news-<description>.webp` | 4:3 | 1200 × 900 px |
| Research card image | `src/assets/images/research/research-<id>.webp` | 16:10 | 1600 × 1000 px |
| Person photo | `src/assets/images/people/person-<id>.webp` | 4:3 landscape | 1200 × 900 px |
| Teaching assistant photo | `src/assets/images/teaching/ta-<id>.webp` | 1:1 | 800 × 800 px |
| Carousel slide | `src/assets/images/research/slide-<name>.webp` | 16:9 | 1600 × 900 px |

Until a file exists the site shows a neutral frame (portrait, banner, people) or simply leaves the image out (news, research cards), so nothing breaks.

### Replace the portrait
Save the new photograph as `src/assets/images/profile/kiarash-dolatshahi.webp` (replacing the old one). Alt text and crop are in `profile.json` under `portrait`. Change `focal` (`"50% 25%"` = horizontal, vertical) to move the crop.

### Replace the banner
Save it as `src/assets/images/banners/sharif-campus-banner.webp`. Alt text and focal point are in `site.json` under `banner`.
On the homepage the banner is a shallow strip with the name on it. Photographs receive one flat navy tint so the text stays readable; without a photograph the banner is solid navy.

### Add the Sharif logo
Save the official logo as `src/assets/images/university/sharif-logo.svg`. It then appears in the header, on the banner and in the footer. In dark mode it sits on a light plate. Do not use an approximation of the logo.

---

## 5. News

### Add an image to an existing news item

1. Prepare a 4:3 photograph, for example 1200 × 900 px.
2. Save it as **`src/assets/images/news/news-epfl-course.webp`** (any descriptive lowercase name).
3. Open `src/content/news.json`, find the item, and add an `image` block after `summary`:

```json
{
  "id": "epfl-nonlinear-structural-analysis-2016",
  "title": "Co-teaching “Nonlinear Structural Analysis” at EPFL",
  "date": "2016-09",
  "displayDate": "Fall 2016",
  "category": "course",
  "summary": "Dr. Dolatshahi co-teaches the course “Nonlinear Structural Analysis” at EPFL, Switzerland, in Fall 2016.",
  "image": {
    "src": "news/news-epfl-course",
    "alt": "Classroom at EPFL during the Nonlinear Structural Analysis course",
    "caption": "Optional caption shown under the photograph."
  }
}
```

`alt` (describing the photograph) is required; `caption` and `focal` (e.g. `"50% 30%"`) are optional. Save the file; the photograph appears in the item, cropped to 4:3.
If the file is missing or misspelled, the item is shown without a picture and the build log tells you the exact file name it expected.

### Add a new news item with an image

Add a new block to `items` in `src/content/news.json` (order does not matter; items are sorted by `date`, newest first):

```json
{
  "id": "invited-talk-2027",
  "title": "Invited talk on seismic design",
  "date": "2027-03",
  "category": "talk",
  "summary": "One or two sentences.",
  "details": "Optional longer text, revealed by a “More” button.",
  "image": { "src": "news/news-invited-talk", "alt": "Describe the photograph" },
  "links": [{ "label": "Event page", "url": "https://example.org/event" }],
  "relatedPublication": "id-of-an-entry-in-publications-json"
}
```

and save the photograph as `src/assets/images/news/news-invited-talk.webp`.

* `date`: `"2027"`, `"2027-03"` or `"2027-03-14"`. `displayDate` (optional) replaces the printed date, e.g. `"Fall 2016"`.
* `category`: `paper`, `report`, `conference`, `talk`, `course`, `appointment`, `award`, `other`.
* `image`, `details`, `links` and `relatedPublication` are optional; items without an image use the full width.
* The homepage shows the newest `homepage.newsLimit` items (`site.json`, default 5).

---

## 6. Research

The Research page shows one card per entry in `projects` in `src/content/research.json`. An entry can be a broad **area** (`"kind": "area"`) or a specific **project** (`"kind": "project"`).

### Add a research project

```json
{
  "id": "steel-plate-shear-walls",
  "title": "Steel Plate Shear Walls",
  "kind": "project",
  "summary": "Two or three sentences describing the project.",
  "image": { "src": "research/research-steel-plate-shear-walls", "alt": "Describe the image" },
  "keywords": ["Steel plate shear walls", "Coupling panels"],
  "publications": ["id-from-publications-json"],
  "relatedNews": ["coupling-panels-steel-plate-shear-walls-2016"],
  "url": "https://example.org/project-page",
  "links": [{ "label": "Dataset", "url": "https://example.org/data" }]
}
```

Save the image as `src/assets/images/research/research-steel-plate-shear-walls.webp`. Every field except `id`, `title` and `summary` is optional.
`publications` lists ids from `publications.json`; `relatedNews` lists ids from `news.json`. The two current cards are research *areas*; their keywords come from the titles of the 2016 announcements, so please review them.

### Give a project its own page

1. In the project's entry set `"detailPage": true` and add paragraphs for the page:

```json
"detailPage": true,
"details": [
  "First paragraph of the project description.",
  "Second paragraph."
]
```

2. Save. The page `/research/steel-plate-shear-walls/` is generated, the card title and its "Project page" link point to it, and the navigation highlights **Research** while you are on it. Nothing else needs to be edited.

If the project already has its own website elsewhere, use `"url"` instead and leave `detailPage` out; the card then links to that address.

For a richer individual page later, copy `src/pages/research/[id].astro` to `src/pages/research/<id>.astro` (a specific file takes precedence over the generic one) and edit it.

---

## 7. Publications

`src/content/publications.json` is the complete database used by the Publications page. It starts empty because no verified records have been supplied; the page then shows a short note instead of the search tools. Once there is at least one entry, search, sorting and filtering appear automatically (all in the browser, no server).

### Add a publication

Add a block to `items`:

```json
{
  "id": "shear-slotted-bolted-connection",
  "title": "Exact title of the paper",
  "authors": ["First Author", "K. M. Dolatshahi"],
  "year": 2016,
  "type": "journal",
  "venue": "Journal of Tall and Special Buildings",
  "volume": "25",
  "issue": "4",
  "pages": "100-120",
  "doi": "10.xxxx/xxxxx",
  "abstract": "Optional abstract.",
  "keywords": ["bolted connections", "steel structures"],
  "url": "https://publisher.example/article",
  "pdf": "/files/publications/shear-slotted-bolted-connection.pdf",
  "note": "Optional note such as “Accepted for publication”."
}
```

Only `id` and `title` are required; use exact, verified details. Notes:

* `type`: `journal`, `conference`, `report`, `book`, `chapter`, `thesis`, `preprint` or `other`.
* `doi` is the bare DOI; the DOI link is built for you. `url` is the publisher page. A **DOI**, **Publisher** and **PDF** link appears for each one that is present.
* To offer a PDF you host yourself, put the file in `public/files/publications/` (for example `my-paper.pdf`) and write `"pdf": "/files/publications/my-paper.pdf"`. The base path is added automatically. An `https://` address also works.
* Authors whose text contains the family name “Dolatshahi” are shown in bold.
* Search covers title, authors, journal/conference, publisher, keywords, year and type.

### Edit or remove a publication
Edit the fields in place, or delete the whole `{ … }` block. Other files that refer to the removed `id` (homepage selection, people, research cards, news) must be updated too; the build tells you if one is left over.

### Choose what appears on the homepage

The homepage shows **only** the ids listed in `src/content/selected-publications.json`, in that order:

```json
{ "ids": ["shear-slotted-bolted-connection", "another-publication-id"] }
```

Adding a record to `publications.json` never changes the homepage. If the list is empty, the homepage omits the Selected Publications section. The maximum shown is `homepage.publicationsLimit` in `site.json`.

---

## 8. Teaching

### Courses
`src/content/courses.json`. Each course has a `level` (`undergraduate` or `graduate`) and a list of `terms` (`"Fall 2012"`, `"Spring 2014"`, `"Summer 2015"`, in any order; they are displayed chronologically).

```json
{
  "id": "structural-analysis-3",
  "title": "Structural Analysis III",
  "level": "undergraduate",
  "terms": ["Fall 2017", "Spring 2018"]
}
```

### Course materials
Add any of these optional fields to a course:

```json
{
  "id": "dynamics-of-structures",
  "title": "Dynamics of Structures",
  "level": "graduate",
  "terms": ["Fall 2014"],
  "description": "Short description of the course.",
  "url": "https://example.org/course-page",
  "materials": [
    { "type": "syllabus", "label": "Syllabus (PDF)", "url": "/files/teaching/dynamics-syllabus.pdf" },
    { "type": "lecture-notes", "label": "Lecture notes, part 1", "url": "/files/teaching/dynamics-notes-1.pdf" },
    { "type": "homework", "label": "Homework 1", "url": "https://example.org/hw1" },
    { "type": "supplementary", "label": "Reading list", "url": "https://example.org/reading" }
  ]
}
```

`type` is `syllabus`, `lecture-notes`, `homework`, `supplementary` or `link`. Put your own files in `public/files/teaching/` and refer to them as `/files/teaching/<file>`. A course appears in "Course materials and resources" once it has a description, a `url` or at least one material.

### Teaching assistants
`src/content/teaching-assistants.json`. One entry per person; a person can have several course assignments, each with the semesters served:

```json
{
  "assistants": [
    {
      "id": "first-last",
      "name": "First Last",
      "photo": "teaching/ta-first-last",
      "url": "https://example.org/first-last",
      "assignments": [
        { "courseId": "structural-analysis-1", "semesters": ["Fall 2022", "Spring 2023"] },
        { "courseId": "structural-analysis-2", "semesters": ["Fall 2023"] }
      ]
    }
  ]
}
```

Each `courseId` must be an `id` from `courses.json`. Semesters are written as text (`"Fall 2022"` or `"2022–2023"`) and are sorted chronologically when they follow the `Season Year` form. `photo` and `url` are optional. Save the square photograph as `src/assets/images/teaching/ta-first-last.webp`; without one the card shows the initials. The card shows each course in bold with its semesters on a separate, labelled line below.

---

## 9. People

`src/content/people.json`. **One entry per person**, even if the person has held several degrees in the group.

```json
{
  "people": [
    {
      "id": "first-last",
      "name": "First Last",
      "category": "phd",
      "startDate": "2021-09",
      "position": "Ph.D. student",
      "photo": "people/person-first-last",
      "photoFocal": "50% 30%",
      "interests": ["Nonlinear analysis", "Steel structures"],
      "topic": "Title of the current thesis or research topic",
      "history": [
        {
          "title": "M.Sc. in Civil Engineering",
          "institution": "Sharif University of Technology",
          "start": "2018",
          "end": "2021",
          "thesisTitle": "Title of the M.Sc. thesis",
          "advisor": "K. M. Dolatshahi"
        }
      ],
      "publications": ["id-from-publications-json"],
      "links": {
        "website": "https://example.org/first-last",
        "linkedin": "https://www.linkedin.com/in/first-last",
        "github": "https://github.com/first-last",
        "scholar": "https://scholar.google.com/citations?user=XXXX",
        "orcid": "https://orcid.org/0000-0000-0000-0000",
        "other": [{ "label": "ResearchGate", "url": "https://www.researchgate.net/profile/First-Last" }]
      }
    }
  ]
}
```

* `category`: `postdoc`, `phd`, `msc` or `undergraduate`: the person's **current** level. Categories without people are not shown.
* `startDate` (`"2021"`, `"2021-09"` or `"2021-09-15"`) is the beginning of membership in the group. It drives the **Newest first / Oldest first** sorting. People without a date are listed last.
* `history` lists earlier degrees or positions (for example an M.Sc. completed before the current Ph.D.). It appears as "Academic history" in the detailed view. Every field except `title` is optional. Entries appear in the order written.
* Only `id`, `name` and `category` are required. Fields that are absent are simply not shown.
* Photograph: save as `src/assets/images/people/person-first-last.webp`. **Landscape 4:3, about 1200 × 900 px**, with the face near the centre; the detailed view shows it at 4:3 and the compact view crops a square from the middle. Use `photoFocal` (horizontal and vertical percentages) to move the crop. Without a photograph the card shows the person's initials.
* To remove a person, delete the block.

**Display modes.** Visitors can switch between *Detailed view* (default: horizontal cards with all information) and *Compact view* (photograph, name and position only) with the buttons above the lists, and sort by newest or oldest start date. The last chosen view is remembered in the visitor's browser.

---

## 10. Profile links, About page details and the research carousel

### Academic profile links (icons)

`src/content/profile.json`, field `profiles`. An icon appears for every entry listed and for nothing else; with an empty list no icons are shown.

```json
"profiles": [
  { "platform": "linkedin", "url": "https://www.linkedin.com/in/your-profile" },
  { "platform": "researchgate", "url": "https://www.researchgate.net/profile/Your-Name" },
  { "platform": "google-scholar", "url": "https://scholar.google.com/citations?user=XXXX" },
  { "platform": "orcid", "url": "https://orcid.org/0000-0000-0000-0000" },
  { "platform": "other", "label": "Scopus", "url": "https://www.scopus.com/authid/detail.uri?authorId=XXXX" }
]
```

`platform` is `linkedin`, `researchgate`, `google-scholar`, `orcid`, `github`, `academia`, `scopus` or `other`; `other` (and `scopus`) show a neutral link symbol and should have a `label`. The icons appear on the homepage under the introduction and, with names, in the Contact section of the About page; the names also appear in the footer. Links open in a new tab with `rel="noopener noreferrer"`; each icon has a tooltip and a screen-reader label such as "LinkedIn (opens in a new tab)". To remove a link, delete its line.

### Education: thesis, advisor and other details

In `profile.json`, any entry of `education` (and of `positions`) may carry optional extra lines, shown discreetly under the institution:

```json
{
  "degree": "Ph.D.",
  "organization": { "name": "University at Buffalo, The State University of New York", "url": "http://www.csee.buffalo.edu/" },
  "start": "2008",
  "end": "2012",
  "thesisTitle": "Title of the dissertation",
  "advisor": "Advisor's name",
  "details": ["Any further line you wish to add"]
}
```

All three are optional and independent; whatever is missing is not shown and leaves no gap.

### Technical reviewer

`profile.json`, field `technicalReviewer`: a list of journal names in the order they should appear. Add, remove or reorder lines freely.

### Superscripts and subscripts in text

In any content text (biography, awards, news, research summaries, thesis titles …):

* ordinals are superscripted automatically: `8th`, `1st`, `22nd` become 8<sup>th</sup>, 1<sup>st</sup>, 22<sup>nd</sup>;
* write `^text^` for any other superscript (`m^2^`) and `~text~` for a subscript (`CO~2~`).

No other HTML is allowed in these strings. Use plain digits with a thousands separator, e.g. `16,010`.

### Featured research carousel

`src/content/research.json`, field `featured`. The slideshow at the top of the Research page rotates every `interval` seconds, pauses while the pointer or keyboard focus is on it, and has previous/next buttons, indicators and a pause button. For visitors who prefer reduced motion it does not advance by itself.

```json
"featured": {
  "interval": 8,
  "slides": [
    { "project": "earthquake-engineering" },
    {
      "title": "Masonry structures",
      "description": "One sentence.",
      "image": { "src": "research/slide-masonry", "alt": "Describe the image" },
      "href": "/research/#computational-mechanics"
    }
  ]
}
```

* `project` takes the title, description, image and link from the card with that `id` in `projects` (the link goes to the project's own page or website if it has one, otherwise to its card). Anything you write on the slide overrides it.
* Without `project`, give at least a `title`. `description`, `image` and `href` are optional. `href` is a site path such as `/research/` or a full `https://` address.
* Save slide photographs in `src/assets/images/research/` (e.g. `slide-masonry.webp`, **about 1600 × 900 px**, 16:9; the slide is cropped to fit). A slide without an image (or with a missing file) is shown as a text slide on the navy banner colour. Slides appear in the order listed; with one slide the controls are hidden, and with none the carousel is omitted.

---

## 11. Other edits

* **Biography, contact, positions, education, awards:** `profile.json`. `positions` entries have `"category": "appointment"` or `"administrative"` (they feed the two About-page sections). An entry with `"highlight": { "order": n }` also appears under Academic highlights on the homepage.
* **Page titles, descriptions and introductory lines:** `site.json` → `pages`.
* **Navigation:** `site.json` → `navigation`.
* **Colours:** the variables at the top of `src/styles/global.css`.

## 12. Project structure

```
src/
  assets/images/      photographs and logo
  components/         Header, Footer, Hero, PageHeader, Timeline, ResearchCard, PersonCard,
                      PublicationEntry, PublicationBrowser, News, Breadcrumbs, BackToTop …
  content/            editable JSON content
  layouts/            BaseLayout (head, SEO, theme script, header, footer)
  lib/                content loading and cross-file validation, image lookup, URL and date helpers
  pages/              index, about, research/index, research/[id], publications, teaching, people, robots.txt
  styles/global.css   design tokens and styles
  types/content.ts    schemas for every content file
public/
  files/              your own PDFs (publications/, teaching/)
  favicon.svg
```

## 13. Behaviour notes

* **Theme:** follows the visitor's system setting until they press the toggle; the choice is then remembered. Without a system preference the site is light.
* **Fonts:** Inter and Source Serif 4 are self-hosted; nothing is requested from Google.
* **JavaScript:** small scripts only (theme toggle, mobile menu, back-to-top, publication search). Without JavaScript every page, including the full publication list, remains readable.
* **Contrast:** Muted Slate (`#8498A8`) is too light for small text on Ivory, so small secondary text uses a darker derived colour (`--muted`).

## 14. Open items

* `http://www.csee.buffalo.edu/` is used as supplied (the Computer Science and Engineering department of Buffalo). Switch it to `https://` or to the civil engineering department if preferred (`profile.json`).
* Research-card keywords are drawn from the titles of the 2016 announcements; please review them.
