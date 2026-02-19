import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react'; // This is a placeholder for potential future Vite integration

// https://vitest.dev/config/
export default defineConfig({
  // plugins: [react()], // Not needed for library mode testing, but good to have for app testing
  test: {
    environment: 'jsdom',
    setupFiles: './tests/setup.ts',
    globals: true, // Make describe, it, expect, etc. available globally
    // You can also specify glob patterns for your test files if needed
    // include: ['**/*.test.tsx'],
  },
});
