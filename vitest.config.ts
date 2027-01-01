import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  test: {
    projects: [
      {
        extends: true,
        test: {
          name: 'unit',
          environment: 'node',
          include: [
            'src/**/*.test.{ts,tsx}',
            'tests/config.test.ts',
            'tests/deploy-target.test.ts',
            'tests/command.test.ts',
          ],
        },
      },
      {
        extends: true,
        test: {
          // Security rules and data module tests, against the Firebase emulator.
          name: 'emulator',
          environment: 'node',
          include: ['tests/rules.test.ts'],
          // One emulator: files must not clear each other's data mid-test.
          fileParallelism: false,
        },
      },
    ],
  },
})
