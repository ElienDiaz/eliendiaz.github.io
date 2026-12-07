// QR codes for the printable CV, drawn as SVG at build time (the library never
// reaches the browser). One square per dark module, merged into a single path.
import qrcode from "qrcode-generator"

/** An SVG QR code for text, scaled by CSS. Medium error correction, no quiet zone (add it with padding). */
export function qrSvg(text: string, title: string): string {
  const qr = qrcode(0, "M")
  qr.addData(text)
  qr.make()
  const n = qr.getModuleCount()
  let d = ""
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;")
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${n} ${n}" shape-rendering="crispEdges" role="img" aria-label="${esc(title)}"><path d="${d}" fill="currentColor"/></svg>`
}
