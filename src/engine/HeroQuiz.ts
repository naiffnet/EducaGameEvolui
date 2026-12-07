import type { HeroFamilyId } from './HeroCatalog';
import { HERO_FAMILIES } from './HeroCatalog';

/**
 * Quiz de afinidade de herói. Cada resposta soma pontos a 1 ou 2 famílias.
 * O resultado é uma sugestão: o aluno sempre pode escolher outro herói.
 */

export interface QuizOption { text: string; weights: Partial<Record<HeroFamilyId, number>> }
export interface QuizQuestion { id: string; text: string; options: QuizOption[] }

export const HERO_QUIZ: QuizQuestion[] = [
  {
    id: 'q1', text: 'O professor passou um trabalho em grupo. Você normalmente…',
    options: [
      { text: 'Organiza as tarefas e garante que todo mundo cumpra a sua parte', weights: { GUARDIAO: 2, ARTIFICE: 1 } },
      { text: 'Pesquisa a fundo e traz as informações mais completas', weights: { ARCANISTA: 2, NATURALISTA: 1 } },
      { text: 'Apresenta o trabalho e deixa a apresentação divertida', weights: { BARDO: 2, COMPETIDOR: 1 } },
      { text: 'Ajuda quem está com dificuldade e mantém o grupo unido', weights: { CURANDEIRO: 2, GUARDIAO: 1 } },
    ],
  },
  {
    id: 'q2', text: 'Num dia livre, o que você mais gosta de fazer?',
    options: [
      { text: 'Praticar um esporte ou um desafio físico', weights: { COMPETIDOR: 2, NATURALISTA: 1 } },
      { text: 'Montar, consertar ou criar alguma coisa', weights: { ARTIFICE: 2, ARCANISTA: 1 } },
      { text: 'Jogar um jogo de estratégia ou resolver enigmas', weights: { ESTRATEGISTA: 2, ARCANISTA: 1 } },
      { text: 'Desenhar, tocar música, escrever ou gravar vídeos', weights: { BARDO: 2 } },
    ],
  },
  {
    id: 'q3', text: 'Diante de um problema difícil, você…',
    options: [
      { text: 'Para, observa e procura um caminho que ninguém viu', weights: { ESTRATEGISTA: 2, NATURALISTA: 1 } },
      { text: 'Tenta de novo e de novo até conseguir', weights: { COMPETIDOR: 2 } },
      { text: 'Quer entender a teoria por trás antes de agir', weights: { ARCANISTA: 2 } },
      { text: 'Pede ideias aos colegas e resolve junto', weights: { CURANDEIRO: 1, BARDO: 1, GUARDIAO: 1 } },
    ],
  },
  {
    id: 'q4', text: 'Qual destes lugares mais combina com você?',
    options: [
      { text: 'Uma floresta, uma trilha ou um zoológico', weights: { NATURALISTA: 2 } },
      { text: 'Um laboratório ou uma biblioteca', weights: { ARCANISTA: 2, CURANDEIRO: 1 } },
      { text: 'Uma oficina cheia de ferramentas', weights: { ARTIFICE: 2 } },
      { text: 'Um palco ou um estúdio', weights: { BARDO: 2 } },
    ],
  },
  {
    id: 'q5', text: 'Um colega está sendo tratado de forma injusta. Você…',
    options: [
      { text: 'Defende na hora, mesmo que fique chato', weights: { GUARDIAO: 2, COMPETIDOR: 1 } },
      { text: 'Conversa com ele depois para ver como está', weights: { CURANDEIRO: 2 } },
      { text: 'Pensa numa forma esperta de resolver sem confusão', weights: { ESTRATEGISTA: 2 } },
      { text: 'Chama um adulto e explica bem o que aconteceu', weights: { GUARDIAO: 1, BARDO: 1 } },
    ],
  },
  {
    id: 'q6', text: 'Que tipo de aula você acha mais legal?',
    options: [
      { text: 'Experimentos e descobertas', weights: { ARCANISTA: 2, NATURALISTA: 1 } },
      { text: 'Projetos práticos em que a gente constrói algo', weights: { ARTIFICE: 2 } },
      { text: 'Debates, teatro e apresentações', weights: { BARDO: 2, GUARDIAO: 1 } },
      { text: 'Competições e gincanas', weights: { COMPETIDOR: 2, ESTRATEGISTA: 1 } },
    ],
  },
  {
    id: 'q7', text: 'Seus amigos diriam que você é…',
    options: [
      { text: 'Calmo(a) e observador(a)', weights: { NATURALISTA: 2, ESTRATEGISTA: 1 } },
      { text: 'Engraçado(a) e criativo(a)', weights: { BARDO: 2 } },
      { text: 'Corajoso(a) e cheio(a) de energia', weights: { COMPETIDOR: 2 } },
      { text: 'Gentil e bom(boa) ouvinte', weights: { CURANDEIRO: 2 } },
    ],
  },
  {
    id: 'q8', text: 'Quando aprende algo novo, você prefere…',
    options: [
      { text: 'Seguir um passo a passo e testar na prática', weights: { ARTIFICE: 2, COMPETIDOR: 1 } },
      { text: 'Ler e pesquisar sozinho(a)', weights: { ARCANISTA: 2, ESTRATEGISTA: 1 } },
      { text: 'Ouvir uma história ou um exemplo da vida real', weights: { BARDO: 1, CURANDEIRO: 1, NATURALISTA: 1 } },
      { text: 'Ter uma meta clara e saber o que se espera de mim', weights: { GUARDIAO: 2 } },
    ],
  },
  {
    id: 'q9', text: 'Se pudesse ter um superpoder, seria…',
    options: [
      { text: 'Falar com os animais', weights: { NATURALISTA: 2 } },
      { text: 'Ficar invisível', weights: { ESTRATEGISTA: 2 } },
      { text: 'Curar qualquer pessoa', weights: { CURANDEIRO: 2 } },
      { text: 'Construir qualquer máquina', weights: { ARTIFICE: 2 } },
    ],
  },
  {
    id: 'q10', text: 'Num jogo em equipe, seu papel favorito é…',
    options: [
      { text: 'Liderar e proteger o time', weights: { GUARDIAO: 2 } },
      { text: 'Puxar o ritmo e dar o máximo em cada jogada', weights: { COMPETIDOR: 2 } },
      { text: 'Planejar a estratégia e agir no momento certo', weights: { ESTRATEGISTA: 2, ARCANISTA: 1 } },
      { text: 'Dar suporte e animar a equipe', weights: { CURANDEIRO: 1, BARDO: 2 } },
    ],
  },
];

export interface QuizResultEntry { familyId: HeroFamilyId; score: number; percent: number }

/** Soma os pesos das respostas (índice da opção por pergunta) e devolve as famílias em ordem. */
export function scoreHeroQuiz(answers: Record<string, number>): QuizResultEntry[] {
  const totals = Object.fromEntries(HERO_FAMILIES.map(f => [f.id, 0])) as Record<HeroFamilyId, number>;
  for (const q of HERO_QUIZ) {
    const idx = answers[q.id];
    const opt = idx === undefined ? undefined : q.options[idx];
    if (!opt) continue;
    for (const [fam, w] of Object.entries(opt.weights) as [HeroFamilyId, number][]) totals[fam] += w;
  }
  const max = Math.max(1, ...Object.values(totals));
  return HERO_FAMILIES
    .map(f => ({ familyId: f.id, score: totals[f.id], percent: Math.round((totals[f.id] / max) * 100) }))
    .sort((a, b) => b.score - a.score || HERO_FAMILIES.findIndex(f => f.id === a.familyId) - HERO_FAMILIES.findIndex(f => f.id === b.familyId));
}
