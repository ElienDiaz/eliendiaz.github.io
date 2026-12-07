<!--
  /print/: choose a version of the printable CV (site.yaml `print`), to view and
  print or to download as a PDF.
-->
<script lang="ts">
  import { cvFileName, cvPage, cvPdf, cvVersions } from "#lib/cv.js"
  import type { PageProps } from "./$types"

  let { data }: PageProps = $props()

  const content = $derived(data.content)
  const profile = $derived(content.profile)
</script>

<svelte:head>
  <title>{profile.name} · Printable CV</title>
  <meta name="description" content="Printable CVs of {profile.name}: full, academic and music, as pages or PDFs." />
  <link rel="canonical" href={new URL("print/", content.site.url).href} />
</svelte:head>

<main class="mx-auto min-h-screen max-w-3xl px-4 py-10 sm:px-6">
  <a href="/" class="text-sm text-teal-700 underline dark:text-teal-400">← Back to the site</a>
  <h1 class="mt-4 text-2xl font-bold text-gray-900 dark:text-white">Printable CV</h1>
  <p class="mt-1 text-gray-600 dark:text-gray-400">Choose a version to view and print, or download it as a PDF.</p>

  <ul class="mt-6 grid gap-4 sm:grid-cols-3">
    {#each cvVersions as version}
      {@const config = content.site.print[version]}
      <li class="flex flex-col rounded-lg bg-white p-5 shadow-sm ring-1 ring-gray-200 dark:bg-gray-900 dark:ring-gray-800">
        <h2 class="font-semibold text-gray-900 dark:text-white">{config.label}</h2>
        {#if config.description}
          <p class="mt-1 text-sm text-gray-600 dark:text-gray-400">{config.description}</p>
        {/if}
        <div class="mt-auto flex gap-2 pt-4 text-sm">
          <a href={cvPage(version)} class="rounded-md bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-600">View</a>
          <a
            href={cvPdf(version)}
            download={cvFileName(profile.name, config.label)}
            data-sveltekit-reload
            class="rounded-md px-3 py-1.5 font-medium text-teal-800 ring-1 ring-inset ring-teal-700/40 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-gray-800"
            >PDF</a
          >
        </div>
      </li>
    {/each}
  </ul>
</main>
