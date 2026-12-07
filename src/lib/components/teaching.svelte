<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import TimelineItem from "./timeline-item.svelte"
  import { formatPeriod } from "../format.ts"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

<CvSection id={section.id} title={section.title}>
  <ul class="grid grid-cols-1 gap-3 lg:grid-cols-2">
    {#each content.teaching as entry}
      <TimelineItem
        organization={entry.organization}
        heading={entry.title}
        lines={[entry.course]}
        period={formatPeriod(entry.period)}
        highlights={entry.highlights}
      />
    {/each}
  </ul>
</CvSection>
