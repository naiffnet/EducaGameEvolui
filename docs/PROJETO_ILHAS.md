# Projeto futuro: as Ilhas do Reino

Data: 29/12/2026. Situação: **ideia em estudo**, com um primeiro piloto.

**Piloto de 30/12/2026, a pedido do dono:** a ilha do 6º ano abre no sistema (menu Ilha do Reino). Há um lugar para cada uma das oito matérias, com três objetos em cada, todos ligados a uma habilidade da BNCC do ano, e as missões abertas do professor. Visitar não dá XP e não fica registrado. O conteúdo está em `src/data/islandEF6.ts` e precisa da leitura de um professor de cada matéria. Em seguida, com a mesma estrutura, vieram as ilhas do 7º, do 8º e do 9º ano (`src/data/islandEF7.ts`, `islandEF8.ts` e `islandEF9.ts`) e a do 5º ano (`islandEF5.ts`), com sete lugares: na BNCC, a Língua Inglesa começa no 6º ano. Todo o resto deste documento continua sem aprovação.

O nome "Ilhas do Reino", os nomes das ilhas e os textos de história são sugestões. Tudo pode mudar.

## 1. A ideia em poucas palavras

Cada ano escolar vira uma **ilha**. O aluno entra no sistema e vê o seu herói nessa ilha, em vez de uma lista de menus. Ele visita lugares, encontra os professores (os Mestres) e os colegas, e recebe missões **diárias, semanais, mensais e bimestrais**. Quando o ano termina, o barco parte para a próxima ilha.

**Quem manda é a escola.** A ilha dá a sensação de jogo, mas cada lugar abre uma atividade real, criada ou escolhida pelo professor e ligada à matéria.

> **Regra de ouro:** se uma parte da ilha não ajuda o aluno a aprender, a se organizar ou a participar da turma, ela não entra.

## 2. O que concluímos

1. **A ideia é viável e aproveita muito do que já existe.** Missões, temporadas, treino, guildas, Mestres, chefão e loja já funcionam. A ilha é, no começo, um jeito novo de chegar até eles.
2. **O cenário não ensina sozinho.** A maior pesquisa que lemos mostra ganho com jogos digitais, mas também que cenário e história carregados demais ficaram ligados a um pouco menos de aprendizagem. A ilha precisa ser bonita e **simples**.
3. **Missão diária precisa de cuidado.** Não pode punir quem faltou nem virar obrigação. Deve seguir a meta de estudo que a gestão já escolhe.
4. **Encontrar colegas, sim. Conversa livre, não.** A lei brasileira faz exigências pesadas para jogos em que crianças conversam entre si.
5. **Não pode depender de celular.** Em 38% das escolas não há computador com internet para os alunos.
6. **Começar pequeno:** uma ilha, um ano escolar, uma turma, um bimestre. Depois medir e decidir.

## 3. Um dia na ilha (exemplo)

A aluna do 6º ano abre o sistema:

1. Vê a ilha do 6º ano. O herói dela está no **Porto**. Um aviso curto diz: "Hoje: 1 treino. Esta semana: 1 missão de Ciências, até sexta."
2. Toca no **Observatório**. A Mestra de Ciências aparece e explica a missão com o texto que a professora escreveu.
3. Faz a atividade no caderno e registra a entrega. O lugar mostra "esperando a Mestra".
4. Passa na **Praça da Turma** e vê que a guilda já fez metade da missão do grupo. Manda uma frase pronta: "Bom trabalho!"
5. O sistema diz: "Por hoje é só." Não há mais nada para ganhar, então ela pode sair sem perder nada.

No outro dia, a professora aprova a entrega e escreve um comentário. Uma luz se acende no Observatório e o XP entra.

## 4. As doze ilhas

São nove ilhas no Ensino Fundamental e três no Ensino Médio. Os temas abaixo são um rascunho. A escolha final precisa ser conferida com o catálogo da BNCC do sistema e com professores.

| Ano | Ilha (nome provisório) | Ideia do cenário |
|---|---|---|
| 1º | Ilha das Primeiras Letras | Placas, sons e objetos que ganham nome |
| 2º | Ilha das Histórias | Livros, cantigas e memórias da família |
| 3º | Ilha da Vizinhança | Bairro, cidade e campo |
| 4º | Ilha dos Caminhos | Rotas, mapas e trocas entre lugares |
| 5º | Ilha das Águas | Rios, consumo e cuidado com o ambiente |
| 6º | Ilha das Origens | Terra, primeiros povos e grandes perguntas |
| 7º | Ilha dos Biomas | Paisagens e vida no Brasil |
| 8º | Ilha das Energias | Movimento, máquinas e transformações |
| 9º | Ilha dos Horizontes | Mundo atual, matéria e projeto de futuro |
| 1ª série EM | Cidade das Perguntas | Investigar antes de responder |
| 2ª série EM | Cidade das Conexões | Unir as áreas em problemas reais |
| 3ª série EM | Cidade dos Projetos | Trabalho final e próximos passos |

**No Ensino Médio, a ilha vira cidade.** O desenho deve ser adulto, sem cara infantil, como já foi feito com os heróis jovens.

### Mudança de ano

- A viagem acontece com o **encerramento do ano letivo** feito pela gestão. O XP nunca decide.
- As ilhas anteriores continuam abertas como álbum: o aluno revê o que fez.
- **Quem repete o ano** permanece no mesmo ano escolar, mas a ilha não pode expor isso. Sugestão: história nova, conquistas antigas guardadas e nenhuma comparação com a turma anterior.
- **Quem chega no meio do ano** entra no capítulo em que a turma está, sem ter de "alcançar" os outros.

## 5. Os lugares da ilha

Todas as ilhas têm os mesmos lugares, com desenhos diferentes. O aluno aprende a usar uma vez só. A sugestão é de **no máximo sete lugares**.

| Lugar | O que o aluno faz | Já existe no sistema? |
|---|---|---|
| **Porto** | Vê o que tem para hoje e para a semana | Sim, tela Aventura |
| **Casas dos Mestres** | Recebe a missão de cada professor | Sim, Quadro de Missões e avatar do Mestre |
| **Campo de Treino** | Faz perguntas curtas para lembrar o que estudou | Sim, Treino do Herói |
| **Praça da Turma** | Vê colegas, guilda, líder e metas coletivas | Sim, Minha Turma |
| **Trilha da História** | Lê os capítulos da temporada | Sim, Mapa da Temporada |
| **Torre do Desafio** | Enfrenta o desafio coletivo da turma | Sim, Boss Fight |
| **Mercado** | Usa as moedas da loja | Sim, Loja de Recompensas |

A Missão de Resgate não ganha um lugar próprio. Um lugar "de quem não aprendeu" exporia o aluno. Ela aparece na casa do Mestre, vista só por ele.

## 6. As missões e seus ritmos

| Ritmo | Para que serve | Exemplo | Quem define |
|---|---|---|---|
| **Diária** | Lembrar e praticar, em 5 a 10 minutos | 5 perguntas de treino | Professor escolhe as perguntas; a gestão escolhe a meta |
| **Semanal** | Aplicar o que foi visto em aula | Explicar um experimento | Professor |
| **Mensal** | Juntar várias aulas em um produto | Cartaz, maquete, apresentação | Professor ou grupo de professores |
| **Bimestral** | Fechar um tema e mostrar o que aprendeu | Expedição com várias matérias | Coordenação e professores |

A duração da missão diária é uma sugestão, não um número tirado de pesquisa.

### Regras de proteção

- **Faltar não custa nada.** Sem sequência que zera, sem prêmio perdido, sem personagem triste.
- **Uma lista curta.** No máximo três coisas em destaque. Se todos os professores passarem missão no mesmo dia, a coordenação recebe um aviso de excesso.
- **Fim claro.** O sistema diz "por hoje é só". Não há prêmio por ficar mais tempo.
- **A escola escolhe o ritmo.** Pode usar só semanal e bimestral, por exemplo.
- **O aluno não muda a missão.** Ele escolhe por onde começar e qual lugar visitar. Conteúdo, prazo e forma de entrega são do professor.

### A expedição bimestral

É a maior novidade pedagógica do projeto. Sugestão de formato:

1. **Pergunta inicial**, proposta pelos professores. Exemplo: "De onde vem a água da nossa escola?"
2. **Pistas** em cada matéria, que são as missões semanais e mensais.
3. **Trabalho da guilda**, com papéis que mudam.
4. **Apresentação** para a turma ou para a família.
5. **Conversa final:** o que aprendi e o que faria diferente. O Diário do Herói já faz isso.

A nota continua no diário de classe, dada pelo professor. A expedição pode ter avaliação, mas a ilha não calcula nota.

## 7. Quem governa a ilha

| Pessoa | O que controla |
|---|---|
| **Gestão** | Liga ou desliga a ilha, escolhe os ritmos, o calendário dos bimestres e o limite de missões ao mesmo tempo |
| **Coordenação** | Acompanha a carga das turmas e organiza as expedições entre matérias |
| **Professor** | Cria missões, escolhe em que lugar aparecem, avalia e comenta |
| **Aluno** | Explora, cumpre, tenta de novo e coopera |
| **Família** | Vê um resumo simples e pode pedir para desativar os recados entre colegas |

**O professor não pode ganhar mais trabalho.** A ilha se monta sozinha a partir das missões que ele já cria. Escolher o lugar é opcional: se ele não escolher, a missão vai para a casa dele. Um professor que não usa história tem uma ilha que funciona do mesmo jeito.

## 8. Encontros com professores e colegas

**Professores.** O avatar do Mestre fica na sua casa e fala o texto que o professor escreveu. Não deve inventar falas nem fingir que o professor está on-line.

**Colegas.** Aparecem só os da própria turma, pelo herói. Sugestão:

- Frases prontas e positivas, sem texto livre, áudio, vídeo ou envio de imagem.
- Sem mostrar quem está on-line, onde está ou há quanto tempo não entra.
- Sem ranking e sem indicar quem está atrasado.
- A escola e a família podem desligar os recados.

O motivo está na seção 10. Mesmo frase pronta é uma forma de interação, então o jurídico precisa confirmar o desenho.

## 9. O que a pesquisa mostra

### Jogos digitais e aprendizagem

A principal fonte é a [revisão de Clark, Tanner-Smith e Killingsworth](https://www.sri.com/publication/education-learning-pubs/digital-learning-pubs/digital-games-design-and-learning-a-systematic-review-and-meta-analysis-brief/). Ela reuniu 69 amostras e 6.868 participantes de 6 a 25 anos, com estudos de 2000 a 2012. Lemos o resumo e o sumário executivo por inteiro.

| O que encontraram | O que significa para a ilha |
|---|---|
| Quem usou jogos digitais foi melhor que o grupo sem jogo (0,33 desvio padrão, considerado pequeno a médio). Com comparações mais justas, 0,28 | Há motivo para tentar, sem prometer milagre |
| Melhorar o **desenho** do jogo teve efeito parecido (0,37) ao de usar jogo | O que importa é como a atividade é feita |
| Várias sessões funcionaram; uma sessão só, não | Melhor voltar várias vezes por pouco tempo |
| Mais tempo total de jogo **não** trouxe mais aprendizagem | Não buscar tempo de tela |
| Mais apoio e orientação durante a atividade: melhor resultado | Investir em dicas, exemplos e comentários do professor |
| Competição individual teve o pior resultado entre os formatos | Manter cooperação e nada de ranking. Poucos estudos sustentam essa comparação |
| Cenário e história mais carregados: relação pequena e **negativa** com a aprendizagem | Desenho limpo e história curta, ligada à matéria |

**Cuidado ao usar esses números.** São médias de jogos muito diferentes entre si, comparados com aulas comuns, e quase sempre medidas logo depois da atividade. Os próprios autores alertam contra dizer que jogo é sempre melhor.

### Detalhes que distraem

Uma [revisão de 58 estudos](https://doi.org/10.1007/s10648-020-09522-4), de 2020, concluiu que informações interessantes, mas sem relação com o assunto, atrapalham a aprendizagem. Lemos só o resumo. Na ilha: nada se mexendo, tocando ou piscando enquanto o aluno lê ou responde.

### Missões diárias

O estudo ["Daily Quests or Daily Pests?"](https://doi.org/10.1145/3549489) (2022) mostra os dois lados: jogadores gostam da recompensa por voltar, mas também a sentem como obrigação e se frustram quando perdem a sequência. Lemos só o resumo, e não é um estudo com alunos em escola.

### O que já sabíamos

A [pesquisa anterior](PESQUISA_RPG_EDUCACAO.md) continua valendo:

- O interesse pela novidade cai depois de algumas semanas. Por isso a ilha precisa mudar a cada bimestre.
- Ranking público pode piorar o resultado.
- Poder escolher aumenta a motivação, mas sem efeito claro na aprendizagem posterior.

### Produtos parecidos

| Produto | O que aproveitar | O que evitar |
|---|---|---|
| [Quest Atlantis](https://en.wikipedia.org/wiki/Quest_Atlantis) (EUA) | Mundo em 3D com lugares, missões escolares e mentores, para 9 a 16 anos. Unia atividades na tela e fora dela | A página que lemos descreve o projeto, mas não prova resultado |
| [Prodigy](https://www.edweek.org/technology/popular-interactive-math-game-prodigy-is-target-of-complaint-to-federal-trade-commission/2021/02) (matemática) | Mostra que o formato de aventura chega a muitas escolas | Entidades de defesa da criança denunciaram, em 2021, a pressão para a família pagar assinatura. São acusações, e não achamos decisão do órgão |
| [Duolingo](https://blog.duolingo.com/new-duolingo-home-screen-design) | Trocou a árvore por um caminho único, com revisões no meio, porque o usuário não sabia por onde ir | [Parte dos usuários reclamou](https://www.change.org/p/reverse-duolingo-s-path-update) de perder a escolha. A empresa não apresentou dados de aprendizagem nesse texto |
| Classcraft | Papéis e cooperação em sala | História sem ligação com o conteúdo, segundo a crítica citada na pesquisa anterior |

**Resposta para a ilha:** um próximo passo sempre em destaque, com liberdade para visitar os outros lugares.

## 10. As regras brasileiras

Não é parecer jurídico. Antes de usar com alunos, um advogado precisa revisar. O sistema pode ser tratado como jogo pela lei, mesmo sendo um sistema de ensino, então o caminho seguro é cumprir as regras de jogos.

### [Lei 14.852/2024](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2024/lei/L14852.htm), o marco legal dos jogos

- **A favor:** o art. 10, II, permite jogos em ambiente escolar para fins didáticos, em conformidade com a BNCC.
- **Art. 15:** o desenho do jogo deve seguir o melhor interesse da criança, com acessibilidade.
- **Art. 16:** se houver interação entre usuários, por texto, áudio, vídeo ou troca de conteúdo, são exigidos canal de denúncia, resposta a quem denunciou, revisão de punições, relatórios, controle pelos pais e a possibilidade de desligar a interação.

### [Lei 15.211/2025](https://www2.camara.leg.br/legin/fed/lei/2025/lei-15211-17-setembro-2025-797997-normaatualizada-pl.html), o ECA Digital, em vigor desde 17/03/2026

| Artigo | O que diz | Na ilha |
|---|---|---|
| 8º, IV | Evitar o uso compulsivo desde o projeto | Fim claro do dia e nenhuma punição por ausência |
| 17 e 18 | Ferramentas para os pais acompanharem e limitarem o uso. Por padrão, limitar notificações e **recompensas por tempo de uso** | XP só por aprender e participar, nunca por minutos. Tempo de uso visível à família |
| 20 | Proíbe caixas de recompensa pagas em jogos para crianças | Nenhum sorteio, nem gratuito. A loja já é assim |
| 21 | Interação entre usuários limitada por padrão, com consentimento dos responsáveis | Recados entre colegas começam **desligados** |
| 22 e 26 | Proíbe perfil de criança para publicidade | Sem publicidade e sem análise de comportamento |

Não encontramos, na lei, exceção para produtos educacionais.

### Outras

- [Lei 15.100/2025](https://www.planalto.gov.br/ccivil_03/_ato2023-2026/2025/lei/l15100.htm): celular na escola só para uso pedagógico, com orientação. A ilha não pode chamar o aluno no recreio nem durante a aula.
- LGPD: guardar só o necessário. **Não registrar por onde o herói andou.**
- LDB: XP e ilha não aprovam nem reprovam.

## 11. Funciona para todos?

Dados da TIC Educação 2025, do Cetic.br, sobre escolas de Ensino Fundamental e Médio [com computador e internet para uso dos alunos](https://cetic.br/pt/tics/educacao/2025/escolas/A8/):

| Escolas | Têm os dois |
|---|---|
| Total | 62% |
| Estaduais | 80% |
| Particulares | 71% |
| Municipais | 52% |
| Rurais | 41% |

Isso pesa muito, porque as secretarias municipais são público do sistema. Então:

- **Ilha em papel:** um mapa grande para a parede da sala. A turma marca o avanço junta, e as missões são impressas, com a mesma recompensa.
- **Modo projetor:** o professor abre a ilha da turma na tela da sala, sem mostrar dados individuais.
- **Internet fraca:** abrir primeiro a lista de tarefas e só depois o desenho.
- **Modo lista:** todo aluno pode trocar o mapa por uma lista simples. Serve também para leitor de tela.
- **Movimento reduzido:** quem desativa animações no aparelho vê a ilha parada.
- **Sem arrastar:** tudo funciona com um toque ou pelo teclado, como pedem as [regras de acessibilidade](https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements).

## 12. Animação dos personagens

A animação vem **depois** de fechar os desenhos dos heróis. Hoje cada personagem é uma imagem pronta. São 25 heróis, dois gêneros e três tons de pele, ou seja, **150 imagens por fase de idade**. Animar tudo quadro a quadro não é realista.

| Caminho | Como fica | Custo | Opinião |
|---|---|---|---|
| **A. Movimento simples pelo próprio site** | O herói respira, flutua, vira e pula ao chegar. O corpo não dobra | Sem programa novo | **Começar por aqui.** Serve para todos |
| **B. Boneco com ossos na Rive** | A mesma imagem ganha articulação: acena, anda, comemora | Plano gratuito com marca da Rive na abertura; US$ 9 por pessoa por mês sem a marca | Testar com **um** herói |
| **C. Boneco com ossos no Spine** | Parecido com o B | US$ 379 na promoção vista, licença por pessoa | Só se a Rive não servir |
| **D. Personagens 3D de verdade** | Movimento livre | Refazer todos os personagens | Não recomendado agora |

Preços vistos em 29/12/2026, nas páginas da [Rive](https://rive.app/pricing) e do [Spine](https://esotericsoftware.com/spine-purchase). A Rive [aceita imagens PNG e WebP](https://rive.app/docs/editor/fundamentals/importing-assets) e [dobra a imagem com malha e ossos](https://rive.app/docs/editor/manipulating-shapes/meshes.md).

**A dúvida a tirar no teste:** como a imagem é inteira, o que está atrás do braço não foi desenhado. Ao mover o braço, pode aparecer um buraco. Talvez seja preciso gerar partes separadas.

**Primeiros movimentos, por utilidade:** parado respirando, chegar a um lugar, acenar, pensar e comemorar.

## 13. Como construir (parte técnica)

### Recomendação

**Não usar um motor de jogo no começo.** A ilha pode ser uma imagem de fundo com botões de verdade por cima, dentro do React que já temos. É mais leve no celular, funciona com leitor de tela e aproveita as telas prontas. O [Phaser](https://phaser.io/download/license) é gratuito para uso comercial e fica como opção, caso um dia haja minijogos.

### O que já serve de base

- `src/engine/Seasons.ts`: capítulos que abrem pelo calendário, iguais para toda a turma.
- `src/types/missions.ts`: missão com turma, prazo, habilidade, guilda, resgate e forma de entrega.
- `src/types/system.ts`: meta de estudo diária, semanal ou as duas, e número de períodos do ano (2, 3 ou 4).
- `src/engine/HeroJourney.ts`: XP por ano escolar, com 70% planejado para habilidades aprendidas.

### O que falta

| Falta | Observação |
|---|---|
| Datas de cada bimestre | Hoje há só a quantidade de períodos. A expedição bimestral precisa de início e fim. Usar "período", pois há escola com trimestre |
| Ritmo da missão | Campo opcional: diária, semanal, mensal ou do período |
| Lugar da missão | Campo opcional. Vazio = casa do Mestre |
| Expedição | Novo registro: título, pergunta, turma, período, professores e missões ligadas |
| Mais de uma temporada por turma | Hoje `seasonOf` mostra só a que começou por último. Duas matérias ao mesmo tempo ficariam escondidas |
| Módulo da ilha | Entrar em `config/modules.ts`, para o gestor ligar ou desligar |
| Regras no servidor | Expedição e recados precisam de permissão conferida na API, não só na tela |

**O avanço deve ser calculado, não guardado.** A luz acesa no Observatório vem das missões aprovadas. Assim não há dado repetido, nem risco de a ilha dizer uma coisa e o diário outra.

### Imagens

Doze cenários, com lugares que se repetem entre as ilhas. O gerador local que faz os heróis pode fazer os cenários, no mesmo estilo e sem custo por imagem. Cada ilha precisa de versão para celular e para computador, e o sistema só carrega a do aluno.

## 14. Etapas sugeridas

Cada etapa termina com algo que funciona e só segue com aprovação.

| Etapa | Entrega | Tamanho |
|---|---|---|
| **0. Prova visual** | Desenho de uma ilha com um herói, sem função. Serve para aprovar o estilo | Pequeno |
| **1. Ilha que navega** | Uma ilha com os sete lugares abrindo as telas atuais, modo lista e movimento simples | Médio |
| **2. Ritmos** | Missões por ritmo, datas dos períodos, limite de carga e "por hoje é só" | Médio |
| **3. Expedição** | Projeto bimestral entre matérias, mapa em papel e modo projetor | Grande |
| **4. Piloto** | Uma turma, um bimestre, com medição | Depende da escola |
| **5. Todas as ilhas** | As outras onze, com visual de cidade no Médio | Grande |
| **6. Encontros e animação** | Recados prontos entre colegas, após o jurídico, e herói articulado | Grande |

**Para o piloto, sugerimos o 6º ano.** É a mudança dos anos iniciais para os finais, quando o aluno passa a ter vários professores. Uma ilha com a casa de cada Mestre ajuda justamente nisso. É uma escolha nossa, não uma conclusão de pesquisa.

## 15. Como saber se deu certo

Comparar a turma da ilha com outra que usa o sistema atual, no mesmo bimestre:

- **Aprendizagem:** habilidades dominadas, com avaliação do professor.
- **Organização:** missões entregues no prazo.
- **Inclusão:** diferença entre quem tem e quem não tem aparelho em casa.
- **Professor:** tempo gasto e vontade de continuar.
- **Aluno e família:** duas ou três perguntas curtas.

**Não usar tempo de tela como sinal de sucesso.** Sinais para parar: professor sobrecarregado, aluno ansioso com as missões ou nenhum avanço em aprender e se organizar.

Se virar base para o doutorado, o estudo precisa de aprovação do comitê de ética, autorização da escola e dos responsáveis e concordância dos alunos **antes** de coletar dados.

## 16. Riscos

| Risco | Como reduzir |
|---|---|
| Virar enfeite caro, que só esconde o menu | Etapa 1 pequena e piloto antes de desenhar doze ilhas |
| O aluno demorar mais para achar a tarefa | Tarefa do dia sempre visível, a um toque. Modo lista |
| Novidade perder a graça | História nova por período |
| Professor com mais trabalho | Tudo opcional, com modelos prontos |
| Parecer infantil para os mais velhos | Cidade no Médio e aprovação do desenho com alunos |
| Celular simples travar | Imagens leves, uma ilha por vez, teste em aparelho real |
| Contrariar "é sistema de ensino, não jogo" | Regra de ouro da seção 1. Nas escolas, apresentar como "jornada do ano letivo" |

## 17. O que precisa da decisão do dono

1. O nome: ilha, reino, arquipélago ou outro.
2. A ilha substitui a tela Aventura ou fica como opção?
3. Todos os anos terão ilha, ou o Médio terá outro formato?
4. Os recados entre colegas entram no projeto ou ficam de fora?
5. Qual escola e qual turma fariam o piloto?

**Nossa sugestão para começar:** depois de fechar os heróis, fazer só a etapa 0, uma imagem da ilha do 6º ano com um herói, para aprovar o estilo antes de programar.

## 18. O que não foi possível verificar

- O artigo completo de Clark e colegas (2016). Usamos o resumo e o sumário executivo de 2014, dos mesmos autores.
- Os estudos sobre detalhes que distraem e sobre missões diárias, lidos só pelo resumo.
- Se o Quest Atlantis melhorou notas. A fonte lida não traz esse dado.
- O resultado do estudo controlado do Prodigy. O registro existe, sem resultado publicado na página.
- O Decreto 13.138, que regulamenta a lei dos jogos.
- Se algum produto brasileiro já faz algo igual. Esta pesquisa não procurou concorrentes nacionais.
