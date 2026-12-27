# ADR 0010: Loja ligada à BNCC, trocas com aprovação e eleição de líder de turma

Status: Aceita · Data: 2026-12-26

## Contexto

A loja vendia poucos títulos e símbolos e um "frasco de XP em dobro" que não funcionava. A escola pediu roupas e objetos para o herói, itens ligados ao estudo, trocas entre alunos e a eleição de líder e vice-líder de turma. O EducaGame é um sistema de ensino: nada disso pode mudar nota, XP ou prazo.

## Decisão

**Três tipos de item**

| Tipo | Como se consegue | Para que serve |
|---|---|---|
| Roupas e objetos (`Wardrobe.ts`) | moedas | só o visual do herói |
| Ferramentas de estudo (`StudyTools.ts`) | moedas | praticar uma habilidade da BNCC: acendem com as perguntas de treino dela |
| Relíquias e Pedra do Saber | domínio confirmado pelo professor | mostrar o que foi aprendido; não se compram nem se trocam |

- Não há sorteio de itens nem compra com dinheiro. O ECA Digital (Lei nº 15.211/2025) proíbe caixas de recompensa em jogos voltados a crianças e adolescentes.
- A Espada de Luz é um enfeite de cristal, pedida pela escola. Ela revê, só na loja, a regra "nenhum objeto remete a violência" do ADR 0005. Nenhum herói nasce com ela.

**O servidor confere as moedas (`ShopCatalog.ts`)**
- O aluno só altera o próprio inventário comprando pelo preço da loja, recebendo a moeda de um chefão vencido ou devolvendo um item retirado.
- As moedas das missões entram pelo professor, na aprovação.

**Trocas (`ToolTrades.ts`)**
- Só ferramentas, uma por outra, na mesma turma e sem moedas.
- O colega aceita e o professor aprova. A ferramenta chega apagada.
- Um pedido por vez. Quem recusou não recebe novo pedido do mesmo colega por 7 dias.
- Começam desligadas. Quem liga é a gestão.

**Eleição (`ClassElection.ts`)**
- O mais votado é líder e o segundo é vice. Empate leva a segundo turno e, se repetir, a sorteio. Candidatura única é decidida por "sim" ou "não".
- **Voto secreto.** Pelo app ninguém lê a escolha, nem a equipe: o servidor a devolve em branco. A equipe sabe só quem já votou, para oferecer o papel. Depois da contagem, os votos são apagados.
- O número de votos não é guardado nem mostrado, para não expor quem perdeu.
- Quem conta é o servidor. A equipe não consegue declarar um vencedor. A administração não vota ao simular o acesso de um aluno.
- O líder representa a turma. Não ganha XP nem moedas e não mexe em missões ou notas.

## Quem vê e quem altera

| Coleção | Aluno | Família | Professor e gestão |
|---|---|---|---|
| `lms_tool_trades` | pede, responde e vê as suas | não recebe | aprovam |
| `lms_class_elections` | vê a da turma e cuida da própria candidatura | não recebe | conduzem |
| `lms_election_ballots` | vota uma vez | não recebe | veem só quem votou |

## Consequências

- **Ordem de publicação:** primeiro a API, depois o site (como no ADR 0009). Não há migração de banco: as coleções novas começam vazias.
- **Enquanto a votação está aberta, os votos ficam no banco.** Quem tem acesso direto ao banco poderia lê-los.
- **Votos em papel dependem da contagem do professor.** O sistema só impede que passem do número de alunos que faltam votar.
- **Sem servidor (modo de demonstração),** a contagem é feita no navegador.
