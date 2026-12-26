# ADR 0008: Estrutura do código em módulos

Status: Aceita · Data: 2026-12-25

## Contexto

Telas chegavam a 1.300 linhas, `database.ts` tinha 1.200 e reunia todos os assuntos, e quase todo estilo era escrito direto
no JSX. O [plano de refatoração](../PLANO_REFATORACAO.md) dividiu tudo isso. Esta decisão registra a estrutura para que ela não se perca.

## Decisão

| Pasta | O que fica nela | Pode importar |
|---|---|---|
| `src/engine` | Regra pura: XP, missões, frequência, acesso. Também roda no servidor | `types`, `lib`, `data` |
| `src/lib` | Funções pequenas sem assunto (datas, ids, download) | nada do app |
| `src/db/repositories` | Leitura e gravação de um assunto | `engine`, `lib`, `types` |
| `src/db/services` | Operações que mexem em vários assuntos (avaliar missão, excluir conta) | repositórios |
| `src/config` | Abas, menus, módulos e perfis, como dados | `types` |
| `src/components/ui` | Peças sem assunto: `Modal`, `Tabs`, `RichText`… | `lib` |
| `src/pages` | Uma pasta por tela: `index.tsx` organiza, um hook `useX` cuida dos dados, o resto são partes | tudo acima |
| `src/styles` | `tokens`, `base`, `layout`, `components`, `header` e `utilities`, nesta ordem | — |

Regras de estilo:

- Cor vem de variável do tema (`var(--…)`); cor fixa só sobre fundo que também é fixo.
- Medida ou cor que se repete usa classe de `utilities.css`. Valor calculado continua inline.
- `utilities.css` é importado por último, para vencer as classes das peças.

Conteúdo formatado escrito por pessoas passa por `RichText`. `dangerouslySetInnerHTML` não é usado.

## Como é garantido

`npm run lint` falha com qualquer aviso, e o CI roda o mesmo comando antes de publicar:

- no máximo 300 linhas por arquivo em telas, componentes, `db` e `config`;
- `any` proibido em `src` e `server` (uma exceção anotada, em `AccessRules.ts`);
- `src/engine` não importa banco, telas nem React.

## Consequências

- Arquivos de dados e desenho (`bnccHabilidades.ts`, `PixelHeroSprite.ts`, `HeroCatalog.ts`) passam de 300 linhas e ficam fora do limite.
- Tela que chegar ao limite deve ganhar uma parte nova, e não uma exceção no lint.
