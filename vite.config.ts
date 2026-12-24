import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: './',
  build: { target: 'es2022', assetsInlineLimit: 100_000_000, modulePreload: false },
  test: { include: ['tests/**/*.test.ts'] },
});
