import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react'; // This is a placeholder for potential future Vite integration
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// https://vitest.dev/config/
export default defineConfig({
  // plugins: [react()], // Not needed for library mode testing, but good to have for app testing
  test: {
    environment: 'jsdom',
    setupFiles: [path.resolve(__dirname, 'tests/setup.ts')],
    root: __dirname,
    globals: true, // Make describe, it, expect, etc. available globally
    // You can also specify glob patterns for your test files if needed
    // include: ['**/*.test.tsx'],
  },
});
