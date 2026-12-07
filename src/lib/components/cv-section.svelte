<script lang="ts">
  import type { Snippet } from "svelte"

  let {
    id,
    title,
    children,
  }: { id: string; title: string; children: Snippet } = $props()
</script>

<section {id} class="py-8">
  <h2
    class="mb-4 border-b border-gray-300 pb-2 text-lg font-semibold text-gray-900 dark:border-gray-700 dark:text-white"
  >
    {title}
  </h2>
  {@render children()}
</section>
