import { defineConfig } from 'vite';

export default defineConfig({
  // A production build cannot enable the staging-only wallet UI via public variables.
  define: { __IS_VERCEL_PREVIEW__: JSON.stringify(process.env.VERCEL_ENV === 'preview') },
  server: { host: '0.0.0.0', allowedHosts: ['.e2b.app'] },
  preview: { host: '0.0.0.0', allowedHosts: ['.e2b.app'] },
});
