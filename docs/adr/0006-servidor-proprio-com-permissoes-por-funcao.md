# ADR 0006: Servidor próprio com permissões por função (1ª etapa)

Status: Aceita · Data: 2026-12-07

## Contexto

Até aqui o app guardava tudo no `localStorage`. Qualquer pessoa com o app aberto tinha no navegador os dados de todos os alunos (notas, frequência, endereço, contatos, casos de busca ativa) e podia alterá-los pelo console. As regras por função existiam só no menu. Isso não atende:
- a LGPD (art. 14: dados de crianças e adolescentes; art. 46: medidas de segurança);
- a cartilha "Todos na Escola" do CNMP (p. 68: acesso aos dados conforme a função).

A escolha foi um servidor próprio, que roda num mini-PC do colégio (ver `docs/REDE_LOCAL_COLEGIO.md`) ou em qualquer hospedagem Node, em vez do Supabase. A migração é feita em etapas.

## Decisão

**Servidor (`server/`)**
- Usa Node puro (`node:http`, `node:sqlite`, `node:crypto`), sem dependências novas.
- É empacotado com `vite build --ssr`, para reaproveitar o código de `src/` (regras e sementes).
- Cada coleção é guardada como um documento JSON, no mesmo formato do app.

**Senhas**
- O app continua mandando o hash SHA-256 com o e-mail (`AuthUtils`).
- O servidor guarda esse hash protegido com scrypt e sal aleatório, numa tabela que nunca vai para o navegador.
- O login é feito no servidor. Depois de 5 erros, o e-mail fica bloqueado por 15 minutos naquele IP.
- A sessão é um token aleatório, guardado como hash, que vale 12 horas.

**Regras (`src/engine/AccessRules.ts`)**
- O arquivo é puro e compartilhado entre o servidor e o app.
- Para cada coleção ele define o que cada perfil vê (`read`) e o que pode criar, alterar ou excluir (`write`):
  - **Responsável:** vê os dados completos só dos próprios filhos. Dos outros alunos, só nome, turma e herói.
  - **Aluno:** vê só a própria frequência, notas e habilidades. Não vê a busca ativa. Altera só o progresso do herói e o próprio contato.
  - **Professor:** lança chamada e notas, avalia habilidades e cuida da busca ativa. Nos alunos, altera só o progresso no jogo e as anotações.
  - **Gestão (administração, coordenação, direção):** cadastros, encerramento do ano e configuração da escola. Só a administração mexe em contas de administração.
  - **Manutenção (fornecedor):** só liga e desliga os módulos contratados.
  - **Pesquisa das famílias:** a gestão vê as respostas sem o nome de quem respondeu.
  - **Mensagens:** só quem enviou e quem recebeu veem.
  - **Auditoria:** só cresce. Ninguém apaga nem edita, e as recusas também são registradas.
- `mergeWrite` aplica a gravação item por item:
  - campos que a pessoa não vê são preservados;
  - itens que ela não vê ficam intactos;
  - uma mudança proibida recusa a gravação inteira.
- Excluir uma conta apaga também o que a gestão não enxerga: mensagens, respostas e senha.

**App (`src/db/serverSync.ts`)**
- Com `VITE_API_URL` no build (`npm run build:server-app`), o app trabalha com o servidor:
  - o login é feito no servidor;
  - o app baixa só o que a pessoa pode ver;
  - cada gravação das coleções protegidas vai para o servidor.
- `database.ts` continua síncrono. O `localStorage` vira um cache da sessão e é limpo ao sair.
- Uma recusa recarrega os dados do servidor e mostra um aviso, sem recarregar a página.
- Sem `VITE_API_URL`, o app segue no modo local de demonstração, como antes.

**1ª etapa (coleções protegidas)**
- usuários e vínculos com responsáveis;
- notas, frequência, habilidades e avaliações;
- busca ativa;
- mensagens e escuta das famílias;
- encerramento do ano;
- configuração e auditoria.

## Consequências

> A camada do jogo foi para o servidor em 2026-12-26: ver o ADR 0009. Os dois primeiros itens abaixo contam como era antes.

- **Missões, entregas, loja, Boss Fight, financeiro, comunicados e eventos de herói continuam no navegador (2ª etapa).** Por isso, no modo servidor, eles ainda não são compartilhados entre aparelhos.
- **O XP e o nível do herói ainda são calculados no app.** O servidor só confere quem pode gravar: o próprio aluno, o professor ou a gestão. Calcular as recompensas no servidor também fica para a 2ª etapa.
- **Ainda não há cadastro aberto de alunos pelo login** (`allowStudentRegistration`) no modo servidor. Quem cria as contas é a secretaria.
- **Para usar numa escola de verdade, ainda falta:**
  - servir com HTTPS (ver `docs/REDE_LOCAL_COLEGIO.md` §5);
  - fazer backup do arquivo do banco;
  - definir a conta inicial com `ADMIN_EMAIL` e `ADMIN_PASSWORD`, sem `SEED_DEMO`.
