<!--
  Printable CV: the same content as the home page, laid out for Letter paper.
  One page per version (combined, academic, music); the sections, their order and
  which entries each shows come from site.yaml `print` and the entries' `cv:` tags.
  Always light, so it prints the same whatever theme the visitor uses.
-->
<script lang="ts">
  import { onMount, type Snippet } from "svelte"
  import { paginate } from "#lib/paginate.js"
  import { cvFileName, cvPage, cvPdf, cvVersions } from "#lib/cv.js"
  import { formatPeriod, formatYears } from "#lib/format.js"
  import type { Award, CvEnsemble, Education, Job, Language, Period, PrintSection, PrintSectionId, Publication, Service, Skill, Tagged, Teaching } from "#lib/types.js"
  import type { PageProps } from "./$types"

  let { data }: PageProps = $props()

  const content = $derived(data.content)
  const profile = $derived(content.profile)
  const siteURL = $derived(content.site.url)
  const version = $derived(data.version)
  const config = $derived(content.site.print[version])
  const summary = $derived(config.summary === "music" ? content.music.summary : profile.summary)

  /**
   * The entries of a section on this version. The combined CV shows them all.
   * Otherwise an untagged entry shows unless the section is `tagged`, and a tagged
   * one shows only if its `cv:` lists this version.
   */
  const pick = <T extends Tagged>(list: T[], section: PrintSection): T[] =>
    version === "combined"
      ? list
      : list.filter((e) => (e.cv ? (e.cv as string[]).includes(version) : !section.tagged))

  const entriesOf = (section: PrintSection): Tagged[] => {
    const lists: Record<PrintSectionId, Tagged[]> = {
      education: content.education,
      publications: content.publications as Tagged[], // never tagged: on every version that lists them
      experience: content.jobs,
      teaching: content.teaching,
      service: content.service,
      awards: content.awards,
      ensembles: content.music.cvEnsembles as Tagged[],
      "ensemble-summary": content.music.cvEnsembles as Tagged[],
      skills: content.skills,
      languages: content.languages as Tagged[],
    }
    const entries = pick(lists[section.id], section)
    if (section.id !== "skills" || !section.first.length) return entries
    // site.yaml `first`: the named skill groups on top, in that order.
    const rank = (e: Tagged) => {
      const i = section.first.indexOf((e as Skill).area)
      return i === -1 ? section.first.length : i
    }
    return [...entries].sort((a, b) => rank(a) - rank(b))
  }

  /**
   * The ensembles as one line per category (the academic CV), in the order the
   * categories first appear, with the years they span when any are given.
   */
  const byCategory = (list: CvEnsemble[]) => {
    const groups = new Map<string, CvEnsemble[]>()
    for (const e of list) groups.set(e.category, [...(groups.get(e.category) ?? []), e])
    return [...groups].map(([category, members]) => {
      const periods = members.flatMap((m) => (m.period ? [m.period] : []))
      const starts = periods.map((p) => p.start ?? p.end).filter((d) => d != null).sort()
      const ends = periods.map((p) => p.end)
      const span: Period | undefined = periods.length
        ? { start: starts[0] ?? undefined, end: ends.includes(null) ? null : (ends.filter((d) => d != null).sort().at(-1) ?? null) }
        : undefined
      return { category, names: members.map((m) => m.name), span }
    })
  }

  // The CV on Letter sheets (src/lib/paginate.ts), on screen, on paper and in the
  // PDF. Until then, and without JavaScript, the plain article shows.
  let source: HTMLElement
  let sheets: HTMLDivElement
  let paged = $state(false)
  /** Scales the sheets down to fit narrow screens (never in print). */
  let fit = $state(1)
  const SHEET_PX = 8.5 * 96

  onMount(() => {
    const resize = () => (fit = Math.min(1, (window.innerWidth - 16) / SHEET_PX))
    resize()
    window.addEventListener("resize", resize)
    return () => window.removeEventListener("resize", resize)
  })

  // Lay the sheets out again whenever the CV changes: switching versions reuses
  // this page, so the article updates in place. Effects run after the DOM is
  // updated; the fonts are awaited so the measurements are final.
  $effect(() => {
    void [version, sections, summary]
    let cancelled = false
    document.fonts.ready.then(() => {
      if (cancelled) return
      paginate(source, sheets, "sheet cv-text")
      paged = true
    })
    return () => (cancelled = true)
  })

  // Each section with the entries this version shows; empty ones are left out.
  const sections = $derived(
    config.sections.map((section) => ({ section, entries: entriesOf(section) })).filter((s) => s.entries.length),
  )

  // On paper a link is only as good as its visible text, so every link shows its
  // address, written without "https://", "www." and the final slash.
  const bare = (url: string) => url.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "")
  // A title as a sentence: adds a period unless it already ends in . ! or ?
  const sentence = (text: string) => (/[.!?]$/.test(text) ? text : `${text}.`)

  // The snippet that renders each print section id (snippets are defined below),
  // given that section's entries.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bodies: Record<PrintSectionId, Snippet<[any]>> = {
    education,
    publications,
    experience,
    teaching,
    service,
    awards,
    ensembles,
    "ensemble-summary": ensembleSummary,
    skills,
    languages,
  }
</script>

{#snippet education(list: Education[])}
  {#each list as entry}
    <div class="entry flex justify-between gap-4">
      <p>
        <strong>{entry.degree}</strong>, {entry.organization.name}{entry.detail ? ` · ${entry.detail}` : ""}
      </p>
      <p class="shrink-0 text-gray-700">{formatPeriod(entry.period)}</p>
    </div>
  {/each}
{/snippet}

{#snippet publications(list: Publication[])}
  <ol class="list-decimal space-y-1.5 pl-5">
    {#each list as p (p.key)}
      {@const publisher = p.links.find((l) => l.kind === "publisher")}
      <li class="entry">
        {#each p.authors as a, i}{#if a.isSelf}<strong>{a.name}</strong>{:else}{a.name}{/if}{i <
          p.authors.length - 1
            ? ", "
            : ". "}{/each}
        {sentence(p.title)} <em>{p.venue}</em>, {p.year}.{#if p.note}{" "}<strong>{p.note}.</strong>{/if}
        {#if publisher}<a href={publisher.url} class="url">{bare(publisher.url)}</a>{/if}
      </li>
    {/each}
  </ol>
{/snippet}

{#snippet experience(list: Job[])}
  {#each list as job}
    <div class="entry">
      <div class="flex justify-between gap-4">
        <p><strong>{job.title}</strong>, {job.organization.name}</p>
        <p class="shrink-0 text-gray-700">{formatPeriod(job.period)}</p>
      </div>
      {#if job.detail}<p class="text-gray-700">{job.detail}</p>{/if}
      {#if job.highlights.length}
        <ul class="mt-0.5 list-disc pl-5">
          {#each job.highlights as highlight}<li>{highlight}</li>{/each}
        </ul>
      {/if}
    </div>
  {/each}
{/snippet}

{#snippet teaching(list: Teaching[])}
  {#each list as entry}
    <div class="entry flex justify-between gap-4">
      <p><strong>{entry.title}</strong>, {entry.course}, {entry.organization.name}</p>
      <p class="shrink-0 text-gray-700">{formatPeriod(entry.period)}</p>
    </div>
  {/each}
{/snippet}

{#snippet service(list: Service[])}
  {#each list as entry}
    <div class="entry flex justify-between gap-4">
      <p><strong>{entry.title}</strong>, {entry.detail}</p>
      <p class="shrink-0 text-gray-700">{formatPeriod(entry.period)}</p>
    </div>
  {/each}
{/snippet}

{#snippet awards(list: Award[])}
  {#each list as award}
    <div class="entry flex justify-between gap-4">
      <p><strong>{award.title}</strong>, {award.detail}</p>
      <p class="shrink-0 text-gray-700">{formatYears(award.period)}</p>
    </div>
  {/each}
{/snippet}

<!-- One bullet per ensemble: name, result, voice part or instrument, positions and years, then contributions. -->
{#snippet ensembles(list: CvEnsemble[])}
  <ul class="list-disc space-y-1 pl-5">
    {#each list as e}
      <li class="entry">
        <div class="flex justify-between gap-4">
          <p>
            <strong>{e.name}</strong>{e.note ? ` (${e.note})` : ""}{#if e.voicePart.length || e.instrument.length}{" · "}{[
                ...e.voicePart,
                ...e.instrument,
              ].join(", ")}{/if}{#if e.positions.length}{" · "}<em
                >{e.positions.join(", ")}</em
              >{/if}
          </p>
          {#if e.period}<p class="shrink-0 text-gray-700">{formatYears(e.period)}</p>{/if}
        </div>
        {#if e.contributions.length}
          <ul class="list-[circle] pl-5 text-gray-800">
            {#each e.contributions as contribution}<li>{contribution}</li>{/each}
          </ul>
        {/if}
      </li>
    {/each}
  </ul>
{/snippet}

<!-- The ensembles condensed: one line per category. -->
{#snippet ensembleSummary(list: CvEnsemble[])}
  {#each byCategory(list) as group}
    <div class="entry flex justify-between gap-4">
      <p><strong>{group.category}:</strong> {group.names.join(", ")}</p>
      {#if group.span}<p class="shrink-0 text-gray-700">{formatYears(group.span)}</p>{/if}
    </div>
  {/each}
{/snippet}

{#snippet skills(list: Skill[])}
  {#each list as group}
    <p class="entry"><strong>{group.area}:</strong> {group.items.join(", ")}</p>
  {/each}
{/snippet}

{#snippet languages(list: Language[])}
  <p>{list.map((l) => `${l.name} (${l.label})`).join(" · ")}</p>
{/snippet}

<svelte:head>
  <title>{profile.name} · {config.label}</title>
  <meta name="description" content="{config.label} of {profile.name}, {profile.title}.{config.description ? ` ${config.description}` : ''}" />
  <link rel="canonical" href={new URL(cvPage(version).slice(1), siteURL).href} />
</svelte:head>

<div class="print-cv min-h-screen bg-gray-200 py-8 print:bg-white print:py-0">
  <div class="mx-auto mb-4 flex max-w-[8.5in] flex-wrap items-center justify-between gap-3 px-4 text-sm print:hidden">
    <a href="/" class="text-teal-800 underline">← Back to the site</a>
    <!-- The other versions of the CV. -->
    <nav aria-label="CV versions" class="flex rounded-md bg-white p-0.5 ring-1 ring-gray-300">
      {#each cvVersions as v}
        <a
          href={cvPage(v)}
          aria-current={v === version ? "page" : undefined}
          class="rounded px-2.5 py-1 font-medium {v === version ? 'bg-teal-700 text-white' : 'text-gray-700 hover:bg-gray-100'}"
          >{content.site.print[v].label}</a
        >
      {/each}
    </nav>
    <div class="flex items-center gap-2">
      <!-- The PDFs are rendered from these pages by scripts/pdf.mjs after the build. -->
      <a
        href={cvPdf(version)}
        download={cvFileName(profile.name, config.label)}
        data-sveltekit-reload
        class="rounded-md px-3 py-1.5 font-medium text-teal-800 ring-1 ring-inset ring-teal-700/40 hover:bg-teal-50"
        >Download PDF</a
      >
      <button
        type="button"
        class="rounded-md bg-teal-700 px-3 py-1.5 font-medium text-white hover:bg-teal-600"
        onclick={() => print()}>Print</button
      >
    </div>
  </div>

  <!-- data-paged: the sheets are ready (scripts/pdf.mjs waits for it). -->
  <main data-paged={paged ? "" : undefined}>
  <!-- The CV in one piece: copied onto sheets below, and shown as is until then. -->
  <article
    bind:this={source}
    class="cv-text print-source mx-auto max-w-[8.5in] bg-white p-[0.5in] shadow-lg print:max-w-none print:p-0 print:shadow-none"
  >
    <header class="flex items-end justify-between gap-6 border-b-2 border-gray-900 pb-2">
      <div>
        <h1 class="text-[20pt] font-bold leading-tight">{profile.name}</h1>
        <p class="text-[11pt] font-medium">{profile.title}</p>
        <p class="mt-1 text-gray-700">
          <a href="mailto:{profile.email}">{profile.email}</a>
          · <a href={siteURL}>{bare(siteURL)}</a>
        </p>
      </div>
      {#if data.profileQRs.length}
        <!-- Each profile link as a QR code of its full address, with its name
             running up its left side. -->
        <ul class="flex shrink-0 gap-3 text-[7.5pt] leading-none">
          {#each data.profileQRs as link}
            <li>
              <a href={link.url} class="flex items-center gap-1">
                <span class="vertical whitespace-nowrap font-medium text-gray-900">{link.label}</span>
                <span class="qr block size-[0.78in] text-gray-900">{@html link.qr}</span>
              </a>
            </li>
          {/each}
        </ul>
      {/if}
    </header>

    <p class="mt-3">{summary}</p>

    <!-- site.yaml `print`: which sections, in which order, under which titles. -->
    {#each sections as { section, entries }}
      <section>
        <h2>{section.title}</h2>
        {@render bodies[section.id](entries)}
      </section>
    {/each}
  </article>
  <div bind:this={sheets} class="sheets" style="--fit: {fit}"></div>
  </main>
</div>

<style>
  @page {
    size: letter;
    margin: 0.5in;
  }
  /* The CV's type, on the article and on every sheet. */
  :global(.cv-text) {
    font-size: 10pt;
    line-height: 1.375;
    color: var(--color-gray-900);
  }
  :global(.cv-text a) {
    color: inherit;
    text-decoration: none;
  }
  [data-paged] .print-source {
    display: none;
  }
  /* A Letter sheet on screen: 8.5 x 11 in with 0.5 in margins. On paper the page
     margins do that, and each sheet is one page. */
  .sheets {
    zoom: var(--fit);
  }
  :global(.sheet) {
    box-sizing: border-box;
    width: 8.5in;
    height: 11in;
    margin: 0 auto 0.3in;
    padding: 0.5in;
    background: white;
    box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1);
  }
  :global(.sheet-body) {
    height: 10in;
  }
  /* No gap above a heading at the top of a sheet. */
  :global(.sheet-body > h2:first-child) {
    margin-top: 0;
  }
  @media print {
    .sheets {
      zoom: 1;
    }
    :global(.sheet) {
      width: auto;
      height: auto;
      margin: 0;
      padding: 0;
      box-shadow: none;
      break-after: page;
    }
    :global(.sheet:last-child) {
      break-after: auto;
    }
    :global(.sheet-body) {
      height: auto;
    }
  }
  h2 {
    margin-top: 0.9em;
    margin-bottom: 0.3em;
    border-bottom: 1px solid #9ca3af;
    font-size: 11pt;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
    break-after: avoid;
  }
  .entry {
    margin-bottom: 0.35em;
    break-inside: avoid;
  }
  /* Long addresses may break anywhere rather than run past the margin. */
  .url {
    overflow-wrap: anywhere;
  }
  /* Reads bottom to top, like a book spine label. */
  .vertical {
    writing-mode: vertical-rl;
    transform: rotate(180deg);
  }
  .qr :global(svg) {
    width: 100%;
    height: 100%;
  }
  /* The print view is always light, whatever the site theme. */
  :global(html.dark:has(.print-cv)) {
    color-scheme: light;
  }
  :global(body:has(.print-cv)) {
    background: #e5e7eb;
  }
  @media print {
    :global(body:has(.print-cv)) {
      background: white;
    }
  }
</style>
