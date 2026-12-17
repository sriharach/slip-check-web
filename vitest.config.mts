import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  test: {
    clearMocks: true,
    environment: 'jsdom',
    include: ['src/hooks/**/*.test.ts?(x)', 'src/libs/**/*.test.ts?(x)'],
    restoreMocks: true,
  },
})