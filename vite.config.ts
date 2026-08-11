import { defineConfig } from 'vite';

// Relative base so the build works both at the site root (local preview,
// Capacitor) and under a GitHub Pages project subpath (/blue-prince/).
export default defineConfig({
  base: './',
});
