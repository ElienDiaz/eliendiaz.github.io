// Minimal static server for build/, used by the PDF and Lighthouse scripts.
// Serves <dir>/index.html for directory URLs, like the production server does.

import { createReadStream, existsSync, statSync } from "node:fs"
import { createServer } from "node:http"
import { extname, join, normalize, resolve } from "node:path"

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript",
  ".css": "text/css",
  ".json": "application/json",
  ".webmanifest": "application/manifest+json",
  ".xml": "application/xml",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".wasm": "application/wasm",
  ".pdf": "application/pdf",
}

/** Starts the server (on a free port unless one is given). Returns { url, close }. */
export async function serveBuild(dir = "build", port = 0) {
  const root = resolve(dir)
  if (!existsSync(join(root, "index.html"))) {
    throw new Error(`${dir}/ has no index.html; run \`npm run build\` first.`)
  }
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname)
    let file = normalize(join(root, path))
    if (!file.startsWith(root)) return res.writeHead(403).end()
    if (existsSync(file) && statSync(file).isDirectory()) {
      if (!path.endsWith("/")) return res.writeHead(301, { Location: `${path}/` }).end()
      file = join(file, "index.html")
    }
    if (!existsSync(file)) return res.writeHead(404).end("Not found")
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" })
    createReadStream(file).pipe(res)
  })
  await new Promise((ok, fail) => server.once("error", fail).listen(port, "127.0.0.1", ok))
  const actual = /** @type {import("node:net").AddressInfo} */ (server.address()).port
  return { url: `http://127.0.0.1:${actual}`, close: () => new Promise((ok) => server.close(ok)) }
}
