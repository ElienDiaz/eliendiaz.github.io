<!--
  Icon for a profile link (GitHub, LinkedIn, email…). Decorative: the link's text
  or aria-label says what it is. Brand icons: Font Awesome Free (CC BY 4.0,
  https://fontawesome.com/license/free); "email" and "website": Heroicons (MIT).
-->
<script lang="ts">
  import {
    faBluesky,
    faGithub,
    faGoogleScholar,
    faInstagram,
    faLinkedin,
    faOrcid,
    faSoundcloud,
    faXTwitter,
    faYoutube,
  } from "@fortawesome/free-brands-svg-icons"
  import type { LinkIconName } from "./names.ts"

  let { name, class: className = "h-4 w-4" }: { name: LinkIconName; class?: string } = $props()

  type Brand = { icon: [number, number, unknown, unknown, string | string[]] }
  const brands: Partial<Record<LinkIconName, Brand>> = {
    github: faGithub,
    linkedin: faLinkedin,
    soundcloud: faSoundcloud,
    instagram: faInstagram,
    youtube: faYoutube,
    orcid: faOrcid,
    googlescholar: faGoogleScholar,
    x: faXTwitter,
    bluesky: faBluesky,
  }

  const brand = $derived(brands[name])
  const paths = $derived(brand ? [brand.icon[4]].flat() : [])
</script>

{#if brand}
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {brand.icon[0]} {brand.icon[1]}" class="{className} shrink-0 fill-current">
    {#each paths as d}<path {d} />{/each}
  </svg>
{:else if name === "email"}
  <!-- Heroicons "envelope" -->
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="{className} shrink-0">
    <path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" />
  </svg>
{:else}
  <!-- Heroicons "globe-alt" -->
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class="{className} shrink-0">
    <path stroke-linecap="round" stroke-linejoin="round" d="M12 21a9.004 9.004 0 0 0 8.716-6.747M12 21a9.004 9.004 0 0 1-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 0 1 7.843 4.582M12 3a8.997 8.997 0 0 0-7.843 4.582m15.686 0A11.953 11.953 0 0 1 12 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0 1 21 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0 1 12 15.75c-3.162 0-6.133-.815-8.716-2.247m0 0A9.004 9.004 0 0 1 3 12c0-1.605.42-3.113 1.157-4.418" />
  </svg>
{/if}
