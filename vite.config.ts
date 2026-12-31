import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Göreli yol sayesinde aynı derleme hem kökte hem GitHub Pages alt adresinde çalışır.
  base: './',
  plugins: [react()],
  test: { environment: 'jsdom' },
});
