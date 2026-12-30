import type { User, UserRole } from '../../types';
import { canOpenTab, getNavGroups } from '../../config/navigation';
import type { ModuleId } from '../../config/modules';
import type { TabId } from '../../config/tabs';

/** Guia de uso por perfil: o que cada pessoa faz na plataforma, passo a passo. */
export type GuideId = 'STUDENT' | 'TEACHER' | 'MANAGEMENT' | 'FAMILY';

export interface GuideTopic {
  /** Tela onde se faz; o nome mostrado vem do menu, para nunca ficar diferente dele */
  tab: TabId;
  title: string;
  steps: string[];
  tip?: string;
  /** Tela de outro módulo da qual o assunto depende (ex.: o boletim da família depende do diário) */
  needs?: TabId;
}

export interface GuideSection { title: string; topics: GuideTopic[] }

export interface RoleGuide {
  label: string;
  intro: string;
  /** Perfil cujo menu dá nome às telas quando quem lê é de outro perfil */
  menuOf: UserRole;
  sections: GuideSection[];
}

export const ROLE_GUIDES: Record<GuideId, RoleGuide> = {
  STUDENT: {
    label: 'Aluno', menuOf: 'STUDENT',
    intro: 'Seu dia a dia na plataforma, tela por tela.',
    sections: [
      {
        title: 'Todo dia',
        topics: [
          { tab: 'adventure', title: 'Saber o que fazer hoje', steps: ['Abra a Aventura: ela é a primeira tela quando você entra.', 'Faça a atividade em destaque. Ela é o seu próximo passo.', 'Se quiser continuar, veja as outras atividades para hoje.'] },
          { tab: 'mission-board', title: 'Fazer e entregar uma missão', steps: ['Leia o que seu professor pediu e veja o prazo.', 'Confira em "Como entregar" se é para escrever, apresentar ou construir.', 'Conte o que você fez e toque em Entregar Missão.', 'Espere a avaliação do professor: o XP e as moedas chegam com a aprovação.'], tip: 'Se a entrega for recusada, leia o comentário do professor e tente de novo. Nada se perde.' },
          { tab: 'training', title: 'Treinar o que já aprendeu', steps: ['Responda até 5 perguntas por dia.', 'Se errar, leia a explicação: a pergunta volta no dia seguinte.'], tip: 'O treino não vale nota.' },
        ],
      },
      {
        title: 'Seu herói e sua turma',
        topics: [
          { tab: 'hero-sheet', title: 'Ver como você evoluiu', steps: ['Veja seu nível, seus atributos e as matérias que os fortalecem.', 'Leia as conquistas, as observações dos professores e o seu diário.'] },
          { tab: 'class-team', title: 'Encontrar sua guilda e seus Mestres', steps: ['Veja quem está na sua guilda e qual é o seu papel na semana.', 'Conheça seus Mestres, que são os seus professores.', 'Acompanhe o chefão e as metas da turma.'] },
          { tab: 'hero-gallery', title: 'Escolher ou trocar seu herói', steps: ['Veja as famílias de heróis ou responda ao questionário "Descubra seu herói".', 'Escolha o tom de pele.', 'Toque em Escolher este herói.'], tip: 'Pode trocar quando quiser, sem perder nível nem XP.' },
          { tab: 'island', title: 'Explorar a ilha do seu ano', steps: ['Escolha um lugar. Cada matéria tem o seu.', 'Toque nos objetos para ler, pensar e experimentar.', 'As missões do professor aparecem no lugar da matéria.', 'Visitar a ilha não vale XP nem nota: explore com calma.'] },
          { tab: 'season-map', title: 'Acompanhar a história da temporada', steps: ['Leia o capítulo aberto. Os próximos abrem no mesmo dia para toda a turma.', 'Se o capítulo tiver uma missão, vá até ela pelo botão.'] },
          { tab: 'student-shop', title: 'Vestir seu herói', steps: ['Em Guarda-roupa, abra um tipo de item e escolha um item.', 'Toque em Comprar e depois em Usar.', 'O item aparece ao lado do seu herói. Para tirar, toque em Guardar.'], tip: 'Roupas e objetos só mudam o visual. Seu XP e sua nota continuam iguais.' },
          { tab: 'student-shop', title: 'Comprar e acender uma ferramenta de estudo', steps: ['Em Ferramentas de estudo, escolha uma habilidade que você quer praticar.', 'Compre a ferramenta. Ela vem apagada.', 'Toque em Acender com perguntas e responda até acertar todas.'], tip: 'Errar não tira nada: leia a explicação, e a pergunta volta logo depois.' },
          { tab: 'student-shop', title: 'Ganhar relíquias', steps: ['Aprenda uma habilidade e mostre ao professor o que você sabe.', 'Quando ele confirmar o domínio, a relíquia da matéria aparece em Relíquias.', 'Domine todas as habilidades da matéria no ano para ganhar a Pedra do Saber.'], tip: 'Relíquia não se compra nem se troca: ela mostra o que você aprendeu.' },
          { tab: 'student-shop', needs: 'class-life', title: 'Trocar uma ferramenta com um colega', steps: ['Em Trocas, escolha a ferramenta que você oferece e o colega.', 'Espere: o colega escolhe o que dá em troca, e o professor aprova.', 'Acenda a ferramenta que chegou, respondendo às perguntas dela.'], tip: 'A parte Trocas só aparece se a escola ligou. Você pode dizer não a qualquer pedido.' },
          { tab: 'class-team', needs: 'class-life', title: 'Participar da eleição de líder', steps: ['Quando as candidaturas abrirem, escreva o que você quer fazer pela turma e toque em Quero me candidatar.', 'Na votação, leia as propostas, escolha e toque em Confirmar voto.', 'Veja quem foi eleito quando o professor encerrar.'], tip: 'O voto é secreto e não dá para mudar depois. Ninguém vê quantos votos cada um teve.' },
        ],
      },
      {
        title: 'Precisa de ajuda?',
        topics: [
          { tab: 'direct-messages', title: 'Falar com um professor', steps: ['Escolha o professor na lista e escreva sua mensagem.'] },
          { tab: 'support-center', title: 'Contar um problema', steps: ['Abra um relato para a escola. Você pode escolher não se identificar.', 'Guarde o número do protocolo para acompanhar a resposta.'], tip: 'Se você ou um colega estiver em perigo agora, procure um adulto de confiança na hora.' },
        ],
      },
    ],
  },

  TEACHER: {
    label: 'Professor', menuOf: 'INSTRUCTOR',
    intro: 'Você é o Mestre: define as missões, avalia e dá as notas. O jogo só recompensa o que você confirma.',
    sections: [
      {
        title: 'Comece por aqui',
        topics: [
          { tab: 'master-avatar', title: 'Escolher seu avatar de Mestre', steps: ['Escolha a figura que combina com o que você ensina.', 'Escolha entre Mestre e Mestra e o tom de pele.', 'Clique em Salvar avatar.'], tip: 'Sem avatar, os alunos veem a inicial do seu nome. A figura não tem nível nem XP.' },
          { tab: 'attendance', title: 'Fazer a chamada', steps: ['Escolha a turma e a data.', 'Marque Presente ou Falta para cada aluno. O sistema salva na hora.', 'Se a família explicou a falta, escreva o motivo.'], tip: 'Cada presença dá 20 XP, uma vez por dia. Falta justificada não gera alerta na Busca Ativa.' },
        ],
      },
      {
        title: 'Missões',
        topics: [
          { tab: 'mission-editor', title: 'Criar uma missão', steps: ['Escolha o curso e clique em Nova Missão.', 'Escreva o título e explique o que o aluno deve fazer.', 'Escolha a turma, o prazo e a recompensa em XP e moedas.', 'Em Forma de entrega, defina se é para escrever, apresentar ou construir.', 'Se a missão avalia uma habilidade, escolha qual.', 'Clique em Criar Missão.'], tip: 'Só você define a missão. O aluno lê e cumpre: não muda o conteúdo, a forma de entrega nem o prazo.' },
          { tab: 'mission-editor', title: 'Avaliar as entregas', steps: ['Abra a aba Fila de Validação.', 'Leia a entrega. Se a missão avalia uma habilidade, dê a nota de 0 a 10.', 'Escreva um comentário, se quiser.', 'Clique em Aprovar Entrega ou em Recusar Entrega.'], tip: 'O XP e as moedas só entram quando você aprova. Quem teve a entrega recusada pode tentar de novo.' },
          { tab: 'mission-editor', title: 'Incluir quem não tem celular', steps: ['Na missão, clique em Imprimir e entregue a folha ao aluno.', 'Quando ele devolver, clique em Entrega em papel e escolha o nome dele.', 'Avalie na Fila de Validação, como as outras.'], tip: 'A recompensa é a mesma de quem entrega pelo celular.' },
          { tab: 'guild-editor', title: 'Montar as guildas', steps: ['Escolha a turma.', 'Clique em Sortear quem está sem guilda ou escolha a guilda de cada aluno na lista.', 'Ao criar uma missão, marque Missão de guilda para que uma entrega valha para o grupo.'], tip: 'O recomendado é de 3 a 5 alunos. Os papéis mudam toda segunda-feira.' },
          { tab: 'class-life', title: 'Conduzir a eleição de líder e vice', steps: ['Escolha a turma e clique em Abrir candidaturas.', 'Leia as propostas e inscreva quem não tem celular.', 'Clique em Começar a votação.', 'Dê um papel a quem falta votar e some esses votos na tela.', 'Clique em Encerrar e contar. Se der empate, o segundo turno abre sozinho.'], tip: 'O voto é secreto também para você. O líder representa a turma: não ganha XP nem corrige colegas.' },
          { tab: 'class-life', needs: 'student-shop', title: 'Aprovar trocas de ferramentas', steps: ['Veja as trocas que os dois colegas já aceitaram.', 'Confira se foi uma escolha livre e boa para os dois.', 'Clique em Aprovar troca ou em Não autorizar.'], tip: 'Só aparece se a gestão ligou as trocas. As ferramentas chegam apagadas, e cada aluno precisa praticar para acendê-las.' },
          { tab: 'season-editor', title: 'Contar uma história com a matéria', steps: ['Clique em Nova temporada e escolha a matéria, a turma e a data de início.', 'Escreva o tema e clique em Sugerir capítulos.', 'Adapte os textos e, se quiser, ligue uma missão a cada capítulo.', 'Clique em Salvar temporada.'] },
          { tab: 'boss-fight', title: 'Criar o chefão da turma', steps: ['Clique em Novo Chefão e escolha a turma.', 'Defina a vida dele e a recompensa.', 'Acompanhe: cada habilidade dominada tira 60 de vida e cada missão aprovada tira 40.'], tip: 'A turma vence junto. Não há disputa entre alunos.' },
        ],
      },
      {
        title: 'Aprendizagem',
        topics: [
          { tab: 'skill-assessment', title: 'Avaliar uma habilidade', steps: ['Escolha a turma e a disciplina.', 'Clique em avaliar, na linha do aluno e na coluna da habilidade.', 'Dê a nota, escolha o tipo de avaliação e salve.'], tip: 'Vale sempre a melhor nota. A avaliação diagnóstica fica registrada, mas não conta para o domínio.' },
          { tab: 'skill-assessment', title: 'Dar uma nova chance com a Missão de Resgate', needs: 'mission-editor', steps: ['Em Entrega das Missões de Resgate, escolha a forma de entrega.', 'Clique em Resgate, na coluna da habilidade.', 'A missão vai só para quem já tentou e ainda não dominou.', 'Ao aprovar a entrega no Editor de Missões, dê a nova nota.'], tip: 'Ninguém perde XP nem nível.' },
          { tab: 'training-editor', title: 'Criar perguntas de treino', steps: ['Clique em Nova pergunta e escolha a habilidade.', 'Escreva a pergunta, as respostas e a explicação.', 'Clique em Salvar pergunta.'], tip: 'Prefira o que a turma já viu em aula. Para quem não tem celular, use Imprimir treino.' },
          { tab: 'master-notes', title: 'Registrar uma observação', steps: ['Escolha a turma, o aluno e o que apareceu na aula.', 'Conte o que você viu e, se quiser, sugira o próximo passo.', 'Clique em Registrar observação.'], tip: 'O aluno e a família leem. Descreva a ação, não a pessoa, e não escreva sobre saúde ou vida familiar.' },
          { tab: 'gradebook', title: 'Lançar as notas do boletim', steps: ['Escolha o período e o curso.', 'Clique na célula do aluno, dê a nota e salve.'], tip: 'O XP do jogo não muda a nota do boletim.' },
        ],
      },
      {
        title: 'Família e acompanhamento',
        topics: [
          { tab: 'master-notes', title: 'Imprimir o recado da semana', steps: ['Escolha a turma em Observação do Mestre.', 'Clique em Imprimir da turma.', 'Entregue o papel às famílias que não usam o aplicativo.'] },
          { tab: 'direct-messages', title: 'Conversar com uma família', steps: ['Escolha o responsável na lista e escreva sua mensagem.'] },
          { tab: 'attendance-follow-up', title: 'Acompanhar quem está faltando', steps: ['Veja os novos alertas, que vêm da chamada.', 'Abra o caso e registre o contato com a família.'] },
        ],
      },
    ],
  },

  MANAGEMENT: {
    label: 'Gestão', menuOf: 'COORDINATOR',
    intro: 'O que a coordenação, a direção e a administração configuram e acompanham.',
    sections: [
      {
        title: 'Preparar a escola',
        topics: [
          { tab: 'user-management', title: 'Cadastrar alunos, professores e famílias', steps: ['Clique em Novo Usuário, escolha o perfil e preencha os dados.', 'Para o aluno, informe a turma com o ano escolar, como "9º Ano A" ou "1ª Série B".', 'Na linha do aluno, use o botão de vínculos familiares para ligar o responsável a ele.'], tip: 'Sem o vínculo, a família entra, mas não vê nenhum aluno. O ano no nome da turma define as habilidades avaliadas.' },
          { tab: 'study-goal', title: 'Escolher a meta de estudo', steps: ['Escolha entre meta do dia, da semana ou as duas.', 'Na meta da semana, defina quantos dias de estudo são esperados.', 'Clique em Salvar meta.'], tip: 'Se ninguém escolher, vale a semanal de 3 dias. Mudar a meta não apaga o que os alunos já fizeram.' },
          { tab: 'class-life', title: 'Definir líderes e trocas', steps: ['Escolha quanto tempo dura o mandato de líder e vice-líder.', 'Decida se os alunos podem trocar ferramentas de estudo. As trocas começam desligadas.', 'Se quiser, acompanhe a eleição de cada turma na mesma tela.'], tip: 'As escolhas são salvas na hora. O novo mandato vale para as próximas eleições.' },
          { tab: 'school-schedule', title: 'Informar a jornada das turmas', steps: ['Escolha o turno e informe as horas de cada turma.', 'Confira os avisos e clique em Salvar jornada.'] },
          { tab: 'skill-catalog', title: 'Cuidar do catálogo da BNCC', steps: ['Escolha a disciplina e o ano.', 'Traga as habilidades oficiais que faltam ou crie as da sua escola.', 'Defina quais habilidades vêm antes de outras.'] },
        ],
      },
      {
        title: 'Acompanhar',
        topics: [
          { tab: 'manager-panel', title: 'Começar o dia pelo Painel do Gestor', steps: ['Leia O que pede a sua atenção. O que está marcado como Agir hoje vem primeiro.', 'Toque em um item para abrir a tela onde ele se resolve.', 'No fim da página, publique comunicados para a escola ou para uma turma.'], tip: 'O painel só mostra os módulos que a escola usa.' },
          { tab: 'pedagogical-dashboard', title: 'Ver a escola de uma vez', steps: ['Veja os números gerais, a frequência das turmas e os alunos que precisam de atenção.', 'Para uma reunião, use o botão de imprimir ou gerar PDF.'] },
          { tab: 'attendance-follow-up', title: 'Agir quando um aluno falta muito', steps: ['Veja os novos alertas e abra o caso do aluno.', 'Registre cada contato e cada encaminhamento.', 'Se precisar, mude em Ajustar regras a quantidade de faltas que gera alerta.'], tip: 'Falta justificada não gera alerta.' },
          { tab: 'school-indicators', title: 'Acompanhar resultados', steps: ['Informe a média para aprovação e as etapas do ano e salve.', 'Compare as turmas e veja o resultado de cada aluno.'] },
          { tab: 'academic-record', title: 'Consultar a vida escolar de um aluno', steps: ['Escolha o aluno para ver notas, frequência e pareceres em uma tela só.'] },
        ],
      },
      {
        title: 'Famílias e fechamento',
        topics: [
          { tab: 'family-listening', title: 'Ouvir as famílias', steps: ['Clique em Abrir nova pesquisa. Ela aparece no Portal da Família.', 'Leia os resultados e encerre quando terminar.'], tip: 'As respostas aparecem sem o nome de quem respondeu.' },
          { tab: 'support-center', title: 'Responder à ouvidoria', steps: ['Em Atendimento Individual, confirme ou cancele os pedidos dos alunos.', 'Em Canal de Denúncias, leia o relato, mude a situação e escreva a providência.', 'Trate primeiro os que envolvem risco para um aluno.'], tip: 'Só a gestão lê os relatos. O relato anônimo não guarda quem enviou.' },
          { tab: 'financial', title: 'Lançar as mensalidades', steps: ['Abra Mensalidades e clique em Lançar cobrança.', 'Lance para um aluno ou para a turma toda, por até 12 meses.', 'Quando a família pagar, clique em Dar Baixa.'], tip: 'O sistema registra, mas não recebe o pagamento. A família vê as cobranças do próprio filho no portal.' },
          { tab: 'financial', title: 'Controlar as contas e o caixa', steps: ['Em Contas e receitas, lance as despesas, os repasses e as doações.', 'Dê baixa no que foi pago ou recebido.', 'Em Resumo, veja o resultado de cada mês. Use Exportar CSV para enviar à contabilidade.'], tip: 'É um controle da gestão e não substitui a contabilidade.' },
          { tab: 'financial', title: 'Falar com quem está em atraso', steps: ['Em Em atraso, veja o valor e há quantos dias.', 'Clique em Enviar mensagem. Só os responsáveis recebem.'], tip: 'O atraso não muda nada para o aluno, e ele não recebe o aviso.' },
          { tab: 're-enrollment', title: 'Encerrar o ano e rematricular', steps: ['Confira se todos os alunos têm resultado final.', 'Clique em Encerrar o ano letivo.', 'Registre a rematrícula e a nova turma de cada aluno.', 'Clique em Abrir o ano letivo seguinte.'], tip: 'O ano seguinte só abre quando não houver rematrícula pendente.' },
        ],
      },
    ],
  },

  FAMILY: {
    label: 'Família', menuOf: 'GUARDIAN',
    intro: 'Como acompanhar seu filho ou sua filha em poucos minutos por semana. Não é preciso entender de jogos.',
    sections: [
      {
        title: 'Primeiro acesso',
        topics: [
          { tab: 'family-portal', title: 'Entrar e escolher o aluno', steps: ['Entre com o e-mail e a senha que a escola passou.', 'Se você tem mais de um filho na escola, toque no nome dele no alto da tela.'], tip: 'Apareceu "Nenhum Dependente Vinculado"? Peça à escola para ligar sua conta à matrícula.' },
          { tab: 'family-portal', title: 'Autorizar o uso dos dados', steps: ['No Resumo, leia como a escola usa os dados.', 'Se concordar, toque em Autorizo. Você pode revogar quando quiser.'] },
        ],
      },
      {
        title: 'Toda semana',
        topics: [
          { tab: 'family-portal', title: 'Ler o recado da semana', steps: ['No Resumo, leia o recado ou toque em Ouvir.', 'Use a sugestão "Para conversar em casa" para puxar assunto.'], tip: 'Prefere papel? Peça à escola o recado impresso.' },
          { tab: 'family-portal', title: 'Ver se algo precisa de atenção', steps: ['O número ao lado de Resumo mostra quantos pontos de atenção existem.', 'Toque no aviso para abrir a parte certa do portal.'] },
          { tab: 'family-portal', title: 'Ler o que os professores escreveram', steps: ['Abra Pareceres para ver os comentários e as Observações do Mestre.'], tip: '"Mestre" é como o professor aparece na história da escola. A observação não vale nota.' },
        ],
      },
      {
        title: 'Quando precisar',
        topics: [
          { tab: 'family-portal', needs: 'gradebook', title: 'Ver as notas', steps: ['Abra Boletim. A nota é sempre dada pelo professor, nunca pelo jogo.'] },
          { tab: 'family-portal', needs: 'subject-skills', title: 'Ver o que já aprendeu', steps: ['Abra Habilidades e escolha a matéria para ver o que foi dominado e o que vem depois.'] },
          { tab: 'family-portal', needs: 'attendance', title: 'Conferir as faltas', steps: ['Abra Frequência para ver as presenças e as faltas.', 'Se houve um motivo, avise a escola para que a falta seja justificada.'] },
          { tab: 'family-portal', needs: 'financial', title: 'Ver as mensalidades', steps: ['Abra Financeiro para ver o que está pago e o que vai vencer.'] },
          { tab: 'family-portal', needs: 'direct-messages', title: 'Falar com a escola', steps: ['Abra Mensagens, escolha o professor ou a direção e escreva.'] },
          { tab: 'family-portal', title: 'Dar sua opinião', steps: ['Quando a escola abrir uma pesquisa, ela aparece no Resumo.', 'Responda. A escola vê as respostas sem o seu nome.'] },
        ],
      },
    ],
  },
};

/** Guias que cada perfil pode ler; o primeiro é o dele */
export function guidesFor(role: UserRole): GuideId[] {
  switch (role) {
    case 'STUDENT': return ['STUDENT'];
    case 'GUARDIAN': return ['FAMILY', 'STUDENT'];
    case 'INSTRUCTOR': return ['TEACHER', 'STUDENT', 'FAMILY'];
    default: return ['MANAGEMENT', 'TEACHER', 'STUDENT', 'FAMILY'];
  }
}

export interface ResolvedTopic extends GuideTopic {
  /** Nome da tela no menu */
  menuLabel: string;
  /** A tela está no menu de quem lê */
  canOpen: boolean;
}

/** Guia pronto para mostrar: sem as telas dos módulos desligados e com os nomes do menu */
export function resolveGuide(id: GuideId, user: User, modules: ModuleId[] | undefined): { title: string; topics: ResolvedTopic[] }[] {
  const labelsOf = (u: User) => new Map(getNavGroups(u, modules).flatMap(g => g.items));
  const mine = labelsOf(user);
  const theirs = labelsOf({ ...user, role: ROLE_GUIDES[id].menuOf });
  return ROLE_GUIDES[id].sections
    .map(s => ({
      title: s.title,
      topics: s.topics
        .filter(t => canOpenTab(user, modules, t.tab) && (!t.needs || canOpenTab(user, modules, t.needs)))
        .map(t => ({ ...t, menuLabel: mine.get(t.tab) ?? theirs.get(t.tab) ?? '', canOpen: mine.has(t.tab) })),
    }))
    .filter(s => s.topics.length > 0);
}
