import { words } from './rank'

export interface HighlightSegment {
  text: string
  match: boolean
}

/** Splits a title into parts, marking the words that matched the search. */
export function highlightWords(text: string, matched: string[]): HighlightSegment[] {
  return text
    .split(/([\p{L}\p{N}'’\u0300-\u036f]+)/u)
    .filter(Boolean)
    .map((part) => ({ text: part, match: words(part).some((w) => matched.includes(w)) }))
}
