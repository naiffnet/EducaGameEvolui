# ADR 0012: Os pedidos do site ficam fora do banco da escola

Status: Aceita · Data: 2026-12-27

## Contexto

O site de captação precisa receber pedidos de demonstração. É uma rota aberta a qualquer pessoa da internet, enquanto o banco da escola guarda dados de crianças.

## Decisão

- **Projeto Supabase separado** ([`supabase-site/`](../../supabase-site)), com função, tabela e segredos próprios. Uma falha no formulário não chega aos dados escolares.
- **Site em HTML puro, fora do aplicativo** ([`site/`](../../site)). Abre rápido, funciona sem JavaScript (menos o envio) e pode mudar de hospedagem copiando uma pasta.
- **Sem cookies e sem ferramenta de análise.** Cada pedido registra apenas a página de origem do clique.
- **Contra robôs:** campo escondido, tempo mínimo de preenchimento e limite por hora. O IP vira um código e não é gravado. Envio suspeito fica guardado para conferência, porque pode ser de uma pessoa.
- **O formulário só liga com responsável e e-mail definidos**, por causa da LGPD.

## Consequências

- São dois projetos para manter. O plano gratuito permite dois ativos por conta.
- Os pedidos são lidos no painel do Supabase. Não há tela própria no sistema.
- O preço, o contato e a hospedagem definitiva dependem do dono ([`docs/SITE.md`](../SITE.md)).
