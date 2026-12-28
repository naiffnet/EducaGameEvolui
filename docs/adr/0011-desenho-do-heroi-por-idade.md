# ADR 0011: O desenho do herói acompanha a idade da turma

Status: Substituída nas telas pelo [ADR 0014](0014-figuras-3d-prontas.md) · Data: 2026-12-26

## Contexto

A mesma escola atende crianças de 6 anos e jovens de 18. O gosto por desenhos muda muito nesse intervalo, e um herói único parecia infantil para uns ou carregado para outros. A escola pediu o **mesmo personagem**, com a definição do pixel art evoluindo a cada faixa de idade.

## Decisão

| Turmas | Grade do desenho | Como é |
|---|---|---|
| 1º ao 3º ano | 72×85 | Poucos pontos e 4 tons por cor |
| 4º ao 6º ano | 114×136 | Mais formas e a luz da pedra na roupa |
| 7º ao 9º ano | 215×255 | Dobras, pontilhado e rosto detalhado |
| Ensino Médio | 429×510 | Proporção adulta, bordados e textura |

- **Idade é definição, nível é enfeite.** As quatro evoluções do herói existem em todas as faixas.
- **A faixa vem do ano da turma** ([`ArtAge.ts`](../../src/engine/ArtAge.ts)). O aluno não escolhe. No Portal da Família vale a turma do filho. Quem não tem turma vê a de 4º a 6º ano e, no Salão dos Heróis, pode olhar as outras.
- **Só aparência.** Não muda nível, XP, nota nem acesso, e a loja vende as mesmas roupas para todas as idades.
- **Nenhuma faixa usa mascotes ou personagens cabeçudos**, nem no 1º ano.
- **O desenho é calculado no aparelho**, sem baixar imagens ([`src/engine/hd`](../../src/engine/hd)). Cada quadro é feito uma vez e fica guardado enquanto a tela está aberta.

## Consequências

- Os 25 heróis e os 10 Mestres usam as mesmas peças: roupa solta (`robe.ts`), roupa ajustada (`clothes.ts`), chapéus (`headgear.ts`), objetos (`heldItems.ts`) e companheiros (`companions.ts`). O desenho antigo, de 64×76, foi retirado.
- Um herói novo combina essas peças no catálogo. Se precisar de um corte de roupa próprio, ele entra em `cuts.ts`.
- O Mestre aparece para cada aluno na idade da turma do aluno.
- Telas com muitos heróis pintam um de cada vez, para não travar em aparelhos simples.
- O teste `HeroHd.test.ts` confere cada herói em cada evolução e falha se uma roupa da loja não aparecer.
- Exemplos aprovados: [mago-por-idade.html](../estilos/mago-por-idade.html).
