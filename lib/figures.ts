/** Drops the notes some estimates carry, such as "₹10L (tools, vehicle)", for use in lists and tables. */
export function shortFigure(text: string): string {
  return text
    .split(';')[0]
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\s*[–-]\s*/g, '–')
    .replace(/ Lakh/g, 'L')
    .replace(/%\s+.*$/, '%')
    .trim()
}
