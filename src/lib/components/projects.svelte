<script lang="ts">
  import CvSection from "./cv-section.svelte"
  import type { Content, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
</script>

{#if content.projects.length}
  <CvSection id={section.id} title={section.title}>
    <ul class="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {#each content.projects as project}
        <li class="flex flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
          <!-- The picture opens the same link as the text link below. It's a duplicate,
               so it's left out of the tab order and hidden from screen readers. -->
          {#snippet picture()}
            {#if project.image}
              <img src={project.image} alt="" loading="lazy" decoding="async" width="640" height="360" class="aspect-video w-full object-cover" />
            {:else}
              <!-- No image yet: a neutral panel keeps the cards aligned. -->
              <div class="flex aspect-video w-full items-center justify-center bg-linear-to-br from-teal-600 to-gray-900 p-4 text-center text-lg font-semibold text-white">
                {project.name}
              </div>
            {/if}
          {/snippet}
          {#if project.url}
            <a
              href={project.url}
              target={project.url.startsWith("/") ? undefined : "_blank"}
              rel={project.url.startsWith("/") ? undefined : "noopener"}
              data-sveltekit-reload={project.url.startsWith("/") ? true : undefined}
              tabindex="-1"
              aria-hidden="true"
              class="block transition-opacity hover:opacity-90"
              >{@render picture()}</a
            >
          {:else}
            {@render picture()}
          {/if}
          <div class="flex flex-1 flex-col p-4">
            <h3 class="font-semibold text-gray-900 dark:text-white">{project.name}</h3>
            <p class="mt-1 flex-1 text-sm text-gray-700 dark:text-gray-300">{project.description}</p>
            <ul class="mt-3 flex flex-wrap gap-1.5" aria-label="Topics">
              {#each project.tags as tag}
                <li class="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700 dark:bg-gray-800 dark:text-gray-300">{tag}</li>
              {/each}
            </ul>
            {#if project.url}
              <a
                href={project.url}
                target={project.url.startsWith("/") ? undefined : "_blank"}
                rel={project.url.startsWith("/") ? undefined : "noopener"}
                data-sveltekit-reload={project.url.startsWith("/") ? true : undefined}
                class="mt-3 text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
                >{project.urlLabel ?? "Open"} →</a
              >
            {/if}
          </div>
        </li>
      {/each}
    </ul>
  </CvSection>
{/if}
