import type { Island } from '../engine/Islands';

/**
 * Ilha das Origens (6º ano). Cada objeto parte de uma habilidade da BNCC do ano. O texto é apoio: quem ensina,
 * aprofunda e avalia é o professor. Posições em porcentagem da imagem (public/ilhas).
 */
export const ISLAND_EF6: Island = {
  year: 'EF6',
  name: 'Ilha das Origens',
  places: [
    {
      subject: 'HISTORIA', name: 'Casa Velha das Eras', masterId: 'MASTER_ERAS', x: 26, y: 49,
      intro: 'O chão range e cada objeto guarda uma história. Aqui se descobre como sabemos o que aconteceu antes de nós.',
      objects: [
        { name: 'Ampulheta gigante', bncc: 'EF06HI01', x: 22, y: 50, look: 'Horas e anos servem para medir o tempo. Para estudar a História, também dividimos o tempo em períodos. Essas divisões foram criadas por pessoas, e povos diferentes contam o tempo de jeitos diferentes.', think: 'O que mudou na sua cidade desde que seus avós eram crianças? E o que continua igual?', tryIt: 'Desenhe no caderno uma linha do tempo com cinco momentos da sua vida.' },
        { name: 'Baú das fontes', bncc: 'EF06HI02', x: 51, y: 68, look: 'Cartas, potes, roupas, fotos e relatos contados em voz alta são fontes históricas: pistas deixadas por quem viveu antes. O historiador compara várias pistas, porque nenhuma conta tudo sozinha.', think: 'Se alguém abrisse sua mochila daqui a cem anos, o que descobriria sobre você? O que não daria para saber?', tryIt: 'Escolha um objeto antigo de casa e pergunte a alguém da família de onde ele veio.' },
        { name: 'Maquete do templo grego', bncc: 'EF06HI10', x: 80, y: 52, look: 'A Grécia Antiga não era um país único. Era formada por várias cidades independentes, chamadas pólis, cada uma com suas regras. Em Atenas surgiu uma forma de democracia, mas mulheres, estrangeiros e pessoas escravizadas não votavam.', think: 'Quem podia decidir em Atenas? Isso é parecido com a democracia de hoje?', tryIt: 'Faça duas colunas: quem participava das decisões em Atenas e quem ficava de fora.' },
      ],
    },
    {
      subject: 'GEOGRAFIA', name: 'Café dos Mapas', masterId: 'MASTER_MAPAS', x: 40, y: 31,
      intro: 'Viajantes param aqui para um chocolate quente e contam por onde passaram. Nas mesas, mapas do mundo inteiro.',
      objects: [
        { name: 'Globo antigo', bncc: 'EF06GE03', x: 19, y: 52, look: 'A Terra gira em torno de si mesma em cerca de 24 horas: é a rotação, que faz o dia e a noite. Ela também dá a volta no Sol em cerca de 365 dias: é a translação. Como o eixo da Terra é inclinado, a luz do Sol chega de forma diferente ao longo do ano, e temos as estações.', think: 'Por que é noite no Japão quando é dia no Brasil?', tryIt: 'Com uma lanterna e uma bola, mostre a alguém como o dia vira noite.' },
        { name: 'Mesa do mapa', bncc: 'EF06GE08', x: 49, y: 69, look: 'Um mapa é menor que o lugar de verdade. A escala diz quanto. Na escala 1:100.000, cada 1 centímetro do mapa vale 100.000 centímetros no terreno, ou seja, 1 quilômetro.', think: 'Nessa escala, dois lugares separados por 5 centímetros no mapa estão a que distância?', tryIt: 'Meça sua sala com passos e desenhe a planta dela no caderno, escolhendo uma escala.' },
        { name: 'Pote do ciclo da água', bncc: 'EF06GE04', x: 82, y: 58, look: 'A água evapora, forma nuvens, cai como chuva e volta para rios, solo e mar. Na área rural, com plantas e terra, boa parte da chuva entra no solo. Na cidade, com asfalto e concreto, a água escorre mais depressa.', think: 'Por que algumas ruas alagam quando chove forte?', tryIt: 'Observe para onde vai a água da chuva perto da sua casa ou da escola.' },
      ],
    },
    {
      subject: 'CIENCIAS', name: 'Jardim dos Elementos', masterId: 'MASTER_NATUREZA', x: 65, y: 55,
      intro: 'Uma estufa cheia de plantas, vidros e perguntas. Observar com calma já é fazer ciência.',
      objects: [
        { name: 'Jarro de água e óleo', bncc: 'EF06CI01', x: 22, y: 58, look: 'Água e óleo juntos formam uma mistura heterogênea: dá para ver as duas partes. Já um pouco de sal bem dissolvido na água forma uma mistura homogênea: ela parece uma coisa só.', think: 'Água com areia é homogênea ou heterogênea? Como você percebeu?', tryIt: 'Liste cinco misturas da cozinha e classifique cada uma.' },
        { name: 'Microscópio de latão', bncc: 'EF06CI05', x: 49, y: 60, look: 'Todos os seres vivos são formados por células. Alguns têm uma só, como as bactérias. Outros, como nós e as plantas, têm muitas, de tipos diferentes. A maioria é pequena demais para ver a olho nu.', think: 'O que uma planta, um cachorro e você têm em comum?', tryIt: 'Desenhe uma célula e marque a membrana, o citoplasma e o material genético.' },
        { name: 'Pedra do fóssil', bncc: 'EF06CI12', x: 77, y: 51, look: 'Fósseis são restos ou marcas de seres vivos preservados por muito tempo. Eles aparecem principalmente em rochas sedimentares, formadas por camadas de areia, lama e outros materiais que se acumulam e endurecem.', think: 'Numa sequência de camadas que não foi remexida, qual costuma ser a mais antiga: a de cima ou a de baixo?', tryIt: 'Aperte uma folha ou concha em massinha e veja a marca que fica.' },
      ],
    },
    {
      subject: 'MATEMATICA', name: 'Torre dos Números', masterId: 'MASTER_NUMEROS', x: 56, y: 22,
      intro: 'Cada andar da torre esconde um enigma. Todos cabem em passos pequenos.',
      objects: [
        { name: 'Torta das frações', bncc: 'EF06MA07', x: 20, y: 58, look: 'Uma torta dividida em 8 fatias iguais: cada fatia é 1/8. Quem come 4 fatias come 4/8, que é o mesmo que 1/2. Frações diferentes que valem a mesma quantidade são equivalentes.', think: 'O que é maior: 3/8 ou 1/2 da torta? Como você explicaria com um desenho?', tryIt: 'Dobre uma folha ao meio três vezes e descubra em quantas partes ela ficou.' },
        { name: 'Balança da igualdade', bncc: 'EF06MA14', x: 50, y: 62, look: 'Quando os dois pratos têm o mesmo peso, a balança fica em equilíbrio. Se você tirar ou colocar a mesma quantidade nos dois lados, ela continua equilibrada. A igualdade na Matemática funciona do mesmo jeito.', think: 'Se uma caixa mais 3 cubos pesa o mesmo que 10 cubos, quantos cubos pesa a caixa?', tryIt: 'Invente um enigma de balança e desafie alguém da sua turma.' },
        { name: 'Sólidos de madeira', bncc: 'EF06MA17', x: 80, y: 72, look: 'Os sólidos têm faces, arestas e vértices. O cubo tem 6 faces, 12 arestas e 8 vértices. Uma pirâmide de base quadrada tem 5 faces, 8 arestas e 5 vértices.', think: 'O que acontece com o número de vértices da pirâmide se a base virar um triângulo?', tryIt: 'Ache em casa uma caixa e conte as faces, as arestas e os vértices.' },
      ],
    },
    {
      subject: 'PORTUGUES', name: 'Biblioteca dos Ecos', masterId: 'MASTER_PALAVRAS', x: 69, y: 34,
      intro: 'As palavras ditas aqui voltam em eco, e cada uma muda de força conforme é usada.',
      objects: [
        { name: 'Máquina de escrever', bncc: 'EF06LP02', x: 20, y: 60, look: 'A notícia conta um fato: o que houve, com quem, onde e quando. Outros textos do jornal partem dela. A reportagem aprofunda o assunto, a entrevista traz a fala de alguém e a carta do leitor mostra uma opinião.', think: 'Como você sabe se um texto está contando um fato ou dando uma opinião?', tryIt: 'Escreva uma notícia de cinco linhas sobre algo que aconteceu na escola.' },
        { name: 'Megafone dos verbos', bncc: 'EF06LP05', x: 50, y: 44, look: 'O modo do verbo muda a intenção. "Você estuda" afirma. "Talvez você estude" mostra dúvida. "Estude!" pede, aconselha ou ordena.', think: 'Que modo aparece mais em receitas e regras de jogo? Por quê?', tryIt: 'Diga a mesma ideia de três formas: como certeza, como dúvida e como pedido.' },
        { name: 'Caixa dos sinônimos', bncc: 'EF06LP03', x: 79, y: 72, look: 'Casa, lar, moradia e residência têm sentidos próximos, mas não iguais. "Lar" lembra afeto. "Residência" soa mais formal. Escolher a palavra é escolher o efeito.', think: 'Qual a diferença entre chamar alguém de "teimoso" e de "persistente"?', tryIt: 'Troque três palavras de um texto seu por sinônimos e veja o que muda.' },
      ],
    },
    {
      subject: 'ARTE', name: 'Ateliê das Cores', masterId: 'MASTER_ARTES', x: 82, y: 47,
      intro: 'Tinta no chão, música no ar. Aqui errar o traço pode ser o começo de outra ideia.',
      objects: [
        { name: 'Quadro no cavalete', bncc: 'EF69AR04', x: 19, y: 44, look: 'Ponto, linha, forma, cor e espaço são elementos das artes visuais. Uma obra abstrata não precisa mostrar uma pessoa ou um lugar: ela pode trabalhar só com esses elementos.', think: 'Que sensação este quadro passa para você? Qual elemento causa isso?', tryIt: 'Faça um desenho só com linhas e formas que mostre alegria, calma ou pressa.' },
        { name: 'Tambor de madeira', bncc: 'EF69AR21', x: 50, y: 64, look: 'Timbre é o que nos faz reconhecer a origem de um som. Um tambor e uma flauta podem tocar juntos e ainda assim percebemos qual é qual.', think: 'Como você reconhece a voz de um amigo sem ver o rosto?', tryIt: 'Encontre quatro sons diferentes batendo de leve em objetos da sala ou de casa.' },
        { name: 'Máscaras do teatro', bncc: 'EF69AR26', x: 80, y: 38, look: 'No teatro, a história não é contada só com falas. Figurino, adereços, cenário, luz e sons ajudam o público a entender quem é o personagem e onde ele está.', think: 'O que mudaria em uma cena triste se a luz fosse forte e a música, alegre?', tryIt: 'Com um objeto simples, crie um personagem e apresente sem dizer quem ele é.' },
      ],
    },
    {
      subject: 'EDUCACAO_FISICA', name: 'Campo dos Desafios', masterId: 'MASTER_MOVIMENTO', x: 58, y: 73,
      intro: 'Corpo, respeito e jogo limpo. Cada pessoa participa do seu jeito.',
      objects: [
        { name: 'Bola e gol', bncc: 'EF67EF03', x: 22, y: 75, look: 'Futsal, handebol e basquete são esportes de invasão: a equipe entra no campo do adversário para chegar ao alvo e, ao mesmo tempo, defende o seu.', think: 'O que é mais útil para o time: correr atrás da bola ou ocupar os espaços? Por quê?', tryIt: 'Crie com colegas uma regra nova que faça todos participarem do jogo.' },
        { name: 'Atabaque da roda', bncc: 'EF67EF16', x: 51, y: 52, look: 'A capoeira nasceu no Brasil, criada por africanos escravizados e seus descendentes. Une luta, música e jogo. A roda de capoeira é reconhecida pela Unesco como patrimônio cultural imaterial da humanidade. O atabaque ajuda a marcar o ritmo, e o toque do berimbau orienta o jogo.', think: 'Por que a música é tão importante na roda?', tryIt: 'Descubra como é um berimbau e pesquise outro instrumento da roda.' },
        { name: 'Bambolê e cones', bncc: 'EF67EF08', x: 78, y: 62, look: 'Cada exercício pede capacidades diferentes do corpo. Correr por muito tempo pede resistência. Um arranque curto pede velocidade. Alongar trabalha a flexibilidade, e empurrar algo pesado pede força.', think: 'Correr em volta dos cones usa mais de uma capacidade. Quais?', tryIt: 'Na aula, com o professor, compare sua respiração antes e depois de uma atividade.' },
      ],
    },
    {
      subject: 'INGLES', name: 'Porto das Línguas', masterId: 'MASTER_LINGUAS', x: 84, y: 24,
      intro: 'Navios de todo lugar chegam a este farol. Hello! Quem entra tenta uma palavra nova.',
      objects: [
        { name: 'Dicionário de duas línguas', bncc: 'EF06LI10', x: 19, y: 52, look: 'Um dicionário bilíngue tem dois lados: do inglês para o português e do português para o inglês. As palavras ficam em ordem alfabética, e uma mesma palavra pode ter vários sentidos. "Book" pode ser livro ou reservar.', think: 'Como saber qual sentido usar quando o dicionário mostra três?', tryIt: 'Procure "light" e anote dois sentidos diferentes.' },
        { name: 'Mala do viajante', bncc: 'EF06LI24', x: 50, y: 72, look: 'O inglês é falado em muitos países, em todos os continentes habitados: Nigéria, Índia, Jamaica, Austrália, Canadá e outros. Em alguns, é a primeira língua de muita gente. Em outros, é uma das línguas oficiais, ao lado de outras.', think: 'Por que tanta gente aprende inglês como segunda língua?', tryIt: 'Escolha um desses países, ache no mapa e descubra outra língua falada lá.' },
        { name: 'Mesa da manhã', bncc: 'EF06LI19', x: 81, y: 58, look: 'Para falar da rotina, usamos o presente simples: "I drink milk every morning" (eu bebo leite todas as manhãs). Com he, she e it, o verbo costuma ganhar um s: "She drinks milk every morning".', think: 'Como você diria em inglês a que horas vai para a escola?', tryIt: 'Escreva três frases em inglês sobre a sua manhã.' },
      ],
    },
  ],
};
