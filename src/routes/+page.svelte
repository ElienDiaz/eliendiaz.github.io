<script lang="ts">
  import { Hero, SiteFooter, SiteNav, sectionComponents } from "#lib"
  import type { PageProps } from "./$types"

  let { data }: PageProps = $props()

  const content = $derived(data.content)
  const profile = $derived(content.profile)
  const siteURL = $derived(content.site.url)

  const title = $derived(`${profile.name} · ${profile.title}`)
  // Search results cut descriptions at ~160 characters.
  const description = $derived(profile.tagline)
  const image = $derived(new URL("media/og-image.jpg", siteURL).href)

  // Tailwind needs whole class names in the source to generate them.
  const spanClass: Record<number, string> = { 1: "", 2: "lg:col-span-2", 3: "lg:col-span-3" }

  // Structured data for search engines: the person and their papers.
  // Built from the same data the page shows. "<" is escaped so the JSON can't close the tag.
  const jsonLd = $derived.by(() => {
    const person = {
      "@type": "Person",
      "@id": `${siteURL}#person`,
      name: profile.name,
      alternateName: profile.publishedName,
      jobTitle: profile.role,
      email: `mailto:${profile.email}`,
      url: siteURL,
      image: new URL("media/profile-256.webp", siteURL).href,
      description: profile.summary,
      affiliation: content.jobs
        .filter((j) => j.period.end === null)
        .map((j) => ({ "@type": "Organization", name: j.organization.name })),
      alumniOf: [...new Set(content.education.map((e) => e.organization.name))].map((name) => ({
        "@type": "CollegeOrUniversity",
        name,
      })),
      knowsLanguage: content.languages.map((l) => l.name),
      sameAs: profile.links.map((l) => l.url),
    }
    const articles = content.publications.map((p) => ({
      "@type": "ScholarlyArticle",
      headline: p.title,
      name: p.title,
      datePublished: String(p.year),
      isPartOf: { "@type": "PublicationEvent", name: p.venue },
      author: p.authors.map((a) =>
        a.isSelf
          ? { "@id": `${siteURL}#person` }
          : { "@type": "Person", name: a.name, ...(a.url ? { url: a.url } : {}) },
      ),
      url: p.links.find((l) => l.kind === "publisher")?.url,
      image: new URL(p.preview.replace(/^\//, ""), siteURL).href,
    }))
    const json = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [person, ...articles],
    }).replace(/</g, "\\u003c")
    return `<script type="application/ld+json">${json}</` + `script>`
  })
</script>

<svelte:head>
  <title>{title}</title>
  <meta name="description" content={description} />
  <link rel="canonical" href={siteURL} />

  <meta property="og:type" content="profile" />
  <meta property="og:title" content={title} />
  <meta property="og:description" content={description} />
  <meta property="og:url" content={siteURL} />
  <meta property="og:image" content={image} />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta property="og:image:alt" content={content.site.ogImageAlt} />
  <meta name="twitter:card" content="summary_large_image" />

  {@html jsonLd}
</svelte:head>

<SiteNav name={profile.name} links={content.site.nav} />
<Hero {content} />

<main class="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
  <!-- The sections in site.yaml, top to bottom; a row puts several side by side. -->
  {#each content.site.rows as row}
    {#if row.length === 1}
      {@const Section = sectionComponents[row[0].id]}
      <Section section={row[0]} {content} />
    {:else}
      <div class="grid grid-cols-1 gap-x-8 lg:grid-cols-3">
        {#each row as section}
          {@const Section = sectionComponents[section.id]}
          <div class={spanClass[section.span]}><Section {section} {content} /></div>
        {/each}
      </div>
    {/if}
  {/each}
</main>

<SiteFooter {profile} />
