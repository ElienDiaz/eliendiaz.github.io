<!-- Icons for publication links, by kind. Decorative: the link text says what it is. -->
<script lang="ts">
  import type { LinkKind } from "../types.ts"

  let { kind, class: className = "h-4 w-4 shrink-0 fill-current" }: {
    kind: LinkKind
    class?: string
  } = $props()

  // Outline icons draw with stroke only; a fill class would fill them solid.
  const strokeClass = $derived(className.replace(/\bfill-current\b/, "").trim())
</script>

{#if kind === "paper"}
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" class={className}
    ><path
      d="M0 64C0 28.7 28.7 0 64 0L224 0l0 128c0 17.7 14.3 32 32 32l128 0 0 144-208 0c-35.3 0-64 28.7-64 64l0 144-48 0c-35.3 0-64-28.7-64-64L0 64zm384 64l-128 0L256 0 384 128zM176 352l32 0c30.9 0 56 25.1 56 56s-25.1 56-56 56l-16 0 0 32c0 8.8-7.2 16-16 16s-16-7.2-16-16l0-48 0-80c0-8.8 7.2-16 16-16zm32 80c13.3 0 24-10.7 24-24s-10.7-24-24-24l-16 0 0 48 16 0zm96-80l32 0c26.5 0 48 21.5 48 48l0 64c0 26.5-21.5 48-48 48l-32 0c-8.8 0-16-7.2-16-16l0-128c0-8.8 7.2-16 16-16zm32 128c8.8 0 16-7.2 16-16l0-64c0-8.8-7.2-16-16-16l-16 0 0 96 16 0zm80-112c0-8.8 7.2-16 16-16l48 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-32 0 0 32 32 0c8.8 0 16 7.2 16 16s-7.2 16-16 16l-32 0 0 48c0 8.8-7.2 16-16 16s-16-7.2-16-16l0-64 0-64z"
    /></svg
  >
{:else if kind === "publisher"}
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72" class={className}>
    <rect x="0.127" y="64.309" width="71.873" height="7.564" />
    <polygon points="36.063,0 0.127,18.379 0.127,24.338 72,24.338 72,18.379" />
    <polygon
      points="22.556,60.57 4.593,60.57 9.098,55.164 9.098,32.655 4.593,28.078 22.556,28.078 17.89,32.655 17.89,55.164"
    />
    <polygon
      points="45.045,60.57 27.082,60.57 31.587,55.164 31.587,32.655 27.082,28.078 45.045,28.078 40.379,32.655 40.379,55.164"
    />
    <polygon
      points="67.805,60.57 49.842,60.57 54.347,55.164 54.347,32.655 49.842,28.078 67.805,28.078 63.139,32.655 63.139,55.164"
    />
  </svg>
{:else if kind === "video"}
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 576 512" class={className}
    ><path
      d="M549.7 124.1c-6.3-23.7-24.8-42.3-48.3-48.6C458.8 64 288 64 288 64S117.2 64 74.6 75.5c-23.5 6.3-42 24.9-48.3 48.6-11.4 42.9-11.4 132.3-11.4 132.3s0 89.4 11.4 132.3c6.3 23.7 24.8 41.5 48.3 47.8C117.2 448 288 448 288 448s170.8 0 213.4-11.5c23.5-6.3 42-24.2 48.3-47.8 11.4-42.9 11.4-132.3 11.4-132.3s0-89.4-11.4-132.3zm-317.5 213.5V175.2l142.7 81.2-142.7 81.2z"
    /></svg
  >
{:else if kind === "demo"}
  <!-- Heroicons "computer-desktop" (MIT) -->
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class={strokeClass}
    ><path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M9 17.25v1.007a3 3 0 0 1-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0 1 15 18.257V17.25m6-12V15a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 15V5.25m18 0A2.25 2.25 0 0 0 18.75 3H5.25A2.25 2.25 0 0 0 3 5.25m18 0V12a2.25 2.25 0 0 1-2.25 2.25H5.25A2.25 2.25 0 0 1 3 12V5.25"
    /></svg
  >
{:else if kind === "code"}
  <!-- Heroicons "code-bracket" (MIT) -->
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class={strokeClass}
    ><path stroke-linecap="round" stroke-linejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" /></svg
  >
{:else}
  <!-- Heroicons "arrow-top-right-on-square" (MIT) -->
  <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" class={strokeClass}
    ><path
      stroke-linecap="round"
      stroke-linejoin="round"
      d="M13.5 6H5.25A2.25 2.25 0 0 0 3 8.25v10.5A2.25 2.25 0 0 0 5.25 21h10.5A2.25 2.25 0 0 0 18 18.75V10.5m-10.5 6L21 3m0 0h-5.25M21 3v5.25"
    /></svg
  >
{/if}
