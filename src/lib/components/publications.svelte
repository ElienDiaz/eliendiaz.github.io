<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import PublicationCard from "./publication.svelte"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

<CvSection id={section.id} title={section.title}>
  {#each content.publications as publication (publication.key)}
    <PublicationCard {publication} />
  {/each}
</CvSection>
