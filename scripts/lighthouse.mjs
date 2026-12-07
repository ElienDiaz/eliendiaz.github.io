// Local Lighthouse audit of the built site (run `npm run build` first).
//   npm run lighthouse
// Audits each page with the mobile and desktop presets, prints the four category
// scores and writes the full HTML reports to reports/lighthouse/ (gitignored).
// Uses a locally installed Chrome or Edge (see browser.mjs).

import * as chromeLauncher from "chrome-launcher"
import lighthouse from "lighthouse"
import desktopConfig from "lighthouse/core/config/desktop-config.js"
import { mkdirSync, writeFileSync } from "node:fs"
import { findChromium } from "./browser.mjs"
import { serveBuild } from "./serve-build.mjs"

const pages = ["/", "/print/", "/print/combined/"]
const outDir = "reports/lighthouse"
const categories = ["performance", "accessibility", "best-practices", "seo"]

mkdirSync(outDir, { recursive: true })
const server = await serveBuild()
const chrome = await chromeLauncher.launch({ chromePath: findChromium(), chromeFlags: ["--headless=new"] })
const rows = []
const issues = new Map()
try {
  for (const path of pages) {
    for (const [preset, config] of [["mobile", undefined], ["desktop", desktopConfig]]) {
      const result = await lighthouse(
        `${server.url}${path}`,
        { port: chrome.port, output: "html", onlyCategories: categories, logLevel: "error" },
        config,
      )
      if (!result) throw new Error(`no result for ${path}`)
      const { lhr, report } = result
      const name = `${path === "/" ? "home" : path.replaceAll("/", "")}-${preset}`
      writeFileSync(`${outDir}/${name}.html`, /** @type {string} */ (report))
      rows.push({ page: path, preset, ...Object.fromEntries(categories.map((c) => [c, Math.round((lhr.categories[c].score ?? 0) * 100)])) })
      // Collect failing audits (score < 0.9) that count toward a category.
      for (const c of categories) {
        for (const ref of lhr.categories[c].auditRefs) {
          const audit = lhr.audits[ref.id]
          if (ref.weight > 0 && audit.score !== null && audit.score < 0.9) {
            const key = `${c}: ${audit.title}`
            issues.set(key, [...(issues.get(key) ?? []), `${path} ${preset}`])
          }
        }
      }
    }
  }
} finally {
  await chrome.kill()
  await server.close()
}

console.table(rows)
if (issues.size) {
  console.log("Audits below 90:")
  for (const [key, where] of issues) console.log(`  - ${key}  (${where.join(", ")})`)
}
console.log(`Full reports: ${outDir}/`)
