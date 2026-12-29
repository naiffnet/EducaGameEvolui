# Plano de conversão do site

Cada área escreve só a sua seção, nesta ordem. Quem coordena: o CEO (`.claude/agents/site-ceo.md`).

## 1. Jornada e ações

**Resumo:** família e aluno levam a ideia à escola; direção e secretaria pedem a conversa. Hoje o caminho do adulto que compra termina em um formulário desligado. As origens abaixo são hipóteses.

### Família (e aluno, que só indica)

| De onde vem (hipótese) | Quer saber | O que trava | Ação única |
|---|---|---|---|
| Endereço do sistema sem conta aberta, ou link enviado por alguém | O que muda para o filho, se é seguro, se dá trabalho ou custa | Não contrata; depende da escola; pode ter receio de abordar a direção | Enviar a indicação à escola |

### Direção e coordenação

| De onde vem (hipótese) | Quer saber | O que trava | Ação única |
|---|---|---|---|
| WhatsApp de uma família (leva a `gestores.html`), "Sou gestor" ou conversa direta | Que problema resolve, preço, trabalho da equipe, LGPD, quem já usa | Formulário desligado; sem preço e sem escola cliente para citar | Pedir demonstração |

### Secretaria municipal

| De onde vem (hipótese) | Quer saber | O que trava | Ação única |
|---|---|---|---|
| Link direto, indicação de um diretor ou a página de gestores | Comparar escolas, busca ativa, risco, como testar pouco antes | Sem painel da rede nem ligação com o Educacenso; formulário desligado | Conversar sobre um piloto |

### Ação principal de cada página

| Página | Ação |
|---|---|
| Primeira | Escolher a etapa (decisão do dono) |
| Fundamental | Indicar à escola |
| Médio | Mostrar a um adulto (ver pergunta 3) |
| Gestores | Pedir demonstração |
| Secretarias | Conversar sobre um piloto |
| Segurança | Voltar ao caminho de quem chegou: indicar (família) ou pedir demonstração (escola) |
| Demonstração | Enviar o pedido; enquanto desligado, guardar ou repassar a página |
| Já faço parte | Entrar |

### Onde o visitante se perde

1. **Fim do caminho.** Os campos nascem desligados (`site/demonstracao.html:21`), mas o título e o texto convidam a conversar (`:13-14`). Com o formulário desligado, os campos somem e fica só a frase "O formulário ainda não está recebendo pedidos." (`site/pedido.ts:116-119`), sem outra saída.
2. **Promessa antes da porta fechada.** "São só quatro campos" (`site/partes.ts:136`); os botões levam ao formulário (`site/partes.ts:137,145,167,184`; `site/gestores.html:27-47,67`).
3. **Família desviada cedo.** O bloco para diretores vem logo após a abertura (`site/fundamental.html:12-21`), com o botão "Clique aqui" (`:17`).
4. **Segurança só fala com escola.** A família sai por `site/fundamental.html:76` e encontra apenas "Pedir demonstração" (`site/partes.ts:153`; `site/seguranca.html:94`).
5. **Secretaria escondida.** A primeira página não tem menu (`site/index.html:6-8`) e oferece "Sou gestor" (`docs/SITE.md:17`).
6. **Nomes diferentes para a mesma ação.** "Quero na escola" (`site/partes.ts:121`) e "Quero isso na nossa escola" (`site/fundamental.html:98`); "piloto" (`site/partes.ts:145`) e "demonstração" (`:167`).
7. **Indicação.** A mesma mensagem serve a família e aluno (`site/partes.ts:60,129`) e depende de usar WhatsApp.
8. **Rede tratada como escola.** O formulário diz "a sua escola" (`site/demonstracao.html:13`). O título não muda quando a pessoa vem de secretarias.
9. **Aluno sem adulto no meio.** A chamada pede que ele aborde a direção, o grêmio ou um professor (`site/medio.html:72-74`).
10. **Fora dos buscadores.** Sem responsável e e-mail, há `noindex` (`site/partes.ts:79`).

### Enquanto o formulário estiver desligado

Dizer com clareza: "Os pedidos pelo site ainda não estão abertos." Não mostrar campos, prazo nem "vamos responder". Oferecer o que já funciona: enviar a página por WhatsApp, copiar o link, imprimir um resumo e ler as perguntas antes de contratar. Não criar lista de espera nem coletar contato.

### Melhorias, em ordem de efeito esperado

| # | Página | O que mudar | Por quê | Quem faz |
|---|---|---|---|---|
| 1 | Demonstração | Ligar o formulário quando houver responsável, e-mail, hospedagem e revisão do aviso | Sem isso o site não recebe pedidos | Dono decide; código |
| 2 | Demonstração | Até lá, trocar o formulário pelo aviso honesto e pelas opções acima | Evita beco sem saída | Texto, desenho, código |
| 3 | Gestores, Secretarias, Segurança | Até lá, ajustar botões e notas para não prometer envio; voltam junto com o formulário | O clique passa a entregar o que diz | Texto, código |
| 4 | Fundamental, Médio | Melhorar a indicação: mensagem própria para cada um, "Copiar link" como segunda opção e, na família, ver a mensagem antes | É a única ação da família; reduz receio e falta de WhatsApp | Texto, código |
| 5 | Gestores | Resumo de uma página para imprimir: problema, limites, perguntas, proteção e endereço | Quem se interessa leva à reunião; funciona sem formulário | Texto, desenho, código |
| 6 | Fundamental | Descer o bloco do diretor e trocar "Clique aqui" por um nome que diga o destino | Família segue no próprio caminho | Texto, código |
| 7 | Segurança | No fim, duas saídas claras: família indica, escola pede demonstração | A dúvida sobre dados não encerra o percurso | Texto, desenho, código |
| 8 | Primeira | Manter a escolha; só ampliar o rótulo para "Sou gestor ou secretaria" | A rede se reconhece na entrada | Texto |
| 9 | Demonstração, Secretarias | Título que sirva a escola e rede; um só nome de botão por página | Menos dúvida no último passo | Texto, código |
| 10 | Todas | Separar a origem do pedido (Fundamental, Médio, indicação), hoje somada em "inicio" (`site/partes.ts:54`) | Mostra qual caminho funciona | Código |

### Como conferir sem rastrear ninguém

- Contar pedidos por origem e tema que já vão no endereço (`?de=`, `?tema=`), sem cookies. A origem é gravada; o tema entra só como texto da mensagem, que a pessoa pode mudar (`site/pedido.ts:24,88`).
- Antes de divulgar, pedir a 5 adultos (famílias e gestores) que façam o caminho no celular e digam onde pararam. Sem anotar nomes.
- Perguntar na demonstração como a pessoa conheceu o sistema.

### Perguntas para o dono

1. **Quem responde pelos pedidos e em qual e-mail?** Recomendo um responsável e um e-mail só para o produto.
2. **Onde o site ficará antes de divulgar?** Os termos do GitHub Pages não permitem uso comercial (`docs/SITE.md:73`). Recomendo domínio próprio com outra hospedagem.
3. **O aluno do Médio deve falar direto com a direção?** Recomendo que a chamada peça para mostrar à família, que então leva à escola.
4. **Que prazo de resposta dá para cumprir?** Recomendo "em até 5 dias úteis" só se houver quem garanta; senão, sem prazo.
5. **Haverá um contato público antes do formulário (e-mail ou WhatsApp)?** Recomendo só o e-mail, e apenas depois de definidos o responsável e o aviso de privacidade.

### Decisão do CEO

- **Primeiro, a pergunta 1.** Com responsável e e-mail definidos, as melhorias 2 e 3 (soluções provisórias) deixam de ser necessárias.
- **Fazer agora, se o dono aprovar:** 4, 6, 7, 8 e 9. Não dependem do formulário.
- **Deixar para depois:** 5 (resumo para imprimir) e 10 (origem dos pedidos), que só rendem com pedidos chegando.

## 2. Textos

Só os trechos que mudam. O que não aparece aqui continua igual. `{link}` é o endereço completo de `gestores.html`.

### Melhoria 4: indicação

**Mensagem da família** (`site/partes.ts:60`; usada no Fundamental, na Segurança e na primeira página)
- Atual: "Olá! Conheci o EducaGame Evolui, um sistema de ensino que aproxima a família e ajuda na gestão da escola. Pode interessar à direção: {link}"
- Novo: "Olá! Conheci o EducaGame Evolui, um sistema de ensino alinhado à BNCC. Com ele, a família acompanha a presença e o aprendizado, e a direção cuida da gestão no mesmo lugar. Gostaria que a nossa escola conhecesse: {link}"

**Mensagem do aluno** (nova; usada no Médio, em `site/partes.ts:129` e `site/medio.html:74`)
- Atual: a mesma da família.
- Novo: "Oi! Conheci o EducaGame Evolui, um sistema de ensino que mostra ao aluno o que ele já domina e qual é o próximo passo. Quem contrata é a escola. Você pode ver se serve para a nossa? {link}"

**Copiar link** (novo; segunda opção, ao lado do botão em `site/fundamental.html:98` e `site/medio.html:74`; copia só o `{link}`)
- Botão: "Copiar link"
- Depois de copiar: "Link copiado. Agora é só colar na conversa ou no e-mail."
- Se o navegador não deixar: "Não deu para copiar. Selecione o endereço e copie: {link}"

| Onde | Atual | Novo |
|---|---|---|
| `site/fundamental.html:97`, antes da prévia | Envie uma mensagem pronta pelo WhatsApp. Você escolhe para quem mandar. | Esta é a mensagem que vai abrir no WhatsApp. Você pode mudar o texto e escolhe para quem mandar. |
| `site/fundamental.html:98` | Quero isso na nossa escola | Quero na escola (igual ao botão da abertura) |
| `site/medio.html:73` | Envie uma mensagem pronta pelo WhatsApp para a direção, o grêmio ou um professor. Você escolhe para quem mandar. | Envie uma mensagem pronta pelo WhatsApp, ou copie o link, para a direção, o grêmio ou um professor. Você escolhe para quem mandar. |

A prévia mostra a mensagem da família inteira, igual à que será enviada.

### Melhoria 6: bloco do diretor no Fundamental

Sai de `site/fundamental.html:12-21` e vai para depois do bloco "A escola ainda não usa? Mostre para a direção." (`:93-102`), como último antes do rodapé. Assim a família chega à própria ação primeiro.
- Título (`:15`), sem mudança: "Você é diretor ou gestor educacional?"
- Texto (`:16`), sem mudança: "Veja o que o EducaGame Evolui resolve na rotina da sua escola ou da sua rede."
- Botão (`:17`): de "Clique aqui" para "Ver a página para gestores"

### Melhoria 7: fim da Segurança

No lugar de `{{CHAMADA}}` (`site/seguranca.html:94`; texto atual em `site/partes.ts:165-167`: "Veja com a sua equipe antes de decidir", com "Pedir demonstração").
- Título do bloco: "Qual é o próximo passo para você?"

| Saída | Título | Texto | Botão |
|---|---|---|---|
| Família | Sou da família | A escola ainda não usa? Envie uma mensagem pronta pelo WhatsApp. Você escolhe para quem mandar. | Quero na escola |
| Escola | Sou da escola ou da rede | Veja o sistema com a sua equipe, em uma escola fictícia, e tire as dúvidas sobre os dados. Sem compromisso. | Pedir demonstração |

### Melhoria 8: primeira página

- `site/cenas/palco.ts:73`: de "Sou gestor" para "Sou gestor ou secretaria". O destino continua `gestores.html`.

### Melhoria 9: demonstração e nome dos botões

| Onde | Atual | Novo |
|---|---|---|
| `site/demonstracao.html:13` | Vamos conversar sobre a sua escola | Vamos conversar sobre a sua escola ou rede |
| `site/demonstracao.html:14` | Conte um pouco sobre ela e mostramos o que interessa a vocês. Pedir a demonstração não obriga ninguém a contratar. | Conte o que mais preocupa hoje e mostramos o que interessa a vocês. Conversar não obriga ninguém a contratar. |
| `site/demonstracao.html:73` | Ajuda contar quantos alunos a escola tem. | Ajuda contar quantos alunos a escola tem ou quantas escolas a rede tem. |
| `site/partes.ts:167`, chamada do fim, só em Secretarias | Pedir demonstração | Conversar sobre um piloto |
| `site/partes.ts:184`, rodapé, só em Secretarias | Pedir demonstração | Conversar sobre um piloto |

Nas outras páginas, a chamada e o rodapé continuam com "Pedir demonstração". O botão do formulário (`site/demonstracao.html:82`) também.

## 3. Desenho

Sem etapa própria nesta rodada: as cinco melhorias reaproveitam blocos e botões que já existiam. Aplicadas em 29/12/2026.
