// First half of `npm run images`: reads and checks content/, then writes the list of
// images it uses to .svelte-kit/images.json for scripts/images.py to build.
// Runs with Node's built-in TypeScript support (Node 22.18+).

import { mkdirSync, writeFileSync } from "node:fs"
import { loadContent } from "../src/lib/server/content.ts"

let images
try {
  images = loadContent({ checkBuiltImages: false }).images
} catch (err) {
  // A content mistake: the message names the file and field; the stack trace wouldn't help.
  console.error(`image-manifest: ${(err as Error).message}`)
  process.exit(1)
}
mkdirSync(".svelte-kit", { recursive: true })
writeFileSync(".svelte-kit/images.json", JSON.stringify(images, null, 2))
const faviconNote = images.favicon ? `favicon from ${images.favicon.source}` : "favicon from the portrait"
console.log(
  `image-manifest: ${images.banner.length} banner images, ${images.cards.length} card images, plus social image, portrait and ${faviconNote}`,
)
