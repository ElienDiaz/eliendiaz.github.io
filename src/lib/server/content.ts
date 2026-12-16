// Reads every file in content/, checks it against the schemas below, resolves
// organization keys and image specs, and returns the site's Content.
//
// Runs at build time only (the site is prerendered) and from scripts/image-manifest.ts,
// so it uses plain Node APIs: no Vite-only imports. A mistake in a content file
// (unknown key, bad date, missing organization, missing image) fails with the
// file name and the path to the bad field.

import { existsSync, readFileSync } from "node:fs"
import { basename, extname, join, resolve } from "node:path"
import { marked } from "marked"
import { parse as parseYAML } from "yaml"
import { z } from "zod"
import type { Content, CvConfig, Highlight, Organization, Period, Publication, SectionId, YearMonth } from "../types.ts"
import { formatPeriod, formatYears } from "../format.ts"
import { cvTags, cvVersions } from "../cv.ts"
import { linkIconNames } from "../icons/names.ts"
import { parseBibTeX } from "./bibtex.ts"

const ROOT = process.cwd()
export const CONTENT_DIR = resolve(ROOT, "content")
export const SOURCE_DIR = resolve(ROOT, "assets/source")
export const MEDIA_DIR = resolve(ROOT, "static/media")
const STATIC_DIR = resolve(ROOT, "static")

// ---------------------------------------------------------------- schemas

const text = z.string().trim().min(1)
const url = z.url()
const yearMonth = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "use YYYY-MM, e.g. 2021-05")
  .transform((v) => v as YearMonth)

const period = z.strictObject({
  start: yearMonth.optional(),
  end: z
    .string()
    .regex(/^(\d{4}-(0[1-9]|1[0-2])|present)$/, 'use YYYY-MM (e.g. 2021-05) or "present"')
    .transform((v) => (v === "present" ? null : (v as YearMonth))),
  expected: z.boolean().optional(),
  text: z.union([z.string(), z.number()]).transform(String).optional(),
})

const focus = z.tuple([z.number().min(0).max(1), z.number().min(0).max(1)])

/** An image in assets/source/: just the file name, or with crop settings. */
const image = z.union([
  text,
  z.strictObject({
    source: text,
    fit: z.enum(["cover", "contain"]).default("cover"),
    focus: focus.default([0.5, 0.5]),
  }),
])
type ImageInput = z.infer<typeof image>

/** The favicon source: just the file name, or with a crop focus. */
const faviconImage = z.union([text, z.strictObject({ source: text, focus: focus.default([0.5, 0.5]) })])
const orgKey = text

/**
 * An About-section highlight: `true` shows the entry's usual detail line; a
 * sentence shows that sentence instead.
 */
const highlight = z.union([z.boolean(), text]).optional()

/** A list that may be written empty (`key:` or `key: []`): always an array. */
const list = z.array(text).nullish().transform((v) => v ?? [])

/** Every ensemble names what you sing or play; see EnsembleParts in types.ts. */
const parts = { voicePart: list, instrument: list }

/** Which printable CVs an entry is on; see Tagged in types.ts. */
const cv = z.array(z.enum(cvTags)).min(1).optional()

const sectionIds = [
  "about", "publications", "projects", "music", "experience",
  "teaching", "education", "awards", "skills", "languages",
] as const
const printIds = [
  "education", "publications", "experience", "teaching", "service", "awards",
  "ensembles", "ensemble-summary", "skills", "languages",
] as const

const printSection = z.strictObject({
  id: z.enum(printIds),
  title: text,
  tagged: z.boolean().default(false),
  first: z.array(text).default([]),
})

const cvConfig = z.strictObject({
  label: text,
  description: text.optional(),
  summary: z.enum(["profile", "music"]).default("profile"),
  sections: z.array(printSection).min(1),
})

const section = z.strictObject({
  id: z.enum(sectionIds),
  title: text,
  nav: text.optional(),
  span: z.number().int().min(1).max(3).default(1),
})

const schemas = {
  site: z.strictObject({
    url,
    // hero: z.strictObject({
    //   highlights: z.array(z.strictObject({ value: text, label: text })).max(4),
    // }),
    ogImage: z.strictObject({ source: text, focus: focus.default([0.5, 0.5]), alt: text }),
    sections: z.array(z.union([section, z.strictObject({ row: z.array(section).min(1).max(3) })])).min(1),
    print: z.strictObject(Object.fromEntries(cvVersions.map((v) => [v, cvConfig])) as Record<(typeof cvVersions)[number], typeof cvConfig>),
  }),

  banner: z.strictObject({
    images: z.array(z.strictObject({ source: text, focus: focus.default([0.5, 0.5]), alt: text.optional() })).min(1),
  }),

  profile: z.strictObject({
    name: text,
    publishedName: text,
    title: text,
    role: text,
    affiliation: z.strictObject({ name: text, url: url.optional() }),
    email: z.email(),
    portrait: text,
    favicon: faviconImage.optional(),
    tagline: text,
    summary: text,
    links: z.array(
      z.strictObject({ label: text, url, icon: z.enum(linkIconNames).optional(), print: z.boolean().default(true) }),
    ),
  }),

  organizations: z.record(
    text,
    z.strictObject({ name: text, logo: text.optional(), url: url.optional() }),
  ),

  education: z.array(
    z.strictObject({ organization: orgKey, degree: text, detail: text.optional(), period, cv }),
  ),

  experience: z.strictObject({
    jobs: z.array(
      z.strictObject({
        organization: orgKey,
        title: text,
        detail: text.optional(),
        period,
        highlights: z.array(text).default([]),
        cv,
        highlight,
      }),
    ),
    service: z.array(z.strictObject({ title: text, detail: text, period, cv })).default([]),
  }),

  teaching: z.array(
    z.strictObject({
      organization: orgKey,
      title: text,
      course: text,
      period,
      highlights: z.array(text).default([]),
      cv,
    }),
  ),

  awards: z.array(z.strictObject({ title: text, detail: text, period, cv, highlight })),

  skills: z.array(z.strictObject({ area: text, items: z.array(text).min(1), cv })),

  languages: z.array(z.strictObject({ name: text, label: text, level: z.number().int().min(1).max(5) })),

  projects: z.array(
    z.strictObject({
      name: text,
      description: text,
      tags: z.array(text).default([]),
      image: image.optional(),
      url: url.optional(),
      urlLabel: text.optional(),
      highlight,
    }),
  ),

  music: z.strictObject({
    intro: text,
    summary: text,
    carousels: z.array(
      z.strictObject({
        title: text,
        items: z.array(
          z.strictObject({
            title: text,
            ensemble: text.optional(),
            context: text.optional(),
            year: z.number().int().min(1900).max(2100).optional(),
            description: text.optional(),
            image: image.optional(),
            url,
            kind: z.enum(["youtube", "soundcloud", "playlist"]),
            cv,
            highlight,
          }),
        ),
      }),
    ),
    cvEnsembles: z
      .array(
        z.strictObject({
          name: text,
          url: url.optional(),
          category: text,
          note: text.optional(),
          period: period.optional(),
          positions: z.array(text).nullish().transform((v) => v ?? []),
          contributions: z.array(text).nullish().transform((v) => v ?? []),
          ...parts,
        }),
      )
      .default([]),
    ensembles: z.array(
      z.strictObject({
        title: text,
        groups: z.array(z.strictObject({ name: text, url: url.optional(), note: text.optional(), ...parts })).min(1),
        period,
        highlights: z.array(text).default([]),
        cv,
      }),
    ),
  }),

  publications: z.strictObject({
    authorHomepages: z.record(text, url).default({}),
    papers: z.record(
      text,
      z.strictObject({
        preview: image,
        note: text.optional(),
        highlight,
        links: z.array(
          z.strictObject({
            kind: z.enum(["paper", "publisher", "video", "demo", "code", "other"]),
            label: text,
            url,
            size: text.optional(),
          }),
        ),
      }),
    ),
  }),
}

// ---------------------------------------------------------------- reading

// Content is read once per page while prerendering; say each warning only once.
const warned = new Set<string>()
function warnOnce(message: string) {
  if (warned.has(message)) return
  warned.add(message)
  console.warn(`content/${message}`)
}

class ContentError extends Error {
  constructor(file: string, message: string) {
    super(`content/${file}: ${message}`)
    this.name = "ContentError"
  }
}

function readText(file: string): string {
  const path = join(CONTENT_DIR, file)
  if (!existsSync(path)) throw new ContentError(file, "file not found")
  return readFileSync(path, "utf8")
}

function readYAML<S extends z.ZodType>(file: string, schema: S): z.output<S> {
  let data: unknown
  try {
    data = parseYAML(readText(file))
  } catch (err) {
    if (err instanceof ContentError) throw err
    throw new ContentError(file, `not valid YAML: ${(err as Error).message}`)
  }
  const result = schema.safeParse(data)
  if (!result.success) throw new ContentError(file, `\n${z.prettifyError(result.error)}`)
  return result.data
}

/**
 * content/about.md rendered, or "" when the file is missing or holds nothing but
 * whitespace and HTML comments (then the About section has no "Read more").
 */
function readAbout(): string {
  if (!existsSync(join(CONTENT_DIR, "about.md"))) return ""
  const markdown = readText("about.md").replace(/<!--[\s\S]*?-->/g, "").trim()
  return markdown ? marked.parse(markdown, { async: false }) : ""
}

// ---------------------------------------------------------------- images

/** What scripts/images.py needs to build one 16:9 card image. */
export interface CardSpec {
  name: string
  source: string
  fit: "cover" | "contain"
  focus: [number, number]
}

/** Output name of a card image: the source file's name, lowercased, e.g. "MCC.jpg" → "mcc". */
const cardName = (source: string) =>
  basename(source, extname(source)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")

export const cardPath = (name: string) => `/media/cards/${name}.webp`

/** What scripts/images.py needs to build one banner slice (5:4, at two widths). */
export interface BannerSpec {
  name: string
  source: string
  focus: [number, number]
}

/** Served path of a banner slice without its "-<width>.<format>" ending. */
const bannerBase = (name: string) => `/media/banner/${name}`

// ---------------------------------------------------------------- loading

export interface LoadOptions {
  /** Check that every image has been built into static/media/ (off for the image script itself). */
  checkBuiltImages?: boolean
}

export interface Loaded {
  content: Content
  /** Every image the content uses, for scripts/images.py. */
  images: {
    banner: BannerSpec[]
    og: { source: string; focus: [number, number] }
    portrait: string
    favicon?: { source: string; focus: [number, number] }
    cards: CardSpec[]
  }
}

export function loadContent({ checkBuiltImages = true }: LoadOptions = {}): Loaded {
  const site = readYAML("site.yaml", schemas.site)
  const bannerFile = readYAML("banner.yaml", schemas.banner)
  const profile = readYAML("profile.yaml", schemas.profile)
  const organizations = readYAML("organizations.yaml", schemas.organizations)
  const education = readYAML("education.yaml", schemas.education)
  const experience = readYAML("experience.yaml", schemas.experience)
  const teaching = readYAML("teaching.yaml", schemas.teaching)
  const awards = readYAML("awards.yaml", schemas.awards)
  const skills = readYAML("skills.yaml", schemas.skills)
  const languages = readYAML("languages.yaml", schemas.languages)
  const projects = readYAML("projects.yaml", schemas.projects)
  const music = readYAML("music.yaml", schemas.music)
  const pubMeta = readYAML("publications.yaml", schemas.publications)

  // Logos are served as is from static/, so they must exist there.
  for (const [key, o] of Object.entries(organizations)) {
    if (o.logo && !existsSync(join(STATIC_DIR, o.logo))) {
      throw new ContentError("organizations.yaml", `${key}: logo "${o.logo}" not found in static/`)
    }
  }

  // Organizations: keys → objects.
  const org = (file: string, key: string): Organization => {
    const found = organizations[key]
    if (!found) {
      throw new ContentError(file, `unknown organization "${key}" (known: ${Object.keys(organizations).join(", ")})`)
    }
    return found
  }

  // Images: specs → served paths, collected for the image script.
  const cards = new Map<string, CardSpec>()
  const sourceExists = (file: string, source: string) => {
    if (!existsSync(join(SOURCE_DIR, source))) throw new ContentError(file, `image "${source}" not found in assets/source/`)
  }
  const card = (file: string, input: ImageInput): string => {
    const spec = typeof input === "string" ? { source: input, fit: "cover" as const, focus: [0.5, 0.5] as [number, number] } : input
    sourceExists(file, spec.source)
    const name = cardName(spec.source)
    const seen = cards.get(name)
    if (seen && (seen.source !== spec.source || seen.fit !== spec.fit || seen.focus.join() !== spec.focus.join())) {
      throw new ContentError(
        file,
        `"${spec.source}" is used with different crop settings elsewhere; use one setting, or a copy of the file under another name`,
      )
    }
    cards.set(name, { name, source: spec.source, fit: spec.fit, focus: spec.focus })
    return cardPath(name)
  }
  const banner: BannerSpec[] = []
  for (const image of bannerFile.images) {
    sourceExists("banner.yaml", image.source)
    const name = cardName(image.source)
    if (banner.some((b) => b.name === name)) throw new ContentError("banner.yaml", `"${image.source}" is listed twice`)
    banner.push({ name, source: image.source, focus: image.focus })
  }
  sourceExists("site.yaml", site.ogImage.source)
  sourceExists("profile.yaml", profile.portrait)

  const favicon =
    typeof profile.favicon === "string"
      ? { source: profile.favicon, focus: [0.5, 0.5] as [number, number] }
      : profile.favicon
  if (favicon) sourceExists("profile.yaml", favicon.source)

  const publications = mergePublications(pubMeta, profile, (input) => card("publications.yaml", input))

  // Sections: single sections become rows of one; ids may appear only once.
  const rows = site.sections.map((s) => ("row" in s ? s.row : [s]))
  const seenIds = new Set<SectionId>()
  for (const s of rows.flat()) {
    if (seenIds.has(s.id)) throw new ContentError("site.yaml", `section "${s.id}" is listed twice`)
    seenIds.add(s.id)
  }

  // Every ensemble should name a voice part or instrument. Not an error, so the
  // site still builds while they're being filled in.
  const partless = [
    ...music.cvEnsembles.filter((e) => !e.voicePart.length && !e.instrument.length).map((e) => `cvEnsembles: ${e.name}`),
    ...music.ensembles.flatMap((e) =>
      e.groups.filter((g) => !g.voicePart.length && !g.instrument.length).map((g) => `ensembles (${e.title}): ${g.name}`),
    ),
  ]
  if (partless.length) {
    const lines = partless.map((p) => `\n  - ${p}`).join("")
    warnOnce(`music.yaml: ${partless.length} ensembles have no voicePart or instrument:${lines}`)
  }

  const print = site.print as Record<(typeof cvVersions)[number], CvConfig>
  // `first` names skill groups (skills.yaml `area`) to move to the top.
  for (const version of cvVersions) {
    for (const s of print[version].sections) {
      if (!s.first.length) continue
      if (s.id !== "skills") throw new ContentError("site.yaml", `print.${version}: \`first\` works only on the skills section`)
      const unknown = s.first.filter((area) => !skills.some((g) => g.area === area))
      if (unknown.length) {
        throw new ContentError(
          "site.yaml",
          `print.${version}: no skill group ${unknown.map((a) => `"${a}"`).join(", ")} in skills.yaml (groups: ${skills.map((g) => g.area).join(", ")})`,
        )
      }
    }
  }

  const content: Content = {
    site: {
      url: site.url,
      // hero: {
      //   highlights: site.hero.highlights.map((h) => ({
      //     value: h.value.replaceAll("{publications}", String(publications.length)),
      //     label: h.label.replaceAll("{publications}", String(publications.length)),
      //   })),
      // },
      ogImageAlt: site.ogImage.alt,
      rows: rows.map((row) => row.map(({ id, title, span }) => ({ id, title, span }))),
      nav: rows.flat().flatMap((s) => (s.nav ? [{ id: s.id, label: s.nav }] : [])),
      print,
    },
    profile: {
      name: profile.name,
      publishedName: profile.publishedName,
      title: profile.title,
      role: profile.role,
      affiliation: profile.affiliation,
      email: profile.email,
      tagline: profile.tagline,
      summary: profile.summary,
      links: profile.links,
    },
    aboutHtml: readAbout(),
    education: education.map((e) => ({ ...e, organization: org("education.yaml", e.organization) })),
    jobs: experience.jobs.map((j) => ({ ...j, organization: org("experience.yaml", j.organization) })),
    service: experience.service,
    teaching: teaching.map((t) => ({ ...t, organization: org("teaching.yaml", t.organization) })),
    awards,
    skills,
    languages,
    projects: projects.map((p) => ({ ...p, image: p.image && card("projects.yaml", p.image) })),
    music: {
      introHtml: marked.parseInline(music.intro, { async: false }),
      summary: music.summary,
      carousels: music.carousels.map((c) => ({
        title: c.title,
        items: c.items.map((i) => ({ ...i, image: i.image && card("music.yaml", i.image) })),
      })),
      ensembles: music.ensembles,
      cvEnsembles: music.cvEnsembles,
    },
    publications,
    highlights: [],
    banner: bannerFile.images.map((image, i) => ({ base: bannerBase(banner[i].name), focus: image.focus, alt: image.alt })),
  }
  content.highlights = collectHighlights(content, {
    publications: pubMeta.papers,
    projects,
    music: music.carousels.flatMap((c) => c.items),
    awards,
    jobs: experience.jobs,
  })

  if (checkBuiltImages) {
    const missing = [...cards.keys()]
      .map((n) => `cards/${n}.webp`)
      .concat(banner.map((b) => `banner/${b.name}-960.webp`))
      .concat("og-image.jpg", "profile-256.webp")
      .filter((f) => !existsSync(join(MEDIA_DIR, f)))
    if (missing.length) {
      throw new Error(`Images not built yet: ${missing.join(", ")}. Run \`npm run images\`.`)
    }
  }

  return {
    content,
    images: {
      banner,
      og: { source: site.ogImage.source, focus: site.ogImage.focus },
      portrait: profile.portrait, favicon,
      cards: [...cards.values()],
    },
  }
}

/** The site's content, for load functions. Read fresh each time, so edits show up in dev. */
export const getContent = (): Content => loadContent().content

// ---------------------------------------------------------------- highlights

type HighlightTag = boolean | string | undefined

/** A YYYY-MM date as a number that sorts: year * 12 + month. */
const monthIndex = (ym: string) => Number(ym.slice(0, 4)) * 12 + Number(ym.slice(5, 7))
// Sort keys for entries still ongoing and for undated ones. Finite, so that
// subtracting two of them gives 0 rather than NaN.
const NOW = Number.MAX_SAFE_INTEGER
const UNDATED = 0
/** Where a period sorts: its end, or "now" for ongoing ones. */
const periodIndex = (p: Period) => (p.end === null ? NOW : monthIndex(p.end))

/**
 * Every entry tagged `highlight:`, newest first; undated ones (projects) last.
 * `raw` holds the tags as read, in the same order as the resolved content lists.
 */
function collectHighlights(
  content: Content,
  raw: {
    publications: Record<string, { highlight?: HighlightTag }>
    projects: { highlight?: HighlightTag }[]
    music: { highlight?: HighlightTag }[]
    awards: { highlight?: HighlightTag }[]
    jobs: { highlight?: HighlightTag }[]
  },
): Highlight[] {
  const found: { highlight: Highlight; sortKey: number }[] = []
  const add = (tag: HighlightTag, highlight: Highlight, sortKey: number) => {
    if (!tag) return
    found.push({ highlight: { ...highlight, blurb: typeof tag === "string" ? tag : undefined }, sortKey })
  }

  for (const p of content.publications) {
    // The project page if there is one, else the publisher's page, else the paper.
    const link =
      p.links.find((l) => /project page/i.test(l.label)) ??
      p.links.find((l) => l.kind === "publisher") ??
      p.links.find((l) => l.kind === "paper") ??
      p.links[0]
    add(
      raw.publications[p.key]?.highlight,
      {
        kind: "publication",
        title: p.title,
        detail: `${p.venue}${p.note ? ` · ${p.note}` : ""}`,
        image: p.preview,
        url: link?.url,
        when: String(p.year),
      },
      p.year * 12 + p.month,
    )
  }
  content.projects.forEach((p, i) =>
    add(raw.projects[i]?.highlight, { kind: "project", title: p.name, detail: p.description, image: p.image, url: p.url }, UNDATED),
  )
  content.music.carousels
    .flatMap((c) => c.items)
    .forEach((m, i) =>
      add(
        raw.music[i]?.highlight,
        {
          kind: "music",
          title: m.title,
          detail: m.ensemble ? [m.ensemble, m.context].filter(Boolean).join(" · ") : String(m.context),
          image: m.image,
          url: m.url,
          when: m.year ? String(m.year) : undefined,
        },
        // Only a year: sorts after dated entries from the same year.
        m.year ? m.year * 12 : UNDATED,
      ),
    )
  content.awards.forEach((a, i) =>
    add(raw.awards[i]?.highlight, { kind: "award", title: a.title, detail: a.detail, when: formatYears(a.period) }, periodIndex(a.period)),
  )
  content.jobs.forEach((j, i) =>
    add(
      raw.jobs[i]?.highlight,
      { kind: "experience", title: j.title, detail: j.organization.name, url: j.organization.url, when: formatPeriod(j.period) },
      periodIndex(j.period),
    ),
  )

  // Newest first; Array.sort is stable, so ties keep the order above.
  return found.sort((a, b) => b.sortKey - a.sortKey).map((f) => f.highlight)
}

// ---------------------------------------------------------------- publications

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"]

/** BibTeX month as 1–12: "08", "8", "aug" or "August". 0 when missing or unknown. */
function parseMonth(value: string | undefined): number {
  if (!value) return 0
  const n = Number(value)
  if (Number.isInteger(n) && n >= 1 && n <= 12) return n
  return MONTH_NAMES.indexOf(value.slice(0, 3).toLowerCase()) + 1
}

function mergePublications(
  meta: z.output<typeof schemas.publications>,
  profile: { name: string; publishedName: string },
  card: (input: ImageInput) => string,
): Publication[] {
  let entries
  try {
    entries = parseBibTeX(readText("publications.bib"))
  } catch (err) {
    throw new ContentError("publications.bib", (err as Error).message)
  }

  const bibKeys = new Set(entries.map((e) => e.key))
  const missingMeta = [...bibKeys].filter((k) => !(k in meta.papers))
  const missingBib = Object.keys(meta.papers).filter((k) => !bibKeys.has(k))
  if (missingMeta.length) throw new ContentError("publications.yaml", `no entry for ${missingMeta.join(", ")} (in publications.bib)`)
  if (missingBib.length) throw new ContentError("publications.yaml", `${missingBib.join(", ")} not in publications.bib`)

  return entries
    .map((entry): Publication => {
      const { title, author, booktitle, journal, year, month } = entry.fields
      if (!title || !author || !year) {
        throw new ContentError("publications.bib", `${entry.key}: title, author and year are required`)
      }
      const paper = meta.papers[entry.key]
      return {
        key: entry.key,
        title,
        venue: booktitle ?? journal ?? "",
        year: Number(year),
        month: parseMonth(month),
        authors: author.split(/\s+and\s+/).map((name) => ({
          name,
          url: meta.authorHomepages[name],
          isSelf: name === profile.publishedName || name === profile.name,
        })),
        preview: card(paper.preview),
        note: paper.note,
        links: paper.links,
        bibTeX: entry.raw,
      }
    })
    // Newest first; papers from the same month keep their order in the file.
    .sort((a, b) => b.year - a.year || b.month - a.month)
}
