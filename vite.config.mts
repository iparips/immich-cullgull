import { defineConfig } from 'vitest/config'
import { TEST_FILES } from './test-files.mjs'

export default defineConfig({
  test: {
    include: ['src/**/*.{test,spec}.{ts,tsx}'],
    environment: 'happy-dom',
    setupFiles: ['src/shared/testUtils/reset-browser.ts'],
    testTimeout: 10000,
    hookTimeout: 10000,
    teardownTimeout: 5000,
    globals: true,
    passWithNoTests: true,
    // Off for bun run test. The report turns it on with --coverage and names the folder.
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      // The three entry points only wire things together.
      exclude: [
        ...TEST_FILES,
        '**/*.d.ts',
        'src/main.ts',
        'src/culling/page/main.tsx',
        'src/posting/page/main.tsx',
      ],
      reporter: ['json', 'lcov', 'html', 'text-summary'],
    },
  },
})
