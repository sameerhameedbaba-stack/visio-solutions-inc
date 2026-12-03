'use client';

import { deckBrand, deckSlides } from '@/content/summary';
import { DeckShell, type DeckSlide } from '@/components/deck/DeckShell';
import { slideComponents } from './slides';

const slides: DeckSlide[] = deckSlides.map((slide, i) => {
  const Slide = slideComponents[i];
  return { ...slide, render: () => (Slide ? <Slide /> : null) };
});

/** The /summary sales deck: ten slides in the shared deck frame. */
export function SummaryDeck() {
  return (
    <DeckShell
      title={`${deckBrand.full} — summary presentation`}
      label={`${deckBrand.full} summary`}
      slides={slides}
    />
  );
}
