import type { SchoolYear, SkillAssessment, Subject, SubjectSkill } from '../types';
import { skillXpForYear } from '../engine/HeroJourney';

/**
 * Catálogo inicial de Habilidades por Matéria, editável pela coordenação em "Catálogo BNCC".
 * Onde há `bnccCode`, o título resume a habilidade oficial com esse código (BNCC, versão final,
 * MEC, 2018) e a descrição segue o texto da BNCC. Todas têm código; a coordenação pode trocar
 * o código e o título em "Catálogo BNCC".
 *
 * Cada disciplina/ano forma uma trilha: a habilidade seguinte só fica disponível depois que
 * a anterior é dominada. A ordem é do currículo da escola: a BNCC não impõe sequência (p. 31).
 * Nos dois primeiros anos o foco é a alfabetização (BNCC, Língua Portuguesa, anos iniciais).
 */
function trail(
  subject: Subject,
  schoolYear: SchoolYear,
  items: { title: string; description: string; bnccCode?: string; competencies?: number[] }[]
): SubjectSkill[] {
  const prefix = `sk-${schoolYear.toLowerCase()}-${subject.toLowerCase()}`;
  return items.map((item, i) => ({
    id: `${prefix}-${i + 1}`,
    subject,
    schoolYear,
    title: item.title,
    description: item.description,
    prerequisiteIds: i === 0 ? [] : [`${prefix}-${i}`],
    masteryThreshold: 7,
    // XP da habilidade pelo ano escolar (engine/HeroJourney.ts)
    xpReward: skillXpForYear(schoolYear),
    ...(item.bnccCode ? { bnccCode: item.bnccCode } : {}),
    ...(item.competencies ? { competencies: item.competencies } : {}),
  }));
}

export const INITIAL_SUBJECT_SKILLS: SubjectSkill[] = [
  // ── Ensino Fundamental — Anos Iniciais: alfabetização (1º e 2º ano) ─────────
  ...trail('PORTUGUES', 'EF1', [
    { title: 'Letras e outros sinais', bnccCode: 'EF01LP04', competencies: [4], description: 'Distinguir as letras do alfabeto de outros sinais gráficos.' },
    { title: 'A escrita representa a fala', bnccCode: 'EF01LP05', competencies: [4], description: 'Reconhecer o sistema de escrita alfabética como representação dos sons da fala.' },
    { title: 'Separar palavras em sílabas', bnccCode: 'EF01LP06', competencies: [4], description: 'Segmentar oralmente palavras em sílabas.' },
    { title: 'Escrever palavras e frases', bnccCode: 'EF01LP02', competencies: [1, 4], description: 'Escrever, espontaneamente ou por ditado, palavras e frases de forma alfabética – usando letras/grafemas que representem fonemas.' },
  ]),
  ...trail('MATEMATICA', 'EF1', [
    { title: 'Para que servem os números', bnccCode: 'EF01MA01', competencies: [1], description: 'Utilizar números naturais como indicador de quantidade ou de ordem em diferentes situações cotidianas e reconhecer situações em que os números não indicam contagem nem ordem, mas sim código de identificação.' },
    { title: 'Contar coleções até 100', bnccCode: 'EF01MA04', competencies: [2], description: 'Contar a quantidade de objetos de coleções até 100 unidades e apresentar o resultado por registros verbais e simbólicos, em situações de seu interesse, como jogos, brincadeiras, materiais da sala de aula, entre outros.' },
    { title: 'Problemas de juntar e tirar', bnccCode: 'EF01MA08', competencies: [2], description: 'Resolver e elaborar problemas de adição e de subtração, envolvendo números de até dois algarismos, com os significados de juntar, acrescentar, separar e retirar, com o suporte de imagens e/ou material manipulável, utilizando estratégias e formas de registro pessoais.' },
  ]),
  ...trail('ENSINO_RELIGIOSO', 'EF1', [
    { title: 'O eu, o outro e o nós', bnccCode: 'EF01ER01', competencies: [9], description: 'Identificar e acolher as semelhanças e diferenças entre o eu, o outro e o nós.' },
    { title: 'Meu nome me identifica', bnccCode: 'EF01ER02', competencies: [8, 9], description: 'Reconhecer que o seu nome e o das demais pessoas os identificam e os diferenciam.' },
  ]),
  ...trail('PORTUGUES', 'EF2', [
    { title: 'Brincar com sílabas', bnccCode: 'EF02LP02', competencies: [4], description: 'Segmentar palavras em sílabas e remover e substituir sílabas iniciais, mediais ou finais para criar novas palavras.' },
    { title: 'Ler e escrever sílabas variadas', bnccCode: 'EF02LP04', competencies: [4], description: 'Ler e escrever corretamente palavras com sílabas CV, V, CVC, CCV, identificando que existem vogais em todas as sílabas.' },
    { title: 'Ler palavras novas', bnccCode: 'EF12LP01', competencies: [1, 4], description: 'Ler palavras novas com precisão na decodificação, no caso de palavras de uso frequente, ler globalmente, por memorização.' },
  ]),
  ...trail('MATEMATICA', 'EF2', [
    { title: 'Comparar números até as centenas', bnccCode: 'EF02MA01', competencies: [1], description: 'Comparar e ordenar números naturais (até a ordem de centenas) pela compreensão de características do sistema de numeração decimal (valor posicional e função do zero).' },
    { title: 'Fatos básicos da adição e subtração', bnccCode: 'EF02MA05', competencies: [2], description: 'Construir fatos básicos da adição e subtração e utilizá-los no cálculo mental ou escrito.' },
    { title: 'Problemas com números até três ordens', bnccCode: 'EF02MA06', competencies: [2], description: 'Resolver e elaborar problemas de adição e de subtração, envolvendo números de até três ordens, com os significados de juntar, acrescentar, separar, retirar, utilizando estratégias pessoais.' },
  ]),

  // ── Ensino Fundamental — Anos Iniciais (3º e 4º ano) ────────────────────────
  ...trail('PORTUGUES', 'EF3', [
    { title: 'Ler com fluência e autonomia', bnccCode: 'EF35LP01', competencies: [4], description: 'Ler e compreender, silenciosamente e, em seguida, em voz alta, com autonomia e fluência, textos curtos com nível de textualidade adequado.' },
    { title: 'A ideia central do texto', bnccCode: 'EF35LP03', competencies: [1, 4], description: 'Identificar a ideia central do texto, demonstrando compreensão global.' },
  ]),
  ...trail('MATEMATICA', 'EF3', [
    { title: 'Números na reta numérica', bnccCode: 'EF03MA04', competencies: [2], description: 'Estabelecer a relação entre números naturais e pontos da reta numérica para utilizá-la na ordenação dos números naturais e também na construção de fatos da adição e da subtração, relacionando-os com deslocamentos para a direita ou para a esquerda.' },
    { title: 'Cálculo mental e escrito', bnccCode: 'EF03MA05', competencies: [2], description: 'Utilizar diferentes procedimentos de cálculo mental e escrito, inclusive os convencionais, para resolver problemas significativos envolvendo adição e subtração com números naturais.' },
  ]),
  ...trail('PORTUGUES', 'EF4', [
    { title: 'Informações implícitas', bnccCode: 'EF35LP04', competencies: [1, 4], description: 'Inferir informações implícitas nos textos lidos.' },
    { title: 'Sentido pelo contexto', bnccCode: 'EF35LP05', competencies: [4], description: 'Inferir o sentido de palavras ou expressões desconhecidas em textos, com base no contexto da frase ou do texto.' },
  ]),
  ...trail('MATEMATICA', 'EF4', [
    { title: 'Problemas de divisão', bnccCode: 'EF04MA07', competencies: [2], description: 'Resolver e elaborar problemas de divisão cujo divisor tenha no máximo dois algarismos, envolvendo os significados de repartição equitativa e de medida, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.' },
    { title: 'Frações unitárias', bnccCode: 'EF04MA09', competencies: [2], description: 'Reconhecer as frações unitárias mais usuais (1/2, 1/3, 1/4, 1/5, 1/10 e 1/100) como unidades de medida menores do que uma unidade, utilizando a reta numérica como recurso.' },
    { title: 'Décimos, centésimos e dinheiro', bnccCode: 'EF04MA10', competencies: [2, 6], description: 'Reconhecer que as regras do sistema de numeração decimal podem ser estendidas para a representação decimal de um número racional e relacionar décimos e centésimos com a representação do sistema monetário brasileiro.' },
  ]),

  // ── Ensino Fundamental — Anos Iniciais (5º ano) ─────────────────────────────
  ...trail('PORTUGUES', 'EF5', [
    { title: 'Leitura com fluência', bnccCode: 'EF35LP01', competencies: [4], description: 'Ler e compreender, silenciosamente e, em seguida, em voz alta, com autonomia e fluência, textos curtos com nível de textualidade adequado.' },
    { title: 'Criar narrativas', bnccCode: 'EF35LP25', competencies: [4, 5], description: 'Criar narrativas ficcionais, com certa autonomia, utilizando detalhes descritivos, sequências de eventos e imagens apropriadas para sustentar o sentido do texto, e marcadores de tempo, espaço e de fala de personagens.' },
  ]),
  ...trail('MATEMATICA', 'EF5', [
    { title: 'Frações do dia a dia', bnccCode: 'EF05MA03', competencies: [2], description: 'Identificar e representar frações (menores e maiores que a unidade), associando-as ao resultado de uma divisão ou à ideia de parte de um todo, utilizando a reta numérica como recurso.' },
    { title: 'Números decimais e dinheiro', bnccCode: 'EF05MA07', competencies: [2, 6], description: 'Resolver e elaborar problemas de adição e subtração com números naturais e com números racionais, cuja representação decimal seja finita, utilizando estratégias diversas, como cálculo por estimativa, cálculo mental e algoritmos.' },
  ]),
  ...trail('CIENCIAS', 'EF5', [
    { title: 'Ciclo da água', bnccCode: 'EF05CI02', competencies: [2, 7], description: 'Aplicar os conhecimentos sobre as mudanças de estado físico da água para explicar o ciclo hidrológico e analisar suas implicações na agricultura, no clima, na geração de energia elétrica, no provimento de água potável e no equilíbrio dos ecossistemas regionais (ou locais).' },
    { title: 'Alimentação saudável', bnccCode: 'EF05CI08', competencies: [2, 8], description: 'Organizar um cardápio equilibrado com base nas características dos grupos alimentares (nutrientes e calorias) e nas necessidades individuais (atividades realizadas, idade, sexo etc.) para a manutenção da saúde do organismo.' },
  ]),

  // ── Ensino Fundamental — Anos Finais (6º ano) ───────────────────────────────
  ...trail('MATEMATICA', 'EF6', [
    { title: 'Múltiplos e divisores', bnccCode: 'EF06MA05', competencies: [2], description: 'Classificar números naturais em primos e compostos, estabelecer relações entre números, expressas pelos termos “é múltiplo de”, “é divisor de”, “é fator de”, e estabelecer, por meio de investigações, critérios de divisibilidade por 2, 3, 4, 5, 6, 8, 9, 10, 100 e 1000.' },
    { title: 'Operações com frações', bnccCode: 'EF06MA10', competencies: [2], description: 'Resolver e elaborar problemas que envolvam adição ou subtração com números racionais positivos na representação fracionária.' },
  ]),
  ...trail('PORTUGUES', 'EF6', [
    { title: 'Gêneros jornalísticos', bnccCode: 'EF06LP02', competencies: [4, 5], description: 'Estabelecer relação entre os diferentes gêneros jornalísticos, compreendendo a centralidade da notícia.' },
    { title: 'Coesão e conectivos', bnccCode: 'EF67LP36', competencies: [4], description: 'Utilizar, ao produzir texto, recursos de coesão referencial (léxica e pronominal) e sequencial e outros recursos expressivos adequados ao gênero textual.' },
  ]),

  // ── Ensino Fundamental — Anos Finais (9º ano) ───────────────────────────────
  ...trail('PORTUGUES', 'EF9', [
    { title: 'Interpretação de textos argumentativos', bnccCode: 'EF89LP04', competencies: [4, 7], description: 'Identificar e avaliar teses/opiniões/posicionamentos explícitos e implícitos, argumentos e contra-argumentos em textos argumentativos.' },
    { title: 'Conjunções e orações', bnccCode: 'EF09LP08', competencies: [4], description: 'Identificar, em textos lidos e em produções próprias, a relação que conjunções (e locuções conjuntivas) coordenativas e subordinativas estabelecem entre as orações que conectam.' },
    { title: 'Artigo de opinião', bnccCode: 'EF09LP03', competencies: [4, 7], description: 'Produzir artigos de opinião, tendo em vista o contexto de produção dado, assumindo posição diante de tema polêmico, argumentando de acordo com a estrutura própria desse tipo de texto.' },
  ]),
  ...trail('MATEMATICA', 'EF9', [
    { title: 'Cálculos com números reais', bnccCode: 'EF09MA03', competencies: [2], description: 'Efetuar cálculos com números reais, inclusive potências com expoentes fracionários.' },
    { title: 'Equações do 2º grau', bnccCode: 'EF09MA09', competencies: [2], description: 'Compreender os processos de fatoração de expressões algébricas, com base em suas relações com os produtos notáveis, para resolver e elaborar problemas que possam ser representados por equações polinomiais do 2º grau.' },
    { title: 'Funções e gráficos', bnccCode: 'EF09MA06', competencies: [2, 4], description: 'Compreender as funções como relações de dependência unívoca entre duas variáveis e suas representações numérica, algébrica e gráfica e utilizar esse conceito para analisar situações que envolvam relações funcionais entre duas variáveis.' },
  ]),
  ...trail('CIENCIAS', 'EF9', [
    { title: 'Estrutura da matéria', bnccCode: 'EF09CI03', competencies: [1, 2], description: 'Identificar modelos que descrevem a estrutura da matéria (constituição do átomo e composição de moléculas simples) e reconhecer sua evolução histórica.' },
    { title: 'Hereditariedade', bnccCode: 'EF09CI08', competencies: [2], description: 'Associar os gametas à transmissão das características hereditárias, estabelecendo relações entre ancestrais e descendentes.' },
    { title: 'Transmissão de imagem e som', bnccCode: 'EF09CI05', competencies: [2, 5], description: 'Investigar os principais mecanismos envolvidos na transmissão e recepção de imagem e som que revolucionaram os sistemas de comunicação humana.' },
  ]),
  ...trail('HISTORIA', 'EF9', [
    { title: 'Primeira República no Brasil', bnccCode: 'EF09HI01', competencies: [1, 6], description: 'Descrever e contextualizar os principais aspectos sociais, culturais, econômicos e políticos da emergência da República no Brasil.' },
    { title: 'Guerras Mundiais', bnccCode: 'EF09HI10', competencies: [1, 7], description: 'Identificar e relacionar as dinâmicas do capitalismo e suas crises, os grandes conflitos mundiais e os conflitos vivenciados na Europa.' },
    { title: 'Redemocratização', bnccCode: 'EF09HI22', competencies: [1, 10], description: 'Discutir o papel da mobilização da sociedade brasileira do final do período ditatorial até a Constituição de 1988.' },
  ]),
  ...trail('GEOGRAFIA', 'EF9', [
    { title: 'Globalização', bnccCode: 'EF09GE05', competencies: [1, 7], description: 'Analisar fatos e situações para compreender a integração mundial (econômica, política e cultural), comparando as diferentes interpretações: globalização e mundialização.' },
    { title: 'Leitura de mapas temáticos', bnccCode: 'EF09GE14', competencies: [2, 4], description: 'Elaborar e interpretar gráficos de barras e de setores, mapas temáticos e esquemáticos (croquis) e anamorfoses geográficas para analisar, sintetizar e apresentar dados e informações.' },
  ]),
  ...trail('INGLES', 'EF9', [
    { title: 'Argumentos em textos em inglês', bnccCode: 'EF09LI07', competencies: [4], description: 'Identificar argumentos principais e as evidências/exemplos que os sustentam.' },
    { title: 'Expor pontos de vista em inglês', bnccCode: 'EF09LI01', competencies: [4, 7], description: 'Fazer uso da língua inglesa para expor pontos de vista, argumentos e contra-argumentos, considerando o contexto e os recursos linguísticos voltados para a eficácia da comunicação.' },
  ]),
  ...trail('ARTE', 'EF9', [
    { title: 'Linguagens artísticas', bnccCode: 'EF69AR32', competencies: [3], description: 'Analisar e explorar, em projetos temáticos, as relações processuais entre diversas linguagens artísticas.' },
    { title: 'Projeto autoral', bnccCode: 'EF69AR06', competencies: [3, 4], description: 'Desenvolver processos de criação em artes visuais, com base em temas ou interesses artísticos, de modo individual, coletivo e colaborativo, fazendo uso de materiais, instrumentos e recursos convencionais, alternativos e digitais.' },
  ]),
  ...trail('EDUCACAO_FISICA', 'EF9', [
    { title: 'Esportes coletivos', bnccCode: 'EF89EF03', competencies: [9], description: 'Formular e utilizar estratégias para solucionar os desafios técnicos e táticos nos esportes de campo e taco, rede/parede, invasão e combate.' },
    { title: 'Saúde e qualidade de vida', bnccCode: 'EF89EF07', competencies: [8], description: 'Experimentar e fruir um ou mais programas de exercícios físicos, identificando as exigências corporais desses diferentes programas e reconhecendo a importância de uma prática individualizada.' },
  ]),

  // ── Ensino Médio (1ª série) — códigos por área (EM13) ──────────────────────
  ...trail('MATEMATICA', 'EM1', [
    { title: 'Função afim', bnccCode: 'EM13MAT401', competencies: [2, 4], description: 'Converter representações algébricas de funções polinomiais de 1º grau em representações geométricas no plano cartesiano, distinguindo os casos nos quais o comportamento é proporcional.' },
    { title: 'Função quadrática', bnccCode: 'EM13MAT402', competencies: [2, 4], description: 'Converter representações algébricas de funções polinomiais de 2º grau em representações geométricas no plano cartesiano, distinguindo os casos nos quais uma variável for diretamente proporcional ao quadrado da outra.' },
  ]),
  ...trail('FISICA', 'EM1', [
    { title: 'Movimento, matéria e energia', bnccCode: 'EM13CNT101', competencies: [2], description: 'Analisar e representar, com ou sem o uso de dispositivos e de aplicativos digitais específicos, as transformações e conservações em sistemas que envolvam quantidade de matéria, de energia e de movimento para realizar previsões sobre seus comportamentos em situações cotidianas e em processos produtivos.' },
    { title: 'Movimentos e gravitação', bnccCode: 'EM13CNT204', competencies: [2], description: 'Elaborar explicações, previsões e cálculos a respeito dos movimentos de objetos na Terra, no Sistema Solar e no Universo com base na análise das interações gravitacionais.' },
  ]),
  ...trail('QUIMICA', 'EM1', [
    { title: 'Propriedades dos materiais', bnccCode: 'EM13CNT307', competencies: [2], description: 'Analisar as propriedades dos materiais para avaliar a adequação de seu uso em diferentes aplicações (industriais, cotidianas, arquitetônicas ou tecnológicas) e/ou propor soluções seguras e sustentáveis.' },
    { title: 'Materiais, saúde e ambiente', bnccCode: 'EM13CNT104', competencies: [2, 7], description: 'Avaliar os benefícios e os riscos à saúde e ao ambiente, considerando a composição, a toxicidade e a reatividade de diferentes materiais e produtos, como também o nível de exposição a eles.' },
  ]),
  ...trail('BIOLOGIA', 'EM1', [
    { title: 'Níveis de organização da vida', bnccCode: 'EM13CNT202', competencies: [2], description: 'Analisar as diversas formas de manifestação da vida em seus diferentes níveis de organização, bem como as condições ambientais favoráveis e os fatores limitantes a elas.' },
    { title: 'Ecologia', bnccCode: 'EM13CNT203', competencies: [2, 7], description: 'Avaliar e prever efeitos de intervenções nos ecossistemas, e seus impactos nos seres vivos e no corpo humano, com base nos mecanismos de manutenção da vida, nos ciclos da matéria e nas transformações e transferências de energia.' },
  ]),
];

const daysAgo = (n: number) => new Date(Date.now() - n * 24 * 60 * 60 * 1000).toISOString();

function seedAssessment(id: string, studentId: string, skillId: string, score: number, days: number, note?: string): SkillAssessment {
  return {
    id,
    studentId,
    skillId,
    score,
    note,
    assessedById: 'user-instructor',
    assessedByName: 'Prof. Marcos Paulo',
    assessedAt: daysAgo(days),
  };
}

/** Avaliações de exemplo para os alunos de demonstração do 9º ano */
export const INITIAL_SKILL_ASSESSMENTS: SkillAssessment[] = [
  // Ana Silva (9º Ano A)
  seedAssessment('ska-ana-1', 'user-student', 'sk-ef9-portugues-1', 8.5, 20, 'Identificou bem a tese do artigo.'),
  seedAssessment('ska-ana-2', 'user-student', 'sk-ef9-matematica-1', 9.6, 18, 'Excelente domínio de potências.'),
  seedAssessment('ska-ana-3', 'user-student', 'sk-ef9-matematica-2', 5.5, 6, 'Precisa revisar a fórmula de Bhaskara.'),
  seedAssessment('ska-ana-4', 'user-student', 'sk-ef9-ciencias-1', 7.2, 12),
  seedAssessment('ska-ana-5', 'user-student', 'sk-ef9-historia-1', 6.0, 15, 'Boa participação, revisar datas.'),
  // Pedro Alves (9º Ano A)
  seedAssessment('ska-pedro-1', 'user-student-pedro', 'sk-ef9-matematica-1', 7.5, 17),
  seedAssessment('ska-pedro-2', 'user-student-pedro', 'sk-ef9-educacao_fisica-1', 9.8, 10, 'Ótimo trabalho em equipe.'),
  seedAssessment('ska-pedro-3', 'user-student-pedro', 'sk-ef9-ingles-1', 6.5, 8),
];
