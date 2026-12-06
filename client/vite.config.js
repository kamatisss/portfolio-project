import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

// Social previews need absolute URLs, so these tags are only added once VITE_SITE_URL is set.
function siteUrlTags(siteUrl) {
  return {
    name: 'site-url-tags',
    transformIndexHtml: {
      order: 'post',
      handler() {
        if (!siteUrl) return [];
        const base = siteUrl.replace(/\/+$/, '');
        return [
          { tag: 'link', attrs: { rel: 'canonical', href: `${base}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:url', content: `${base}/` }, injectTo: 'head' },
          { tag: 'meta', attrs: { property: 'og:image', content: `${base}/og-image.png` }, injectTo: 'head' },
          { tag: 'meta', attrs: { name: 'twitter:image', content: `${base}/og-image.png` }, injectTo: 'head' },
        ];
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  return {
    plugins: [react(), siteUrlTags(env.VITE_SITE_URL)],
    server: { port: 3000 },
    build: {
      rollupOptions: {
        output: {
          // Keep the Supabase SDK in its own chunk: only the admin panel loads it.
          manualChunks(id) {
            if (id.includes('node_modules/@supabase')) return 'supabase';
          },
        },
      },
    },
  };
});
