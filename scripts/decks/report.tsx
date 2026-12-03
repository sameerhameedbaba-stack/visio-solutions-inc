/**
 * Entry point of the standalone /report post-sales deck (see
 * scripts/build-decks.mjs). Bundled into report/deck.js, a plain script that
 * also runs when the page is opened straight from disk.
 */
import { createRoot } from 'react-dom/client';
import { ReportApp } from '@/components/report/ReportApp';

const container = document.getElementById('deck-root');
if (container) {
  createRoot(container).render(<ReportApp />);
}
