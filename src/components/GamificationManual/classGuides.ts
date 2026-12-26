import type { RpgClass } from '../../types';

export interface ClassGuideInfo {
  id: RpgClass;
  name: string;
  nameFemale: string;
  symbol: string;
  color: string;
  bgGlow: string;
  pedagogicalProfile: string;
  futureCareerPrep: string;
  evolutionStrategy: string;
}

/** As 11 classes: perfil pedagógico, carreira e como evoluir */
export const CLASS_GUIDES: ClassGuideInfo[] = [
  {
    id: 'MAGE',
    name: 'Mago',
    nameFemale: 'Maga',
    symbol: '🔮',
    color: '#7d62ff',
    bgGlow: 'rgba(125,98,255,0.15)',
    pedagogicalProfile: 'Raciocínio Abstrato, Lógica Computacional e Arquitetura de Sistemas.',
    futureCareerPrep: 'Prepara para engenharia de software avançada, arquitetura de dados e desenvolvimento de algoritmos complexos.',
    evolutionStrategy: 'Ganhe XP assistindo a aulas conceituais de alta complexidade e resolvendo problemas de lógica.'
  },
  {
    id: 'WARRIOR',
    name: 'Atleta',
    nameFemale: 'Atleta',
    symbol: '⚔️',
    color: '#ff7253',
    bgGlow: 'rgba(255,114,83,0.15)',
    pedagogicalProfile: 'Foco Inabalável, Resiliência na Resolução de Erros e Consistência Diária.',
    futureCareerPrep: 'Prepara para liderança operacional, depuração de códigos críticos e resolução de problemas sob pressão.',
    evolutionStrategy: 'Mantenha sequências (streaks) diárias ativas e participe das presenças em sala sem faltar.'
  },
  {
    id: 'RANGER',
    name: 'Guarda-Florestal',
    nameFemale: 'Guarda-Florestal',
    symbol: '🏹',
    color: '#39db80',
    bgGlow: 'rgba(57,219,128,0.15)',
    pedagogicalProfile: 'Precisão, Garantia de Qualidade (QA), Atenção aos Detalhes e Padrões.',
    futureCareerPrep: 'Prepara para teste de software, auditoria de código, acessibilidade web (WCAG) e análise de processos.',
    evolutionStrategy: 'Entregue missões com zero erros e gabarite exercícios práticos na primeira tentativa.'
  },
  {
    id: 'NECROMANCER',
    name: 'Mago das Estrelas',
    nameFemale: 'Maga das Estrelas',
    symbol: '💀',
    color: '#b794f4',
    bgGlow: 'rgba(183,148,244,0.15)',
    pedagogicalProfile: 'Análise Forense de Bugs, Engenharia Reversa e Leitura de Código Antigo.',
    futureCareerPrep: 'Prepara para segurança da informação (Cybersecurity), refatoração de código legado e diagnóstico de erros.',
    evolutionStrategy: 'Encontre falhas em testes práticos e ajude colegas a corrigir bugs em projetos em grupo.'
  },
  {
    id: 'QUEEN',
    name: 'Rei',
    nameFemale: 'Rainha',
    symbol: '👑',
    color: '#ffd700',
    bgGlow: 'rgba(255,215,0,0.15)',
    pedagogicalProfile: 'Gestão de Projetos, Liderança Colaborativa, Articulação de Equipes e Visão Estratégica.',
    futureCareerPrep: 'Prepara para liderança de produtos (Product Management), gestão de equipes ágeis e coordenação pedagógica.',
    evolutionStrategy: 'Participe dos Desafios Colaborativos da Turma (Chefão) e ajude a turma a atingir as metas semanais.'
  },
  {
    id: 'SCHOLAR',
    name: 'Erudito',
    nameFemale: 'Erudita',
    symbol: '📚',
    color: '#63b3ed',
    bgGlow: 'rgba(99,179,237,0.15)',
    pedagogicalProfile: 'Pesquisa Acadêmica, Documentação Clara, Sintaxe Científica e Aprendizado Autônomo.',
    futureCareerPrep: 'Prepara para pesquisa tecnológica, escrita técnica (Technical Writing) e engenharia de documentação.',
    evolutionStrategy: 'Explore o catálogo de cursos livres e conclua módulos adicionais além da grade obrigatória.'
  },
  {
    id: 'SMITH',
    name: 'Ferreiro',
    nameFemale: 'Ferreira',
    symbol: '🔨',
    color: '#f6ad55',
    bgGlow: 'rgba(246,173,85,0.15)',
    pedagogicalProfile: 'Engenharia de Infraestrutura, Construção de Componentes Reutilizáveis e Ferramental.',
    futureCareerPrep: 'Prepara para engenharia DevOps, criação de Design Systems e infraestrutura de nuvem.',
    evolutionStrategy: 'Crie componentes práticos nos exercícios de projeto e acumule moedas na loja de recompensas.'
  },
  {
    id: 'PYROMANCER',
    name: 'Dobrador de Fogo',
    nameFemale: 'Dobradora de Fogo',
    symbol: '🔥',
    color: '#ff9f43',
    bgGlow: 'rgba(255,159,67,0.15)',
    pedagogicalProfile: 'Inovação Disruptiva, Agilidade de Execução, Prototipagem Rápida e Paixão.',
    futureCareerPrep: 'Prepara para empreendedorismo tecnológico, desenvolvimento de protótipos de alto impacto e hackathons.',
    evolutionStrategy: 'Complete Missões Blitz de resposta rápida em sala e mantenha uma alta taxa de resolução diária.'
  },
  {
    id: 'PIRATE',
    name: 'Navegador',
    nameFemale: 'Navegadora',
    symbol: '🏴‍☠️',
    color: '#fbd38d',
    bgGlow: 'rgba(251,211,141,0.15)',
    pedagogicalProfile: 'Orientação a Resultados, Exploração de Novos Recursos, Adaptabilidade e Descoberta.',
    futureCareerPrep: 'Prepara para Growth Hacking, exploração de novas linguagens de programação e pesquisa de mercado.',
    evolutionStrategy: 'Conclua tarefas em cursos variados e conquiste badges de exploração de catálogo.'
  },
  {
    id: 'JESTER',
    name: 'Bufão',
    nameFemale: 'Ilusionista',
    symbol: '🎭',
    color: '#f6e05e',
    bgGlow: 'rgba(246,224,94,0.15)',
    pedagogicalProfile: 'Pensamento Lateral (Out of the Box), Comunicação Criativa e Gamificação de Desafios.',
    futureCareerPrep: 'Prepara para UX/UI Design, Game Design, marketing criativo e facilitação de dinâmicas em equipe.',
    evolutionStrategy: 'Personalize seu avatar, equipe títulos na loja e participe com criatividade das tarefas diárias.'
  },
  {
    id: 'CHAMPION',
    name: 'Campeão',
    nameFemale: 'Campeã',
    symbol: '🏆',
    color: '#c6a94b',
    bgGlow: 'rgba(198,169,75,0.15)',
    pedagogicalProfile: 'Alta Performance Multidisciplinar, Excelência Acadêmica e Liderança Exemplar.',
    futureCareerPrep: 'Prepara para cargos de liderança executiva (CTO, Lead Architect) e gestão pedagógica de alto nível.',
    evolutionStrategy: 'Mantenha notas acima de 9.0 no boletim, atinja o Nível 5+ e lidere a turma nos desafios de Boss.'
  }
];
