<script lang="ts">
  import BibTeXIcon from "../icons/bibtex-icon.svelte"
  import LinkIcon from "../icons/link-icon.svelte"
  import type { Publication } from "../types.ts"

  let { publication }: { publication: Publication } = $props()

  let showBibTeX = $state(false)
  let msg = $state("")

  const copyBibTeX = async () => {
    try {
      await navigator.clipboard.writeText(publication.bibTeX)
      msg = "BibTeX copied to clipboard!"
      setTimeout(() => (msg = ""), 3_000)
    } catch (err) {
      msg = `Error: copying to clipboard failed! ${err}`
    }
  }

  const firstPaper = $derived(publication.links.find((l) => l.kind === "paper"))
</script>

<article
  class="mb-4 flex flex-col gap-4 rounded-lg bg-white p-4 shadow-sm ring-1 ring-gray-200 md:flex-row dark:bg-gray-900 dark:ring-gray-800"
>
  <a href={firstPaper?.url} target="_blank" rel="noopener" class="shrink-0 md:w-72">
    <img
      src={publication.preview}
      loading="lazy"
      decoding="async"
      width="512"
      height="288"
      class="aspect-video w-full rounded object-cover ring-1 ring-gray-200 dark:ring-gray-700"
      alt="Preview of “{publication.title}”"
    />
  </a>
  <div class="min-w-0">
    <div>
      <h3 class="text-lg font-semibold text-gray-900 dark:text-white">{publication.title}</h3>
      <div class="text-sm italic text-gray-600 dark:text-gray-400">{publication.venue}, {publication.year}</div>
      {#if publication.note}
        <p class="mt-1 inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-800 ring-1 ring-inset ring-amber-600/30 dark:bg-amber-400/10 dark:text-amber-300 dark:ring-amber-400/30">
          <!-- Heroicons "trophy" (MIT) -->
          <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
            ><path stroke-linecap="round" stroke-linejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 0 1 3 3h-15a3 3 0 0 1 3-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 0 1-.982-3.172M9.497 14.25a7.454 7.454 0 0 0 .981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 0 0 7.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 0 0 2.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.492a46.32 46.32 0 0 1 2.916.52 6.003 6.003 0 0 1-5.395 4.972m0 0a6.726 6.726 0 0 1-2.749 1.35m0 0a6.772 6.772 0 0 1-3.044 0" /></svg
          >
          {publication.note}
        </p>
      {/if}
      <div class="mt-1 text-sm text-gray-700 dark:text-gray-300">
        {#each publication.authors as author, i}
          {@const sep = i < publication.authors.length - 1 ? ", " : ""}
          {#if author.url}
            <a
              href={author.url}
              class="underline hover:text-teal-600 dark:hover:text-teal-400"
              target="_blank"
              rel="noopener">{author.name}</a
            >
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 640 512"
              class="ml-0.5 inline h-3.5 w-3.5 fill-current opacity-60"
              ><path
                d="M579.8 267.7c56.5-56.5 56.5-148 0-204.5c-50-50-128.8-56.5-186.3-15.4l-1.6 1.1c-14.4 10.3-17.7 30.3-7.4 44.6s30.3 17.7 44.6 7.4l1.6-1.1c32.1-22.9 76-19.3 103.8 8.6c31.5 31.5 31.5 82.5 0 114L422.3 334.8c-31.5 31.5-82.5 31.5-114 0c-27.9-27.9-31.5-71.8-8.6-103.8l1.1-1.6c10.3-14.4 6.9-34.4-7.4-44.6s-34.4-6.9-44.6 7.4l-1.1 1.6C206.5 251.2 213 330 263 380c56.5 56.5 148 56.5 204.5 0L579.8 267.7zM60.2 244.3c-56.5 56.5-56.5 148 0 204.5c50 50 128.8 56.5 186.3 15.4l1.6-1.1c14.4-10.3 17.7-30.3 7.4-44.6s-30.3-17.7-44.6-7.4l-1.6 1.1c-32.1 22.9-76 19.3-103.8-8.6C74 372 74 321 105.5 289.5L217.7 177.2c31.5-31.5 82.5-31.5 114 0c27.9 27.9 31.5 71.8 8.6 103.9l-1.1 1.6c-10.3 14.4-6.9 34.4 7.4 44.6s34.4 6.9 44.6-7.4l1.1-1.6C433.5 260.8 427 182 377 132c-56.5-56.5-148-56.5-204.5 0L60.2 244.3z"
              /></svg
            >{sep}
          {:else if author.isSelf}
            <strong class="font-semibold text-gray-900 dark:text-white">{author.name}</strong>{sep}
          {:else}
            {author.name}{sep}
          {/if}
        {/each}
      </div>
    </div>

    <ul class="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm">
      {#each publication.links as link}
        <li class="flex items-center gap-1.5">
          <LinkIcon kind={link.kind} />
          <a
            class="underline hover:text-teal-600 dark:hover:text-teal-400"
            href={link.url}
            target="_blank"
            rel="noopener">{link.label}</a
          >{#if link.size}<span class="text-xs text-gray-500 dark:text-gray-400">{link.size}</span>{/if}
        </li>
      {/each}
    </ul>

    <div class="mt-3 flex items-center gap-1.5 text-sm">
        <BibTeXIcon />
        <button
          type="button"
          class="underline hover:text-teal-600 dark:hover:text-teal-400"
          aria-expanded={showBibTeX}
          onclick={() => (showBibTeX = !showBibTeX)}
        >
          BibTeX
        </button>
        <button
          type="button"
          class="inline"
          aria-label="Copy BibTeX to clipboard"
          title="Copy BibTeX to clipboard"
          onclick={copyBibTeX}
        >
          <svg
            aria-hidden="true"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 448 512"
            class="ml-1 inline h-4 w-4 fill-current"
            ><path
              d="M384 336l-192 0c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l140.1 0L400 115.9 400 320c0 8.8-7.2 16-16 16zM192 384l192 0c35.3 0 64-28.7 64-64l0-204.1c0-12.7-5.1-24.9-14.1-33.9L366.1 14.1c-9-9-21.2-14.1-33.9-14.1L192 0c-35.3 0-64 28.7-64 64l0 256c0 35.3 28.7 64 64 64zM64 128c-35.3 0-64 28.7-64 64L0 448c0 35.3 28.7 64 64 64l192 0c35.3 0 64-28.7 64-64l0-32-48 0 0 32c0 8.8-7.2 16-16 16L64 464c-8.8 0-16-7.2-16-16l0-256c0-8.8 7.2-16 16-16l32 0 0-48-32 0z"
            /></svg
          >
        </button>
        <span role="status" class="text-xs text-green-700 dark:text-green-400">{msg}</span>
    </div>
    {#if showBibTeX}
      <pre
        class="mt-2 overflow-x-auto rounded bg-gray-50 p-3 text-xs text-gray-800 dark:bg-gray-950 dark:text-gray-200">{publication.bibTeX}</pre>
    {/if}
  </div>
</article>
