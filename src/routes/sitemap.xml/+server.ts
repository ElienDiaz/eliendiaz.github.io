import { cvPage, cvVersions } from "#lib/cv.js"
import { getContent } from "#lib/server/content.js"

export const prerender = true
// Served as /sitemap.xml, not /sitemap.xml/.
export const trailingSlash = "never"

const pages = ["", "print/", ...cvVersions.map((v) => cvPage(v).slice(1))]

export function GET() {
  const { url } = getContent().site
  const urls = pages.map((path) => `  <url><loc>${new URL(path, url).href}</loc></url>`).join("\n")
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`
  return new Response(xml, { headers: { "Content-Type": "application/xml" } })
}
