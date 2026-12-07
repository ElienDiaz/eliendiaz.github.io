// A small BibTeX reader for the entries in publications.bib: `@type{key, name = {value}, … }`.
// Values may be {braced} (nested braces allowed), "quoted" or bare (numbers).

export interface BibEntry {
  type: string
  key: string
  fields: Record<string, string>
  /** The entry's source text, from "@" to its closing brace. */
  raw: string
}

export function parseBibTeX(source: string): BibEntry[] {
  const entries: BibEntry[] = []
  const text = source.replace(/\r\n/g, "\n")
  let i = 0

  const fail = (message: string): never => {
    const line = text.slice(0, i).split("\n").length
    throw new Error(`publications.bib line ${line}: ${message}`)
  }
  const skipSpace = () => {
    while (i < text.length && /\s/.test(text[i])) i++
  }
  const readUntil = (stop: RegExp) => {
    const start = i
    while (i < text.length && !stop.test(text[i])) i++
    return text.slice(start, i).trim()
  }
  const expect = (char: string) => {
    if (text[i] !== char) fail(`expected "${char}"`)
    i++
  }
  const readBraced = () => {
    expect("{")
    const start = i
    let depth = 1
    while (i < text.length && depth > 0) {
      if (text[i] === "{") depth++
      else if (text[i] === "}") depth--
      i++
    }
    if (depth > 0) fail("unclosed {")
    return text.slice(start, i - 1)
  }
  const readValue = () => {
    skipSpace()
    if (text[i] === "{") return readBraced()
    if (text[i] === '"') {
      i++
      const value = readUntil(/"/)
      expect('"')
      return value
    }
    return readUntil(/[,}\s]/)
  }

  while (i < text.length) {
    // Anything outside an entry (comments, blank lines) is ignored.
    if (text[i] !== "@") {
      i++
      continue
    }
    const start = i
    i++
    const type = readUntil(/[{\s]/).toLowerCase()
    skipSpace()
    expect("{")
    const key = readUntil(/[,\s]/)
    if (!key) fail("missing citation key")
    skipSpace()
    expect(",")

    const fields: Record<string, string> = {}
    for (;;) {
      skipSpace()
      if (text[i] === "}") {
        i++
        break
      }
      const name = readUntil(/[=\s]/).toLowerCase()
      if (!name) fail(`bad field in ${key}`)
      skipSpace()
      expect("=")
      fields[name] = readValue().replace(/\s+/g, " ").trim()
      skipSpace()
      if (text[i] === ",") i++
    }
    entries.push({ type, key, fields, raw: text.slice(start, i) })
  }
  return entries
}
