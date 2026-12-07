// Finds a locally installed Chromium browser for the PDF and Lighthouse scripts,
// so nothing has to be downloaded. Order: $CHROME_PATH, Google Chrome, Microsoft Edge.

import { existsSync } from "node:fs"
import { join } from "node:path"

export function findChromium() {
  const env = process.env
  const candidates = [
    env.CHROME_PATH,
    // Windows
    ...[env.ProgramFiles, env["ProgramFiles(x86)"], env.LOCALAPPDATA]
      .filter(Boolean)
      .flatMap((root) => [
        join(root, "Google/Chrome/Application/chrome.exe"),
        join(root, "Microsoft/Edge/Application/msedge.exe"),
      ]),
    // macOS / Linux
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/microsoft-edge",
  ]
  const found = candidates.find((p) => p && existsSync(p))
  if (!found) throw new Error("No Chrome or Edge found. Set CHROME_PATH to a Chromium-based browser.")
  return found
}
