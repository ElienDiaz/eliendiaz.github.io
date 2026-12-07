// The printable CV's three versions, and where each one is served. Plain
// TypeScript with no imports, so scripts/pdf.mjs can load it too.

/** In this order in menus: the full CV first. */
export const cvVersions = ["combined", "academic", "music"] as const
export type CvVersion = (typeof cvVersions)[number]

/** What an entry's `cv:` field can list. The combined CV shows every entry. */
export const cvTags = ["academic", "music"] as const
export type CvTag = (typeof cvTags)[number]

export const isCvVersion = (value: string): value is CvVersion => (cvVersions as readonly string[]).includes(value)

/** The printable page, e.g. "/print/music/". */
export const cvPage = (version: CvVersion) => `/print/${version}/`

/** The PDF rendered from it by scripts/pdf.mjs, e.g. "/cv-music.pdf". */
export const cvPdf = (version: CvVersion) => `/cv-${version}.pdf`

/** The name a downloaded PDF is saved under, e.g. "Elie-R-Diaz-Music-CV.pdf". */
export const cvFileName = (name: string, label: string) =>
  `${name.replace(/[ .]+/g, "-")}-${label.replace(/\s+/g, "-")}.pdf`.replace(/-+/g, "-")
