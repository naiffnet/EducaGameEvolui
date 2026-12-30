import type { Island } from '../engine/Islands';

/** Ilha das Energias (8º ano). Mesmas regras da ilha do 6º ano (islandEF6.ts): texto de apoio, a partir da BNCC do ano */
export const ISLAND_EF8: Island = {
  year: 'EF8',
  name: 'Ilha das Energias',
  places: [
    {
      subject: 'HISTORIA', name: 'Casa Velha das Eras', masterId: 'MASTER_ERAS', x: 23, y: 43,
      intro: 'A casa treme com o barulho das máquinas. Aqui, ideias e lutas mudaram o mundo.',
      objects: [
        { name: 'Máquina a vapor', bncc: 'EF08HI03', x: 20, y: 62, look: 'No século 18, na Inglaterra, máquinas movidas a vapor passaram a fazer o trabalho de muitas mãos. As fábricas produziam mais e mais depressa, e as cidades cresceram. Mas as jornadas eram longas, e até crianças trabalhavam nelas. Boa parte do algodão vinha das Américas, plantado por pessoas escravizadas.', think: 'Quem ganhou e quem perdeu com a chegada das máquinas?', tryIt: 'Escolha um objeto da sua casa e descubra se ele é feito à mão, por máquinas ou dos dois jeitos.' },
        { name: 'Livros e vela', bncc: 'EF08HI01', x: 50, y: 53, look: 'No século 18, pensadores europeus defenderam o uso da razão, a liberdade de opinião e limites para o poder dos reis. Esse movimento se chamou Iluminismo. Na França, muitos desses saberes foram reunidos em uma grande Enciclopédia. Ainda assim, vários defensores da liberdade aceitavam a escravidão.', think: 'Por que a luz virou um símbolo do conhecimento?', tryIt: 'Procure na Constituição do Brasil um direito que proteja a liberdade de opinião.' },
        { name: 'Tambor da liberdade', bncc: 'EF08HI10', x: 81, y: 58, look: 'Em 1791, pessoas escravizadas se levantaram na colônia francesa de São Domingos, no Caribe. Depois de anos de luta, elas acabaram com a escravidão e, em 1804, fundaram um país independente: o Haiti. A notícia deu esperança a muita gente e assustou os donos de escravizados nas Américas. O tambor, herança africana, faz parte da memória dessa luta.', think: 'Por que essa revolução é menos lembrada do que a Revolução Francesa?', tryIt: 'Pesquise quem foi Toussaint Louverture e conte a história dele em cinco frases.' },
      ],
    },
    {
      subject: 'GEOGRAFIA', name: 'Café dos Mapas', masterId: 'MASTER_MAPAS', x: 80, y: 44,
      intro: 'Os viajantes de hoje chegaram de toda a América e até da Antártica.',
      objects: [
        { name: 'Maquete das águas', bncc: 'EF08GE15', x: 18, y: 65, look: 'As árvores da Amazônia soltam no ar uma enorme quantidade de vapor de água. O vento leva essa umidade, que encontra a barreira dos Andes. Uma parte segue para outras regiões da América do Sul e vira chuva. Por isso esses caminhos são chamados de rios voadores.', think: 'O que o desmatamento da Amazônia pode mudar na chuva de lugares distantes?', tryIt: 'Descubra de que rio, represa ou poço vem a água da sua casa.' },
        { name: 'Base no gelo', bncc: 'EF08GE21', x: 54, y: 70, look: 'A Antártica não pertence a um só país. Um tratado assinado em 1959 reserva o continente para a paz e a ciência. O Brasil tem lá a Estação Comandante Ferraz, onde se estudam o clima, o gelo e os seres vivos. O frio que vem de lá influencia o tempo na América do Sul.', think: 'Por que é importante que um lugar do mundo não tenha dono?', tryIt: 'Procure a Antártica em um globo e veja quais países da América do Sul ficam mais perto dela.' },
        { name: 'Malas de viagem', bncc: 'EF08GE04', x: 84, y: 66, look: 'As pessoas mudam de país por muitos motivos: trabalho, estudo, família, guerra, fome ou desastres. Na América Latina, muitos venezuelanos, haitianos e bolivianos vieram para o Brasil, e muitos brasileiros foram morar em outros países. Algumas mudanças são escolhidas; outras são forçadas.', think: 'O que você gostaria que fizessem por você se chegasse sozinho a um país novo?', tryIt: 'Pergunte à sua família de onde vieram seus avós ou bisavós e marque os lugares em um mapa.' },
      ],
    },
    {
      subject: 'CIENCIAS', name: 'Jardim dos Elementos', masterId: 'MASTER_NATUREZA', x: 24, y: 62,
      intro: 'A estufa acendeu! Aqui se descobre de onde vem a energia e por que a Lua muda de cara.',
      objects: [
        { name: 'Circuito da lâmpada', bncc: 'EF08CI02', x: 17, y: 64, look: 'Para uma lâmpada acender, a corrente elétrica precisa de um caminho fechado: sai da pilha, passa pelo fio e pela lâmpada e volta para a pilha. Esse caminho é o circuito. O interruptor abre e fecha a passagem. Se o caminho se abre em qualquer ponto, a luz apaga.', think: 'Por que, em casa, uma lâmpada queimada não apaga todas as outras?', tryIt: 'Desenhe um circuito com pilha, fios, interruptor e lâmpada. Se for montar, use só pilha comum, com um adulto. Nunca use a tomada.' },
        { name: 'Sol, Terra e Lua', bncc: 'EF08CI12', x: 48, y: 56, look: 'A Lua não tem luz própria: ela reflete a luz do Sol. Enquanto dá a volta na Terra, vemos partes diferentes do seu lado iluminado. São as fases. No eclipse lunar, a Terra fica entre o Sol e a Lua e faz sombra nela. No solar, é a Lua que fica no meio.', think: 'Por que não acontece um eclipse todo mês?', tryIt: 'Desenhe a Lua a cada dois dias, durante duas semanas, e veja como ela muda. Nunca olhe direto para o Sol.' },
        { name: 'Maquete das usinas', bncc: 'EF08CI06', x: 82, y: 50, look: 'Na hidrelétrica, a água em movimento gira turbinas. Na usina eólica, quem gira é o vento. No Brasil, a maior parte da energia elétrica vem dos rios. Toda usina tem algum impacto: a barragem alaga terras, e as usinas que queimam carvão ou óleo poluem o ar.', think: 'Existe uma forma de gerar energia sem nenhum impacto?', tryIt: 'Veja na conta de luz quantos quilowatts-hora (kWh) sua casa gastou no mês e combine uma forma de economizar.' },
      ],
    },
    {
      subject: 'MATEMATICA', name: 'Torre dos Números', masterId: 'MASTER_NUMEROS', x: 34, y: 25,
      intro: 'No alto da torre há um cristal cheio de energia. Embaixo, a matemática mede, sorteia e enfeita.',
      objects: [
        { name: 'Tanque de água', bncc: 'EF08MA21', x: 20, y: 60, look: 'Para achar o volume de uma caixa retangular, multiplique o comprimento, a largura e a altura. Um tanque de 50 cm por 20 cm por 30 cm tem 30.000 centímetros cúbicos. Como 1 litro ocupa 1.000 centímetros cúbicos, nele cabem 30 litros.', think: 'Quantos litros cabem em um tanque de 40 cm por 30 cm por 20 cm?', tryIt: 'Meça uma caixa de leite ou de suco, calcule o volume e compare com o que está escrito na embalagem.' },
        { name: 'Pote de bolas', bncc: 'EF08MA22', x: 50, y: 68, look: 'Imagine um pote com 3 bolas vermelhas e 2 azuis. Sem olhar, a chance de tirar uma vermelha é de 3 em 5, e a de tirar uma azul é de 2 em 5. Somando as chances de tudo o que pode acontecer, o resultado é sempre 1, ou seja, 100%.', think: 'Se você colocar mais uma bola azul no pote, qual será a chance de tirar uma vermelha?', tryIt: 'Lance uma moeda 30 vezes, anote os resultados e compare com o que você esperava.' },
        { name: 'Painel de azulejos', bncc: 'EF08MA18', x: 80, y: 50, look: 'Um só desenho pode encher uma parede inteira. Ele pode deslizar para o lado (translação), virar como em um espelho (reflexão) ou girar em torno de um ponto (rotação). A figura muda de lugar ou de posição, mas não de tamanho nem de forma.', think: 'Que letras do alfabeto continuam iguais quando vistas no espelho?', tryIt: 'Desenhe uma figura em papel quadriculado e faça uma translação, uma reflexão e uma rotação dela.' },
      ],
    },
    {
      subject: 'PORTUGUES', name: 'Biblioteca dos Ecos', masterId: 'MASTER_PALAVRAS', x: 60, y: 50,
      intro: 'Nesta biblioteca, palavras se juntam, frases se encaixam e notícias passam pela lupa.',
      objects: [
        { name: 'Guarda-chuva e girassol', bncc: 'EF08LP05', x: 22, y: 50, look: 'Duas palavras podem se juntar e formar outra. Em "guarda-chuva" e "girassol", as duas continuam inteiras quando falamos: é a justaposição. Em "planalto", que vem de "plano" e "alto", um pedaço se perde: é a aglutinação. Algumas palavras compostas levam hífen, outras não.', think: 'Como você explicaria a palavra "passatempo" a partir das duas partes dela?', tryIt: 'Ache cinco palavras compostas em casa ou na escola e separe as que têm hífen das que não têm.' },
        { name: 'Lupa das notícias', bncc: 'EF08LP02', x: 49, y: 52, look: 'Antes de acreditar em uma notícia ou de passar adiante, vale examinar: quem publicou? Quando? De onde veio a informação? Outros veículos contam o mesmo fato? Há serviços que conferem boatos e explicam o que é verdadeiro, falso ou fora de contexto.', think: 'Por que uma notícia falsa costuma se espalhar tão depressa?', tryIt: 'Escolha uma notícia que recebeu pelo celular e responda às quatro perguntas acima.' },
        { name: 'Quebra-cabeça das frases', bncc: 'EF08LP13', x: 80, y: 50, look: 'Palavras como "mas", "porque" e "portanto" encaixam uma ideia na outra. Compare: "Choveu, mas fomos ao parque" e "Choveu, portanto não fomos ao parque". A primeira parte é igual, e a palavra de ligação mostra que rumo a frase vai tomar.', think: 'O que muda se você disser "estudei, mas passei" em vez de "estudei e passei"?', tryIt: 'Escreva duas frases curtas e ligue uma à outra de três jeitos: com "porque", "mas" e "quando".' },
      ],
    },
    {
      subject: 'ARTE', name: 'Ateliê das Cores', masterId: 'MASTER_ARTES', x: 49, y: 71,
      intro: 'Luz, câmera e movimento: no ateliê, a arte nunca fica parada.',
      objects: [
        { name: 'Câmera de cinema', bncc: 'EF69AR03', x: 21, y: 50, look: 'O cinema mostra muitas imagens paradas, uma depois da outra, tão depressa que vemos movimento. Em geral são 24 por segundo. Um filme junta várias artes: a fotografia, o cenário, o figurino, a música e a atuação.', think: 'O que muda em uma cena de suspense se você tirar a música?', tryIt: 'Desenhe uma bolinha em posições diferentes no canto das folhas de um bloco e passe as páginas depressa.' },
        { name: 'Móbile colorido', bncc: 'EF69AR05', x: 50, y: 45, look: 'Nem toda escultura fica parada. Nos anos 1930, o artista Alexander Calder criou peças penduradas por fios, que se equilibram e se movem com o ar. Elas receberam o nome de móbiles. A cada instante, a obra tem um desenho novo.', think: 'O ar também faz parte de uma obra que se move com o vento?', tryIt: 'Monte um móbile com palitos, linha e formas de papel, e procure o ponto de equilíbrio de cada palito.' },
        { name: 'Refletor de palco', bncc: 'EF69AR14', x: 80, y: 38, look: 'No teatro e na dança, a luz ajuda a contar a história. Uma luz azul e fraca pode sugerir noite ou tristeza. Uma luz amarela e forte pode lembrar o dia. A luz também mostra ao público para onde olhar.', think: 'Como você iluminaria uma cena de medo? E uma de festa?', tryIt: 'Em um lugar escuro, ilumine um objeto com uma lanterna por baixo, por cima e de lado. Anote o que cada luz faz sentir.' },
      ],
    },
    {
      subject: 'EDUCACAO_FISICA', name: 'Campo dos Desafios', masterId: 'MASTER_MOVIMENTO', x: 72, y: 70,
      intro: 'Luta com respeito, trilha com cuidado e dança a dois: qual é o seu desafio de hoje?',
      objects: [
        { name: 'Quimono e tatame', bncc: 'EF89EF16', x: 19, y: 45, look: 'O judô foi criado no Japão por Jigoro Kano, em 1882. O nome quer dizer "caminho suave". Nele se aprende a usar o equilíbrio e a força do outro, a cair sem se machucar e a cumprimentar o adversário. Luta tem regras e respeito; briga não tem.', think: 'Por que os lutadores se cumprimentam antes e depois da luta?', tryIt: 'Compare duas lutas de países diferentes: onde surgiram, que roupa usam e como se vence.' },
        { name: 'Mochila de trilha', bncc: 'EF89EF20', x: 50, y: 60, look: 'Trilha, escalada e canoagem são práticas de aventura na natureza. Antes de sair, é preciso ver a previsão do tempo, avisar aonde vai, levar água e usar o calçado certo. Quem não tem experiência vai com um guia. E o lixo volta na mochila.', think: 'Qual é o risco mais comum em uma trilha, e como evitá-lo?', tryIt: 'Faça a lista do que levaria em uma caminhada de três horas e explique cada item.' },
        { name: 'Vitrola do salão', bncc: 'EF89EF15', x: 82, y: 46, look: 'Forró, samba de gafieira, tango e salsa são danças de salão, feitas em pares. Cada uma tem seu ritmo e sua história. O forró é do Nordeste do Brasil. O tango nasceu na região do Rio da Prata, entre a Argentina e o Uruguai. Qualquer pessoa pode conduzir ou ser conduzida.', think: 'O que um par precisa combinar, mesmo sem falar, para dançar junto?', tryIt: 'Ouça um forró e um tango, bata o ritmo com as mãos e descreva a diferença.' },
      ],
    },
    {
      subject: 'INGLES', name: 'Porto das Línguas', masterId: 'MASTER_LINGUAS', x: 76, y: 27,
      intro: 'O farol aponta para o futuro. What will you do tomorrow?',
      objects: [
        { name: 'Foguete do futuro', bncc: 'EF08LI14', x: 20, y: 34, look: 'Para fazer uma previsão, usamos "will": "People will live on the Moon" (as pessoas vão morar na Lua). Para contar um plano já decidido, é comum usar "going to": "I am going to visit my cousin" (vou visitar meu primo).', think: 'Que diferença existe entre "I will be a doctor" e "I am going to study tonight"?', tryIt: 'Escreva em inglês duas previsões para o mundo em 2050 e um plano seu para esta semana.' },
        { name: 'Girafa e tartaruga', bncc: 'EF08LI15', x: 50, y: 43, look: 'Para comparar, muitos adjetivos curtos ganham -er: "The giraffe is taller than the turtle" (a girafa é mais alta que a tartaruga). Para dizer que algo é o maior de todos, usamos "the" e -est: "the tallest animal". Com palavras longas, usamos "more" e "the most".', think: 'Como você diria em inglês que um livro é mais interessante do que outro?', tryIt: 'Escreva três frases em inglês comparando dois animais, dois lugares ou duas comidas.' },
        { name: 'Bule e xícara', bncc: 'EF08LI19', x: 82, y: 60, look: 'O mesmo gesto pode ter sentidos diferentes. No Japão, fazer barulho ao tomar uma sopa de macarrão é aceito; no Brasil, pode parecer falta de educação. Falar outra língua é também aprender esses costumes. Na dúvida, pergunte com gentileza: "Is it OK if I...?".', think: 'Que costume brasileiro poderia surpreender um visitante?', tryIt: 'Pesquise como as pessoas se cumprimentam em três países e apresente à turma, sem fazer graça de ninguém.' },
      ],
    },
  ],
};
