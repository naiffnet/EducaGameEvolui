import { AVISO_VERSAO, SITE_URL, type Pagina } from './site.config.ts';

/** O que se repete nas páginas: o Vite troca {{CABECA}}, {{TOPO}}, {{CHAMADA}} e {{RODAPE}} (vite.site.config.ts) */

/** Título da aba e descrição para buscadores, por página */
const SEO: Record<Pagina, { titulo: string; descricao: string }> = {
  index: {
    titulo: 'EducaGame Evolui: sistema de ensino para Fundamental e Médio',
    descricao: 'Chamada, habilidades da BNCC, missões e recado da família em um só sistema, com o progresso do aluno visível em um herói que cresce com ele. Peça uma demonstração.',
  },
  'como-funciona': {
    titulo: 'Como funciona: da chamada ao herói do aluno',
    descricao: 'Veja como presença, missões e habilidades da BNCC viram progresso visível, e o que a recompensa nunca faz: decidir nota ou tirar pontos.',
  },
  'para-a-escola': {
    titulo: 'Para gestão, professores, famílias e alunos',
    descricao: 'O que cada pessoa da escola faz no EducaGame Evolui e como implantar em etapas, inclusive com alunos sem celular.',
  },
  seguranca: {
    titulo: 'Segurança e LGPD na escola',
    descricao: 'Quem vê cada dado, onde as informações ficam guardadas e como o sistema foi pensado para a LGPD, com regras de acesso por função.',
  },
  demonstracao: {
    titulo: 'Pedir demonstração',
    descricao: 'Peça uma demonstração do EducaGame Evolui para a sua escola de Ensino Fundamental ou Médio. São quatro campos obrigatórios.',
  },
  privacidade: {
    titulo: 'Aviso de privacidade do site',
    descricao: 'Quais dados o formulário de demonstração usa, por quanto tempo ficam guardados e como pedir a exclusão.',
  },
};

const MENU: [Pagina, string][] = [['como-funciona', 'Como funciona'], ['para-a-escola', 'Para a escola'], ['seguranca', 'Segurança']];

/** Diz ao formulário de qual página veio o clique */
const pedir = (pagina: Pagina) => `./demonstracao.html?de=${pagina === 'index' ? 'inicio' : pagina}`;
const marca = '<a class="marca" href="./index.html"><img src="./img/marca.svg" alt="" width="28" height="28">EducaGame Evolui</a>';

const dadosEstruturados = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'EducaGame Evolui', url: SITE_URL,
  description: 'Sistema de ensino para Ensino Fundamental e Ensino Médio, alinhado à BNCC.',
  applicationCategory: 'EducationalApplication', operatingSystem: 'Navegador web', inLanguage: 'pt-BR',
});

/** `pronto` = responsável e e-mail definidos. Antes disso o site pede para não aparecer em buscadores. */
export function partes(pagina: Pagina, pronto: boolean): Record<string, string> {
  const { titulo, descricao } = SEO[pagina];
  const url = SITE_URL + (pagina === 'index' ? '' : `${pagina}.html`);
  const atual = (p: Pagina) => (p === pagina ? ' aria-current="page"' : '');
  return {
    CABECA: `<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${pagina === 'index' ? titulo : `${titulo} | EducaGame Evolui`}</title>
<meta name="description" content="${descricao}">
${pronto ? '' : '<meta name="robots" content="noindex">\n'}<link rel="canonical" href="${url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="pt_BR">
<meta property="og:site_name" content="EducaGame Evolui">
<meta property="og:title" content="${titulo}">
<meta property="og:description" content="${descricao}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE_URL}og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="A mesma heroína em pixel art desenhada em quatro níveis de definição, do 1º ano ao Ensino Médio">
<meta name="twitter:card" content="summary_large_image">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="#ffffff" media="(prefers-color-scheme: light)">
<meta name="theme-color" content="#1a1829" media="(prefers-color-scheme: dark)">
<link rel="icon" href="./img/marca.svg" type="image/svg+xml">
<link rel="stylesheet" href="./site.css">${pagina === 'index' ? `\n<script type="application/ld+json">${dadosEstruturados}</script>` : ''}`,

    TOPO: `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="dentro">
    ${marca}
    <button class="abre-menu" type="button" popovertarget="menu">Menu</button>
    <nav class="menu" id="menu" popover aria-label="Principal">
      <button class="fecha-menu" type="button" popovertarget="menu" popovertargetaction="hide">Fechar</button>
      ${MENU.map(([p, nome]) => `<a href="./${p}.html"${atual(p)}>${nome}</a>`).join('\n      ')}
      <a class="botao botao-menor" href="${pedir(pagina)}"${atual('demonstracao')}>Pedir demonstração</a>
    </nav>
  </div>
</header>`,

    PEDIR: pedir(pagina),

    CHAMADA: `<div class="passagem" style="--p:2px;--de:var(--papel);--para:var(--sol)" aria-hidden="true"></div>
<section class="chamada campo-sol" aria-labelledby="t-chamada">
  <div class="dentro">
    <div class="chamada-texto">
      <h2 id="t-chamada">${pagina === 'index' ? 'Veja com a sua equipe antes de decidir' : 'Veja o sistema funcionando'}</h2>
      <p class="lide">${pagina === 'index' ? 'Leve a coordenação e um professor. Mostramos uma turma fictícia do começo ao fim: chamada, missão, avaliação, herói e recado da família.' : 'Mostramos o caminho completo, da chamada ao recado da família, com dados fictícios.'}</p>
      <a class="botao" href="${pedir(pagina)}">Pedir demonstração</a>
    </div>
    <img class="ponto" src="./img/busto-palavras.png" alt="Guardiã das Palavras, uma das figuras que o professor pode escolher" width="270" height="270" loading="lazy">
  </div>
</section>`,

    RODAPE: `<footer class="rodape campo-noite">
  <div class="dentro">
    <div>
      ${marca}
      <p>Sistema de ensino para o Ensino Fundamental e o Ensino Médio.</p>
    </div>
    <nav aria-label="Rodapé">
      <ul class="rodape-links">
        ${MENU.map(([p, nome]) => `<li><a href="./${p}.html">${nome}</a></li>`).join('\n        ')}
        <li><a href="${pedir(pagina)}">Pedir demonstração</a></li>
        <li><a href="./privacidade.html">Aviso de privacidade</a></li>
      </ul>
    </nav>
  </div>
</footer>`,

    AVISO_DATA: AVISO_VERSAO.split('-').reverse().join('/'),
  };
}
