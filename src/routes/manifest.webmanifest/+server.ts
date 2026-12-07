import { getContent } from "#lib/server/content.js"

export const prerender = true
export const trailingSlash = "never"

// Web app manifest: name and icons for "Add to Home Screen". The icons are built
// from profile.yaml `portrait` by `npm run images`.
export function GET() {
  const { profile } = getContent()
  const manifest = {
    name: profile.name,
    short_name: profile.name.split(" ")[0],
    description: profile.tagline,
    start_url: "/",
    display: "browser",
    background_color: "#f3f4f6",
    theme_color: "#1f2937",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  }
  return new Response(JSON.stringify(manifest, null, 2), {
    headers: { "Content-Type": "application/manifest+json" },
  })
}
