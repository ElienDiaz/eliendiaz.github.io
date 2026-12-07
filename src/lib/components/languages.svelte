<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

<CvSection id={section.id} title={section.title}>
  <ul class="grid grid-cols-1 gap-3 sm:grid-cols-2">
    {#each content.languages as language}
      <li class="rounded-lg bg-white p-3 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
        <h3 class="text-sm font-medium text-gray-900 dark:text-white">{language.name}</h3>
        <p class="mt-0.5 text-xs text-gray-600 dark:text-gray-400">{language.label}</p>
        <div class="mt-2 flex gap-1" aria-hidden="true">
          {#each [1, 2, 3, 4, 5] as step}
            <span
              class="h-1.5 flex-1 rounded-full {step <= language.level
                ? 'bg-green-600 dark:bg-green-500'
                : 'bg-gray-200 dark:bg-gray-700'}"
            ></span>
          {/each}
        </div>
      </li>
    {/each}
  </ul>
</CvSection>
