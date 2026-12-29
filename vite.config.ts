
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  // Server-side only: where `npm run dev` forwards /api calls.
  const { API_PROXY_TARGET } = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [react()],

    // Required for GitHub Pages deployment
    base: '/dashboard_design-/',

    server: API_PROXY_TARGET
      ? {
          proxy: {
            '/api': {
              target: API_PROXY_TARGET,
              changeOrigin: true,
            },
          },
        }
      : {},
  };
});
