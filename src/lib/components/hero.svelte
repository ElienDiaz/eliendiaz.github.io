<script lang="ts">
  import { onMount } from "svelte"
  import { bannerScript, defaultBannerCss } from "../banner.ts"
  import { cvFileName, cvPage, cvPdf, cvVersions } from "../cv.ts"
  import LinkIconBrand from "../icons/link-icon-brand.svelte"
  import type { Content } from "../types.ts"

  let { content }: { content: Content } = $props()

  // Close the CV menu on a click outside it or on Escape.
  let cvMenu: HTMLDetailsElement
  onMount(() => {
    const close = (e: Event) => {
      if (!cvMenu.open) return
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !cvMenu.contains(e.target as Node)) {
        cvMenu.open = false
        if (e instanceof KeyboardEvent) cvMenu.querySelector("summary")?.focus()
      }
    }
    document.addEventListener("click", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("click", close)
      document.removeEventListener("keydown", close)
    }
  })

  const profile = $derived(content.profile)
  // The cards under the name: site.yaml hero.highlights.
  //const highlights = $derived(content.site.hero.highlights)

  // A slice is about 42% of the banner's width on phones and 25% from 768 px up.
  const sizes = "(max-width: 767px) 42vw, 25vw"
  const bannerCount = $derived(content.banner.length)

  const buttonClass =
    "inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium ring-1 ring-inset ring-gray-300 bg-white text-gray-800 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-100 dark:ring-gray-700 dark:hover:bg-gray-700"
</script>

<svelte:head>
  <!-- Which banner images show: the first ones in the file, unless the script
       (which runs before the first paint) picks others at random. -->
  {@html `<style>${defaultBannerCss(bannerCount)}</style>`}
  {@html `<script>${bannerScript(bannerCount)}</script>`}
</svelte:head>

<header class="bg-white dark:bg-gray-900">
  <!--
    The banner: up to 5 images from content/banner.yaml (3 on phones) in slanted
    strips, picked at random on each load (src/lib/banner.ts). Every image is here
    as a hidden, lazy-loaded slice; the stylesheets in <svelte:head> show the chosen
    ones, so the others are never downloaded. Built by `npm run images`.
  -->
  <div class="banner" aria-hidden={content.banner.every((b) => !b.alt) ? "true" : undefined}>
    {#each content.banner as image, i}
      <picture class="banner-slice" data-i={i}>
        <source type="image/avif" srcset="{image.base}-480.avif 480w, {image.base}-960.avif 960w" sizes={sizes} />
        <source type="image/webp" srcset="{image.base}-480.webp 480w, {image.base}-960.webp 960w" sizes={sizes} />
        <img
          src="{image.base}-480.webp"
          alt={image.alt ?? ""}
          width="960"
          height="768"
          loading="lazy"
          decoding="async"
          style="object-position: {image.focus[0] * 100}% {image.focus[1] * 100}%"
        />
      </picture>
    {/each}
  </div>
  <div class="mx-auto max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
    <div class="-mt-12 sm:-mt-16 sm:flex sm:items-end sm:gap-6">
      <picture class="relative shrink-0">
        <source srcset="/media/profile-256.avif" type="image/avif" />
        <img
          class="h-24 w-24 rounded-full ring-4 ring-white sm:h-32 sm:w-32 dark:ring-gray-900"
          src="/media/profile-256.webp"
          width="128"
          height="128"
          alt="Portrait of {profile.name}"
        />
      </picture>
      <div class="mt-4 min-w-0 sm:pb-1">
        <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl dark:text-white">{profile.name}</h1>
        <p class="text-base font-medium text-gray-700 dark:text-gray-300">
          {profile.role} ·
          {#if profile.affiliation.url}
            <a href={profile.affiliation.url} target="_blank" rel="noopener" class="hover:underline">{profile.affiliation.name}</a>
          {:else}
            {profile.affiliation.name}
          {/if}
        </p>
      </div>
    </div>

    <p class="mt-4 max-w-3xl text-lg text-gray-700 dark:text-gray-300">{profile.tagline}</p>

    <div class="mt-4 flex flex-wrap gap-2">
      <a href="mailto:{profile.email}" class={buttonClass}>
        <LinkIconBrand name="email" class="h-4 w-4 text-teal-600 dark:text-teal-400" />
        {profile.email}
      </a>
      <!-- The printable CVs (site.yaml `print`): each version as a page or a PDF.
           A <details> menu, so it opens without JavaScript. -->
      <details class="relative" bind:this={cvMenu}>
        <summary class="{buttonClass} cursor-pointer list-none [&::-webkit-details-marker]:hidden">
          <!-- Heroicons "printer" (MIT) -->
          <svg aria-hidden="true" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
            ><path
              stroke-linecap="round"
              stroke-linejoin="round"
              d="M6.72 13.829c-.24.03-.48.062-.72.096m.72-.096a42.415 42.415 0 0 1 10.56 0m-10.56 0L6.34 18m10.94-4.171c.24.03.48.062.72.096m-.72-.096L17.66 18m0 0 .229 2.523a1.125 1.125 0 0 1-1.12 1.227H7.231c-.662 0-1.18-.568-1.12-1.227L6.34 18m11.318 0h1.091A2.25 2.25 0 0 0 21 15.75V9.456c0-1.081-.768-2.015-1.837-2.175a48.055 48.055 0 0 0-1.913-.247M6.34 18H5.25A2.25 2.25 0 0 1 3 15.75V9.456c0-1.081.768-2.015 1.837-2.175a48.041 48.041 0 0 1 1.913-.247m10.5 0a48.536 48.536 0 0 0-10.5 0m10.5 0V3.375c0-.621-.504-1.125-1.125-1.125h-8.25c-.621 0-1.125.504-1.125 1.125v3.659M18 10.5h.008v.008H18V10.5Zm-3 0h.008v.008H15V10.5Z"
            /></svg
          >
          CV
          <!-- Heroicons "chevron-down" (MIT) -->
          <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"
            ><path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5" /></svg
          >
        </summary>
        <ul
          class="absolute left-0 z-20 mt-1 w-64 rounded-md bg-white p-1 text-sm shadow-lg ring-1 ring-gray-200 dark:bg-gray-800 dark:ring-gray-700"
        >
          {#each cvVersions as version}
            {@const config = content.site.print[version]}
            <li class="flex items-center gap-1 rounded px-2 py-1.5">
              <a href={cvPage(version)} class="flex-1 font-medium text-gray-800 hover:underline dark:text-gray-100">{config.label}</a>
              <a
                href={cvPdf(version)}
                download={cvFileName(profile.name, config.label)}
                data-sveltekit-reload
                aria-label="{config.label} as a PDF"
                class="inline-flex items-center gap-1 rounded px-2 py-0.5 text-teal-700 hover:bg-teal-50 dark:text-teal-300 dark:hover:bg-gray-700"
              >
                <!-- Heroicons "arrow-down-tray" (MIT) -->
                <svg aria-hidden="true" class="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"
                  ><path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    d="M3 16.5v2.25A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75V16.5M16.5 12 12 16.5m0 0L7.5 12m4.5 4.5V3"
                  /></svg
                >
                PDF
              </a>
            </li>
          {/each}
          <li class="mt-1 border-t border-gray-200 px-2 pt-1.5 pb-1 dark:border-gray-700">
            <a href="/print/" class="text-gray-600 hover:underline dark:text-gray-400">Compare the versions</a>
          </li>
        </ul>
      </details>
      {#each profile.links as link}
        <a href={link.url} class={buttonClass} target="_blank" rel="noopener me">
          <LinkIconBrand name={link.icon ?? "website"} />
          {link.label}
        </a>
      {/each}
    </div>

<!--
    {#if highlights}
    <dl class="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {#each highlights as item}
        <div class="flex flex-col rounded-lg bg-gray-50 p-4 ring-1 ring-inset ring-gray-200 dark:bg-gray-800 dark:ring-gray-700">
          <dt class="text-sm text-gray-600 dark:text-gray-400">{item.label}</dt>
          <dd class="order-first text-2xl font-semibold text-gray-900 dark:text-white">{item.value}</dd>
        </div>
      {/each}
    </dl>
    {/if}
    -->
  </div>
</header>

<style>
  .banner {
    position: relative;
    overflow: hidden;
    aspect-ratio: 3 / 1;
    /* The slant is in container widths (cqw): about 15 degrees from vertical at
       either aspect ratio. --gap is the thin line between strips. */
    container-type: inline-size;
    --slant: 9cqw;
    --gap: 3px;
  }
  @media (min-width: 768px) {
    .banner {
      aspect-ratio: 5 / 1;
      --slant: 5.4cqw;
    }
  }
  /* Hidden until a stylesheet from src/lib/banner.ts shows it in a slot. Each strip
     is a parallelogram; neighbors overlap by --slant and are cut apart, --gap wide. */
  .banner-slice {
    display: none;
    position: absolute;
    top: 0;
    bottom: 0;
    left: calc(var(--slot) * 100cqw / var(--n) - var(--slant) / 2);
    width: calc(100cqw / var(--n) + var(--slant));
    clip-path: polygon(
      var(--lt, calc(var(--slant) + var(--gap))) 0,
      100% 0,
      var(--rb, calc(100% - var(--slant))) 100%,
      var(--lb, var(--gap)) 100%
    );
  }
  .banner-slice img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
</style>
