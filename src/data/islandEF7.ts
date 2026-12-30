import type { Island } from '../engine/Islands';

/** Ilha dos Biomas (7º ano). Mesmas regras da ilha do 6º ano (islandEF6.ts): texto de apoio, a partir da BNCC do ano */
export const ISLAND_EF7: Island = {
  year: 'EF7',
  name: 'Ilha dos Biomas',
  places: [
    {
      subject: 'HISTORIA', name: 'Casa Velha das Eras', masterId: 'MASTER_ERAS', x: 24, y: 45,
      intro: 'A casa ganhou objetos de longe: um navio, uma máquina que sonhava voar e uma montanha em degraus.',
      objects: [
        { name: 'Caravela de madeira', bncc: 'EF07HI06', x: 20, y: 50, look: 'Nos séculos 15 e 16, portugueses e espanhóis cruzaram o Atlântico em navios como a caravela, que conseguia avançar mesmo com vento contrário. No Pacífico, povos da Polinésia já viajavam entre ilhas muito distantes havia séculos, guiados por estrelas, ondas e aves.', think: 'Por que estudar só as viagens dos europeus conta apenas uma parte da história?', tryIt: 'Compare em uma tabela uma viagem pelo Atlântico e uma pelo Pacífico: quem viajava, em que barco e como se orientava.' },
        { name: 'Máquina de voar', bncc: 'EF07HI04', x: 50, y: 50, look: 'No Renascimento, artistas e estudiosos da Europa deram muita atenção ao ser humano, à natureza e à observação. Leonardo da Vinci pintou, estudou o corpo e desenhou máquinas de voar. Muitas ideias da época se apoiaram em saberes gregos, romanos e também do mundo árabe.', think: 'Uma ideia que não funcionou na época pode ter valor? Por quê?', tryIt: 'Observe um animal ou uma planta por cinco minutos e desenhe no caderno, com anotações do que percebeu.' },
        { name: 'Montanha em degraus', bncc: 'EF07HI03', x: 80, y: 55, look: 'Antes da chegada dos europeus, povos dos Andes, como os incas, construíam terraços nas montanhas. Os degraus seguravam a terra e a água e permitiam plantar milho e batata em lugares muito altos. Esse saber foi construído por muitas gerações.', think: 'Que problema da montanha os terraços resolviam?', tryIt: 'Pesquise uma técnica criada por um povo africano antes da chegada dos europeus.' },
      ],
    },
    {
      subject: 'GEOGRAFIA', name: 'Café dos Mapas', masterId: 'MASTER_MAPAS', x: 73, y: 38,
      intro: 'Hoje a conversa das mesas é o Brasil: seus caminhos, suas paisagens e seus povos.',
      objects: [
        { name: 'Trem de carga', bncc: 'EF07GE07', x: 20, y: 55, look: 'Estradas, ferrovias, rios, portos e redes de internet ligam os lugares do Brasil. A maior parte das cargas viaja por rodovias. Onde há mais ligações, é mais fácil vender, estudar e se tratar. Onde há poucas, tudo fica mais demorado e caro.', think: 'O que muda na vida de uma cidade quando chega uma estrada, um porto ou a internet?', tryIt: 'Escolha um alimento da sua casa e tente descobrir que caminho ele fez até chegar aí.' },
        { name: 'Redomas das paisagens', bncc: 'EF07GE11', x: 50, y: 50, look: 'O Brasil tem paisagens muito diferentes. A floresta tropical é quente, úmida e cheia de espécies. A caatinga tem longos períodos de seca, e muitas plantas guardam água ou perdem as folhas. Há ainda o cerrado, os campos do sul, a mata de araucárias e o pantanal.', think: 'Por que a caatinga não é uma terra sem vida, como algumas pessoas pensam?', tryIt: 'Descubra em qual bioma fica a sua cidade e cite uma planta e um animal dele.' },
        { name: 'Canoa e cestos', bncc: 'EF07GE03', x: 83, y: 66, look: 'Povos indígenas, comunidades quilombolas, ribeirinhos e caiçaras têm modos próprios de viver e de cuidar da terra, das águas e das matas. Para eles, o território não é só um terreno: é também memória, trabalho e cultura. A Constituição reconhece direitos sobre terras indígenas e quilombolas.', think: 'O que uma comunidade perde quando precisa sair do lugar onde sempre viveu?', tryIt: 'Pesquise uma comunidade tradicional do seu estado e conte como ela vive hoje.' },
      ],
    },
    {
      subject: 'CIENCIAS', name: 'Jardim dos Elementos', masterId: 'MASTER_NATUREZA', x: 23, y: 64,
      intro: 'Na estufa, a ciência aparece no trabalho, na cozinha e até no fundo da Terra.',
      objects: [
        { name: 'Carrinho de mão', bncc: 'EF07CI01', x: 20, y: 60, look: 'Alavanca, roda, roldana e rampa são máquinas simples. Elas ajudam a fazer um trabalho com menos força. O carrinho de mão junta duas: a roda e a alavanca. A carga fica perto da roda, e quem segura longe dela faz menos força para levantar.', think: 'O que aconteceria com o esforço se os cabos do carrinho fossem bem curtos?', tryIt: 'Encontre três máquinas simples na escola ou em casa e diga em que cada uma ajuda.' },
        { name: 'Panela de cobre', bncc: 'EF07CI03', x: 50, y: 58, look: 'O calor passa do mais quente para o mais frio. No metal ele passa depressa: o metal é um bom condutor. Na madeira passa devagar: ela é isolante. Por isso a panela é de metal e o cabo é de madeira.', think: 'Por que uma colher de metal esquecida na sopa quente esquenta tanto?', tryIt: 'Encoste a mão em um objeto de metal e em um de madeira que estejam na mesma sala, longe do sol. Qual parece mais frio? Explique.' },
        { name: 'Maquete do vulcão', bncc: 'EF07CI15', x: 80, y: 55, look: 'A camada de fora da Terra é dividida em placas que se movem bem devagar. Nas bordas delas acontece a maior parte dos vulcões e dos terremotos fortes. O Brasil fica no interior de uma placa, longe das bordas. Por isso aqui esses fenômenos são raros ou fracos.', think: 'Por que há muitos terremotos no Chile e poucos no Brasil?', tryIt: 'Procure um mapa das placas tectônicas e marque onde estão o Brasil, o Chile e o Japão.' },
      ],
    },
    {
      subject: 'MATEMATICA', name: 'Torre dos Números', masterId: 'MASTER_NUMEROS', x: 28, y: 15,
      intro: 'A torre desceu abaixo do zero. Quem sobe os degraus descobre triângulos e círculos por toda parte.',
      objects: [
        { name: 'Termômetro do frio', bncc: 'EF07MA03', x: 20, y: 55, look: 'Números negativos aparecem quando passamos do zero para baixo, como na temperatura. Uma cidade com −5 °C está mais fria do que outra com −2 °C. Na reta numérica, −5 fica à esquerda de −2, então é menor.', think: 'Fazia −3 °C de manhã e a temperatura subiu 8 graus. Quanto passou a marcar?', tryIt: 'Procure outro lugar em que usamos números negativos e explique o que o zero quer dizer nele.' },
        { name: 'Ponte de triângulos', bncc: 'EF07MA25', x: 50, y: 68, look: 'O triângulo é uma figura rígida: com os três lados firmes, ele não muda de forma. O quadrado feito de palitos entorta com facilidade. Por isso há tantos triângulos em pontes, telhados e torres.', think: 'O que você colocaria em um quadrado de palitos para ele parar de entortar?', tryIt: 'Monte um triângulo e um quadrado com palitos e massinha e empurre um canto de cada um.' },
        { name: 'Roda de bicicleta', bncc: 'EF07MA33', x: 80, y: 55, look: 'Divida o contorno de qualquer círculo pelo diâmetro, que é a medida de um lado ao outro passando pelo centro. O resultado é sempre o mesmo: um pouco mais de 3,14. Esse número se chama pi (π).', think: 'Uma roda tem 60 centímetros de diâmetro. Quanto ela anda, mais ou menos, em uma volta completa?', tryIt: 'Meça com barbante o contorno de três objetos redondos e divida pelo diâmetro de cada um.' },
      ],
    },
    {
      subject: 'PORTUGUES', name: 'Biblioteca dos Ecos', masterId: 'MASTER_PALAVRAS', x: 50, y: 18,
      intro: 'Agora a biblioteca fica no alto da árvore. Aqui as palavras se montam, se costuram e mudam de voz.',
      objects: [
        { name: 'Blocos de palavras', bncc: 'EF07LP03', x: 21, y: 45, look: 'Muitas palavras nascem de outras. De "feliz" vêm "infeliz", com um pedaço antes (prefixo), e "felizmente", com um pedaço depois (sufixo). Conhecer esses pedaços ajuda a entender palavras novas.', think: 'O que o pedaço "des" faz em "desfazer" e "desligar"?', tryIt: 'Escolha a palavra "flor" e escreva o maior número de palavras da mesma família.' },
        { name: 'Rádio e jornal', bncc: 'EF07LP02', x: 50, y: 58, look: 'O mesmo fato muda de jeito em cada meio. No rádio, a notícia é ouvida: as frases são curtas. No jornal, cabem mais detalhes. Na internet, há vídeo, links e comentários. Comparar versões mostra o que cada uma destacou e o que deixou de fora.', think: 'Se duas notícias contam o mesmo fato de formas diferentes, uma delas está errada?', tryIt: 'Procure a mesma notícia em dois lugares e anote uma informação que só um deles trouxe.' },
        { name: 'Linha e agulha', bncc: 'EF07LP12', x: 82, y: 52, look: 'Um texto bem costurado não repete a mesma palavra o tempo todo. Em "Ana achou um gato. Ela deu água ao bichinho", "ela" retoma Ana e "bichinho" retoma o gato. São os pontos que unem uma frase à outra.', think: 'O que acontece quando o leitor não sabe a quem "ele" se refere?', tryIt: 'Pegue um parágrafo seu, ache uma palavra repetida e troque por um pronome ou sinônimo.' },
      ],
    },
    {
      subject: 'ARTE', name: 'Ateliê das Cores', masterId: 'MASTER_ARTES', x: 47, y: 67,
      intro: 'Barro, cordas e passos no ar: o ateliê se encheu de Brasil.',
      objects: [
        { name: 'Pote de barro', bncc: 'EF69AR34', x: 20, y: 52, look: 'Fazer cerâmica é um saber muito antigo, presente em vários povos indígenas do Brasil. As formas e os desenhos mudam de um povo para outro e podem ter significados próprios. Peças assim fazem parte do nosso patrimônio cultural, e muitas continuam sendo feitas hoje.', think: 'Por que um pote usado no dia a dia também pode ser arte?', tryIt: 'Crie uma faixa de desenhos geométricos que conte algo sobre a sua família ou a sua turma.' },
        { name: 'Violão', bncc: 'EF69AR19', x: 50, y: 55, look: 'O violão aparece em muitos estilos: samba, choro, bossa nova, música caipira, rock e outros. Cada estilo tem seu ritmo, seu jeito de tocar e nasceu em um lugar e em uma época.', think: 'O que faz você reconhecer um estilo musical logo nos primeiros segundos?', tryIt: 'Ouça a mesma canção em dois estilos diferentes e anote o que mudou.' },
        { name: 'Sombrinha de frevo', bncc: 'EF69AR09', x: 80, y: 58, look: 'O frevo nasceu em Pernambuco, no Carnaval de rua do Recife. É rápido, cheio de saltos e giros, e a sombrinha colorida virou seu símbolo. A Unesco reconhece o frevo como patrimônio cultural imaterial da humanidade.', think: 'Como uma dança pode contar a história de um lugar?', tryIt: 'Assista a um trecho de frevo e a um de outra dança do Brasil. Compare a velocidade e o uso do espaço.' },
      ],
    },
    {
      subject: 'EDUCACAO_FISICA', name: 'Campo dos Desafios', masterId: 'MASTER_MOVIMENTO', x: 73, y: 74,
      intro: 'Rua, tela e pista: o movimento também muda com o tempo.',
      objects: [
        { name: 'Skate e capacete', bncc: 'EF67EF19', x: 20, y: 62, look: 'Skate, patins e parkour são práticas corporais de aventura urbanas. Todas têm riscos, e aprender a cuidar deles faz parte da prática. Capacete, joelheira, piso em bom estado e começar pelo mais fácil evitam muitos acidentes.', think: 'O que é diferente entre ter coragem e se arriscar sem necessidade?', tryIt: 'Faça uma lista do que você verificaria antes de andar de skate em um lugar novo.' },
        { name: 'Controle de videogame', bncc: 'EF67EF02', x: 50, y: 52, look: 'Os primeiros jogos eletrônicos pediam só alguns botões. Hoje há jogos que usam o corpo inteiro, com câmeras e sensores de movimento. Quando a tecnologia muda, muda também o que o corpo faz para jogar.', think: 'Um jogo que faz você pular e se mexer pode ser considerado exercício? Por quê?', tryIt: 'Invente uma versão sem tela do seu jogo preferido para jogar no pátio.' },
        { name: 'Caixa de som da rua', bncc: 'EF67EF11', x: 80, y: 60, look: 'As danças urbanas ganharam força nas ruas e festas das cidades. O breaking, por exemplo, surgiu em Nova York nos anos 1970, dentro da cultura hip-hop. Ritmo, espaço e gestos se combinam, e cada pessoa cria o seu estilo.', think: 'O que uma dança de rua diz sobre as pessoas que a criaram?', tryIt: 'Crie com colegas uma sequência de quatro movimentos no ritmo de uma música.' },
      ],
    },
    {
      subject: 'INGLES', name: 'Porto das Línguas', masterId: 'MASTER_LINGUAS', x: 85, y: 21,
      intro: 'No farol, os viajantes contam o que já viveram. Listen!',
      objects: [
        { name: 'Álbum do passado', bncc: 'EF07LI15', x: 20, y: 55, look: 'Para contar o que já aconteceu, muitos verbos em inglês ganham -ed: "I visited my grandma" (eu visitei minha avó). Outros mudam de forma: "go" vira "went", como em "We went to the beach" (nós fomos à praia).', think: 'Por que é mais fácil aprender os verbos irregulares aos poucos, dentro de frases?', tryIt: 'Escreva três frases em inglês sobre o seu último fim de semana.' },
        { name: 'Pipa colorida', bncc: 'EF07LI20', x: 50, y: 55, look: 'Usamos "can" para dizer o que sabemos fazer: "I can fly a kite" (eu sei empinar pipa). Para o passado, usamos "could": "I could swim when I was five" (eu sabia nadar quando tinha cinco anos). Depois de "can" e "could", o verbo não muda.', think: 'Como você diria em inglês algo que hoje sabe fazer e antes não sabia?', tryIt: 'Pergunte a três colegas "What can you do?" e anote as respostas.' },
        { name: 'Microfone dos sotaques', bncc: 'EF07LI22', x: 80, y: 55, look: 'Não existe um jeito único de falar inglês. O sotaque da Nigéria, da Índia, da Escócia e dos Estados Unidos é diferente, e algumas palavras também mudam. Isso acontece com todas as línguas, inclusive o português.', think: 'Por que não faz sentido rir do sotaque de alguém?', tryIt: 'Ouça duas pessoas de países diferentes falando inglês e anote uma diferença que percebeu.' },
      ],
    },
  ],
};
