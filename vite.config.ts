import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';

/**
 * Renders the page markup from content/site.ts at build time (and on every
 * request in dev), so the shipped HTML is complete for SEO and first paint.
 */
function renderSite(): Plugin {
  return {
    name: 'purpose-tech-render',
    async transformIndexHtml(html, ctx) {
      if (!html.includes('<!--app-body-->')) return html;
      const load = async () => {
        if (ctx.server) {
          const r = await ctx.server.ssrLoadModule('/src/render.ts');
          const c = await ctx.server.ssrLoadModule('/content/site.ts');
          return { render: r, site: c.site };
        }
        const r = await import('./src/render.ts');
        const c = await import('./content/site.ts');
        return { render: r, site: c.site };
      };
      const { render, site } = await load();
      return html
        .replace('<!--app-head-->', render.renderHead(site))
        .replace('<!--app-body-->', render.renderBody(site));
    },
    handleHotUpdate({ file, server }) {
      if (file.includes('content') || file.endsWith('render.ts') || file.endsWith('icons.ts')) {
        server.ws.send({ type: 'full-reload' });
      }
    },
  };
}

export default defineConfig({
  plugins: [renderSite()],
  build: {
    target: 'es2020',
    cssCodeSplit: false,
    rollupOptions: {
      input: {
        main: resolve(process.cwd(), 'index.html'),
        privacy: resolve(process.cwd(), 'privacy.html'),
        terms: resolve(process.cwd(), 'terms.html'),
      },
    },
  },
});
