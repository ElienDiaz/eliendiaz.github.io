<script lang="ts">
  import Carousel from "./carousel.svelte"
  import CvSection from "./cv-section.svelte"
  import type { Content, Highlight, HighlightKind, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()

  const kindLabel: Record<HighlightKind, string> = {
    publication: "Publication",
    project: "Project",
    music: "Music",
    award: "Award",
    experience: "Experience",
  }
</script>

<!-- One highlight. The title link covers the whole card (see .card-link below). -->
{#snippet highlightCard(item: Highlight)}
  {#if item.image}
    <img src={item.image} alt="" loading="lazy" decoding="async" width="640" height="360" class="aspect-video w-full object-cover" />
  {:else}
    <div
      class="flex aspect-video w-full items-center justify-center bg-linear-to-br from-teal-600 to-gray-900 p-4 text-center text-lg font-semibold text-white"
      aria-hidden="true"
    >
      {item.title}
    </div>
  {/if}
  <div class="flex flex-1 flex-col p-4">
    <p class="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
      {kindLabel[item.kind]}{item.when ? ` · ${item.when}` : ""}
    </p>
    <h4 class="mt-1 font-semibold text-gray-900 dark:text-white">
      {#if item.url}
        <a href={item.url} target="_blank" rel="noopener" class="card-link hover:underline">{item.title}</a>
      {:else}
        {item.title}
      {/if}
    </h4>
    <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">{item.blurb ?? item.detail}</p>
  </div>
{/snippet}

<CvSection id={section.id} title={section.title}>
  <p class="max-w-3xl text-base leading-7 text-gray-800 dark:text-gray-200">
    {content.profile.summary}
  </p>

  <!-- content/about.md; left out when that file is empty. -->
  {#if content.aboutHtml}
    <details class="group mt-3 max-w-3xl">
      <summary class="cursor-pointer text-sm font-medium text-teal-700 hover:underline dark:text-teal-400">
        <span class="group-open:hidden">Read more</span>
        <span class="hidden group-open:inline">Show less</span>
      </summary>
      <!-- content/about.md, rendered at build time. -->
      <div class="prose-text mt-3">{@html content.aboutHtml}</div>
    </details>
  {/if}

  <!-- Entries tagged `highlight:` in the content files, newest first. A row on
       phones; on wider screens a grid of up to 3, or a carousel with more. -->
  {#if content.highlights.length}
    <div class="mt-6">
      <Carousel label="Highlights" items={content.highlights} card={highlightCard} count={false} gridWhenFew autoplay />
    </div>
  {/if}

</CvSection>

<style>
  /* A highlight's title link also covers the image and text, so the whole card is clickable. */
  .card-link::after {
    content: "";
    position: absolute;
    inset: 0;
  }
  .card-link:focus-visible {
    outline: none;
  }
  :global(li):has(.card-link:focus-visible) {
    outline: 2px solid var(--color-teal-600);
    outline-offset: 2px;
  }
  .prose-text :global(p) {
    padding-bottom: 0.75rem;
    font-size: 0.875rem;
    line-height: 1.5rem;
    color: var(--color-gray-600);
  }
  :global(.dark) .prose-text :global(p) {
    color: var(--color-gray-400);
  }
  .prose-text :global(a) {
    font-weight: 500;
    color: var(--color-teal-700);
  }
  :global(.dark) .prose-text :global(a) {
    color: var(--color-teal-400);
  }
  .prose-text :global(a:hover) {
    text-decoration: underline;
  }
</style>
