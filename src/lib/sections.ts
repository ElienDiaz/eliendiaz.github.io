// Which component renders each section id in content/site.yaml. Every section
// component takes the same props: { section, content }.

import type { Component } from "svelte"
import About from "./components/about.svelte"
import Awards from "./components/awards.svelte"
import Education from "./components/education.svelte"
import Experience from "./components/experience.svelte"
import Languages from "./components/languages.svelte"
import Music from "./components/music.svelte"
import Projects from "./components/projects.svelte"
import Publications from "./components/publications.svelte"
import Skills from "./components/skills.svelte"
import Teaching from "./components/teaching.svelte"
import type { Content, Section, SectionId } from "./types.ts"

export type SectionComponent = Component<{ section: Section; content: Content }>

export const sectionComponents: Record<SectionId, SectionComponent> = {
  about: About,
  publications: Publications,
  projects: Projects,
  music: Music,
  experience: Experience,
  teaching: Teaching,
  education: Education,
  awards: Awards,
  skills: Skills,
  languages: Languages,
}
