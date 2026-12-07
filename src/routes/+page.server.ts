import { getContent } from "#lib/server/content.js"
import type { PageServerLoad } from "./$types"

// Runs at build time: content/ is read and checked once, and the result is
// serialized into the prerendered page.
export const load: PageServerLoad = () => ({ content: getContent() })
