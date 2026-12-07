<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import TimelineItem from "./timeline-item.svelte"
  import { formatPeriod } from "../format.ts"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

<CvSection id={section.id} title={section.title}>
  <ul class="space-y-3">
    {#each content.education as entry}
      <TimelineItem
        organization={entry.organization}
        heading={entry.degree}
        lines={entry.detail ? [entry.detail] : []}
        period={formatPeriod(entry.period)}
      />
    {/each}
  </ul>
</CvSection>
