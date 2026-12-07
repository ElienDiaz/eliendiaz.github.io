<!-- One row of a timeline: logo, organization, role lines, dates, optional bullets. -->
<script lang="ts">
  import type { Organization } from "../types.ts"

  let {
    organization,
    heading,
    lines = [],
    period,
    highlights = [],
  }: {
    organization: Organization
    /** The row's main line (a job title or degree). */
    heading: string
    /** Smaller lines under the heading. */
    lines?: string[]
    period?: string
    highlights?: string[]
  } = $props()

  // Without a logo: the organization's initials, e.g. "GIT" for Georgia Institute of Technology.
  const initials = $derived(
    organization.name
      .split(/\s+/)
      .filter((w) => /^[A-Z]/.test(w))
      .map((w) => w[0])
      .join("")
      .slice(0, 3),
  )
</script>

<li class="flex gap-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
  {#if organization.logo}
    <!-- Logos sit on a white tile so they read in both themes. -->
    <div class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white p-1 ring-1 ring-gray-200 dark:ring-gray-700">
      <img
        src={organization.logo}
        alt=""
        loading="lazy"
        decoding="async"
        class="max-h-full max-w-full"
      />
    </div>
  {:else}
    <div
      class="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-teal-50 text-sm font-semibold tracking-wide text-teal-800 ring-1 ring-teal-600/20 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-400/30"
      aria-hidden="true"
    >
      {initials}
    </div>
  {/if}
  <div class="min-w-0 flex-1">
    <div class="sm:flex sm:items-baseline sm:justify-between sm:gap-4">
      <h3 class="font-semibold text-gray-900 dark:text-white">{heading}</h3>
      {#if period}
        <p class="shrink-0 text-sm text-gray-500 tabular-nums dark:text-gray-400">{period}</p>
      {/if}
    </div>
    <p class="text-sm text-gray-700 dark:text-gray-300">
      {#if organization.url}
        <a href={organization.url} target="_blank" rel="noopener" class="hover:underline">{organization.name}</a>
      {:else}
        {organization.name}
      {/if}
    </p>
    {#each lines as line}
      <p class="text-sm text-gray-500 dark:text-gray-400">{line}</p>
    {/each}
    {#if highlights.length}
      <ul class="mt-2 list-disc space-y-1 pl-5 text-sm text-gray-700 dark:text-gray-300">
        {#each highlights as highlight}
          <li>{highlight}</li>
        {/each}
      </ul>
    {/if}
  </div>
</li>
