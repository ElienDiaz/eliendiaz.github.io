<!-- Sticky top navigation. Highlights the section currently on screen. -->
<script lang="ts">
  import { onMount } from "svelte"
  import ThemeToggle from "./theme-toggle.svelte"
  import type { SectionId } from "../types.ts"

  // The sections with a `nav` label in site.yaml, in page order.
  let { name, links }: { name: string; links: { id: SectionId; label: string }[] } = $props()

  let menuOpen = $state(false)
  let active = $state("")

  const closeMenu = () => (menuOpen = false)

  onMount(() => {
    // The active section is the last one whose top has passed the band
    // just under the nav bar.
    const sections = links
      .map((l) => document.getElementById(l.id))
      .filter((el): el is HTMLElement => el !== null)
    const update = () => {
      const line = 96
      let current = ""
      for (const section of sections) {
        if (section.getBoundingClientRect().top <= line) current = section.id
      }
      // At the very bottom, the last sections can't reach the line: pick the last one on screen.
      const atBottom = innerHeight + scrollY >= document.documentElement.scrollHeight - 2
      if (atBottom) {
        const visible = sections.filter((s) => s.getBoundingClientRect().top < innerHeight)
        current = visible.at(-1)?.id ?? current
      }
      active = current
    }
    update()
    addEventListener("scroll", update, { passive: true })
    addEventListener("resize", update)
    return () => {
      removeEventListener("scroll", update)
      removeEventListener("resize", update)
    }
  })

  const linkClass = (id: string) =>
    `rounded-md px-3 py-2 text-sm font-medium ${
      active === id
        ? "bg-gray-900 text-white dark:bg-gray-700"
        : "text-gray-300 hover:bg-gray-700 hover:text-white"
    }`
</script>

<nav class="sticky top-0 z-20 bg-gray-800 dark:border-b dark:border-gray-800 dark:bg-gray-900" aria-label="Main">
  <div class="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
    <div class="flex h-16 items-center justify-between">
      <div class="flex items-center">
        <a href="/" onclick={closeMenu} class="shrink-0 text-base font-semibold text-white hover:text-teal-300">
          {name}
        </a>
        <div class="ml-6 hidden lg:flex items-baseline space-x-1">
          {#each links as link}
            <a
              href="/#{link.id}"
              class={linkClass(link.id)}
              aria-current={active === link.id ? "true" : undefined}>{link.label}</a
            >
          {/each}
        </div>
      </div>
      <div class="flex items-center gap-1">
        <a
          href="/print/combined/"
          class="hidden sm:inline-block rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
          >CV</a
        >
        <ThemeToggle />
        <button
          type="button"
          class="lg:hidden inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-hidden focus:ring-2 focus:ring-white"
          aria-controls="mobile-menu"
          aria-expanded={menuOpen}
          onclick={() => (menuOpen = !menuOpen)}
        >
          <span class="sr-only">{menuOpen ? "Close" : "Open"} main menu</span>
          <svg class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" aria-hidden="true">
            {#if menuOpen}
              <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
            {:else}
              <path stroke-linecap="round" stroke-linejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
            {/if}
          </svg>
        </button>
      </div>
    </div>
  </div>

  <div class="lg:hidden" id="mobile-menu">
    {#if menuOpen}
      <div class="flex flex-col space-y-1 px-2 pb-3 pt-2 sm:px-3">
        {#each links as link}
          <a href="/#{link.id}" class={linkClass(link.id)} onclick={closeMenu}>{link.label}</a>
        {/each}
        <a
          href="/print/combined/"
          class="sm:hidden rounded-md px-3 py-2 text-sm font-medium text-gray-300 hover:bg-gray-700 hover:text-white"
          onclick={closeMenu}>CV</a
        >
      </div>
    {/if}
  </div>
</nav>
