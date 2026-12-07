# diaz-elie.com

Personal site and CV of Elie R. Diaz: a fully prerendered static site built with SvelteKit 3, Svelte 5 and Tailwind CSS 4. Based on the eisen.montalvo.cv template. The content comes from the previous diaz-elie.com (al-folio/Jekyll) and its CV PDF.

The site is **data driven**: every word, list, image and section lives in `content/` (YAML, Markdown and BibTeX), and the components are only templates. Each build checks the content against a schema, and a mistake stops the build with the file and field that's wrong.

## Requirements

- Node.js 22.18 or newer (runs `scripts/image-manifest.ts` directly)
- Chrome or Edge for `npm run pdf` and `npm run lighthouse` (`CHROME_PATH` overrides)
- Python 3 with Pillow 11.3+ for `npm run images` (only when images change)

No IDE is needed: everything runs from a terminal. (`.idea/` and `.run/` are WebStorm settings, if you use it.)

### Setting up on a new computer

1. Install Node.js 22.18+ (and optionally Python 3 with `pip install pillow`, and Chrome or Edge).
2. In the project folder, run `npm ci` to install the exact dependency versions from `package-lock.json`.
3. Run `npm run dev` to work on the site, or `npm run build` (then `npm run pdf`) to produce `build/`.

The built images in `static/media/` are included, so `npm run images` is only needed after changing an image.

## Commands

| Command | What it does |
| --- | --- |
| `npm install` | Install dependencies (also points git at `.githooks/`) |
| `npm run dev` | Start the dev server on http://localhost:5173/ and on your local network (the LAN address is printed at startup, for testing on a phone). Saving a file in `content/` reloads the page |
| `npm run check` | Type-check and lint the Svelte components |
| `npm run build` | Check the content and build the static site into `build/` |
| `npm run preview` | Serve `build/` locally at http://localhost:4173/ |
| `npm run verify` | `check` + `build` + `pdf` (the pre-push hook runs it too) |
| `npm run pdf` | Render the three printable CVs (`/print/combined/`, `/print/academic/`, `/print/music/`) to `build/cv-combined.pdf`, `cv-academic.pdf` and `cv-music.pdf` |
| `npm run images` | Build every image the content uses into `static/media/` |
| `npm run lighthouse` | Audit the built site; reports go to `reports/lighthouse/` |

There is no deploy step yet: `build/` is a plain static site that any host can serve.

## Content

Every file in `content/` starts with a comment explaining its fields.

| File | What it holds |
| --- | --- |
| `banner.yaml` | The hero banner's images: up to 5 (3 on phones) are picked at random on each load and shown in slanted strips |
| `site.yaml` | Site address; hero highlight cards; social image; **the home page sections, their order, titles and nav labels**; **the three printable CVs (full, academic, music): their labels, sections and order** |
| `profile.yaml` | Name, titles, email, portrait, tagline, summary, profile links (each with an `icon`, shown on the hero buttons and in the footer) |
| `about.md` | The "Read more" text under About (Markdown) |
| `organizations.yaml` | Universities and companies, defined once and referenced by key (`organization: utah`); `logo` is a file in `static/media/` |
| `education.yaml`, `experience.yaml`, `teaching.yaml`, `awards.yaml` | CV entries, newest first |
| `skills.yaml`, `languages.yaml`, `projects.yaml` | As named |
| `music.yaml` | Intro, the carousels (Performances, Multitracks, or any others you add) and grouped ensembles for the website; the music CV summary and `cvEnsembles` (one entry per ensemble, with positions and contributions) for the printable CVs |
| `publications.bib` | Papers as BibTeX |
| `publications.yaml` | Per paper: preview image, links and an optional note (e.g. an award); co-author homepages |

### Common edits

- **Add a performance**: copy an item at the top of `carousels` in `music.yaml` and edit it. For a picture, put the original in `assets/source/`, set `image: <file name>` and run `npm run images`.
- **Add a carousel**: add another `- title: …` with `items:` under `carousels`.
- **Add a paper**: add the BibTeX entry to `publications.bib` and an entry with the same key under `papers` in `publications.yaml`. Papers are sorted by year and month.
- **Reorder, rename or hide a section**: edit `sections` in `site.yaml`. Remove the `nav` field to keep it off the top bar. Use `row` to place sections side by side.
- **Pick the About highlights**: add `highlight: true` to a paper (`publications.yaml`), project, music carousel item, award or job. The card shows the entry's usual detail line; `highlight: "A sentence"` shows that sentence instead. Any number, newest first, under a "Highlights" heading: up to 3 as a grid, more as an auto-advancing carousel (always a swipeable row on phones).
- **Fill in your ensembles for the CVs**: edit `cvEnsembles` in `music.yaml` (voicePart and/or instrument, positions, contributions, period, note). Every ensemble, here and in the website's grouped `ensembles`, should have a `voicePart` or `instrument`; the build warns about any without. The music and full CVs list each ensemble with its bullets; the academic CV condenses them to one line per `category`.
- **Change the printable CVs**: edit `print` in `site.yaml` (one section list per version). To put an entry on only some versions, give it `cv: [academic]`, `cv: [music]` or both; untagged entries appear on every version that has their section, and the combined CV shows everything. A section marked `tagged: true` shows only entries tagged for that version (the academic CV's music highlights).
- **Change the banner**: add, remove or reorder images in `banner.yaml` (file, optional `focus` and `alt`), then `npm run images`. Without JavaScript the first 5 show.

### Dates and images

```yaml
period: { end: 2021-05 }                        # May 2021
period: { start: 2019-08, end: 2021-05 }        # Aug 2019 - May 2021
period: { start: 2021-08, end: present }        # Aug 2021 - Present
period: { end: 2026-12, expected: true }        # Est. Dec 2026
period: { start: 2023-06, end: 2023-08, text: Summer 2023 }   # shown as "Summer 2023"

image: MCC.jpg                                  # 16:9, cropped around the center
image: { source: MCC.jpg, focus: [0.5, 0.4] }   # crop around a point (x, y from 0 to 1)
image: { source: Logo.png, fit: contain }       # letterboxed on white, for logos
```

`npm run images` builds the images in two steps. `scripts/image-manifest.ts` reads and checks `content/` and writes the list of images it uses to `.svelte-kit/images.json`. Then `scripts/images.py` builds them. Card images go to `static/media/cards/`, which is rebuilt on every run. The portrait also becomes the favicon and the home-screen icons (`apple-touch-icon.png`, `icon-192.png`, `icon-512.png`), which `/manifest.webmanifest` lists. The build fails if an image the content uses hasn't been built yet.

## Code layout

```
content/                 All content (see above)
assets/source/           Original images, referenced from content/
scripts/
  image-manifest.ts      content/ → .svelte-kit/images.json
  images.py              images.json → static/media/
  pdf.mjs, lighthouse.mjs, preview.mjs, serve-build.mjs, browser.mjs
src/
  lib/
    server/content.ts    Reads content/, checks it (zod schemas), resolves organizations and images
    server/bibtex.ts     BibTeX parser
    server/qr.ts         QR codes for the printable CV
    types.ts             The content as components receive it
    sections.ts          Section id → component
    components/          One component per section, plus hero, nav, carousel…
    format.ts            Date formatting
  routes/
    +page.svelte         Renders site.yaml `sections` in order
    print/               /print/: choose a CV version
      [version]/         Printable CV (combined, academic, music), renders site.yaml `print` in order
    sitemap.xml/
```

To add a new kind of section: write its component (props `{ section, content }`), register it in `src/lib/sections.ts`, add its id to the schema in `src/lib/server/content.ts` and to `SectionId` in `types.ts`, then list it in `site.yaml`.

## Credits

- Brand icons (GitHub, LinkedIn, SoundCloud, Instagram…): [Font Awesome Free](https://fontawesome.com/license/free), CC BY 4.0. Other UI icons: [Heroicons](https://heroicons.com/), MIT.
- Logos: Roblox from [Simple Icons](https://simpleicons.org/) (CC0); the Georgia Tech "GT" monogram is cropped from, and the Workiva logo trimmed from, public-domain files on Wikimedia Commons. The logos remain trademarks of their owners.
