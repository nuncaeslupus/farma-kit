import { defineConfig } from '@playwright/test';

// Runs against the production build (`npm run test:e2e` builds first): the CSP,
// the asset base and the lazy PDF chunk are only real there.
export default defineConfig({
  testDir: 'tests/e2e',
  forbidOnly: !!process.env.CI,
  use: { baseURL: 'http://localhost:4173/farma-kit/' },
  webServer: {
    command: 'npx vite preview --port 4173 --strictPort',
    url: 'http://localhost:4173/farma-kit/',
    reuseExistingServer: !process.env.CI,
  },
});
