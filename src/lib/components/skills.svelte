<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

{#if content.skills.length}
  <CvSection id={section.id} title={section.title}>
    <dl class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each content.skills as group}
        <div>
          <dt class="text-sm font-semibold text-gray-900 dark:text-white">{group.area}</dt>
          <dd class="mt-2 flex flex-wrap gap-1.5">
            {#each group.items as item}
              <span
                class="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-700 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-500/10 dark:text-teal-300 dark:ring-teal-400/30"
                >{item}</span
              >
            {/each}
          </dd>
        </div>
      {/each}
    </dl>
  </CvSection>
{/if}
