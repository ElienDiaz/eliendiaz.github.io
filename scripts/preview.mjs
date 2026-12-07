// `npm run preview`: serves build/ exactly as it is on disk, like the production server.
// Unlike `vite preview`, it also serves files added after the build (the build/cv-*.pdf files) and
// picks up rebuilds without a restart.
import { serveBuild } from "./serve-build.mjs"

const port = Number(process.env.PORT ?? 4173)
const { url } = await serveBuild("build", port)
console.log(`Serving build/ at ${url.replace("127.0.0.1", "localhost")}/  (Ctrl+C to stop)`)
