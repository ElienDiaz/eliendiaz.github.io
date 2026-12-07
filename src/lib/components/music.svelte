<script lang="ts">
  import Carousel from "./carousel.svelte"
  import CvSection from "./cv-section.svelte"
  import { formatYears } from "../format.ts"
  import type { Content, MusicItem, Section } from "../types.ts"

  let { section, content }: { section: Section; content: Content } = $props()
  const music = $derived(content.music)

  const linkLabel: Record<MusicItem["kind"], string> = {
    youtube: "Watch on YouTube",
    soundcloud: "Listen on SoundCloud",
    playlist: "Open the playlist",
  }
</script>

<!-- One performance or track in a carousel. -->
{#snippet musicCard(item: MusicItem)}
  <!-- The picture opens the same link as the text link below. It's a duplicate,
       so it's left out of the tab order and hidden from screen readers. -->
  <a href={item.url} target="_blank" rel="noopener" tabindex="-1" aria-hidden="true" class="group relative block">
    {#if item.image}
      <img src={item.image} alt="" loading="lazy" decoding="async" width="640" height="360" class="aspect-video w-full object-cover transition-opacity group-hover:opacity-90" />
    {:else}
      <div class="flex aspect-video w-full items-center justify-center bg-linear-to-br from-teal-600 to-gray-900 p-4 text-center text-lg font-semibold text-white">
        {item.title}
      </div>
    {/if}
    <span class="absolute bottom-2 right-2 rounded-full bg-black/70 px-2 py-0.5 text-xs font-medium text-white">
      {item.kind === "soundcloud" ? "Audio" : item.kind === "playlist" ? "Playlist" : "Video"}
    </span>
  </a>
  <div class="flex flex-1 flex-col p-4">
    <h4 class="font-semibold text-gray-900 dark:text-white">{item.title}</h4>
    <p class="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
      {item.ensemble}{item.year ? ` · ${item.year}` : ""}
    </p>
    {#if item.context}
      <p class="text-sm text-gray-500 dark:text-gray-400">{item.context}</p>
    {/if}
    {#if item.description}
      <p class="mt-2 text-sm text-gray-700 dark:text-gray-300">{item.description}</p>
    {/if}
    <a href={item.url} target="_blank" rel="noopener" class="mt-auto pt-3 text-sm font-medium text-teal-700 hover:underline dark:text-teal-400"
      >{linkLabel[item.kind]} →</a
    >
  </div>
{/snippet}

<CvSection id={section.id} title={section.title}>
  <!-- content/music.yaml intro, rendered from Markdown at build time. -->
  <p class="intro max-w-3xl text-sm leading-6 text-gray-700 dark:text-gray-300">{@html music.introHtml}</p>

  <div class="mt-6 space-y-8">
    {#each music.carousels as carousel}
      {#if carousel.items.length}
        <Carousel label={carousel.title} items={carousel.items} card={musicCard} />
      {/if}
    {/each}
  </div>

  {#if music.ensembles.length}
    <h3 class="mb-3 mt-8 text-base font-semibold text-gray-900 dark:text-white">Ensembles</h3>
    <ul class="grid grid-cols-1 gap-4 lg:grid-cols-3">
      {#each music.ensembles as ensemble}
        <li class="rounded-lg bg-white p-4 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
          <div class="flex items-baseline justify-between gap-3">
            <h4 class="font-semibold text-gray-900 dark:text-white">{ensemble.title}</h4>
            <p class="shrink-0 text-sm text-gray-500 tabular-nums dark:text-gray-400">{formatYears(ensemble.period)}</p>
          </div>
          <ul class="mt-2 space-y-1 text-sm text-gray-700 dark:text-gray-300">
            {#each ensemble.groups as group}
              <li>
                {#if group.url}
                  <a href={group.url} target="_blank" rel="noopener" class="underline hover:text-teal-700 dark:hover:text-teal-400"
                    >{group.name}</a
                  >
                {:else}
                  {group.name}
                {/if}
                {#if group.voicePart.length || group.instrument.length}<span class="text-gray-600 dark:text-gray-300">
                    · {[...group.voicePart, ...group.instrument].join(", ")}</span
                  >{/if}
                {#if group.note}<span class="text-gray-500 dark:text-gray-400"> · {group.note}</span>{/if}
              </li>
            {/each}
          </ul>
          {#each ensemble.highlights as highlight}
            <p class="mt-2 text-sm text-gray-600 dark:text-gray-400">{highlight}</p>
          {/each}
        </li>
      {/each}
    </ul>
  {/if}
</CvSection>

<style>
  .intro :global(a) {
    font-weight: 500;
    color: var(--color-teal-700);
  }
  :global(.dark) .intro :global(a) {
    color: var(--color-teal-400);
  }
  .intro :global(a:hover) {
    text-decoration: underline;
  }
</style>
