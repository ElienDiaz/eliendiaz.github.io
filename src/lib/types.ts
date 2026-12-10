import type { CvTag, CvVersion } from "./cv.ts"
import type { LinkIconName } from "./icons/names.ts"

// The content as components receive it: read from content/ and checked by
// src/lib/server/content.ts, with organizations and images already resolved.

/** Year and month, e.g. "2021-08". */
export type YearMonth = `${number}-${number}${number}`

/**
 * A period of time.
 * - `start` + `end: null`  → "Aug 2021 - Present"
 * - `start` + `end`        → "Aug 2019 - May 2021"
 * - `end` only             → "May 2021" (a graduation date)
 * - `expected: true`       → "Est. Dec 2026"
 * - `text`                 → shown as is, e.g. "Summer 2023"
 */
export interface Period {
  start?: YearMonth
  end: YearMonth | null
  expected?: boolean
  text?: string
}

/**
 * Which printable CVs an entry is on (`cv:` in the content files). Missing: every
 * version whose section list includes it. The combined CV shows every entry.
 */
export interface Tagged {
  cv?: CvTag[]
}

export interface Organization {
  name: string
  /** Path under static/. Without one, a tile with the initials is shown. */
  logo?: string
  url?: string
}

export interface ProfileLink {
  label: string
  url: string
  /** Icon from src/lib/icons/names.ts; none: a generic "website" icon. */
  icon?: LinkIconName
  /** False: shown on the site but not on the printable CV. */
  print: boolean
}

export interface Profile {
  name: string
  publishedName: string
  title: string
  role: string
  affiliation: { name: string; url?: string }
  email: string
  tagline: string
  summary: string
  links: ProfileLink[]
}

export interface Education extends Tagged {
  organization: Organization
  degree: string
  detail?: string
  period: Period
}

export interface Job extends Tagged {
  organization: Organization
  title: string
  detail?: string
  period: Period
  highlights: string[]
}

export interface Service extends Tagged {
  title: string
  detail: string
  period: Period
}

export interface Teaching extends Tagged {
  organization: Organization
  title: string
  course: string
  period: Period
  highlights: string[]
}

export interface Award extends Tagged {
  title: string
  detail: string
  period: Period
}

/** What you sing or play in an ensemble; each ensemble should name at least one. */
export interface EnsembleParts {
  /** e.g. ["Baritone"] or ["Lead", "Baritone"] */
  voicePart: string[]
  /** e.g. ["Piano"] */
  instrument: string[]
}

export interface Ensemble extends Tagged {
  title: string
  groups: ({ name: string; url?: string; note?: string } & EnsembleParts)[]
  period: Period
  highlights: string[]
}

export interface Language {
  name: string
  label: string
  level: number
}

export interface Skill extends Tagged {
  area: string
  items: string[]
}

export interface Project {
  name: string
  description: string
  tags: string[]
  /** Served path of the 16:9 card image, e.g. "/media/cards/mcc.webp". */
  image?: string
  url?: string
  urlLabel?: string
}

export type MusicLinkKind = "youtube" | "soundcloud" | "playlist"

export interface MusicItem extends Tagged {
  title: string
  ensemble?: string
  context?: string
  year?: number
  description?: string
  image?: string
  url: string
  kind: MusicLinkKind
}

export interface Carousel {
  title: string
  items: MusicItem[]
}

/** One ensemble on the printable CVs (music.yaml `cvEnsembles`). */
export interface CvEnsemble extends EnsembleParts {
  name: string
  url?: string
  /** Groups the condensed list on the academic CV, e.g. "Barbershop choruses". */
  category: string
  /** A result or detail after the name, e.g. "2025 International Silver Medalist". */
  note?: string
  period?: Period
  positions: string[]
  contributions: string[]
}

export interface Music {
  /** Rendered from Markdown. */
  introHtml: string
  /** Plain text: the summary at the top of the music CV. */
  summary: string
  carousels: Carousel[]
  /** Grouped ensemble roles, for the website's Music section. */
  ensembles: Ensemble[]
  /** One entry per ensemble, for the printable CVs. */
  cvEnsembles: CvEnsemble[]
}

export type LinkKind = "paper" | "publisher" | "video" | "demo" | "code" | "other"

export interface PublicationLink {
  kind: LinkKind
  label: string
  url: string
  size?: string
}

export interface Author {
  name: string
  url?: string
  /** True for the site's owner. */
  isSelf: boolean
}

export interface Publication {
  key: string
  title: string
  authors: Author[]
  venue: string
  year: number
  /** 1–12 from the entry's month field (0 if none). */
  month: number
  preview: string
  note?: string
  links: PublicationLink[]
  /** The entry exactly as written in publications.bib. */
  bibTeX: string
}

/** What a highlight in the About section came from; also its label. */
export type HighlightKind = "publication" | "project" | "music" | "award" | "experience"

/** An entry tagged `highlight:` in the content, as a card in the About section. */
export interface Highlight {
  kind: HighlightKind
  title: string
  /** The entry's usual detail line, e.g. venue and year. */
  detail: string
  /** The sentence written as `highlight: "..."`, shown in place of `detail`. */
  blurb?: string
  /** Served path of the 16:9 card image; none: a titled panel. */
  image?: string
  url?: string
  /** Year (or period) shown next to the label. */
  when?: string
}

export type SectionId =
  | "about"
  | "publications"
  | "projects"
  | "music"
  | "experience"
  | "teaching"
  | "education"
  | "awards"
  | "skills"
  | "languages"

export type PrintSectionId =
  | "education"
  | "publications"
  | "experience"
  | "teaching"
  | "service"
  | "awards"
  /** music.yaml cvEnsembles, one bullet per ensemble with positions and contributions. */
  | "ensembles"
  /** music.yaml cvEnsembles, one line per category. */
  | "ensemble-summary"
  | "skills"
  | "languages"

export interface PrintSection {
  id: PrintSectionId
  title: string
  /** Only entries whose `cv:` lists this version, instead of untagged ones too. */
  tagged: boolean
  /** Skills only: these groups (by `area`) first, in this order, then the rest. */
  first: string[]
}

/** One version of the printable CV (site.yaml `print`). */
export interface CvConfig {
  /** In menus and as the PDF's name, e.g. "Music CV". */
  label: string
  description?: string
  /** Which summary goes under the header: profile.yaml's or music.yaml's. */
  summary: "profile" | "music"
  sections: PrintSection[]
}

export interface Section {
  id: SectionId
  title: string
  /** Columns of 3 the section spans in a row (wide screens). */
  span: number
}

export interface Site {
  url: string
  // hero: {
  //   /** "{publications}" already replaced. */
  //   // highlights: { value: string; label: string }[]
  // }
  ogImageAlt: string
  /** The home page, top to bottom; each row is one section or several side by side. */
  rows: Section[][]
  nav: { id: SectionId; label: string }[]
  print: Record<CvVersion, CvConfig>
}

export interface Content {
  site: Site
  profile: Profile
  /** content/about.md, rendered; "" if missing or empty. */
  aboutHtml: string
  education: Education[]
  jobs: Job[]
  service: Service[]
  teaching: Teaching[]
  awards: Award[]
  skills: Skill[]
  languages: Language[]
  projects: Project[]
  music: Music
  publications: Publication[]
  /** Entries tagged `highlight:`, newest first. */
  highlights: Highlight[]
  /** content/banner.yaml: every image the hero banner can show, in file order. */
  banner: BannerImage[]
}

export interface BannerImage {
  /** Served path without "-<width>.<format>", e.g. "/media/banner/mcc". */
  base: string
  /** Kept in view when the slice is narrower than the image (x, y from 0 to 1). */
  focus: [number, number]
  alt?: string
}
