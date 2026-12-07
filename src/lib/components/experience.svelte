<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import TimelineItem from "./timeline-item.svelte"
  import { formatPeriod } from "../format.ts"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

<CvSection id={section.id} title={section.title}>
  <ul class="space-y-3">
    {#each content.jobs as job}
      <TimelineItem
        organization={job.organization}
        heading={job.title}
        lines={job.detail ? [job.detail] : []}
        period={formatPeriod(job.period)}
        highlights={job.highlights}
      />
    {/each}
  </ul>

  {#if content.service.length}
    <h3 class="mb-3 mt-6 text-base font-semibold text-gray-900 dark:text-white">Service</h3>
    <ul class="space-y-3">
      {#each content.service as entry}
        <li class="rounded-lg bg-white p-4 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
          <div class="sm:flex sm:items-baseline sm:justify-between sm:gap-4">
            <h4 class="font-semibold text-gray-900 dark:text-white">{entry.title}</h4>
            <p class="shrink-0 text-sm text-gray-500 tabular-nums dark:text-gray-400">{formatPeriod(entry.period)}</p>
          </div>
          <p class="text-sm text-gray-700 dark:text-gray-300">{entry.detail}</p>
        </li>
      {/each}
    </ul>
  {/if}
</CvSection>
