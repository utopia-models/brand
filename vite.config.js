// The static bundle: packages/ui/src/cdn.js -> dist/site/v1/sand.js (ESM, ogl and gsap inlined). Storybook uses its own vite build.
import { defineConfig } from 'vite';
export default defineConfig({
  build: { outDir: 'dist/site/v1', emptyOutDir: true, minify: true, target: 'es2020',
    lib: { entry: 'packages/ui/src/cdn.js', formats: ['es'], fileName: () => 'sand.js' } },
});
