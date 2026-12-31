import type { Island } from '../engine/Islands';

/**
 * Ilha das Águas (5º ano). Mesmas regras da ilha do 6º ano (islandEF6.ts), com textos mais curtos.
 * Sem o Porto das Línguas: na BNCC, a Língua Inglesa começa no 6º ano.
 */
export const ISLAND_EF5: Island = {
  year: 'EF5',
  name: 'Ilha das Águas',
  places: [
    {
      subject: 'HISTORIA', name: 'Casa Velha das Eras', masterId: 'MASTER_ERAS', x: 29, y: 40,
      intro: 'A casa range, mas não assusta ninguém. Ela só quer contar histórias antigas.',
      objects: [
        { name: 'Relógio de água', bncc: 'EF05HI08', x: 21, y: 70, look: 'Há mais de 3 mil anos, os egípcios já mediam o tempo com água. Ela pingava de um pote para outro, bem devagar, e o nível mostrava quanto tempo tinha passado. Muitos povos indígenas observam as estrelas, as chuvas e as cheias dos rios para saber a época de plantar e de pescar.', think: 'Como você saberia que horas são sem relógio e sem celular?', tryIt: 'Com a ajuda de um adulto, faça um furinho em um copo de plástico, ponha água e conte quanto tempo ele leva para esvaziar.' },
        { name: 'Aldeia na beira do rio', bncc: 'EF05HI01', x: 51, y: 58, look: 'Muitos povos antigos foram morar perto dos rios. No Egito, as cheias do rio Nilo deixavam a terra boa para plantar. Com comida garantida, as aldeias cresceram e viraram cidades. O rio também servia de caminho para os barcos.', think: 'O que falta em um lugar que fica longe da água?', tryIt: 'Descubra o nome do rio mais perto da sua escola e pergunte a uma pessoa mais velha como ele era antes.' },
        { name: 'Telefone de disco', bncc: 'EF05HI06', x: 85, y: 58, look: 'Antes do celular, o telefone ficava preso por um fio na parede ou na mesa. Para ligar, a pessoa girava um disco, número por número. Antes dele, as notícias iam por carta e podiam levar semanas. Hoje uma mensagem chega em segundos.', think: 'O que era melhor no tempo das cartas? E o que era pior?', tryIt: 'Escreva uma carta de verdade, em papel, para alguém da sua família.' },
      ],
    },
    {
      subject: 'GEOGRAFIA', name: 'Café dos Mapas', masterId: 'MASTER_MAPAS', x: 75, y: 41,
      intro: 'Um chocolate quente e muitos mapas. Para onde o rio leva a gente?',
      objects: [
        { name: 'Dois aquários', bncc: 'EF05GE10', x: 19, y: 63, look: 'Em um rio limpo vivem peixes e plantas. Quando ele recebe esgoto, lixo ou restos de fábricas, a água fica escura, com mau cheiro, e muitos bichos morrem. O que é jogado no rio pode chegar até o mar. Tratar o esgoto ajuda o rio a se recuperar.', think: 'Para onde vai a água que sai da pia da sua casa?', tryIt: 'Olhe um rio, córrego ou valeta perto de você, com um adulto, e anote: cor, cheiro, lixo e bichos.' },
        { name: 'Roda-d\'água', bncc: 'EF05GE07', x: 50, y: 55, look: 'A água que corre empurra a roda, e a roda faz uma máquina funcionar. Assim se moem os grãos para fazer farinha há muito tempo. Hoje, nas usinas, a água dos rios gira turbinas enormes e gera energia elétrica para as cidades.', think: 'O que deixaria de funcionar na sua casa sem energia elétrica?', tryIt: 'Faça uma rodinha com um copo de papel e um palito e gire com um fio de água da torneira. Use pouca água!' },
        { name: 'Carroça e caminhão', bncc: 'EF05GE06', x: 82, y: 62, look: 'Antigamente, as cargas viajavam em carroças, no lombo de animais e em barcos. Uma viagem podia durar muitos dias. Com o trem, o caminhão e o avião, tudo ficou mais rápido. Mas os motores também poluem o ar.', think: 'Qual é o melhor jeito de ir para a escola: a pé, de bicicleta, de ônibus ou de carro? Por quê?', tryIt: 'Pergunte a três pessoas como elas iam para a escola e compare com o jeito que você vai.' },
      ],
    },
    {
      subject: 'CIENCIAS', name: 'Jardim dos Elementos', masterId: 'MASTER_NATUREZA', x: 27, y: 61,
      intro: 'Neste jardim, cada gota conta. Entre sem pisar nas mudinhas!',
      objects: [
        { name: 'Filtro de barro', bncc: 'EF05CI04', x: 22, y: 55, look: 'De cada 100 litros de água do planeta, menos de 3 são de água doce, e boa parte dela está congelada. Por isso não podemos desperdiçar. No filtro de barro, a água passa por uma vela cheia de furinhos bem pequenos, que seguram a sujeira.', think: 'Em que momento do dia você gasta mais água?', tryIt: 'Conte quantos minutos dura o seu banho hoje e tente gastar dois minutos a menos amanhã.' },
        { name: 'Duas caixas de terra', bncc: 'EF05CI03', x: 48, y: 62, look: 'Em uma caixa há grama; na outra, só terra. Quando chove, as raízes seguram o solo, e a água entra na terra aos poucos. Sem plantas, a chuva arrasta a terra, que pode ir parar dentro do rio. Por isso as matas na beira dos rios são tão importantes.', think: 'O que acontece com um morro depois que tiram todas as árvores?', tryIt: 'Regue um vaso com planta e outro só com terra. Compare a cor da água que sai por baixo.' },
        { name: 'Prato colorido', bncc: 'EF05CI08', x: 81, y: 68, look: 'O corpo precisa de alimentos variados. O arroz e o pão dão energia. O feijão, o ovo e a carne ajudam a crescer. As frutas e as verduras têm vitaminas e fibras. Um prato com muitas cores costuma ter um pouco de cada coisa.', think: 'Que cor está faltando no seu prato de hoje?', tryIt: 'Monte o cardápio de um dia inteiro, com comidas que existem na sua casa ou na merenda da escola.' },
      ],
    },
    {
      subject: 'MATEMATICA', name: 'Torre dos Números', masterId: 'MASTER_NUMEROS', x: 50, y: 23,
      intro: 'A torre de cristal só abre para quem gosta de descobrir. Vamos contar?',
      objects: [
        { name: 'Jarra e copos', bncc: 'EF05MA19', x: 18, y: 62, look: 'Medimos a água em litros (L) e em mililitros (mL). Um litro tem 1.000 mililitros. Se um copo tem 250 mL, com quatro copos enchemos uma garrafa de 1 litro, porque 4 × 250 = 1.000.', think: 'Quantos copos de 200 mL cabem em uma jarra de 2 litros?', tryIt: 'Procure cinco embalagens em casa, leia quanto cabe em cada uma e ponha em ordem, da menor para a maior.' },
        { name: 'Bloco de cubinhos', bncc: 'EF05MA21', x: 50, y: 60, look: 'Volume é o espaço que uma coisa ocupa. Dá para medir com cubinhos iguais. Olhe a frente do bloco: são 3 andares com 4 cubinhos em cada um, ou seja, 12 cubinhos. Se atrás houver mais uma parte igual, serão 2 × 12 = 24 cubinhos.', think: 'Quantos cubinhos há em uma caixa com 4 fileiras de 5 cubinhos e 2 andares?', tryIt: 'Empilhe 12 cubinhos ou caixinhas iguais de três jeitos diferentes. O volume mudou?' },
        { name: 'Roleta colorida', bncc: 'EF05MA23', x: 81, y: 55, look: 'Imagine uma roleta dividida em 4 partes iguais: uma azul, uma verde, uma amarela e uma vermelha. Todas têm a mesma chance de sair. A chance de cair no azul é 1 em 4, que é o mesmo que um quarto ou 25%.', think: 'Se duas das quatro partes fossem azuis, qual seria a chance de cair no azul?', tryIt: 'Ponha 4 papéis de cores diferentes em um saco. Tire um sem olhar, anote e devolva. Repita 20 vezes.' },
      ],
    },
    {
      subject: 'PORTUGUES', name: 'Biblioteca dos Ecos', masterId: 'MASTER_PALAVRAS', x: 50, y: 53,
      intro: 'Fale baixinho e escute: aqui as palavras gostam de brincar.',
      objects: [
        { name: 'Manga e manga', bncc: 'EF05LP02', x: 18, y: 61, look: 'Manga é uma fruta. Manga também é a parte da camisa que cobre o braço. É a mesma palavra, com dois sentidos! Para saber qual é, olhamos o resto da frase: "Comi uma manga doce" ou "Sujei a manga da blusa".', think: 'Quantos sentidos você conhece para a palavra "banco"?', tryIt: 'Escolha uma palavra com dois sentidos, faça um desenho para cada um e peça a um colega que adivinhe.' },
        { name: 'Jogo de tabuleiro', bncc: 'EF05LP09', x: 51, y: 66, look: 'Todo jogo tem regras escritas. Elas dizem quantas pessoas jogam, o que cada uma faz e quem ganha. Por isso usam palavras que orientam, como "jogue", "ande" e "volte". Se a regra é confusa, a brincadeira vira discussão.', think: 'O que acontece em um jogo quando cada um entende a regra de um jeito?', tryIt: 'Invente um jogo simples, escreva as regras em cinco passos e veja se a sua família consegue jogar só lendo.' },
        { name: 'Balões de fala', bncc: 'EF15LP14', x: 82, y: 48, look: 'Nas histórias em quadrinhos, o balão mostra quem está falando. Balão com bolinhas é pensamento. Balão com pontas costuma ser grito. E palavras como "splash!" e "toc-toc" imitam os sons. Imagem e texto contam a história juntos.', think: 'Dá para contar uma história em quadrinhos sem nenhuma palavra?', tryIt: 'Desenhe uma tirinha de três quadros sobre uma gota de água. Use um balão de fala e um som.' },
      ],
    },
    {
      subject: 'ARTE', name: 'Ateliê das Cores', masterId: 'MASTER_ARTES', x: 44, y: 76,
      intro: 'Pode sujar as mãos! No ateliê, papel vira barco e semente vira chuva.',
      objects: [
        { name: 'Barcos de papel', bncc: 'EF15AR04', x: 22, y: 54, look: 'Com uma folha e algumas dobras, surge um barco. A arte de dobrar papel é muito praticada no Japão, onde se chama origami. Não precisa de cola nem de tesoura. Cada dobra tem de ser feita com calma e no lugar certo.', think: 'Que outras formas de arte dá para fazer usando só papel?', tryIt: 'Dobre um barco com papel já usado e veja quanto tempo ele flutua em uma bacia.' },
        { name: 'Pau de chuva', bncc: 'EF15AR15', x: 51, y: 48, look: 'O pau de chuva é um tubo com sementes ou pedrinhas dentro. Quando viramos o tubo, elas caem aos poucos e fazem um som parecido com o da chuva. Ele é tocado por povos indígenas das Américas e também por músicos de hoje.', think: 'Que sons da natureza você consegue fazer só com o corpo?', tryIt: 'Feche um lado de um rolo de papelão com fita, ponha um pouco de arroz, feche o outro lado e escute a sua chuva.' },
        { name: 'Teatro de fantoches', bncc: 'EF15AR21', x: 78, y: 54, look: 'No teatro de fantoches, a mão da gente vira personagem. O artista fica escondido e muda a voz para cada boneco. No Nordeste do Brasil existe o mamulengo, um teatro de bonecos cheio de humor. Ele é patrimônio cultural do nosso país.', think: 'Como mostrar que um boneco está triste, se o rosto dele não muda?', tryIt: 'Faça um fantoche com uma meia velha e apresente uma cena de um minuto para a sua família.' },
      ],
    },
    {
      subject: 'EDUCACAO_FISICA', name: 'Campo dos Desafios', masterId: 'MASTER_MOVIMENTO', x: 70, y: 72,
      intro: 'Tênis amarrado e garrafinha cheia? No campo, todo mundo joga.',
      objects: [
        { name: 'Peteca', bncc: 'EF35EF01', x: 21, y: 43, look: 'A peteca é uma brincadeira que veio dos povos indígenas do Brasil. O nome vem do tupi e tem a ver com bater com a mão. No começo, ela era feita com palha e penas. A ideia é não deixar a peteca cair no chão.', think: 'Por que é importante saber quem criou uma brincadeira?', tryIt: 'Faça uma peteca com folhas de jornal e jogue com a família. Quantas batidas vocês conseguem sem deixar cair?' },
        { name: 'Raquetes e bolinha', bncc: 'EF35EF05', x: 51, y: 68, look: 'No tênis de mesa, cada jogador fica de um lado da rede. O objetivo é mandar a bolinha para o outro lado, de um jeito que o adversário não consiga devolver. O tênis, o vôlei e a peteca também podem ser jogados com rede no meio.', think: 'O que ajuda mais nesse jogo: força ou atenção?', tryIt: 'Com um livro fino como raquete e uma bolinha de papel, conte quantas vezes você rebate sem errar.' },
        { name: 'Fita de ginástica', bncc: 'EF35EF07', x: 79, y: 48, look: 'Na ginástica, o corpo gira, salta e se equilibra. Alguns grupos usam fitas, bolas e arcos e fazem os movimentos juntos, com música. Meninos e meninas podem participar. Cada pessoa tem o seu limite, e treinar com cuidado evita machucados.', think: 'O que é mais difícil: fazer sozinho ou fazer igual ao grupo?', tryIt: 'Com dois colegas, crie uma apresentação de 30 segundos com um giro, um equilíbrio e um salto.' },
      ],
    },
  ],
};
