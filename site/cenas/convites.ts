/** O convite que abre ao tocar em um personagem. As características, matérias e desafios seguem src/engine/HeroCatalog.ts */
export interface Convite {
  pergunta: string;
  /** A historinha do Fundamental */
  historia: string;
  /** A mesma pessoa, contada para quem está no Médio */
  jovem: string;
  qualidades: [string, string, string];
  materias: string;
  /** O que este personagem ajuda a desenvolver */
  desafio: string;
}

/** A chave é o arquivo da figura pequena (HEROIS, em palco.ts) */
const CONVITES: Record<string, Convite> = {
  'DETETIVE-MALE': {
    pergunta: 'Você percebe o que ninguém viu?',
    historia: 'O Detetive é um desbravador do conhecimento. Onde todos veem uma pergunta difícil, ele vê uma pista. Junta uma aqui, outra ali, e só descansa quando o mistério está resolvido.',
    jovem: 'Para o Detetive, cada matéria é um caso em aberto. Ele desconfia da resposta fácil, cruza informações e segue as pistas até chegar à verdade.',
    qualidades: ['Curiosidade', 'Olhar atento', 'Talento para descobrir'], materias: 'Matemática e Geografia', desafio: 'Explicar aos outros como chegou à resposta',
  },
  'MAGO_ELEMENTAL-FEMALE': {
    pergunta: 'Você vive perguntando “por quê?”',
    historia: 'Um dia, a Maga Elemental viu um raio cortar o céu e quis saber de onde ele vinha. Desde então, ela testa, erra e testa de novo, até entender os segredos do vento e da tempestade.',
    jovem: 'A Maga Elemental não aceita um “porque sim”. Ela transforma dúvida em experiência e usa o estudo para entender as forças da natureza.',
    qualidades: ['Curiosidade', 'Concentração', 'Coragem para testar'], materias: 'Ciências e Matemática', desafio: 'Dividir as descobertas com os colegas',
  },
  'CURANDEIRO-MALE': {
    pergunta: 'Você nota quando um amigo está triste?',
    historia: 'O Curandeiro conhece um segredo: ninguém aprende bem sozinho. Ele escuta, acolhe e ajuda quem ficou para trás. Por onde passa, a turma vira uma equipe.',
    jovem: 'O Curandeiro enxerga pessoas antes de notas. Ele escuta sem julgar e sabe que conhecimento também serve para cuidar.',
    qualidades: ['Empatia', 'Escuta atenta', 'Espírito de equipe'], materias: 'Ciências e projetos em grupo', desafio: 'Defender as próprias ideias',
  },
  'SOBERANO-FEMALE': {
    pergunta: 'A turma escuta quando você fala?',
    historia: 'A Soberana aprendeu que uma coroa não faz uma líder. O que faz é cumprir a palavra e cuidar de todos. Quando o grupo se perde, é ela quem mostra o caminho.',
    jovem: 'A Soberana lidera pelo exemplo. Ela ouve, decide e assume a responsabilidade, sem deixar ninguém para trás.',
    qualidades: ['Liderança', 'Senso de justiça', 'Responsabilidade'], materias: 'História e trabalhos em grupo', desafio: 'Ouvir quem pensa diferente',
  },
  'ATLETA-MALE': {
    pergunta: 'Você cai e já quer tentar de novo?',
    historia: 'O Atleta já perdeu muitas vezes, e foi assim que ficou forte. Quando o desafio parece grande demais, ele respira fundo e dá mais um passo.',
    jovem: 'O Atleta compete com quem ele era ontem. Cada treino e cada página estudada contam, mesmo quando ninguém está olhando.',
    qualidades: ['Persistência', 'Coragem', 'Energia'], materias: 'Educação Física e História', desafio: 'Planejar antes de sair correndo',
  },
  'ERUDITO-FEMALE': {
    pergunta: 'Você se perde dentro de um livro?',
    historia: 'A Erudita encontrou uma biblioteca esquecida e nunca mais parou de ler. Cada livro abre uma porta, e ela quer conhecer o que existe atrás de todas.',
    jovem: 'A Erudita sabe que quem lê bem não é enganado. Ela vai à fonte, compara ideias e forma a própria opinião.',
    qualidades: ['Amor pela leitura', 'Boa memória', 'Pensamento profundo'], materias: 'Leitura, Ciências e Matemática', desafio: 'Usar no dia a dia o que leu',
  },
  'ILUSIONISTA-MALE': {
    pergunta: 'Você adora surpreender todo mundo?',
    historia: 'O Ilusionista descobriu que uma boa ideia parece mágica. Ele olha para a coisa mais comum do mundo e faz dela um espetáculo.',
    jovem: 'O Ilusionista não segue o roteiro. Ele junta ideias que ninguém juntaria e apresenta tudo de um jeito que prende a atenção.',
    qualidades: ['Criatividade', 'Bom humor', 'Ousadia'], materias: 'Arte e Português', desafio: 'Terminar o que começou',
  },
  'ACROBATA-FEMALE': {
    pergunta: 'Você treina até conseguir?',
    historia: 'No primeiro salto, a Acrobata caiu. No décimo, também. No centésimo, voou. Ela sabe que todo grande truque começa com uma tentativa.',
    jovem: 'A Acrobata não acredita em sorte. Ela divide o difícil em partes, treina cada uma e faz parecer fácil.',
    qualidades: ['Disciplina', 'Foco', 'Agilidade'], materias: 'Matemática e Inglês', desafio: 'Confiar na equipe',
  },
  'MAGO_CHAMAS-MALE': {
    pergunta: 'Quando você gosta de algo, vai com tudo?',
    historia: 'O Mago das Chamas carrega um fogo que nunca apaga: a vontade de aprender. Quando um assunto o encanta, ele ilumina a sala inteira.',
    jovem: 'O Mago das Chamas estuda a energia e vive com ela. Quando encontra um assunto que importa, mergulha de verdade.',
    qualidades: ['Paixão por aprender', 'Determinação', 'Intensidade'], materias: 'Ciências e Matemática', desafio: 'Trocar ideias com o grupo',
  },
  'INVENTOR-FEMALE': {
    pergunta: 'Você desmonta as coisas para ver como funcionam?',
    historia: 'A Inventora guarda parafusos nos bolsos e ideias na cabeça. Se algo quebra, ela conserta. Se não existe, ela inventa.',
    jovem: 'A Inventora não reclama do problema: ela constrói a solução. Desenha, monta, testa e melhora até funcionar.',
    qualidades: ['Imaginação', 'Organização', 'Mão na massa'], materias: 'Matemática e Arte', desafio: 'Mostrar aos outros o que criou',
  },
  'GUARDIAO_ANIMAIS-FEMALE': {
    pergunta: 'Todo bichinho gosta de você?',
    historia: 'A Guardiã dos Animais fala pouco e observa muito. Foi assim que fez amizade com um lobo e aprendeu que toda vida merece respeito.',
    jovem: 'A Guardiã dos Animais observa antes de agir. Ela entende que cada ser vivo faz parte de um equilíbrio e que alguém precisa cuidar dele.',
    qualidades: ['Paciência', 'Cuidado', 'Observação'], materias: 'Ciências e Geografia', desafio: 'Pedir ajuda quando precisar',
  },
  'GUARDIAO_LUZ-MALE': {
    pergunta: 'Você defende quem precisa?',
    historia: 'Quando tudo fica escuro, o Guardião da Luz acende a lanterna e vai na frente. Ele protege os colegas e não deixa ninguém perder o caminho.',
    jovem: 'O Guardião da Luz fica do lado certo mesmo quando é o mais difícil. Ele usa o que sabe para abrir caminho para os outros.',
    qualidades: ['Coragem', 'Lealdade', 'Senso de justiça'], materias: 'História e Educação Física', desafio: 'Ver o erro como parte do aprendizado',
  },
  'BARDO-MALE': {
    pergunta: 'Você transforma tudo em música?',
    historia: 'O Bardo viaja de sala em sala com o seu instrumento. Ele escuta o que cada um aprendeu e transforma em uma canção que ninguém esquece.',
    jovem: 'O Bardo sabe que uma ideia só muda o mundo quando é bem contada. Ele escuta, sente o clima e encontra o tom certo.',
    qualidades: ['Comunicação', 'Alegria', 'Criatividade'], materias: 'Português e Arte', desafio: 'Cuidar dos prazos',
  },
  'POETA-MALE': {
    pergunta: 'Sua cabeça vive cheia de histórias?',
    historia: 'O Poeta anda com um caderno cheio de sonhos. Quando ninguém sabe como dizer o que sente, ele encontra a palavra certa.',
    jovem: 'O Poeta escreve para entender o mundo e a si mesmo. Ele repara no que passa batido e dá nome ao que todos sentem.',
    qualidades: ['Imaginação', 'Sensibilidade', 'Dom das palavras'], materias: 'Português e Arte', desafio: 'Mostrar aos outros o que escreveu',
  },
};

/** Convite da figura, pequena ou crescida (-JOVEM), com a história da etapa */
export function conviteDe(arquivo: string): Convite | undefined {
  const c = CONVITES[arquivo.replace(/-JOVEM$/, '')];
  return c && arquivo.endsWith('-JOVEM') ? { ...c, historia: c.jovem } : c;
}

/** A janela: vazia no HTML, preenchida por site/palco.ts com o personagem escolhido */
export const janelaDoConvite = (indicar: string) => `<dialog class="convite-heroi" id="convite-heroi" aria-labelledby="convite-nome">
    <button type="button" class="fecha-convite" data-fechar aria-label="Fechar"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 2l12 12M14 2L2 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg></button>
    <div class="convite-figura"><img alt="" width="385" height="560"></div>
    <div class="convite-texto">
      <p class="convite-pergunta"></p>
      <h2 id="convite-nome"></h2>
      <p class="convite-historia"></p>
      <h3>Características fortes</h3>
      <ul class="convite-qualidades"></ul>
      <dl><div><dt>Combina com</dt><dd class="convite-materias"></dd></div><div><dt>O próximo desafio</dt><dd class="convite-desafio"></dd></div></dl>
      <a class="botao convite-acao" href="${indicar}"></a>
      <p class="nota">Abre uma mensagem pronta no WhatsApp: a escola precisa usar o sistema. Todo personagem tem versão menino e menina.</p>
      <div class="convite-passos"><button type="button" data-convite="-1">← Anterior</button><button type="button" data-convite="1">Próximo →</button></div>
    </div>
  </dialog>`;
