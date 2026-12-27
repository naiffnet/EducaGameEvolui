import type { GuideId } from './roleGuides';

/** Perguntas frequentes de cada perfil */
export const QUESTIONS: Record<GuideId, { q: string; a: string }[]> = {
  STUDENT: [
    { q: 'Posso trocar de herói durante o ano?', a: 'Pode, no Salão dos Heróis, quando quiser. Seu nível, seu XP e seus atributos continuam os mesmos.' },
    { q: 'O que acontece se eu faltar ou passar um dia sem entrar no aplicativo?', a: 'Nada do que você conquistou se perde: XP, nível e semanas cumpridas continuam. Se faltar à aula, você só não recebe o XP de presença daquele dia. Descansar faz parte.' },
    { q: 'Não tenho celular. Posso participar?', a: 'Pode, com as mesmas recompensas. O professor imprime a missão ou o treino, você faz no papel e ele registra a sua entrega. As histórias das temporadas são lidas na aula.' },
    { q: 'Posso mudar uma missão ou entregar de outro jeito?', a: 'Não. Quem define a missão, a forma de entrega e o prazo é o professor. Se tiver dificuldade, converse com ele.' },
    { q: 'Quem tem mais itens na loja leva vantagem?', a: 'Não. Roupas são só visuais, e as ferramentas servem para praticar. Nenhum item dá XP, nota ou mais prazo.' },
    { q: 'Perdi a eleição. Quantos votos eu tive?', a: 'O sistema não mostra e não guarda esse número. Ter se candidatado já é participar, e você pode tentar na próxima.' },
    { q: 'Qual é a diferença entre Marco Pessoal e Marco de Herói?', a: 'O Marco Pessoal vem do dia a dia, como presença, aulas e meta de estudo. O Marco de Herói vem de missões maiores, conferidas pelo professor.' },
  ],
  TEACHER: [
    { q: 'O XP muda a nota do aluno?', a: 'Não. A nota e o domínio de cada habilidade são sempre avaliados por você. O XP só mostra ao aluno o quanto ele avançou.' },
    { q: 'Criei uma missão e o aluno não vê. O que faço?', a: 'Confira a turma, o prazo, o nível mínimo e a classe exigida na missão. Se estiver tudo certo, peça para o aluno recarregar a página: a atualização pode levar até 2 minutos.' },
    { q: 'O aluno precisa usar o celular na aula?', a: 'Não. Missões e treinos podem ser impressos. O celular na escola só deve ser usado para fins pedagógicos, com a sua orientação (Lei nº 15.100/2025).' },
    { q: 'Consigo ver em quem cada aluno votou?', a: 'Não. Você vê só quem já votou, para saber a quem oferecer o voto em papel. Depois da contagem, os votos são apagados.' },
    { q: 'Um aluno comprou uma ferramenta e não consegue acender. Por quê?', a: 'A ferramenta usa as perguntas de treino daquela habilidade. Confira em Perguntas de Treino se elas ainda existem.' },
    { q: 'Posso corrigir uma missão já publicada?', a: 'Pode, pelo botão Editar no Editor de Missões. O botão Encerrar fecha a missão antes do prazo.' },
  ],
  MANAGEMENT: [
    { q: 'Uma tela deste guia não aparece no meu menu. Por quê?', a: 'Cada perfil vê só o que precisa. Telas de módulos que a escola não contratou também não aparecem, nem no menu nem aqui.' },
    { q: 'O jogo interfere nas notas ou na aprovação?', a: 'Não. A aprovação depende das notas e da frequência. O XP não entra na conta.' },
    { q: 'Devo ligar as trocas entre alunos?', a: 'Comece sem elas. Quando a turma já souber usar as ferramentas de estudo, ligue e acompanhe. Toda troca precisa do aceite do colega e da aprovação do professor, e não envolve moedas.' },
    { q: 'O que acontece com os dados quando excluo uma conta?', a: 'A conta, as mensagens e os vínculos são apagados. Notas, frequência e cobranças ficam guardadas, como a lei exige da escola.' },
    { q: 'E quem não tem celular nem computador?', a: 'Missões, treinos, o recado da semana e este guia podem ser impressos. O professor registra a entrega em papel, com a mesma recompensa.' },
  ],
  FAMILY: [
    { q: 'Isto é um jogo?', a: 'Não. É o sistema da escola. O herói e as recompensas servem para o aluno enxergar o próprio progresso. A nota é sempre dada pelo professor.' },
    { q: 'Preciso deixar meu filho mais tempo no celular?', a: 'Não. Ficar mais tempo no aplicativo não dá vantagem, e só abrir o aplicativo não dá XP. As atividades também podem ser feitas no papel.' },
    { q: 'O que é XP?', a: 'São pontos que mostram o quanto o aluno avançou. A maior parte vem do que ele aprendeu. Os pontos não valem dinheiro e não mudam a nota.' },
    { q: 'A loja usa dinheiro de verdade?', a: 'Não. As moedas vêm de missões aprovadas e do chefão, e não podem ser compradas. Também não há sorteio de itens.' },
    { q: 'O que faz o líder da turma?', a: 'Leva as ideias dos colegas aos professores e ajuda todos a participar. É eleito em voto secreto. Não dá notas e não ganha pontos por isso.' },
    { q: 'Os dados do meu filho estão protegidos?', a: 'Cada pessoa vê só o que precisa, e você vê apenas os alunos ligados à sua conta. Você pode pedir à escola para ver ou corrigir os dados.' },
  ],
};
