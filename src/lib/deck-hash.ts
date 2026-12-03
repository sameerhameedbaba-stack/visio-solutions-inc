/**
 * Slide position in a deck's URL hash: "#s1" is the first slide. Used by both
 * presentation decks so a link can open a deck on a given slide.
 */
export function slideIndexFromHash(hash: string, count: number): number | null {
  const match = /^#s(\d{1,2})$/i.exec(hash);
  if (!match) return null;
  const index = Number(match[1]) - 1;
  return index >= 0 && index < count ? index : null;
}

export const slideHash = (index: number) => `#s${index + 1}`;
