// Renders each version of the printable CV (/print/<version>/) to build/cv-<version>.pdf
// with a locally installed Chrome or Edge.
// Runs after `vite build` (see the "pdf" and "verify" npm scripts). The page's own
// @page rule sets Letter size and margins, and the page lays itself out on Letter
// sheets (src/lib/paginate.ts), so the PDF matches "Print / Save as PDF".

import { chromium } from "playwright-core"
import { statSync } from "node:fs"
import { findChromium } from "./browser.mjs"
import { serveBuild } from "./serve-build.mjs"
import { cvPage, cvPdf, cvVersions } from "../src/lib/cv.ts"

const server = await serveBuild()
let browser
try {
  browser = await chromium.launch({ executablePath: findChromium() })
  // Wide enough that the sheets aren't scaled down to fit.
  const page = await browser.newPage({ colorScheme: "light", viewport: { width: 1200, height: 1000 } })
  for (const version of cvVersions) {
    const out = `build${cvPdf(version)}`
    // The page lays itself out on Letter sheets once its fonts are in. It measures
    // with screen styles, so switch to print only after that.
    await page.emulateMedia({ media: "screen" })
    await page.goto(`${server.url}${cvPage(version)}`, { waitUntil: "networkidle" })
    await page.waitForSelector("main[data-paged]")
    await page.emulateMedia({ media: "print" })
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true, tagged: true, outline: true })
    console.log(`pdf: wrote ${out} (${Math.round(statSync(out).size / 1024)} KB)`)
  }
} finally {
  await browser?.close()
  await server.close()
}
