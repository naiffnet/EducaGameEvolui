# ADR 0014: Heróis e Mestres são figuras 3D prontas

Status: Aceita · Data: 2026-12-27 · Substitui o [ADR 0011](0011-desenho-do-heroi-por-idade.md) nas telas

## Contexto

O desenho em pixel art, calculado no aparelho, não chegou ao visual que a escola queria. O estilo aprovado foi o de figuras colecionáveis em 3D ([ESTILO-COLECIONAVEL.md](../estilos/ESTILO-COLECIONAVEL.md)), que o código não consegue desenhar sozinho.

## Decisão

- **Imagens prontas em `public/figuras`:** 25 heróis e 10 Mestres, em dois gêneros e três tons de pele, mais os 13 itens da loja. Cada herói tem também três versões crescidas, escolhidas pela turma do aluno: `NOME-PRE` (4º ao 6º ano), `NOME-ADOLESCENTE` (7º ao 9º) e `NOME-JOVEM` (Ensino Médio), cada uma nos tons `-1` a `-3`; os Mestres são os mesmos para todos. São feitas uma vez, no computador de quem desenvolve, por um gerador gratuito e local. O sistema só mostra os arquivos.
- **Chefões, guildas, ferramentas, relíquias, símbolos da loja, Pedra do Saber e mapa da temporada** seguem o mesmo estilo, sem a base preta (30/12/2026). Os dados salvos continuam guardando o emoji; [`SymbolArt.ts`](../../src/engine/SymbolArt.ts) escolhe a imagem.
- **O herói cresce, o traço não muda.** Não há mais escolha da cor do cabelo, que é a de cada figura.
- **Evolução:** a figura não muda. Mudam o título e o brilho em volta dela.
- **Itens da loja** aparecem ao lado do herói. Vestir cada figura com cada item exigiria milhares de imagens.
- **Movimento:** a figura inteira se move por CSS ([`hero-figure.css`](../../src/styles/hero-figure.css)). Com "reduzir movimento", fica parada.
- **Dados preservados.** O cadastro continua com 6 tons de pele e a cor do cabelo. [`Figures.ts`](../../src/engine/Figures.ts) converte os 6 tons em 3.

## Consequências

- Um herói, Mestre ou item novo precisa de imagem. `Figures.test.ts` falha se faltar ou se dois tons forem a mesma imagem.
- Ordem para refazer: descrever em `site/cenas/personagens.cjs` (ou `objetos.cjs`, para chefões e objetos), gerar com `gerador.cjs`, recortar com `recorta.cjs` e atualizar o site com `vitrine.cjs`.
- As telas baixam imagens, de cerca de 30 KB cada, só quando a figura aparece.
- O motor antigo (`src/engine/hd`, `PixelHero.tsx`) continua no projeto, sem uso nas telas, até a escola confirmar que não quer voltar.
