import { error } from "@sveltejs/kit"
import { cvVersions, isCvVersion } from "#lib/cv.js"
import { getContent } from "#lib/server/content.js"
import { qrSvg } from "#lib/server/qr.js"
import type { EntryGenerator, PageServerLoad } from "./$types"

// Prerender every version: /print/combined/, /print/academic/, /print/music/.
export const entries: EntryGenerator = () => cvVersions.map((version) => ({ version }))

export const load: PageServerLoad = ({ params }) => {
  if (!isCvVersion(params.version)) error(404, "No such CV")
  const content = getContent()
  return {
    content,
    version: params.version,
    // Each profile link meant for the CV, with a QR code of its full address.
    profileQRs: content.profile.links
      .filter((l) => l.print)
      .map((l) => ({
        label: l.label,
        url: l.url,
        qr: qrSvg(l.url, `QR code for ${l.label}: ${l.url}`),
      })),
  }
}
