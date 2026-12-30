import type { Island } from '../engine/Islands';

/** Ilha dos Horizontes (9º ano). Mesmas regras da ilha do 6º ano (islandEF6.ts): texto de apoio, a partir da BNCC do ano */
export const ISLAND_EF9: Island = {
  year: 'EF9',
  name: 'Ilha dos Horizontes',
  places: [
    {
      subject: 'HISTORIA', name: 'Casa Velha das Eras', masterId: 'MASTER_ERAS', x: 26, y: 39,
      intro: 'A casa guarda as lutas por direitos. Algumas delas seus avós viram de perto.',
      objects: [
        { name: 'Capacete e marmita', bncc: 'EF09HI06', x: 18, y: 59, look: 'Em 1943, o governo de Getúlio Vargas reuniu as leis do trabalho na CLT, com regras sobre jornada, férias e carteira assinada. Muitos desses direitos já eram pedidos pelos trabalhadores em greves, desde o começo do século 20. Mas quem trabalhava no campo ou em casas de família ficou de fora da maior parte deles por muitos anos.', think: 'Um direito é um presente do governo ou uma conquista de quem lutou por ele?', tryIt: 'Pergunte a um adulto que trabalha quais direitos ele tem e procure saber desde quando um deles existe.' },
        { name: 'Urna de votação', bncc: 'EF09HI22', x: 50, y: 58, look: 'De 1964 a 1985, o Brasil viveu uma ditadura. O povo não escolhia o presidente, jornais e músicas eram censurados, e opositores foram presos, torturados e mortos. Em 1984, multidões foram às ruas pedir eleições diretas. A Constituição de 1988 garantiu o voto direto, e em 1989 o povo voltou a escolher o presidente.', think: 'O que uma pessoa perde quando não pode votar nem dizer o que pensa?', tryIt: 'Converse com alguém que era jovem em 1984 e pergunte o que essa pessoa lembra daquela época.' },
        { name: 'Carta dos direitos', bncc: 'EF09HI16', x: 84, y: 60, look: 'Depois da Segunda Guerra Mundial e do Holocausto, os países da ONU discutiram como impedir que aquilo se repetisse. Em 10 de dezembro de 1948, foi aprovada a Declaração Universal dos Direitos Humanos. São 30 artigos. O primeiro diz que todas as pessoas nascem livres e iguais em dignidade e direitos.', think: 'Se esses direitos valem para todos, por que ainda há tanta gente sem eles?', tryIt: 'Leia três artigos da Declaração e dê um exemplo de cada um na vida da sua cidade.' },
      ],
    },
    {
      subject: 'GEOGRAFIA', name: 'Café dos Mapas', masterId: 'MASTER_MAPAS', x: 74, y: 46,
      intro: 'No balcão do café, o mundo inteiro cabe em uma conversa.',
      objects: [
        { name: 'Navio de contêineres', bncc: 'EF09GE05', x: 20, y: 57, look: 'A maior parte das mercadorias do comércio mundial viaja de navio, em caixas de aço de tamanho padrão: os contêineres. Um celular pode ser projetado em um país, ter peças feitas em vários outros e ser montado em mais um. Essa ligação entre lugares distantes faz parte da globalização.', think: 'Quem ganha mais em um produto feito em vários países: quem projeta, quem monta ou quem vende?', tryIt: 'Olhe a etiqueta de cinco objetos da sua casa, anote onde foram feitos e marque os países em um mapa.' },
        { name: 'Casas do mundo', bncc: 'EF09GE04', x: 55, y: 51, look: 'Na Mongólia, famílias que se mudam com os rebanhos vivem em iurtas, tendas redondas que se montam e desmontam. Nos Alpes, na Europa, telhados bem inclinados ajudam a neve a escorregar. No sudeste da Ásia, casas sobre estacas protegem das cheias. Cada moradia responde ao lugar e ao modo de viver.', think: 'O que a sua casa conta sobre o clima e os costumes do lugar onde você mora?', tryIt: 'Desenhe uma casa para um lugar muito frio, muito quente ou que alaga, e explique suas escolhas.' },
        { name: 'Sacos de grãos', bncc: 'EF09GE13', x: 83, y: 72, look: 'O mundo produz comida suficiente para todos, mas centenas de milhões de pessoas passam fome. O problema está em quem consegue comprar, plantar e transportar o alimento. Guerras e secas pioram a situação. Além disso, parte da comida se perde no caminho ou vai para o lixo.', think: 'Por que pode haver fome até em um país que exporta muitos alimentos?', tryIt: 'Durante três dias, anote a comida que vai para o lixo na sua casa e proponha um jeito de diminuir.' },
      ],
    },
    {
      subject: 'CIENCIAS', name: 'Jardim dos Elementos', masterId: 'MASTER_NATUREZA', x: 26, y: 61,
      intro: 'Do grão de ervilha às estrelas: aqui se estuda o muito pequeno e o muito grande.',
      objects: [
        { name: 'Gelo e chaleira', bncc: 'EF09CI01', x: 20, y: 60, look: 'Gelo, água líquida e vapor são feitos das mesmas partículas. No gelo, elas ficam presas em posições organizadas e só vibram. Na água líquida, deslizam umas pelas outras. No vapor, ficam muito afastadas e se movem livres. O calor muda o movimento e a distância delas, não o tipo de partícula.', think: 'Por que uma poça seca em um dia de sol, se a água nem chegou a ferver?', tryIt: 'Ponha um cubo de gelo em um prato, marque o tempo que ele leva para derreter e repita em um lugar mais quente.' },
        { name: 'Ervilhas de Mendel', bncc: 'EF09CI09', x: 51, y: 55, look: 'No século 19, o monge Gregor Mendel cruzou milhares de pés de ervilha. Ao cruzar plantas puras de semente amarela com plantas puras de semente verde, só nasceram amarelas. Na geração seguinte, o verde voltou: cerca de uma verde para cada três amarelas. A característica estava escondida, não perdida.', think: 'Como um filho pode ter uma característica dos avós que os pais não mostram?', tryIt: 'Faça o quadro do cruzamento Vv com Vv e conte quantas combinações dão semente verde (vv).' },
        { name: 'Telescópio', bncc: 'EF09CI14', x: 79, y: 35, look: 'O Sistema Solar tem oito planetas. Os quatro mais próximos do Sol são rochosos; os quatro mais distantes são gigantes. O Sol é só uma entre os bilhões de estrelas da nossa galáxia, a Via Láctea. E existem bilhões de outras galáxias. A luz do Sol leva cerca de oito minutos para chegar até nós.', think: 'Se a luz demora para chegar, vemos as estrelas como são hoje ou como eram no passado?', tryIt: 'Observe o céu em uma noite limpa, longe das luzes, e desenhe o que vê. Nunca aponte um telescópio para o Sol.' },
      ],
    },
    {
      subject: 'MATEMATICA', name: 'Torre dos Números', masterId: 'MASTER_NUMEROS', x: 50, y: 23,
      intro: 'O observatório pede precisão: aqui se mede o que a mão não alcança.',
      objects: [
        { name: 'Escada na parede', bncc: 'EF09MA14', x: 21, y: 57, look: 'Uma escada encostada na parede forma um triângulo retângulo com o chão. Pelo teorema de Pitágoras, o quadrado da escada é igual à soma dos quadrados dos outros dois lados. Se a escada tem 2,5 m e o pé dela está a 1,5 m da parede, ela alcança 2 m de altura: 1,5² + 2² = 2,5².', think: 'A que altura chega uma escada de 5 m com o pé a 3 m da parede?', tryIt: 'Meça a largura e a altura de uma porta, calcule a diagonal e confira com a fita métrica.' },
        { name: 'Lata cilíndrica', bncc: 'EF09MA19', x: 50, y: 55, look: 'Para achar o volume de um cilindro, calcule a área do círculo da base e multiplique pela altura. Uma lata com 5 cm de raio e 10 cm de altura tem, usando 3,14 para o pi, 3,14 × 25 × 10 = 785 centímetros cúbicos. É pouco mais de três quartos de um litro.', think: 'O que aumenta mais o volume da lata: dobrar a altura ou dobrar o raio?', tryIt: 'Meça uma lata da cozinha, calcule o volume e compare com o que está escrito no rótulo.' },
        { name: 'Blocos empilhados', bncc: 'EF09MA17', x: 79, y: 54, look: 'O mesmo objeto parece diferente conforme o lado de onde se olha. Engenheiros e arquitetos desenham a vista de frente, a de lado e a de cima. Juntas, elas mostram a forma do objeto sem precisar construí-lo. Às vezes, uma vista só esconde partes importantes.', think: 'Que objeto parece um círculo visto de cima e um retângulo visto de lado?', tryIt: 'Empilhe seis caixinhas, desenhe as três vistas e peça a um colega que monte a pilha só pelos desenhos.' },
      ],
    },
    {
      subject: 'PORTUGUES', name: 'Biblioteca dos Ecos', masterId: 'MASTER_PALAVRAS', x: 50, y: 51,
      intro: 'Uma vírgula muda tudo. Um bom argumento também.',
      objects: [
        { name: 'Púlpito do debate', bncc: 'EF09LP03', x: 19, y: 51, look: 'Em um artigo de opinião, dizer "eu acho" não basta. É preciso sustentar a ideia com dados, exemplos ou a fala de quem estuda o assunto. Um bom texto também mostra o que pensa o outro lado e responde com respeito. Criticar a ideia é argumentar; atacar a pessoa, não.', think: 'Você já mudou de opinião por causa de um bom argumento? Qual foi?', tryIt: 'Escolha uma regra da escola e escreva um argumento a favor, um contra e a sua conclusão.' },
        { name: 'Quadro da vírgula', bncc: 'EF09LP09', x: 50, y: 43, look: 'Compare: "Os alunos que estudaram passaram" e "Os alunos, que estudaram, passaram". Na primeira frase, só passaram os que estudaram. Na segunda, todos estudaram e todos passaram. As palavras são as mesmas; as vírgulas mudam de quem se fala.', think: 'Qual é a diferença entre "meu irmão que mora longe" e "meu irmão, que mora longe,"?', tryIt: 'Crie um par de frases em que as vírgulas mudem o sentido e desafie um colega a explicar.' },
        { name: 'Pizza e mouse', bncc: 'EF09LP12', x: 81, y: 63, look: 'Algumas palavras vêm de outras línguas e ficam como eram: "pizza", do italiano, e "mouse", do inglês. Outras mudam para o nosso jeito de escrever: "football" virou "futebol". Em Portugal, o mouse do computador é chamado de "rato". Usar ou não um estrangeirismo depende da situação.', think: 'Quando uma palavra estrangeira ajuda, e quando ela só complica?', tryIt: 'Ache cinco estrangeirismos em placas ou propagandas e veja se cada um tem uma palavra em português.' },
      ],
    },
    {
      subject: 'ARTE', name: 'Ateliê das Cores', masterId: 'MASTER_ARTES', x: 43, y: 76,
      intro: 'A arte vai para a rua, para a tela e para o palco. Onde está a sua?',
      objects: [
        { name: 'Latas de spray', bncc: 'EF69AR31', x: 20, y: 57, look: 'O grafite nasceu nas ruas e hoje está também em museus. Muitos murais falam da vida do bairro, de direitos e da memória das pessoas. No Brasil, artistas como Os Gêmeos ficaram conhecidos no mundo todo. Para pintar um muro, é preciso ter a autorização do dono ou da cidade.', think: 'O que muda quando uma obra está na rua, e não dentro de um museu?', tryIt: 'Desenhe no papel um mural para a sua escola e escreva em duas frases a mensagem dele.' },
        { name: 'Fone e teclado', bncc: 'EF69AR35', x: 50, y: 48, look: 'Hoje é possível gravar e misturar sons em um computador ou celular. Um músico pode tocar uma parte de cada vez e juntar tudo depois. Também dá para usar um trecho de outra música, desde que haja autorização e que o autor receba o crédito.', think: 'Uma música feita só no computador vale menos do que uma tocada ao vivo?', tryIt: 'Grave três sons da sua casa com o celular e crie um ritmo com eles. Peça licença antes de gravar a voz de alguém.' },
        { name: 'Cadeira da direção', bncc: 'EF69AR28', x: 81, y: 52, look: 'Quem vai ao teatro vê os atores, mas uma peça depende de muita gente. Há quem escreve, quem dirige, quem cuida da luz, do som, do cenário e da roupa. A direção ajuda todos a contar a mesma história. Se uma parte falha, o grupo inteiro precisa resolver.', think: 'Em uma peça, que função você escolheria, e por quê?', tryIt: 'Em grupo, criem uma cena de um minuto. Repitam trocando as funções e contem o que mudou.' },
      ],
    },
    {
      subject: 'EDUCACAO_FISICA', name: 'Campo dos Desafios', masterId: 'MASTER_MOVIMENTO', x: 72, y: 69,
      intro: 'Aqui, vencer é cuidar do corpo, do time e das regras.',
      objects: [
        { name: 'Bola e rede de vôlei', bncc: 'EF89EF04', x: 24, y: 63, look: 'O vôlei foi criado em 1895, nos Estados Unidos, por William Morgan. Ele é um esporte de rede: cada equipe fica no seu lado, e o objetivo é fazer a bola cair na quadra do adversário. É diferente do futebol e do basquete, em que os times disputam o mesmo espaço.', think: 'Que outros esportes têm a mesma lógica do vôlei?', tryIt: 'Liste oito esportes e separe: os de rede ou parede, os de invasão, os de campo e taco e os de combate.' },
        { name: 'Halter e colchonete', bncc: 'EF89EF11', x: 50, y: 72, look: 'Há exercícios que trabalham força e fôlego, como a musculação e a corrida. Outros cuidam da postura, da respiração e da atenção ao corpo, como a ioga e o alongamento. Os dois tipos fazem bem. Exagerar ou usar remédio para ganhar músculo pode causar danos sérios à saúde.', think: 'De onde vem a ideia de que existe um corpo perfeito?', tryIt: 'Anote por uma semana quanto tempo você se mexe e como se sente depois. Não compare com ninguém.' },
        { name: 'Troféu', bncc: 'EF89EF05', x: 80, y: 46, look: 'Um troféu só tem valor quando a disputa é justa. O doping, que é o uso de substâncias proibidas para render mais, engana os adversários e prejudica a saúde do atleta. Quem é flagrado pode perder medalhas e ficar anos sem competir. Violência e venda de resultados também mancham o esporte.', think: 'A pressão para vencer explica o doping? E justifica?', tryIt: 'Compare como dois jornais contam a mesma derrota de um time e veja que palavras cada um escolheu.' },
      ],
    },
    {
      subject: 'INGLES', name: 'Porto das Línguas', masterId: 'MASTER_LINGUAS', x: 80, y: 29,
      intro: 'If you speak, the world answers. Do farol, dá para ver bem longe.',
      objects: [
        { name: 'Nuvem de chuva', bncc: 'EF09LI15', x: 19, y: 42, look: 'Com "if", falamos de condições. Se é algo que pode mesmo acontecer: "If it rains, I will stay at home" (se chover, vou ficar em casa). Se é só imaginação: "If I were a bird, I would fly to Japan" (se eu fosse um pássaro, voaria até o Japão).', think: 'Por que a segunda frase usa "would", e não "will"?', tryIt: 'Complete em inglês: "If I have free time this weekend, I will..." e "If I were the principal, I would...".' },
        { name: 'Boia do porto', bncc: 'EF09LI16', x: 49, y: 57, look: 'Para dizer que algo é obrigatório, usamos "must" ou "have to": "You must wear a life jacket" (você tem de usar colete salva-vidas). Para dar um conselho, usamos "should": "You should drink water" (você deveria beber água). Para uma possibilidade, "may" ou "might": "It might rain" (pode ser que chova).', think: 'Que diferença faz dizer "you must rest" ou "you should rest" a um amigo?', tryIt: 'Escreva em inglês duas regras e dois conselhos para quem chega novo à sua escola.' },
        { name: 'Satélite', bncc: 'EF09LI18', x: 82, y: 52, look: 'Cientistas de países diferentes costumam publicar suas descobertas em inglês, para que mais colegas possam ler. Por isso, palavras como "software" e "laser" correram o mundo. Isso ajuda a ciência a circular, mas também dificulta a vida de quem não teve chance de aprender a língua.', think: 'Seria melhor a ciência ter uma língua só ou várias?', tryIt: 'Procure uma notícia de ciência em inglês, leia o título e a legenda da foto e conte em português o que entendeu.' },
      ],
    },
  ],
};
