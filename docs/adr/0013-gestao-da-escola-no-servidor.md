# ADR 0013: Gestão da escola no servidor (3ª etapa)

Status: Aceita · Data: 2026-12-27

## Contexto

Cursos, comunicados, financeiro e ouvidoria ficavam só no navegador de cada aparelho. A direção não via o que a secretaria lançava, a família não recebia o comunicado, e um relato de bullying não saía do celular do aluno. O dono também pediu um painel único para o gestor e um controle financeiro completo.

## Decisão

**Painel do Gestor.** É a primeira tela da coordenação, da direção e da administração. Mostra os números da escola, o que pede decisão (`src/engine/ManagerAlerts.ts`) e atalhos para todas as ferramentas.

**Financeiro completo** (`src/engine/SchoolFinance.ts`). Além das mensalidades: lançamento para a turma toda, contas a pagar, outras receitas, resultado do mês e do ano e inadimplência. Continua valendo o ADR 0003: não recebe pagamento, não emite nota e não substitui a contabilidade.

**Quem vê e quem altera** (`src/engine/ManagementAccessRules.ts`)

| Coleção | Aluno | Família | Professor | Gestão |
|---|---|---|---|---|
| Cursos | lê | lê | altera | altera |
| Comunicados | os da escola e os da turma | os da escola e os da turma dos filhos | altera os seus | altera todos |
| Mensalidades | não recebe | lê as dos filhos | não recebe | altera |
| Contas e receitas | não recebe | não recebe | não recebe | altera |
| Atendimentos | pede e cancela os seus | não recebe | responde aos seus | altera |
| Relatos | envia e lê os seus, se identificados | envia e lê os seus | envia e lê os seus | lê e responde |

- **Relato anônimo:** o servidor recusa o relato que diz ser anônimo e traz o nome de quem enviou. Depois de enviado, ele não volta para essa pessoa, porque isso exigiria guardar a ligação entre os dois. O aluno fica com o protocolo.
- **Relato não se apaga.** A gestão muda a situação e escreve a providência.
- **Inadimplência não aparece para o aluno** e não muda acesso, nota nem herói.

**Dados que já estavam nos aparelhos.** Antes da primeira sincronização, o app guarda uma cópia do que só existia ali (`src/db/deviceImport.ts`). O Painel do Gestor oferece enviar para a escola ou descartar. Os exemplos de demonstração ficam de fora, menos os cursos, que podem ter sido editados.

## Consequências

- **Ordem de publicação:** primeiro a API (`npm run supabase:deploy`), depois o site. O app novo com a API antiga não grava estas partes.
- **Banco que já existe:** começa sem cursos, cobranças, comunicados e relatos. A gestão precisa enviar os cursos a partir de um aparelho que já usava o sistema, porque notas e missões se referem a eles.
- **Só a gestão envia o que ficou guardado.** Registros feitos apenas no aparelho de um professor ou aluno ficam lá.
- **Continua só no aparelho:** o catálogo da loja.
