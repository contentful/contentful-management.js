import { defineConfig } from 'vitest/config'
import { playwright } from '@vitest/browser-playwright'

const sharedTest = {
  globals: true,
  environment: 'node',
  coverage: {
    include: ['lib/**/*.{ts,tsx,js,jsx}'],
  },
}

export default defineConfig({
  test: {
    ...sharedTest,
    // @todo In a future version of Vitest, we hope to be able to set these options to our integration tests through Vitest projects.
    // Currently, we’re specifying them in the package.json CLI parameters.
    // maxWorkers: 3,
    // minWorkers: 1,
    // fileParallelism: false,
    projects: [
      {
        test: {
          ...sharedTest,
          include: ['test/output-integration/**/*.{test,spec}.ts'],
          name: 'output',
          setupFiles: ['./vitest.setup.ts'],
          environment: 'node',
          maxConcurrency: 10,
        },
      },
      {
        test: {
          ...sharedTest,
          include: ['test/unit/**/*.{test,spec}.ts'],
          name: 'unit',
          setupFiles: ['./vitest.setup.ts', './vitest.setup.unit.ts'],
          environment: 'node',
          maxConcurrency: 10,
        },
      },
      {
        test: {
          ...sharedTest,
          include: ['lib/**/*.test-d.ts'],
          name: 'types',
          maxConcurrency: 10,
          typecheck: {
            enabled: true,
          },
        },
      },
      {
        test: {
          ...sharedTest,
          include: ['test/integration/**/*.{test,spec}.ts'],
          name: 'integration',
          setupFiles: ['./vitest.setup.ts'],
          environment: 'node',
          maxConcurrency: 1,
          maxWorkers: 1,
          testTimeout: 120000,
          hookTimeout: 180000,
          bail: 100,
          teardownTimeout: 120000,
          slowTestThreshold: 1000,
        },
      },
      {
        test: {
          ...sharedTest,
          include: ['test/unit/**/*.{test,spec}.ts'],
          name: 'browser-unit',
          setupFiles: ['./vitest.setup.browser.ts', './vitest.setup.ts', './vitest.setup.unit.ts'],
          maxConcurrency: 10,
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
        },
      },
      {
        test: {
          ...sharedTest,
          include: ['test/integration/**/*.{test,spec}.ts'],
          name: 'browser-integration',
          setupFiles: ['./vitest.setup.browser.ts', './vitest.setup.ts'],
          browser: {
            enabled: true,
            provider: playwright(),
            instances: [{ browser: 'chromium' }],
          },
          env: {
            CONTENTFUL_INTEGRATION_TEST_CMA_TOKEN:
              process.env.CONTENTFUL_INTEGRATION_TEST_CMA_TOKEN,
            CONTENTFUL_ORGANIZATION_ID: process.env.CONTENTFUL_ORGANIZATION_ID,
          },
          maxConcurrency: 1,
          testTimeout: 60000,
          hookTimeout: 60000,
          bail: 100,
          teardownTimeout: 120000,
          slowTestThreshold: 1000,
        },
      },
    ],
  },
})
