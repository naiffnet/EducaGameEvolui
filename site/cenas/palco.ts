/** Palco de abertura: palavra gigante, multidão de figuras em roda e barra de baixo. Quem move é site/palco.ts */

/** Arquivo da figura, nome na base, nome completo, palavra e cor de fundo (todas com contraste de 4,5 ou mais com branco) */
export type Figura = readonly [arquivo: string, base: string, nome: string, palavra?: string, cor?: string];

export const HEROIS: Figura[] = [
  ['DETETIVE-MALE', 'Detetive', 'Detetive', 'PENSAR', '#d63900'],
  ['MAGO_ELEMENTAL-FEMALE', 'Maga', 'Maga Elemental', 'TESTAR', '#1a56e8'],
  ['CURANDEIRO-MALE', 'Curandeiro', 'Curandeiro', 'CUIDAR', '#0b7a3b'],
  ['SOBERANO-FEMALE', 'Soberana', 'Soberana', 'LIDERAR', '#6a2bd9'],
  ['ATLETA-MALE', 'Atleta', 'Atleta', 'TREINAR', '#b84a00'],
  ['ERUDITO-FEMALE', 'Erudita', 'Erudita', 'LER', '#0369a1'],
  ['ILUSIONISTA-MALE', 'Ilusionista', 'Ilusionista', 'OUSAR', '#b8166f'],
  ['ACROBATA-FEMALE', 'Acrobata', 'Acrobata', 'TENTAR', '#08707f'],
  ['MAGO_CHAMAS-MALE', 'Mago', 'Mago das Chamas', 'BRILHAR', '#c21f2c'],
  ['INVENTOR-FEMALE', 'Inventora', 'Inventora', 'CRIAR', '#2446a8'],
  ['GUARDIAO_ANIMAIS-FEMALE', 'Guardiã', 'Guardiã dos Animais', 'AJUDAR', '#567200'],
  ['GUARDIAO_LUZ-MALE', 'Guardião', 'Guardião da Luz', 'APOIAR', '#1554b8'],
  ['BARDO-MALE', 'Bardo', 'Bardo', 'OUVIR', '#147a3a'],
  ['POETA-MALE', 'Poeta', 'Poeta', 'SONHAR', '#5546cf'],
];

/** Os mesmos, crescidos (jovens.cjs). A roda do Médio começa pela Maga, que tem a cor da página */
export const JOVENS: Figura[] = [...HEROIS.slice(1), HEROIS[0]].map(([arquivo, ...resto]) => [`${arquivo}-JOVEM`, ...resto] as const);

/** Os Mestres representam a equipe da escola */
const MESTRES: Figura[] = [
  ['MASTER_NUMEROS-FEMALE', 'Números', 'Mestra dos Números'],
  ['MASTER_NATUREZA-MALE', 'Natureza', 'Alquimista da Natureza'],
  ['MASTER_PALAVRAS-FEMALE', 'Palavras', 'Guardiã das Palavras'],
  ['MASTER_ARTES-MALE', 'Artes', 'Mestre das Artes'],
  ['MASTER_CHAMA-FEMALE', 'Saber', 'Guardiã da Chama do Saber'],
  ['MASTER_ENGENHOS-MALE', 'Engenhos', 'Artífice dos Engenhos'],
  ['MASTER_LINGUAS-FEMALE', 'Línguas', 'Viajante das Línguas'],
  ['MASTER_MOVIMENTO-MALE', 'Movimento', 'Mestre do Movimento'],
  ['MASTER_ERAS-FEMALE', 'Eras', 'Cronista das Eras'],
  ['MASTER_MAPAS-MALE', 'Mapas', 'Cartógrafo'],
];

/** A mesma roda de Mestres, começando por outro */
export const mestres = (primeiro: number) => [...MESTRES.slice(primeiro), ...MESTRES.slice(0, primeiro)];

/** Figuras usadas fora do palco */
export const AVULSAS = ['CAMPEAO-FEMALE', 'SENTINELA-MALE', 'NAVEGADOR-FEMALE'];
export const ARQUIVOS = [...new Set([...HEROIS, ...MESTRES].map(f => f[0]).concat(AVULSAS))];

/** Lugares da frente, na ordem da roda. O resto da turma fica no fundo, desfocado. */
const DIREITA = ['c', 'r1', 'r2', 'r3', 'r4'], ESQUERDA = ['l3', 'l2', 'l1'];
export function lugar(i: number, total: number): { p: string; x: number } {
  if (i < DIREITA.length) return { p: DIREITA[i], x: 50 };
  const daEsquerda = i - (total - ESQUERDA.length);
  if (daEsquerda >= 0) return { p: ESQUERDA[daEsquerda], x: 50 };
  const noFundo = total - DIREITA.length - ESQUERDA.length;
  return { p: 'f', x: Math.round(93 - ((i - DIREITA.length + .5) * 88) / noFundo) };
}

export const figura = (arquivo: string, extra = '') => `<img src="./img/figuras/${arquivo}.webp" alt="" width="385" height="560" ${extra || 'loading="lazy"'}>`;

/** Três figuras lado a lado, a do meio na frente */
export const grupo = (...nomes: [string, string, string]) => `<div class="grupo-figuras" aria-hidden="true">${nomes.map(n => figura(n)).join('')}</div>`;

/** A abertura, sem menu nem rodapé: o mesmo personagem pequeno e crescido, um para cada etapa, os dois botões de quem não é aluno e a entrada de quem já usa */
const ETAPAS = [
  ['fundamental', '#d63900', 'DETETIVE-MALE', 'Ensino Fundamental', '1º ao 9º ano'],
  ['medio', '#1a56e8', 'DETETIVE-MALE-JOVEM', 'Ensino Médio', '1ª à 3ª série'],
] as const;
export const etapas = (indicar: string) => `<section class="etapas-porta" aria-labelledby="t-etapa">
  <h1 id="t-etapa">Em que etapa você está?</h1>
  ${ETAPAS.map(([etapa, cor, arquivo, nome, anos]) =>
    `<a class="etapa etapa-${etapa}" href="./${etapa}.html" style="--cor: ${cor}">${figura(arquivo, 'fetchpriority="high"')}<span><strong>${nome}</strong><span>${anos}</span></span></a>`).join('\n  ')}
</section>
<nav class="etapas-outros escura" aria-label="Para a escola">
  <a class="botao botao-linha" href="./gestores.html">Sou gestor ou secretaria</a>
  <a class="botao" href="${indicar}">Quero na minha escola</a>
  <a class="ja-uso" href="./acesso.html">Já faço parte</a>
</nav>`;

interface Palco {
  palavra: string;
  figuras: Figura[];
  titulo: string;
  lide: string;
  nota: string;
  acao: [texto: string, href: string];
  /** ícone em 3D, título, complemento e destino */
  pilulas: [icone: string, titulo: string, texto: string, href: string][];
  /** qual das portas está aberta */
  porta: 'fundamental' | 'medio' | 'gestores';
}

export function palco({ palavra, figuras, titulo, lide, nota, acao, pilulas, porta }: Palco): string {
  const n = figuras.length, dois = (x: number) => String(x).padStart(2, '0');
  const aqui = (p: string) => (p === porta ? ' aria-current="true"' : '');
  return `<section class="palco${porta === 'medio' ? ' palco-jovem' : ''}" aria-labelledby="t-abertura">
  <div class="palco-inunda" aria-hidden="true"></div>
  <p class="palavra" aria-hidden="true" style="--letras: ${palavra.length}">${palavra}</p>
  <div class="roda" role="group" aria-label="Personagens que acompanham os alunos">
    ${figuras.map(([arquivo, base, nome, w, cor], i) => {
      const { p, x } = lugar(i, n);
      return `<button type="button" class="figura" data-p="${p}" style="--x: ${x}%; --ordem: ${i}"${p === 'f' ? ' tabindex="-1"' : ''} aria-label="${nome}"${w ? ` data-palavra="${w}" data-cor="${cor}"` : ''}>${figura(arquivo, i ? 'decoding="async"' : 'fetchpriority="high"')}<span aria-hidden="true">${base}</span></button>`;
    }).join('\n    ')}
  </div>
  <nav class="portas" aria-label="Para quem é"><a href="./fundamental.html"${aqui('fundamental')}>Fundamental</a><a href="./medio.html"${aqui('medio')}>Médio</a><a href="./gestores.html"${aqui('gestores')}>Gestores</a></nav>
  <div class="barra">
    <div class="barra-texto">
      <p class="conta-figuras"><span aria-live="polite"><b>01</b> / ${dois(n)}<span class="so-leitor nome-atual"> ${figuras[0][2]}</span></span> <button type="button" data-passo="-1" aria-label="Personagem anterior">←</button><button type="button" data-passo="1" aria-label="Próximo personagem">→</button></p>
      <h1 id="t-abertura">${titulo}</h1>
      <p class="lide">${lide}</p>
    </div>
    <ul class="pilulas">
      ${pilulas.map(([icone, t, texto, href]) => `<li><a href="${href}"><img src="./img/3d/${icone}.webp" alt="" width="400" height="400"><span><strong>${t}</strong><span>${texto}</span></span></a></li>`).join('\n      ')}
    </ul>
    <div class="barra-acao">
      <a class="acao-grande" href="${acao[1]}"><span>${acao[0]}</span><i aria-hidden="true"></i></a>
      <p class="garantia">${nota}</p>
    </div>
  </div>
</section>`;
}
