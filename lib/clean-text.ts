/**
 * Repairs text that was imported from Wikipedia and news feeds with some of the
 * source page's code still in it.
 */

const LEAKED_MARKUP = /<\/?[a-z][^>]*>|"wt":|data-mw/i

interface Block {
  _type?: string
  children?: { text?: string }[]
}

/** Removes pieces of a Portable Text story that are leftover HTML, and any paragraph left empty. */
export function cleanStory<T>(blocks: T[]): T[] {
  return blocks.flatMap((block) => {
    const { children } = block as Block
    if (!children?.some((c) => LEAKED_MARKUP.test(c.text ?? ''))) return [block]
    const kept = children.filter((c) => !LEAKED_MARKUP.test(c.text ?? ''))
    return kept.some((c) => c.text?.trim()) ? [{ ...block, children: kept }] : []
  })
}

/** Turns codes such as "&#8217;" and "&amp;" back into characters. */
export function decodeEntities(text: string): string {
  return text
    .replace(/&#(\d+);/g, (whole, code) => (Number(code) <= 0x10ffff ? String.fromCodePoint(Number(code)) : whole))
    .replace(/&amp;/g, '&')
}
