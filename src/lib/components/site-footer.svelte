<!-- Footer: email and profile links as icons (profile.yaml), copyright, printable CV. -->
<script lang="ts">
  import LinkIconBrand from "../icons/link-icon-brand.svelte"
  import type { Profile } from "../types.ts"

  let { profile }: { profile: Profile } = $props()

  const iconClass =
    "inline-flex h-10 w-10 items-center justify-center rounded-full text-gray-500 hover:bg-gray-200 hover:text-teal-700 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-teal-400"
</script>

<footer class="border-t border-gray-200 py-6 text-center text-sm text-gray-500 dark:border-gray-800 dark:text-gray-400">
  <ul class="mb-3 flex justify-center gap-1" aria-label="Contact and profiles">
    <li>
      <a href="mailto:{profile.email}" class={iconClass} aria-label="Email {profile.email}" title="Email">
        <LinkIconBrand name="email" class="h-5 w-5" />
      </a>
    </li>
    {#each profile.links as link}
      <li>
        <a href={link.url} class={iconClass} target="_blank" rel="noopener me" aria-label={link.label} title={link.label}>
          <LinkIconBrand name={link.icon ?? "website"} class="h-5 w-5" />
        </a>
      </li>
    {/each}
  </ul>
  © {new Date().getFullYear()} {profile.name} · <a href="/print/combined/" class="underline">Printable CV</a>
</footer>
