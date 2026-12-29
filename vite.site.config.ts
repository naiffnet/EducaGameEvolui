import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import { partes } from './site/partes.ts';
import { donoCompleto, lerDono, PAGINAS, SITE_URL, type Dono, type Pagina } from './site/site.config.ts';

/**
 * Site de captação, separado do app: tem os próprios arquivos e pode mudar de hospedagem copiando
 * dist/site. Rodar depois do build do app, que esvazia dist (npm run build já faz nessa ordem).
 */
const aqui = (caminho: string) => fileURLToPath(new URL(caminho, import.meta.url));
const enderecoDe = (pagina: Pagina) => SITE_URL + (pagina === 'index' ? '' : `${pagina}.html`);
const seguro = (s: string) => s.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const FALTA = '<mark>[a definir antes de publicar]</mark>';

/** Troca {{NOME}} no HTML e gera sitemap.xml e robots.txt */
const montar = (dono: Dono): Plugin => ({
  name: 'site-montar',
  transformIndexHtml: {
    order: 'pre',
    handler(html, { filename, server }) {
      const pagina = PAGINAS.find(p => filename.replaceAll('\\', '/').endsWith(`/${p}.html`));
      if (!pagina) return html;
      const valores: Record<string, string> = {
        ...partes(pagina, donoCompleto(dono), server ? 'http://localhost:5173/' : undefined), // no computador, o app do npm run dev
        RESPONSAVEL: dono.responsavel ? seguro(dono.responsavel) : FALTA,
        EMAIL: dono.email ? `<a href="mailto:${seguro(dono.email)}">${seguro(dono.email)}</a>` : FALTA,
        PRAZO: dono.prazo ? ` ${seguro(dono.prazo)}` : '',
      };
      return html.replace(/\{\{(\w+)\}\}/g, (_, nome: string) => {
        if (!(nome in valores)) throw new Error(`{{${nome}}} não existe (${pagina}.html)`);
        return valores[nome];
      });
    },
  },
  generateBundle() {
    const urls = PAGINAS.map(p => `  <url><loc>${enderecoDe(p)}</loc></url>`).join('\n');
    this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n` });
    this.emitFile({ type: 'asset', fileName: 'robots.txt', source: `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n` });
  },
});

export default defineConfig(({ mode }) => ({
  root: aqui('./site'),
  envDir: aqui('.'),
  base: './',
  plugins: [montar(lerDono(loadEnv(mode, aqui('.'), 'VITE_')))],
  build: {
    outDir: aqui('./dist/site'),
    emptyOutDir: true,
    // Estes dois são só desvios para quem já tem o link: vão junto, fora das páginas e do sitemap
    rolldownOptions: { input: [...PAGINAS, 'secretarias', 'acesso'].map(p => aqui(`./site/${p}.html`)) },
  },
}));
