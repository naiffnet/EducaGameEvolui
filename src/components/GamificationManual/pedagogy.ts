import type { HeroFamilyId } from '../../engine/HeroCatalog';
import type { GuideId } from './roleGuides';

/** Como o sistema ensina, em linguagem para todos. Base: docs/PESQUISA_RPG_EDUCACAO.md */

interface Item { title: string; text: string }

export const BIG_IDEA = 'O professor ensina, o aluno pratica, o professor avalia, e o avanço aparece no herói. A história do reino dá sentido ao esforço, mas o que conta é aprender.';

export const LEARNING_CYCLE: Item[] = [
  { title: 'O Mestre ensina e propõe', text: 'O professor dá a aula e define a missão, a forma de entrega e o prazo.' },
  { title: 'O aluno faz e entrega', text: 'Pelo aplicativo ou no papel, sozinho ou com a guilda.' },
  { title: 'O Mestre avalia e comenta', text: 'Só o professor aprova, dá a nota e diz o próximo passo.' },
  { title: 'O herói evolui', text: 'O que foi aprendido vira XP, e o aluno enxerga o quanto avançou.' },
  { title: 'Família e gestão acompanham', text: 'A família conversa em casa, e a escola age cedo quando alguém precisa de ajuda.' },
];

export const PRINCIPLES: Item[] = [
  { title: 'Aprender vem primeiro', text: 'O XP foi planejado para vir, na maior parte (70%), de habilidades aprendidas. Presença, missões e metas têm um limite por ano.' },
  { title: 'O jogo não dá nota', text: 'XP e nível não aprovam nem reprovam ninguém. A nota é do professor.' },
  { title: 'Errar faz parte', text: 'O que não foi aprendido volta como Missão de Resgate. Ninguém perde XP, nível ou conquista.' },
  { title: 'Lembrar aos poucos', text: 'O treino traz de volta, em dias diferentes, o que já foi visto. Isso ajuda a não esquecer.' },
  { title: 'Aprender junto', text: 'Guildas e chefão pedem cooperação. Não existe ranking: cada um se compara consigo mesmo.' },
  { title: 'Ninguém fica de fora', text: 'Missões e treinos também podem ser feitos no papel, com a mesma recompensa. Descansar não tira nada de ninguém.' },
];

/** O papel de cada pessoa, no que faz e no que não precisa fazer */
export const ROLE_PART: Record<GuideId, { title: string; does: string[]; avoids: string[] }> = {
  STUDENT: {
    title: 'O seu papel: aprendiz e herói',
    does: ['Participar das aulas e cumprir as missões que o Mestre passar.', 'Tentar de novo quando não der certo.', 'Ajudar a guilda e respeitar o papel de cada colega.', 'Pedir ajuda quando não entender.'],
    avoids: ['Comparar seu nível com o dos colegas.', 'Ficar no aplicativo só para ganhar pontos: abrir o app não dá XP.'],
  },
  TEACHER: {
    title: 'O seu papel: Mestre do Reino',
    does: ['Escolher a habilidade antes da missão: primeiro o que ensinar, depois a história.', 'Dizer com clareza o que é uma boa entrega.', 'Comentar o que ficou bom e qual é o próximo passo.', 'Usar o resgate e a avaliação diagnóstica para ajustar o ensino.'],
    avoids: ['Usar XP ou moedas como castigo ou como nota.', 'Expor quem tem menos XP.', 'Escolher atividades pelo herói do aluno: todos precisam de experiências variadas.'],
  },
  MANAGEMENT: {
    title: 'O seu papel: cuidar do reino',
    does: ['Garantir que todos conheçam as regras antes de começar.', 'Escolher uma meta de estudo que caiba na rotina da escola.', 'Olhar a frequência e as habilidades toda semana.', 'Garantir a versão em papel para quem precisar.'],
    avoids: ['Usar XP para comparar turmas ou avaliar professores.', 'Implantar tudo de uma vez.'],
  },
  FAMILY: {
    title: 'O seu papel: apoiar em casa',
    does: ['Perguntar o que foi aprendido, e não quantos pontos foram ganhos.', 'Ler o recado da semana e conversar sobre ele.', 'Elogiar o esforço e a melhora.', 'Avisar a escola quando algo não vai bem.'],
    avoids: ['Fazer a missão no lugar do aluno.', 'Trocar XP por presentes ou tirar algo por causa do nível.', 'Comparar com irmãos ou colegas.'],
  },
};

export const GLOSSARY: Item[] = [
  { title: 'Reino', text: 'É a escola, na história. A magia do reino é o conhecimento.' },
  { title: 'Mestre', text: 'É o professor. Ele define as missões e avalia.' },
  { title: 'Herói', text: 'É a figura do aluno. Ela muda conforme ele avança do 1º ano ao Ensino Médio.' },
  { title: 'Missão ou quest', text: 'É uma atividade da matéria, com prazo e forma de entrega.' },
  { title: 'XP e nível', text: 'XP são pontos de progresso. Juntando XP e marcos, o herói sobe de nível, até o 20.' },
  { title: 'Marco', text: 'É uma conquista registrada, como dominar uma habilidade ou concluir uma missão.' },
  { title: 'Moedas', text: 'Vêm de missões aprovadas e do chefão. Servem só para a loja do aplicativo.' },
  { title: 'Ferramenta de estudo', text: 'É um objeto da loja ligado a uma habilidade da BNCC. Acende quando o aluno acerta as perguntas dela.' },
  { title: 'Relíquia e Pedra do Saber', text: 'Mostram o que o professor confirmou que o aluno aprendeu. Não se compram nem se trocam.' },
  { title: 'Líder e vice-líder', text: 'São os alunos eleitos pela turma, em voto secreto, para representar os colegas.' },
  { title: 'Habilidade', text: 'É algo que o currículo espera que o aluno aprenda, como "resolver equações".' },
  { title: 'Guilda', text: 'É um grupo de 3 a 5 colegas, com papéis que mudam toda semana.' },
  { title: 'Chefão ou Boss Fight', text: 'É um desafio da turma inteira. Ele perde vida quando os alunos aprendem.' },
  { title: 'Temporada', text: 'É uma história de algumas semanas, ligada à matéria.' },
];

/** Implantação em etapas, para a gestão e os professores */
export const ROLLOUT: { title: string; steps: string[] }[] = [
  { title: 'Antes de começar', steps: ['Leiam juntos esta página e combinem o que é nota e o que é recompensa.', 'A gestão cadastra as turmas, liga cada família ao aluno e escolhe a meta de estudo.', 'Cada professor escolhe seu avatar de Mestre.', 'Expliquem o sistema às famílias e entreguem o guia impresso a quem preferir.'] },
  { title: 'Primeira semana', steps: ['Apresentem o reino e as regras em aula. Os alunos escolhem o herói.', 'Façam a chamada todos os dias pelo sistema.', 'Passem uma missão curta e fácil, só para todos aprenderem a entregar.'] },
  { title: 'Da segunda à quarta semana', steps: ['Liguem as missões às habilidades da matéria.', 'Apliquem a avaliação diagnóstica e usem o resgate com quem precisar.', 'Comecem o treino com perguntas do que já foi visto.'] },
  { title: 'Do segundo mês em diante', steps: ['Montem as guildas e proponham a primeira missão em grupo.', 'Abram uma temporada ou um chefão, um de cada vez.', 'Façam a eleição de líder e vice, quando os alunos já se conhecerem.', 'O interesse pela novidade pode cair depois de algumas semanas: variem as missões e a história.'] },
  { title: 'A cada bimestre', steps: ['Confiram o que os alunos aprenderam, não quanto XP somaram.', 'Ouçam alunos e famílias e ajustem a meta de estudo, se preciso.', 'Parem de usar o que não estiver ajudando a aprender.'] },
];

/** Normas que o sistema leva em conta */
export const RULES_BASE: Item[] = [
  { title: 'BNCC', text: 'As habilidades avaliadas vêm da Base. Cooperação e autoconhecimento também são competências gerais.' },
  { title: 'LDB (Lei nº 9.394/1996)', text: 'A avaliação é contínua, com recuperação para quem precisa e frequência mínima de 75%.' },
  { title: 'Celular na escola (Lei nº 15.100/2025)', text: 'Em aula, só para fim pedagógico e com orientação do professor.' },
  { title: 'Dados e proteção (LGPD e ECA Digital)', text: 'Usamos só os dados necessários, sem propaganda, e pedimos a autorização da família no portal.' },
];

/** Por que o herói tem um desenho diferente em cada idade */
export const EVOLUTION_NOTE = 'Os heróis e os Mestres são os mesmos em toda a escola, do 1º ano ao Ensino Médio. O herói cresce junto com o aluno: criança do 1º ao 3º ano, pré-adolescente do 4º ao 6º, adolescente do 7º ao 9º e jovem no Ensino Médio. É sempre o mesmo herói, com o mesmo nível e o mesmo XP. A figura não muda com o nível: o que muda é o título e o brilho em volta dela. Os itens da loja aparecem ao lado do herói. O aluno e o professor escolhem entre três tons de pele. Nada disso muda XP nem nota.';

export const HERO_NOTE: Record<GuideId, string> = {
  STUDENT: 'Escolha o herói de que você mais gosta. Ele não decide do que você é capaz, e dá para trocar no Salão dos Heróis quando quiser.',
  TEACHER: 'Use o herói para puxar conversa, não para separar a turma. É uma afinidade, não um teste, e não indica como cada aluno aprende.',
  MANAGEMENT: 'O herói é uma escolha do aluno, sem valor de diagnóstico. Não use essa informação para formar turmas nem para avaliar alunos.',
  FAMILY: 'O herói mostra um gosto do momento, não um destino. Pergunte por que seu filho ou sua filha escolheu aquele.',
};

type TipReader = Exclude<GuideId, 'MANAGEMENT'>;
export const TIP_TITLE: Record<TipReader, string> = { STUDENT: 'Dica de estudo', TEACHER: 'Ideia para uma missão', FAMILY: 'Para fazer em casa' };

/** Uma sugestão por família de herói, que serve para qualquer aluno */
export const HERO_TIPS: Record<HeroFamilyId, Record<TipReader, string>> = {
  ARCANISTA: { STUDENT: 'Escreva uma pergunta antes de ler e procure a resposta no texto.', TEACHER: 'Peça que expliquem por que algo acontece e testem a explicação.', FAMILY: 'Pergunte "por que será?" e procurem a resposta juntos.' },
  GUARDIAO: { STUDENT: 'Combine com a guilda quem faz o quê e confira se todos entenderam.', TEACHER: 'Proponha um problema da comunidade e peça uma solução justa.', FAMILY: 'Deixe uma tarefa da casa sob a responsabilidade dele ou dela.' },
  ESTRATEGISTA: { STUDENT: 'Faça um plano com três passos antes de começar a missão.', TEACHER: 'Ofereça um enigma e peça que mostrem o raciocínio.', FAMILY: 'Joguem algo de tabuleiro e conversem sobre as jogadas.' },
  COMPETIDOR: { STUDENT: 'Divida o estudo em partes curtas e tente melhorar o seu próprio resultado.', TEACHER: 'Crie uma atividade prática, em etapas, com uma nova tentativa.', FAMILY: 'Elogie quando ele ou ela insistir em algo difícil.' },
  NATURALISTA: { STUDENT: 'Anote o que observou e compare com o que está no livro.', TEACHER: 'Leve a turma para observar o pátio e registrar o que encontrou.', FAMILY: 'Observem uma planta, o tempo ou os animais da rua durante a semana.' },
  BARDO: { STUDENT: 'Conte a matéria em voz alta, como uma história.', TEACHER: 'Peça uma apresentação, uma música ou uma cena sobre o tema.', FAMILY: 'Peça que conte a aula do dia como se fosse uma história.' },
  CURANDEIRO: { STUDENT: 'Explique a matéria a um colega: ensinar também ajuda você a aprender.', TEACHER: 'Forme duplas em que um explica e o outro pergunta, e depois troquem.', FAMILY: 'Pergunte quem ele ou ela ajudou hoje e quem o ajudou.' },
  ARTIFICE: { STUDENT: 'Transforme a matéria em um desenho, um esquema ou uma maquete.', TEACHER: 'Peça um modelo feito com material simples e a explicação de como funciona.', FAMILY: 'Montem, consertem ou cozinhem algo seguindo os passos.' },
};
