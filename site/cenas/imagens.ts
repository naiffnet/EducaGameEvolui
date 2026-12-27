/** Imagens do site: fotos (site/img/fotos, autores em CREDITOS.md) e formas em 3D (site/img/3d, feitas por gerar.cjs) */
export const icone = (nome: string) => `<img class="icone" src="./img/3d/${nome}.webp" alt="" width="400" height="400" loading="lazy">`;

const CENAS = { degraus: [1300, 1300], escolaGrande: [1400, 1160], rede: [1400, 1160], cadeado: [1200, 1160] };

/** descrição para quem usa leitor de tela, altura do arquivo de 1400 px e ponto que o corte preserva */
const FOTOS = {
  'mae-filha-licao': ['Mãe sorri ao lado da filha, que faz a lição à mesa', 788, '68% 40%'],
  'pai-filha-mesa': ['Pai e filha conversam à mesa e fazem sinal de positivo um para o outro', 934, '50% 40%'],
  'pai-filhos-tablet': ['Pai e dois filhos olham juntos um tablet no sofá', 935, '55% 40%'],
  'filha-abraca-mae': ['Filha abraça a mãe, que olha o celular no sofá', 934, '45% 35%'],
  diretora: ['Educadora sorri sentada à sua mesa de trabalho', 934, '52% 35%'],
  professora: ['Professora sorri com um caderno aberto nas mãos', 935, '52% 30%'],
  reuniao: ['Equipe reunida em volta de uma mesa, com notebooks abertos', 935, '40% 40%'],
  equipe: ['Quatro colegas conversam em volta de um notebook', 934, '55% 40%'],
  'alunos-corredor': ['Cinco alunos conversam no corredor da escola', 926, '60% 45%'],
  'alunos-amigos': ['Dois alunos com mochila posam lado a lado', 934, '50% 30%'],
  'professora-aluna': ['Professora acompanha de perto a atividade de uma aluna', 934, '45% 35%'],
  'professor-aluna': ['Professor se inclina para ajudar uma aluna na carteira', 934, '45% 40%'],
} as const;
export type Foto = keyof typeof FOTOS;

/** `logo`: já aparece ao abrir a página, então carrega antes. `tela`: quanto da tela a foto ocupa no computador. */
export function foto(nome: Foto, { logo = false, tela = 50, decorativa = false } = {}): string {
  const [descricao, altura, foco] = FOTOS[nome];
  return `<img class="foto" src="./img/fotos/${nome}-1400.webp" srcset="./img/fotos/${nome}-700.webp 700w, ./img/fotos/${nome}-1400.webp 1400w" sizes="(min-width: 860px) ${tela}vw, 100vw" alt="${decorativa ? '' : descricao}" width="1400" height="${altura}" style="--foco-foto: ${foco}" ${logo ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
}

export const retrato = (nome: Foto, cena?: keyof typeof CENAS): string =>
  `<figure class="retrato">${foto(nome, { logo: Boolean(cena) })}${cena ? `<img class="cena" src="./img/3d/${cena}.webp" alt="" width="${CENAS[cena][0]}" height="${CENAS[cena][1]}">` : ''}</figure>`;
