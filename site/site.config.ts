/** Endereço público do site, com barra no fim. É o único lugar a mudar ao trocar de domínio. */
export const SITE_URL = 'https://naiffnet.github.io/EducaGameEvolui/site/';

/** Endereço do sistema */
export const APP_URL = 'https://naiffnet.github.io/EducaGameEvolui/';
/** Vai direto ao login. Sem o ?entrar, o sistema devolve ao site quem não tem conta aberta (vite.config.ts) */
export const entrar = (app: string) => `${app}?entrar`;

/** Data do aviso de privacidade em vigor (privacidade.html). Vai gravada em cada pedido. */
export const AVISO_VERSAO = '2026-12-27';

/** Páginas do site. index é só a escolha da etapa */
export const PAGINAS = ['index', 'fundamental', 'medio', 'gestores', 'seguranca', 'demonstracao', 'privacidade'] as const;
export type Pagina = (typeof PAGINAS)[number];

/**
 * O que depende do dono fica fora do código, em variáveis (docs/SITE.md). Enquanto o responsável e o
 * e-mail não existirem, o formulário fica desligado e o site pede para não aparecer em buscadores.
 */
export interface Dono { responsavel: string; email: string; prazo: string }

export const lerDono = (env: Record<string, unknown>): Dono => {
  const texto = (nome: string) => String(env[nome] ?? '').trim();
  return { responsavel: texto('VITE_SITE_RESPONSAVEL'), email: texto('VITE_SITE_EMAIL'), prazo: texto('VITE_SITE_PRAZO') };
};

export const donoCompleto = (d: Dono) => !!d.responsavel && !!d.email;
