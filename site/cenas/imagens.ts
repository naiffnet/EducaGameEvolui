/** Imagens do site: fotos (site/img/fotos, autores em CREDITOS.md) e formas em 3D (site/img/3d, feitas por gerar.cjs) */
export const icone = (nome: string) => `<img class="icone" src="./img/3d/${nome}.webp" alt="" width="400" height="400" loading="lazy">`;

/** descrição para quem usa leitor de tela, altura do arquivo de 1400 px e ponto que o corte preserva */
const FOTOS = {
  'mae-filha-licao': ['Mãe sorri ao lado da filha, que faz a lição à mesa', 788, '68% 40%'],
  'pai-filha-mesa': ['Pai e filha conversam à mesa e fazem sinal de positivo um para o outro', 934, '50% 40%'],
  'pai-filhos-tablet': ['Pai e dois filhos olham juntos um tablet no sofá', 935, '55% 40%'],
  'filha-abraca-mae': ['Filha abraça a mãe, que olha o celular no sofá', 934, '45% 35%'],
  diretora: ['Educadora sorri sentada à sua mesa de trabalho', 934, '52% 35%'],
  professora: ['Professora sorri com um caderno aberto nas mãos', 935, '52% 30%'],
  'alunos-amigos': ['Dois alunos com mochila posam lado a lado', 934, '50% 30%'],
  'professor-aluna': ['Professor se inclina para ajudar uma aluna na carteira', 934, '45% 40%'],
  'aula-lousa': ['Professora dá aula diante da lousa, com o sol entrando na sala', 2240, '50% 42%'],
  'professora-notebook': ['Professora pensativa diante do notebook, na sala de aula', 933, '45% 40%'],
  'gestora-papeis': ['Gestora com a mão na testa, entre pastas, papéis e um notebook', 933, '58% 40%'],
  'equipe-dados': ['Quatro pessoas discutem o que veem na tela de um notebook', 933, '50% 45%'],
  'turma-escrevendo': ['Dois alunos nas carteiras, atentos à aula, com a luz da janela', 1120, '55% 40%'],
  'carteiras-vazias': ['Carteiras vazias em uma sala de aula, perto da janela', 1120, '50% 60%'],
} as const;
export type Foto = keyof typeof FOTOS;

/** `tela`: quanto da tela a foto ocupa no computador. */
export function foto(nome: Foto, { tela = 50, decorativa = false, prioridade = false } = {}): string {
  const [descricao, altura, foco] = FOTOS[nome];
  return `<img class="foto" src="./img/fotos/${nome}-1400.webp" srcset="./img/fotos/${nome}-700.webp 700w, ./img/fotos/${nome}-1400.webp 1400w" sizes="(min-width: 860px) ${tela}vw, 100vw" alt="${decorativa ? '' : descricao}" width="1400" height="${altura}" style="--foco-foto: ${foco}" ${prioridade ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

export const retrato = (nome: Foto): string => `<figure class="retrato">${foto(nome)}</figure>`;
