// Lays the printable CV out on Letter sheets (8.5 x 11 in, 0.5 in margins), the
// same on screen, on paper and in the PDF. The CV is rendered once as a plain
// article (what visitors without JavaScript see and print); this copies its
// blocks onto sheets one at a time and starts a new sheet when the next block
// doesn't fit.
//
// Blocks: the header, the summary, each section heading, and each entry in a
// section (a list's items one by one, so a list can continue on the next sheet,
// numbered on). An entry is never split; a heading always has its first entry on
// the same sheet; a section that carries on to a new sheet repeats its heading
// there, marked "(continued)".

/** A block to place: an element of the source, and the list it belongs to, if any. */
interface Block {
  node: Element
  list?: HTMLOListElement | HTMLUListElement
  /** Position in its list, so a continued numbered list starts at the right number. */
  index?: number
}

/** The blocks of one source section (`<section>` with an `<h2>` and its body). */
function sectionBlocks(section: Element): Block[] {
  const blocks: Block[] = []
  for (const child of section.children) {
    if (child.tagName === "H2") continue
    if (child instanceof HTMLOListElement || child instanceof HTMLUListElement) {
      ;[...child.children].forEach((item, index) => blocks.push({ node: item, list: child, index }))
    } else {
      blocks.push({ node: child })
    }
  }
  return blocks
}

/**
 * Fills `target` with sheets made from `source`: its children up to the first
 * `<section>` are placed as they are, then every `<section>` block by block.
 * `sheetClass` styles each sheet; its body is a `.sheet-body` the size of the
 * page's content area.
 */
export function paginate(source: Element, target: HTMLElement, sheetClass: string) {
  target.replaceChildren()
  let body!: HTMLElement
  // Blocks on the current sheet (a list counts each of its items).
  let placed = 0
  const newSheet = () => {
    placed = 0
    const sheet = document.createElement("div")
    sheet.className = sheetClass
    body = document.createElement("div")
    body.className = "sheet-body"
    sheet.append(body)
    target.append(sheet)
  }
  const fits = () => body.scrollHeight <= body.clientHeight + 1
  const isEmpty = () => placed === 0

  // Lists already started on the current sheet, by their source list.
  let openLists = new Map<Element, Element>()
  const add = (block: Block): Element => {
    const clone = block.node.cloneNode(true) as Element
    placed++
    if (!block.list) {
      body.append(clone)
      return clone
    }
    let list = openLists.get(block.list)
    if (!list || list.parentElement !== body || body.lastElementChild !== list) {
      list = block.list.cloneNode(false) as Element
      if (list instanceof HTMLOListElement) list.start = (block.index ?? 0) + 1
      body.append(list)
      openLists.set(block.list, list)
    }
    list.append(clone)
    return clone
  }
  const remove = (clone: Element) => {
    const parent = clone.parentElement
    clone.remove()
    placed--
    if (parent && parent !== body && parent.childElementCount === 0) parent.remove()
  }
  const turnPage = () => {
    newSheet()
    openLists = new Map()
  }
  /** Adds a block, moving it to a new sheet if it doesn't fit (unless the sheet is empty). */
  const place = (block: Block, onNewSheet?: () => void) => {
    const clone = add(block)
    if (fits() || placed === 1) return
    remove(clone)
    turnPage()
    onNewSheet?.()
    add(block)
  }

  newSheet()
  for (const child of source.children) {
    if (child.tagName !== "SECTION") {
      place({ node: child })
      continue
    }
    const heading = child.querySelector(":scope > h2")
    const blocks = sectionBlocks(child)
    if (!heading || !blocks.length) continue

    // The heading and the first entry go together.
    const startedEmpty = isEmpty()
    const h = add({ node: heading })
    const first = add(blocks[0])
    if (!fits() && !startedEmpty) {
      remove(first)
      remove(h)
      turnPage()
      add({ node: heading })
      add(blocks[0])
    }

    const continued = () => {
      const again = heading.cloneNode(true) as Element
      again.append(" (continued)")
      body.append(again)
    }
    for (const block of blocks.slice(1)) place(block, continued)
  }
}
