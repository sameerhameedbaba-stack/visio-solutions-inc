import type { Config } from 'tailwindcss';
import site from '../../tailwind.config';

/** The site's Tailwind config, scanning only what the standalone decks render. */
const config: Config = {
  ...site,
  content: [
    './src/components/deck/**/*.tsx',
    './src/components/summary/**/*.tsx',
    './src/components/report/**/*.tsx',
    './src/components/layout/Logo.tsx',
  ],
};

export default config;
