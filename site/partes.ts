import { foto, icone, retrato, type Foto } from './cenas/imagens.ts';
import { etapas, grupo, HEROIS, JOVENS, mestres, palco } from './cenas/palco.ts';
import { APP_URL, AVISO_VERSAO, SITE_URL, type Pagina } from './site.config.ts';

/** O que se repete nas páginas: o Vite troca {{CABECA}}, {{TOPO}}, {{CHAMADA}}, {{RODAPE}}… (vite.site.config.ts) */

/** Título da aba e descrição para buscadores, por página */
const SEO: Record<Pagina, { titulo: string; descricao: string }> = {
  index: {
    titulo: 'EducaGame Evolui: o ensino que cresce com você',
    descricao: 'Sistema de ensino para o Fundamental e o Médio, alinhado à BNCC. Escolha a sua etapa e veja como o aprendizado aparece.',
  },
  fundamental: {
    titulo: 'Ensino Fundamental: a família mais perto da escola',
    descricao: 'Acompanhe a presença e o aprendizado do seu filho ou da sua filha em poucos minutos por semana, do 1º ao 9º ano.',
  },
  medio: {
    titulo: 'Ensino Médio: o seu esforço aparece',
    descricao: 'Para quem está na 1ª, 2ª ou 3ª série: veja o que você já domina, saiba o próximo passo e estude no seu ritmo.',
  },
  gestores: {
    titulo: 'Para diretores e gestores escolares',
    descricao: 'Gestão pedagógica, administrativa e financeira em um só lugar, alinhada à BNCC, para agir cedo contra faltas, atrasos e desinteresse.',
  },
  secretarias: {
    titulo: 'Para secretarias de educação',
    descricao: 'Apoio às escolas da rede municipal: busca ativa, indicadores comparáveis e BNCC em comum. Comece com um piloto em uma escola.',
  },
  seguranca: {
    titulo: 'Segurança e LGPD na escola',
    descricao: 'Quem vê cada dado, onde as informações ficam guardadas e como o sistema foi pensado para a LGPD, com regras de acesso por função.',
  },
  demonstracao: {
    titulo: 'Pedir demonstração',
    descricao: 'Peça uma demonstração do EducaGame Evolui para a sua escola ou rede de Ensino Fundamental e Médio. São quatro campos obrigatórios.',
  },
  acesso: {
    titulo: 'Entrar no sistema',
    descricao: 'Escolha o seu perfil para entrar: aluno, família, professor ou gestão escolar.',
  },
  privacidade: {
    titulo: 'Aviso de privacidade do site',
    descricao: 'Quais dados o formulário de demonstração usa, por quanto tempo ficam guardados e como pedir a exclusão.',
  },
};

const MENU: [Pagina, string][] = [['fundamental', 'Fundamental'], ['medio', 'Médio'], ['gestores', 'Gestores'], ['secretarias', 'Secretarias'], ['seguranca', 'Segurança']];

/** Cor chapada de cada página. A do Fundamental e a do Médio mudam com o personagem escolhido (site/palco.ts). */
const COR: Record<Pagina, string> = { index: '#d63900', fundamental: '#d63900', medio: '#1a56e8', gestores: '#1a56e8', secretarias: '#08707f', seguranca: '#6a2bd9', demonstracao: '#1a56e8', acesso: '#d63900', privacidade: '#6a2bd9' };
const COM_PALCO: Pagina[] = ['fundamental', 'medio', 'gestores', 'secretarias', 'seguranca'];

/** Diz ao formulário de qual página veio o clique */
const pedir = (pagina: Pagina) => `./demonstracao.html?de=${['index', 'fundamental', 'medio'].includes(pagina) ? 'inicio' : pagina}`;
/** Foto do botão de perfil: o nome ao lado já diz tudo, então o leitor de tela pula */
const perfil = (nome: Foto) => foto(nome, { tela: 25, decorativa: true });
const marca = '<a class="marca" href="./index.html"><img src="./img/marca.svg" alt="" width="36" height="36">EducaGame Evolui</a>';

/** Mensagens prontas para indicar à escola. O WhatsApp abre e a própria pessoa escolhe o contato. */
const LINK = `${SITE_URL}gestores.html`;
/** A mesma constante vai no link e na prévia do Fundamental */
const MENSAGEM = `Olá! Conheci o EducaGame Evolui, um sistema de ensino alinhado à BNCC. Com ele, a família acompanha a presença e o aprendizado, e a direção cuida da gestão no mesmo lugar. Gostaria que a nossa escola conhecesse: ${LINK}`;
const MENSAGEM_ALUNO = `Oi! Conheci o EducaGame Evolui, um sistema de ensino que mostra ao aluno o que ele já domina e qual é o próximo passo. Quem contrata é a escola. Você pode ver se serve para a nossa? ${LINK}`;
const whatsapp = (texto: string) => `https://wa.me/?text=${encodeURIComponent(texto)}`;
const INDICAR = whatsapp(MENSAGEM);
const INDICAR_ALUNO = whatsapp(MENSAGEM_ALUNO);

const dadosEstruturados = JSON.stringify({
  '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'EducaGame Evolui', url: SITE_URL,
  description: 'Sistema de ensino e gestão escolar para Ensino Fundamental e Ensino Médio, alinhado à BNCC.',
  applicationCategory: 'EducationalApplication', operatingSystem: 'Navegador web', inLanguage: 'pt-BR',
});

/** `pronto` = responsável e e-mail definidos. Antes disso o site pede para não aparecer em buscadores. */
export function partes(pagina: Pagina, pronto: boolean, app = APP_URL): Record<string, string> {
  const { titulo, descricao } = SEO[pagina];
  const url = SITE_URL + (pagina === 'index' ? '' : `${pagina}.html`);
  const atual = (p: Pagina) => (p === pagina ? ' aria-current="page"' : '');
  const rede = pagina === 'secretarias';
  const botaoPedir = rede ? 'Conversar sobre um piloto' : 'Pedir demonstração';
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
<meta property="og:image:alt" content="EducaGame Evolui: personagens em 3D diante da palavra Crescer">
<meta name="twitter:card" content="summary_large_image">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="theme-color" content="${COR[pagina]}">
<link rel="icon" href="./img/marca.svg" type="image/svg+xml">
<link rel="stylesheet" href="./site.css">${pagina === 'index' ? `\n<script type="application/ld+json">${dadosEstruturados}</script>` : ''}${COM_PALCO.includes(pagina) ? '\n<script type="module" src="./palco.ts"></script>' : ''}`,
    COR: `style="--cor: ${COR[pagina]}"`,

    TOPO: `<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo">
  <div class="dentro">
    ${marca}
    <nav class="menu" id="menu" popover aria-label="Principal">
      <button class="fecha-menu" type="button" popovertarget="menu" popovertargetaction="hide">Fechar</button>
      ${MENU.map(([p, nome]) => `<a href="./${p}.html"${atual(p)}>${nome}</a>`).join('\n      ')}
    </nav>
    <a class="botao botao-linha botao-menor" href="./acesso.html"${atual('acesso')}>Já faço parte</a>
    <button class="abre-menu" type="button" popovertarget="menu">Menu</button>
  </div>
</header>`,

    PEDIR: pedir(pagina),
    APP: app,
    INDICAR,
    INDICAR_ALUNO,
    MENSAGEM,
    LINK,
    I_AGENDA: icone('agenda'), I_CASA: icone('casa'), I_CONVERSA: icone('conversa'), I_ESCOLA: icone('escola'), I_ESCUDO: icone('escudo'),
    I_GRAFICO: icone('grafico'), I_LIVRO: icone('livro'), I_MOCHILA: icone('mochila'), I_MOEDAS: icone('moedas'), I_PROFESSOR: icone('professor'),
    ETAPAS: etapas(INDICAR),
    PALCO_FUNDAMENTAL: palco({
      palavra: 'PENSAR', figuras: HEROIS, porta: 'fundamental',
      titulo: 'Seu filho cresce. Você acompanha.',
      lide: 'Toda semana, um recado curto conta como ele ou ela está indo na escola.',
      nota: 'Abre uma mensagem pronta no WhatsApp. Você escolhe para quem mandar.',
      acao: ['Quero na escola', INDICAR],
      pilulas: [['agenda', 'Presença', 'em cada dia de aula', '#em-casa'], ['livro', 'O que aprendeu', 'e o próximo passo', '#semana'], ['conversa', 'Assunto para casa', 'toda semana', '#semana']],
    }),
    PALCO_MEDIO: palco({
      palavra: 'TESTAR', figuras: JOVENS, porta: 'medio',
      titulo: 'Seu esforço aparece. Do seu jeito.',
      lide: 'Veja o que você já domina e saiba qual é o próximo passo.',
      nota: 'Abre uma mensagem pronta no WhatsApp. Você escolhe para quem mandar.',
      acao: ['Quero na minha escola', INDICAR_ALUNO],
      pilulas: [['grafico', 'Seu progresso', 'por matéria', '#para-voce'], ['mochila', 'Seu ritmo', 'descansar faz parte', '#para-voce'], ['conversa', 'Sua turma', 'junto com você', '#evolucao']],
    }),
    PALCO_GESTORES: palco({
      palavra: 'ANTES', figuras: mestres(0), porta: 'escolas',
      titulo: 'Chegue antes do problema',
      lide: 'Pedagógico, administrativo e financeiro em um só lugar, a tempo de decidir.',
      nota: 'Sem compromisso. São só quatro campos obrigatórios.',
      acao: ['Pedir demonstração', pedir(pagina)],
      pilulas: [['agenda', 'Faltas', 'vistas no começo', '#dores'], ['moedas', 'Contas', 'antes de vencer', '#ferramentas'], ['escola', 'Secretarias', 'veja a página da rede', './secretarias.html']],
    }),
    PALCO_SECRETARIAS: palco({
      palavra: 'REDE', figuras: mestres(4), porta: 'escolas',
      titulo: 'A mesma clareza em toda a rede',
      lide: 'Para secretarias municipais que querem agir cedo contra a evasão e apoiar os diretores.',
      nota: 'Comece por uma escola e decida depois.',
      acao: ['Conversar sobre um piloto', pedir(pagina)],
      pilulas: [['grafico', 'Indicadores', 'comparáveis', '#ganhos'], ['agenda', 'Busca ativa', 'documentada', '#ganhos'], ['escola', 'Piloto', 'em uma escola', '#piloto']],
    }),
    PALCO_SEGURANCA: palco({
      palavra: 'CUIDAR', figuras: mestres(8), porta: 'escolas',
      titulo: 'Cada pessoa vê só o que pode',
      lide: 'Dados de crianças e adolescentes, com regras de acesso aplicadas no servidor.',
      nota: 'Leve as suas perguntas para a demonstração.',
      acao: ['Pedir demonstração', pedir(pagina)],
      pilulas: [['escudo', 'Quem vê o quê', 'perfil por perfil', '#acesso'], ['casa', 'Onde ficam', 'os dados da escola', '#onde'], ['livro', 'LGPD', 'família e escola', '#lgpd']],
    }),
    G_ALUNOS: grupo('NAVEGADOR-FEMALE', 'SENTINELA-MALE', 'CAMPEAO-FEMALE'), G_MESTRES: grupo('MASTER_ARTES-MALE', 'MASTER_NUMEROS-FEMALE', 'MASTER_ENGENHOS-MALE'),
    G_JOVENS: grupo('INVENTOR-FEMALE-JOVEM', 'BARDO-MALE-JOVEM', 'ACROBATA-FEMALE-JOVEM'), G_JOVENS_2: grupo('POETA-MALE-JOVEM', 'SOBERANO-FEMALE-JOVEM', 'GUARDIAO_LUZ-MALE-JOVEM'),
    F_ABRACO: retrato('filha-abraca-mae'), F_SALA: retrato('professora-aluna'), F_EQUIPE: retrato('equipe'),
    S_PROFESSOR: foto('professor-aluna', { tela: 25 }), S_AMIGOS: foto('alunos-amigos', { tela: 25 }), S_TABLET: foto('pai-filhos-tablet', { tela: 25 }), S_MESA: foto('pai-filha-mesa', { tela: 25 }),
    P_ALUNO: perfil('alunos-amigos'), P_FAMILIA: perfil('pai-filhos-tablet'), P_PROFESSOR: perfil('professora'), P_GESTAO: perfil('diretora'),

    CHAMADA: `<section class="chamada escura" aria-labelledby="t-chamada">
  <div class="dentro">
    <div class="abertura-texto">
    <h2 id="t-chamada">${rede ? 'Vamos conversar sobre a sua rede?' : 'Veja com a sua equipe antes de decidir'}</h2>
    <p class="lide">${rede ? 'Conte quantas escolas a rede tem e o que mais preocupa hoje.' : 'Traga a coordenação e um professor. Mostramos o sistema com uma escola fictícia, sem compromisso.'}</p>
    <a class="botao" href="${pedir(pagina)}">${botaoPedir}</a>
    </div>
    ${grupo('MASTER_PALAVRAS-FEMALE', 'MASTER_NATUREZA-MALE', 'MASTER_CHAMA-FEMALE')}
  </div>
</section>`,

    RODAPE: `<footer class="rodape escura">
  <div class="dentro">
    <div>
      ${marca}
      <p>Sistema de ensino e gestão escolar para o Ensino Fundamental e o Ensino Médio.</p>
      <p class="nota">Fotos ilustrativas. As pessoas retratadas não são clientes nem recomendam o sistema.</p>
    </div>
    <nav aria-label="Rodapé">
      <ul class="rodape-links">
        ${MENU.map(([p, nome]) => `<li><a href="./${p}.html">${nome}</a></li>`).join('\n        ')}
        <li><a href="./acesso.html">Já faço parte</a></li>
        <li><a href="${pedir(pagina)}">${botaoPedir}</a></li>
        <li><a href="./privacidade.html">Aviso de privacidade</a></li>
      </ul>
    </nav>
  </div>
</footer>`,

    AVISO_DATA: AVISO_VERSAO.split('-').reverse().join('/'),
  };
}
