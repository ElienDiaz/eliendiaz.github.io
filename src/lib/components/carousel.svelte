<!--
  A horizontal carousel of cards; the caller renders each card with the `card`
  snippet. Used by the Music carousels and the About section's highlights.

  Without JavaScript it is a plain scrollable row with snap points. On touch
  screens a swipe moves one card (snap-always), and swiping past either end doesn't
  trigger the browser's back/forward gesture (overscroll-x-contain). With
  JavaScript, previous/next buttons move one card at a time and disable at either
  end; they are hidden when every card fits.

  Options:
    count      show the number of cards after the title
    gridWhenFew  with 3 cards or fewer, a grid from 640 px up (a row only on phones)
    autoplay   move on one card every few seconds, back to the start after the last;
               pauses while hovered or focused, stops for good once the visitor
               scrolls, swipes, clicks or presses a key in it, and never runs for
               visitors who ask for reduced motion
-->
<script lang="ts" generics="T extends { title: string }">
  import { onMount, type Snippet } from "svelte"

  let {
    label,
    items,
    card,
    count = true,
    gridWhenFew = false,
    autoplay = false,
  }: {
    label: string
    items: T[]
    card: Snippet<[T]>
    count?: boolean
    gridWhenFew?: boolean
    autoplay?: boolean
  } = $props()

  const AUTOPLAY_MS = 6000

  let region: HTMLDivElement
  let track: HTMLUListElement
  let atStart = $state(true)
  let atEnd = $state(false)
  let ready = $state(false)

  const grid = $derived(gridWhenFew && items.length <= 3)

  const update = () => {
    if (!track) return
    atStart = track.scrollLeft <= 2
    atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2
  }

  const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches

  /** Scroll by one card (plus the gap), so cards stay aligned to the snap points. */
  const step = (dir: 1 | -1) => {
    const first = track.querySelector("li")
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const width = first ? first.getBoundingClientRect().width + gap : track.clientWidth
    track.scrollBy({ left: dir * width, behavior: reducedMotion() ? "auto" : "smooth" })
  }

  const onKeydown = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") step(1)
    else if (e.key === "ArrowLeft") step(-1)
    else return
    e.preventDefault()
  }

  onMount(() => {
    ready = true
    update()
    const resize = new ResizeObserver(update)
    resize.observe(track)
    if (!autoplay || reducedMotion()) return () => resize.disconnect()

    // Autoplay: only while the carousel is on screen, the tab is visible, and the
    // visitor isn't hovering or focused in it; stopped by any interaction.
    let visible = false
    let hovered = false
    let focused = false
    let stopped = false
    const advance = () => {
      if (stopped || !visible || hovered || focused || document.hidden) return
      if (track.scrollWidth <= track.clientWidth + 2) return // every card fits
      if (atEnd) track.scrollTo({ left: 0, behavior: "smooth" })
      else step(1)
    }
    const timer = setInterval(advance, AUTOPLAY_MS)
    const seen = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.5 })
    seen.observe(region)

    const stop = () => (stopped = true)
    const listeners: [EventTarget, string, () => void][] = [
      [region, "pointerenter", () => (hovered = true)],
      [region, "pointerleave", () => (hovered = false)],
      [region, "focusin", () => (focused = true)],
      [region, "focusout", () => (focused = false)],
      [region, "pointerdown", stop],
      [region, "keydown", stop],
      [track, "wheel", stop],
      [track, "touchstart", stop],
    ]
    for (const [target, type, fn] of listeners) target.addEventListener(type, fn, { passive: true })

    return () => {
      resize.disconnect()
      seen.disconnect()
      clearInterval(timer)
      for (const [target, type, fn] of listeners) target.removeEventListener(type, fn)
    }
  })

  const buttonClass =
    "inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-sm ring-1 ring-gray-300 hover:bg-gray-50 disabled:cursor-default disabled:opacity-40 disabled:hover:bg-white dark:bg-gray-800 dark:text-gray-200 dark:ring-gray-700 dark:hover:bg-gray-700 dark:disabled:hover:bg-gray-800"
</script>

<div role="region" aria-roledescription="carousel" aria-label={label} bind:this={region}>
  <div class="mb-3 flex min-h-9 items-center justify-between gap-4">
    <h3 class="text-base font-semibold text-gray-900 dark:text-white">
      {label}
      {#if count}<span class="text-sm font-normal text-gray-500 dark:text-gray-400">({items.length})</span>{/if}
    </h3>
    {#if ready && !(atStart && atEnd)}
      <div class="flex gap-2">
        <button type="button" class={buttonClass} aria-label="Previous" disabled={atStart} onclick={() => step(-1)}>
          <!-- Heroicons "chevron-left" (MIT) -->
          <svg aria-hidden="true" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"
            ><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg
          >
        </button>
        <button type="button" class={buttonClass} aria-label="Next" disabled={atEnd} onclick={() => step(1)}>
          <!-- Heroicons "chevron-right" (MIT) -->
          <svg aria-hidden="true" class="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor"
            ><path stroke-linecap="round" stroke-linejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg
          >
        </button>
      </div>
    {/if}
  </div>

  <!-- The scrollable row must be reachable and scrollable by keyboard. -->
  <!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
  <ul
    bind:this={track}
    onscroll={update}
    onkeydown={onKeydown}
    tabindex="0"
    aria-label="{label}, use the arrow keys to scroll"
    class="carousel -mx-1 flex snap-x snap-mandatory touch-pan-x touch-pan-y gap-4 overflow-x-auto overscroll-x-contain scroll-smooth scroll-px-1 px-1 pb-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-600"
    class:few={grid}
  >
    {#each items as item, i}
      <li
        class="relative flex w-[85%] shrink-0 snap-start snap-always flex-col overflow-hidden rounded-lg bg-white shadow-sm ring-1 ring-gray-200 sm:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)] dark:bg-gray-900 dark:ring-gray-800"
        aria-roledescription="slide"
        aria-label="{i + 1} of {items.length}: {item.title}"
      >
        {@render card(item)}
      </li>
    {/each}
  </ul>
</div>

<style>
  /* No visible scrollbar: the row still scrolls by touch, trackpad, wheel and keys,
     and the partly visible next card and the arrow buttons show that it does. */
  .carousel {
    scrollbar-width: none;
  }
  .carousel::-webkit-scrollbar {
    display: none;
  }
  /* gridWhenFew with 3 cards or fewer: a wrapping grid from 640 px up. Nothing
     overflows, so the arrow buttons hide themselves. */
  @media (min-width: 640px) {
    .carousel.few {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      overflow-x: visible;
    }
    .carousel.few > li {
      width: auto;
    }
  }
  @media (min-width: 1024px) {
    .carousel.few {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
