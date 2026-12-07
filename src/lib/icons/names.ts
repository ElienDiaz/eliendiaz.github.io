// Icons a profile link can use (`icon:` in content/profile.yaml). Shared by the
// content schema (src/lib/server/content.ts) and the icon component, so a name
// that validates always draws.

export const linkIconNames = [
  "github",
  "linkedin",
  "soundcloud",
  "instagram",
  "youtube",
  "orcid",
  "googlescholar",
  "x",
  "bluesky",
  "email",
  "website",
] as const

export type LinkIconName = (typeof linkIconNames)[number]
