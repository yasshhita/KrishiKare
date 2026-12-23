import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    testTimeout: 15000,
    hookTimeout: 120000,
    // The tests erase the database many times. An empty address here overrides
    // server/.env, so they always use a temporary database, never the real one.
    env: { MONGODB_URI: '' },
  },
});
