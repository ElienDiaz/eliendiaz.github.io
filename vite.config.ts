import adapter from "@sveltejs/adapter-static"
import { sveltekit } from "@sveltejs/kit/vite"
import tailwindcss from "@tailwindcss/vite"
import { resolve } from "node:path"
import { defineConfig, type Plugin } from "vite"

// In dev, reload the page when a file in content/ changes. The content is read
// with plain fs calls at load time (src/lib/server/content.ts), so Vite doesn't
// see it as a module dependency; the reload re-runs the load with the new files.
const contentReload = (): Plugin => ({
  name: "content-reload",
  apply: "serve",
  configureServer(server) {
    const dir = resolve("content")
    server.watcher.add(dir)
    const reload = (file: string) => {
      if (resolve(file).startsWith(dir)) server.ws.send({ type: "full-reload" })
    }
    server.watcher.on("change", reload)
    server.watcher.on("add", reload)
    server.watcher.on("unlink", reload)
  },
})

export default defineConfig({
  plugins: [
    contentReload(),
    tailwindcss(),
    sveltekit({
      adapter: adapter({
        pages: "build",
        assets: "build",
        fallback: undefined,
        precompress: false,
        strict: true,
      }),
      prerender: {
        handleHttpError: ({ path, status, message }) => {
          // The cv-<version>.pdf files are rendered from /print/<version>/ by
          // scripts/pdf.mjs, after prerendering.
          if (status === 404 && /^\/cv-[a-z]+\.pdf$/.test(path)) return
          throw new Error(message)
        },
      },
    }),
  ],
})
