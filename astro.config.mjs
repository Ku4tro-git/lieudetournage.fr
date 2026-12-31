import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://lieudetournage.fr',
  trailingSlash: 'always',
  build: { format: 'directory' },
});
