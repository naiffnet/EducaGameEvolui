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

## Rodada 2: três menus

### 1. Propósito e jornada

Decisão do dono: menu com Fundamental, Médio e Gestores. Secretarias entra em Gestores. Segurança sai do menu e fica só com link dentro das páginas.

**Propósito:** ajudar escola e família a ver cedo o que cada aluno aprendeu e do que precisa, para agir a tempo.

**Dor central (hipótese):** quando a falta, a dificuldade ou o atraso aparece, já é tarde, porque a informação está espalhada. Para conferir sem rastrear: perguntar em cada conversa "quando você costuma descobrir o problema?" e anotar a resposta sem nomes.

Nas fontes, "guia" é `src/components/GamificationManual/roleGuides.ts`. Dores e custos são hipóteses. Partes do sistema podem ser desligadas pela escola.

| Público | Dor | O que custa | O que o sistema faz hoje (onde conferi) | O que não resolve |
|---|---|---|---|---|
| Aluno | Não sabe o que falta aprender | Desânimo, desistir de tentar | Próximo passo, treino, progresso por habilidade, nova chance (guia 37-39, 94; `pedagogy.ts:21`) | Não substitui estudo nem aula; não se cadastra sozinho |
| Família | Só sabe no boletim ou na reclamação | Ajuda tardia, conversa tensa | Recado da semana, faltas, habilidades, notas, mensagens (guia 163-175) | Depende do que a escola registra e de a escola contratar |
| Professor | Registro espalhado; é difícil ver quem não aprendeu | Retrabalho, recuperação tardia | Chamada, missões (app ou papel), avaliação por habilidade, resgate, observações (guia 74-96) | Não dá aula nem avalia sozinho; no começo dá mais trabalho |
| Direção e dono | Falta, atraso e caixa aparecem tarde | Aluno que sai, urgência, horas em planilha | Painel do Gestor, busca ativa, resultados, ouvidoria, pesquisas, financeiro, rematrícula (guia 128-143) | Não recebe pagamento, não emite nota (guia 140-141); sem ligação com outros sistemas (`site/gestores.html:127`) |
| Secretaria | Cada escola registra de um jeito | Evasão vista tarde, coleta repetida | As mesmas ferramentas em cada escola; busca ativa; resultados por turma (guia 130-131); dados separados por escola (`site/secretarias.html:31`) | Sem painel da rede e sem Educacenso (`site/secretarias.html:44`) |

A conferir pelo código antes de republicar: "taxas do Censo Escolar" (`site/secretarias.html:28`) e exportação de indicadores (`:44`). O guia só mostra PDF no painel pedagógico e CSV no financeiro (guia 129, 141).

### 2. Por que a página atual não convence

1. A abertura não diz que é um sistema de ensino, nem para quem; "o problema" fica vago (`site/partes.ts:143-145`).
2. A página começa em seis problemas soltos, sem a dor que os une (`site/gestores.html:14-23`), e logo faz conta de dinheiro, antes de mostrar o que o sistema faz (`:56-57`).
3. O professor ganha um parágrafo quase no fim, sem a dinâmica de ensino (`site/gestores.html:104-105`). A secretaria é mandada embora já na abertura (`site/partes.ts:148`).
4. Há muita lista de área e de lei, e nenhum caminho do dia a dia (`site/gestores.html:75-94`).
5. No Médio, o botão de compra fala com o aluno e o manda à direção (`site/medio.html:72-76`; `site/partes.ts:139`). Contraria a regra de falar com adultos.

### 3. Gestores (`site/gestores.html`)

| # | Seção | Objetivo e público | Ação | Destino do que existe |
|---|---|---|---|---|
| 1 | Abertura | Dizer o que é, a dor central e os três públicos; atalhos para Professores, Direção e Secretarias | Pedir demonstração | Fica; o atalho de secretarias vira `#rede` |
| 2 | Problemas | Direção se reconhece em um problema | Quero resolver isso (`?tema=`) | Fica |
| 3 | Como o ensino acontece | Professor: ensina e propõe, aluno entrega, professor avalia, avanço aparece, família e gestão acompanham | Nenhuma | Nova, com base em `pedagogy.ts:10-16` |
| 4 | Para professores | O que muda na rotina; a nota e a decisão são dele; o começo dá trabalho | Levar à direção (copiar link) | Funde "Quem educa" e a pergunta do trabalho |
| 5 | Para direção, coordenação e donos | O começo do dia no Painel do Gestor; quatro frentes: ensino, permanência, famílias, gestão e caixa; começar por uma prioridade | Pedir demonstração | Funde as áreas e "Comece pequeno"; sai o cartão "Proteção" |
| 6 | Conta da saída de alunos | Dono de escola particular vê o que está em jogo | Quero ver esses sinais | Fica, menor, depois da direção |
| 7 | Para secretarias (`#rede`) | Três ganhos, piloto em uma escola e o limite "sem painel da rede" | Pedir orçamento para a rede | Vem de `secretarias.html`; conectividade vira uma frase sobre papel |
| 8 | Leis e dados | Dar confiança a quem assina | Ver como os dados são protegidos (link para Segurança) | Fica, mais curta |
| 9 | Perguntas | Responder objeções, fechadas menos a primeira | Nenhuma | Fica; entra "Como é o orçamento para a rede?" |
| 10 | Chamada final | Uma saída para a escola e outra para a rede | Os dois pedidos | Fica, com dois botões |

Para não cansar: cada público acha a sua parte pelo atalho, e cada seção cabe em uma ou duas telas de celular (conferir no desenho).

### 4. Fundamental e Médio

Os blocos atuais ficam. Muda só isto:

| # | Fundamental (`site/fundamental.html`) | Médio (`site/medio.html`) |
|---|---|---|
| 1 | Abertura: dizer que é o sistema de ensino usado pela escola. Ação: Quero na escola | Abertura: o mesmo. Ação: Mostrar à minha família |
| 2 | "Mais perto da escola" sobe, começando pela dor "saber só no boletim" | "Estudar com mais clareza", começando por "não saber por onde começar" |
| 3 | A semana de Lia, seguida de Quero na escola | O esforço ganha um rosto |
| 4 | O esforço aparece | Novo e curto, "Para a família": faltas, habilidades e recado. Ação: Quero na escola |
| 5 | Tranquilidade e perguntas | O combinado e perguntas |
| 6 | Indicação (Quero na escola, Copiar link) | Chamada final: mostrar à família; sai o pedido para o aluno ir à direção ou ao grêmio |
| 7 | Caminho para Gestores, por último | Não tem |

### 5. Uma ação por público

| Público | Ação principal | Destino | Onde se repete |
|---|---|---|---|
| Aluno | Mostrar à minha família | WhatsApp com mensagem pronta; Copiar link | Médio: abertura e fim |
| Família | Quero na escola | WhatsApp com a mensagem da família | Primeira página; Fundamental: abertura, após a semana, fim; Médio: bloco da família |
| Professor | Levar à direção | Copiar o link de `gestores.html` | Gestores: seção 4 |
| Direção e dono | Pedir demonstração | `demonstracao.html?de=gestores` | Gestores: abertura, seções 2, 5, 6 e 10; rodapé |
| Secretaria | Pedir orçamento para a rede | `demonstracao.html?de=secretarias` | Gestores: seções 7 e 10 |

**Para o código:** a origem `secretarias` já é aceita (`server/site/pedidos.ts:23`; `site/pedido.ts:8`). Tirar Secretarias e Segurança de `MENU` (`site/partes.ts:47`) também os tira do rodapé. Trocar "Escolas" por "Gestores" nas portas (`site/cenas/palco.ts:103`). Fazer `secretarias.html` levar a `gestores.html#rede`, para não quebrar links já enviados. Atualizar `docs/SITE.md`.

**Pendência do dono:** o formulário segue desligado até haver responsável e e-mail. A página é planejada com ele ligado; até lá, os dois pedidos não chegam a ninguém.

**Perguntas para o dono:** (a) No orçamento da rede, o que entra na conta (escolas, alunos, partes)? (b) Dá para oferecer o piloto em uma escola, e em que condições?

### 6. Textos da rodada 2

"Demonstração" = `demonstracao.html?de=gestores`. "Orçamento" = `demonstracao.html?de=secretarias`. Primeira página: fica igual.

#### Gestores (`site/gestores.html`)

**Busca (SEO)**
- Título: "Sistema de ensino e gestão para escolas e redes"
- Descrição: "Veja cedo quem está faltando, quem ainda não aprendeu e o que vai vencer. Para professores, direção e secretarias, do Fundamental ao Médio."

**1. Abertura** (`PALCO_GESTORES`)
- Palavra: ANTES (fica igual)
- Título: "O aluno some aos poucos. Perceba antes."
- Texto: "Um sistema de ensino e gestão que mostra cedo quem está faltando, quem ainda não aprendeu e o que vai vencer."
- Botão: "Pedir demonstração" → Demonstração
- Nota: "Sem compromisso. São só quatro campos obrigatórios." (fica igual)

| Atalho | Complemento | Destino |
|---|---|---|
| Professores | quem precisa de ajuda | `#professores` |
| Direção | o que resolver hoje | `#direcao` |
| Secretarias | orçamento para a rede | `#rede` |

**2. Problemas** (`#dores`)
- h2: "O que mais tira o seu sono?" (fica igual)
- Texto: "Escolha um e veja o que muda." (fica igual)
- Botão de cada item: "Quero resolver isso" → Demonstração, com o `&tema=` atual

| Problema | Hoje | Título do que muda | O que muda |
|---|---|---|---|
| Alunos faltando | Ele faltou na segunda, depois a semana inteira. Quando alguém liga, já não quer voltar. | O sinal aparece nas primeiras faltas | A escola define quantas faltas geram o alerta. A equipe registra cada contato com a família e acompanha o caso. |
| Famílias distantes | A família só é chamada quando há problema. A conversa já começa tensa. | Toda semana há um recado para ler | Ele se monta com o que a escola já registrou. A família chega à reunião sabendo o que aconteceu. |
| Dinheiro da escola | O mês está acabando e falta dinheiro para a folha. Só então alguém soma os atrasos. | O que vence e o que atrasou, à vista | Você vê as contas dos próximos 7 dias e as mensalidades em atraso. A cobrança vai só para os responsáveis. |
| Turma desanimada | Ele entrega a prova em branco. Diz que não nasceu para isso. | Cada avanço conta e fica visível | O aluno tem metas possíveis e uma nova chance quando erra. Assim, ele vê que consegue avançar. |
| BNCC na prática | A habilidade está no plano de aula. No conselho, ninguém sabe dizer quem aprendeu. | Habilidade por habilidade, turma por turma | Coordenação e professores olham para o mesmo registro. Dá para mudar o rumo ainda no bimestre. |
| Planilhas demais | A planilha está no computador de uma pessoa. E hoje ela não veio. | Um registro só, no mesmo lugar | A equipe anota uma vez. A direção encontra sem precisar pedir. |

**3. Como o ensino acontece** (`#como-ensina`, nova)
- h2: "O professor ensina. O sistema mostra quem aprendeu."
- Texto: "Cinco passos, da aula até a conversa em casa."
1. **O professor ensina e propõe.** Ele dá a aula e define a atividade, a forma de entrega e o prazo.
2. **O aluno faz e entrega.** Pelo celular ou no papel, sozinho ou em grupo.
3. **O professor avalia.** Só ele aprova, dá a nota e comenta.
4. **O avanço aparece.** O aluno vê o que já aprendeu e ganha reconhecimento por isso.
5. **Família e escola acompanham.** Quem precisa de ajuda é visto enquanto ainda dá tempo.
- Botão: nenhum

**4. Para professores** (`#professores`, foto atual `F_SALA`)
- Linha acima do h2: "Para professores"
- h2: "A prova voltou. A matéria já é outra."
- Texto: "E quem não entendeu ficou para trás. Aqui, você vê isso a cada habilidade avaliada."
- Itens:
  - **Saiba quem precisa voltar.** Você avalia por habilidade da BNCC e vê quem já domina.
  - **Dê uma nova chance.** A recuperação vai só para quem tentou e ainda não aprendeu.
  - **Registre uma vez.** O recado da família se monta com o que a escola já anotou.
  - **Inclua quem não tem celular.** Imprima a atividade. O reconhecimento é o mesmo.
- Destaque: "A nota é sua. A palavra final também."
- Nota: "No começo, dá um pouco mais de trabalho preparar as atividades. Comece com poucas."
- Botão: "Copiar link para a direção" → copia `{link}` de `gestores.html`
- Avisos depois de copiar: ficam iguais aos de "Copiar link"

**5. Para direção, coordenação e donos** (`#direcao`)
- Linha acima do h2: "Para direção, coordenação e donos de escola"
- h2: "O portão vai abrir. O que precisa de você hoje?"
- Texto: "Comece o dia sabendo onde agir. Sem caçar planilha nem esperar a reunião."
- Três avisos de exemplo:
  - Agir hoje: "2 alunos com faltas em alerta e sem acompanhamento"
  - Agir hoje: "1 relato urgente na ouvidoria"
  - Acompanhar: "3 contas vencem nos próximos 7 dias"
- Nota: "Exemplo fictício, com avisos que existem no sistema."
- Subtítulo: "Quatro frentes, um lugar só"
  - **Ensino.** Veja o que cada turma já aprendeu e mude o rumo ainda no bimestre.
  - **Permanência.** Saiba quem está se afastando e o que já foi feito para trazer de volta.
  - **Famílias.** Avise, converse e escute, com pesquisas e uma ouvidoria sigilosa.
  - **Gestão e caixa.** Cadastros, rematrícula, contas e mensalidades seguem organizados.
- Subtítulo: "Comece pelo que mais incomoda"
- Texto: "Escolha uma prioridade e prepare a equipe com o manual de cada perfil. O resto entra quando vocês quiserem."
- Botão: "Pedir demonstração" → Demonstração

**6. Conta da saída de alunos** (`#conta`, menor)
- h2: "Quanto custa perder um aluno?" (fica igual)
- Texto: "Para escolas particulares: faça a conta com os seus números."
- Campos e "Deixam de entrar em 12 meses": ficam iguais
- Texto do resultado: "Nem toda saída dá para evitar. Mas as faltas deixam rastro, e você pode ver cedo."
- Botão: "Quero ver esses sinais" → Demonstração, com `&tema=faltas` (fica igual)

**7. Para secretarias** (`#rede`)
- Linha acima do h2: "Para secretarias municipais de educação"
- h2: "Quer aplicar isso em toda a sua rede de escolas?"
- Texto: "Entre em contato e faça um orçamento. Conte o tamanho da rede e o que mais preocupa hoje."
- Itens:
  - **Todas as escolas falam a mesma língua.** Aprovação, reprovação e abandono são calculados como no Censo Escolar.
  - **A busca ativa fica registrada.** Cada contato e cada encaminhamento têm histórico na escola.
  - **Menos coleta repetida.** Cada escola exporta os resultados por turma em planilha.
- Frase: "A internet falha em parte das escolas? As atividades também funcionam no papel."
- Subtítulo: "Dá para começar por uma escola"
- Texto: "Veja como funciona na sua realidade. Depois, a secretaria decide se leva para as outras."
- Aviso, título: "O que é bom saber agora"
- Aviso, texto: "Ainda não há painel único da rede: os dados saem por escola. Também não há ligação automática com o Educacenso."
- Botão: "Pedir orçamento para a rede" → Orçamento
- Nota: "O valor depende do número de escolas, de alunos e das partes escolhidas."

**8. Leis e dados** (`#leis`)
- h2: "Quem assina precisa confiar"
- Texto: "O sistema é alinhado à BNCC e ajuda a escola a cumprir as regras."
- Itens:
  - **BNCC.** Habilidades do Fundamental e do Médio, com o texto oficial.
  - **Lei de Diretrizes e Bases.** Apoio à frequência, à avaliação contínua e à recuperação.
  - **Resolução CNE/CEB nº 7/2025.** Apoio à busca ativa, aos indicadores e ao tempo integral.
  - **Lei nº 15.100/2025.** Celular só para aprender, com orientação do professor. Há alternativa em papel.
  - **LGPD e Lei nº 15.211/2025.** Cada pessoa vê o que a função permite. Sem propaganda e sem sorteios.
- Nota: "Não substitui a assessoria jurídica. Alinhamento não é selo nem aprovação do Ministério da Educação."
- Link: "Ver como os dados são protegidos" → `seguranca.html`

**9. Perguntas** (`#em-desenvolvimento`; só a primeira aberta)
- h2: "O que perguntar antes de contratar" (fica igual)

| Pergunta | Resposta |
|---|---|
| Serve para escola pública e particular? | Sim. A pública controla repasses e doações, e a particular liga também as mensalidades. |
| Quanto custa? | Depende do tamanho da escola e das partes escolhidas. Conte isso no pedido de demonstração. |
| Como é o orçamento para a rede? | Depende do número de escolas, de alunos e das partes escolhidas. Conte isso no pedido, e dá para começar por uma escola. |
| Preciso trocar o sistema que já uso? | Não necessariamente: a escola pode usar só as partes que faltam. Hoje não há ligação automática com outros sistemas, e o cadastro dos alunos é feito um a um. |
| Recebe pagamentos ou emite nota fiscal? | Não. É um controle da gestão, e os dados podem ser exportados para a contabilidade. |
| Garante notas melhores? | Não fazemos essa promessa. O sistema ajuda a escola a ver cedo e agir a tempo. |
| Quais escolas já usam? | Ainda não temos escolas clientes para citar. Por isso, convidamos você a ver o sistema funcionando antes de decidir. |

Sai "O professor vai trabalhar mais?": a resposta foi para a seção 4.

**10. Chamada final** (`{{CHAMADA}}`)
- h2: "Veja funcionando antes de decidir"
- Texto: "Traga a coordenação e um professor. Mostramos tudo em uma escola fictícia, sem compromisso."
- Botão principal: "Pedir demonstração" → Demonstração
- Segundo botão: "Pedir orçamento para a rede" → Orçamento
- Rodapé: "Pedir demonstração" (fica igual)

#### Fundamental (`site/fundamental.html`)

Ordem nova: abertura, `#em-casa`, `#semana`, o esforço aparece, tranquilidade, perguntas, indicação, caminho para Gestores.

- **Abertura, texto.** Sai: "Toda semana, um recado curto conta como ele ou ela está indo na escola." Entra: "Um sistema de ensino usado pela escola. Toda semana, um recado curto conta como seu filho ou sua filha está indo." O resto fica igual.
- **`#em-casa` sobe para logo depois da abertura.**
  - h2 novo: "“Como foi na escola?” “Normal.”"
  - Texto novo: "E a dificuldade só aparece no boletim. Aqui, você fica sabendo enquanto ainda dá tempo de ajudar."
  - Os quatro itens ficam iguais.
- **`#semana` desce uma posição.** Textos ficam iguais. Entra no fim:
  - Frase: "Quer receber esse recado também? A escola precisa usar o sistema."
  - Botão: "Quero na escola" → `{{INDICAR}}`
  - Nota: "Abre uma mensagem pronta no WhatsApp. Você escolhe para quem mandar."
- **Caminho para Gestores, texto.** Entra: "Veja o que muda para professores, direção e secretarias." Título e botão ficam iguais.
- O esforço aparece, tranquilidade, perguntas, indicação e SEO: fica igual.

#### Médio (`site/medio.html`)

Ordem nova: abertura, `#para-voce`, `#evolucao`, `#para-a-familia` (novo), o combinado, perguntas, chamada final.

- **Abertura.** Título e atalhos ficam iguais.
  - Texto: "Um sistema de ensino usado pela escola. Você vê o que já domina e qual é o próximo passo."
  - Botão: "Mostrar à minha família" → WhatsApp com a mensagem nova do aluno
  - Nota: "Abre uma mensagem pronta no WhatsApp. Você escolhe para quem mandar." (fica igual)
- **`#para-voce`.** Os quatro itens ficam iguais.
  - h2: "Tem prova chegando. Por onde você começa?"
  - Texto: "Sem saber o que falta, tudo parece urgente. Aqui, você vê o próximo passo."
- **`#evolucao`:** fica igual.
- **`#para-a-familia`, novo.**
  - Linha acima do h2: "Para a família"
  - h2: "“Tá tudo bem na escola.” Será?"
  - Texto: "No Médio, eles contam menos. Você pode acompanhar sem transformar o jantar em interrogatório."
  - Itens:
    - **Faltas.** Veja as presenças e as faltas que a escola registrou.
    - **Aprendizado.** Saiba o que já foi dominado e o que vem depois.
    - **Recado da semana.** Leia em poucos minutos e tenha assunto para conversar.
  - Botão: "Quero na escola" → `{{INDICAR}}` (mensagem da família, com o link de `gestores.html`)
  - Nota: "Abre uma mensagem pronta para a direção. Você escolhe para quem mandar."
- **O combinado:** fica igual.
- **Perguntas.** Só muda a resposta de "Posso me cadastrar sozinho?": "Não. A escola contrata o sistema e cria a sua conta. Se a sua ainda não usa, mostre esta página à sua família."
- **Chamada final.**
  - h2: "Gostou? Mostre em casa."
  - Texto: "Quem fala com a escola é a sua família. Mande a mensagem pronta e vejam juntos."
  - Botão: "Mostrar à minha família" → WhatsApp com a mensagem nova do aluno
  - Segundo botão: "Copiar link" → copia o endereço de `medio.html`, não o de `gestores.html`
  - Sai: "Quer isso na sua escola?", o pedido à direção, ao grêmio ou ao professor e o botão "Quero na minha escola".
- **SEO:** fica igual.

**Mensagem do aluno** (`MENSAGEM_ALUNO`, em `site/partes.ts`; `{link do Médio}` = endereço completo de `medio.html`)
- "Oi! Achei um sistema de ensino para o Ensino Médio, o EducaGame Evolui. Ele mostra o que eu já aprendi e qual é o próximo passo, e vocês também conseguem acompanhar. Quem contrata é a escola. Dá uma olhada? {link do Médio}"

#### Demonstração para a rede (`demonstracao.html?de=secretarias`)

Só com essa origem. Nas outras, tudo fica igual.

| Onde | Texto para a rede |
|---|---|
| h1 | Peça um orçamento para a sua rede |
| Texto de abertura | Conte quantas escolas a rede tem e o que mais preocupa hoje. Pedir o orçamento não obriga ninguém a contratar. |
| Título dos campos | Dados para o orçamento |
| Campo da escola | Nome da rede ou da secretaria |
| Erro desse campo | Escreva o nome da rede ou da secretaria. |
| Campo da mensagem | Conte sobre a sua rede (opcional) |
| Ajuda da mensagem | Quantas escolas e quantos alunos a rede tem? Quer começar por uma escola ou por todas? Não escreva nomes nem dados de alunos. |
| Botão | Pedir orçamento para a rede |
| Quem vale a pena convidar | Alguém da secretaria, um diretor e um professor. O professor costuma fazer as perguntas mais úteis. |

"Sua função" já vem em "Secretaria de educação", e a pessoa pode mudar. O aviso de pedido recebido e "O que mostramos" ficam iguais.

### 7. Desenho da rodada 2

**Ideia:** cada público tem a sua cor, do atalho da abertura até a sua seção. Cada seção tem uma forma própria: caminho, foto que atravessa a borda, avisos gigantes, convite em palco.

#### Cores dos públicos

| Público | Cor | Com branco | Sobre `--folha` | Ícone do atalho |
|---|---|---|---|---|
| Professores | `#b84a00` (laranja queimado) | 5,2 | 4,7 | `professor` |
| Direção | `#1a56e8` (azul da página) | 5,9 | 5,3 | `grafico` |
| Secretarias | `#08707f` (petróleo) | 5,8 | 5,1 | `rede` |

A cor nunca vem sozinha: o nome do público está sempre escrito. Uma regra só pinta tudo:

```css
:is(.pilulas, .atalhos) a[href="#professores"], #professores { --cor: #b84a00; }
:is(.pilulas, .atalhos) a[href="#direcao"], #direcao { --cor: #1a56e8; }
:is(.pilulas, .atalhos) a[href="#rede"], #rede { --cor: #08707f; }
.pilulas a[href^="#"] strong { color: var(--cor); } /* vale também no Fundamental e no Médio */
.publico { --foco: var(--cor); --secao: clamp(48px, 7vw, 104px); }
p.para-quem { display: inline-block; margin-bottom: 16px; padding: 6px 14px; border-radius: 999px; background: #fff; color: var(--cor); font-size: 1rem; font-weight: 700; line-height: 1.3; }
:is(.secao-cor, .chamada.escura) .botao-linha { color: #fff; border-color: #fff; }
:is(.secao-cor, .chamada.escura) .botao-linha:hover { background: #fff; color: #131316; }
```

`#professores`, `#direcao` e `#rede` são `<div class="publico">` que envolvem as seções do público. `.para-quem` é a "linha acima do h2".

#### Menu e portas

Menu: "Ensino Fundamental", "Ensino Médio", "Gestores", com as classes atuais. Portas do palco: "Fundamental", "Médio", "Gestores". Celular: as portas já aparecem no alto da abertura, e os nomes completos ficam em "Menu".

#### Faixa de atalhos (`.atalhos`)

Vai direto em `<main>`, **depois de `#dores`**, porque na abertura os três atalhos já aparecem. HTML: `<nav class="atalhos" aria-label="Escolha o seu público">` com três links: Professores, Direção, Secretarias.

- **Computador (1080 px ou mais):** gruda embaixo do cabeçalho, que tem 80 px.
- **Celular e tablet:** só em Gestores, o cabeçalho sobe com a página e a faixa gruda no topo. Assim, só 52 px ficam ocupados.
- **Onde estou:** o atalho se enche com a cor quando a seção cruza o meio da tela. Navegador sem esse recurso mostra a faixa sem o preenchimento, e os links funcionam.

```css
.atalhos { position: sticky; top: 80px; z-index: 15; display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); background: #fff; border-bottom: 1px solid var(--linha); }
.atalhos a { display: grid; place-items: center; min-height: 52px; padding: 6px 4px; border-bottom: 4px solid var(--cor); color: var(--cor); font-size: clamp(.9375rem, .85rem + .4vw, 1.125rem); font-weight: 700; text-decoration: none; }
.atalhos a:hover { text-decoration: underline; }
.atalhos a:focus-visible { outline-color: var(--tinta); outline-offset: -4px; }
.atalhos ~ *, #conta { scroll-margin-top: 56px; } /* soma com os 88 px do html */
@media (max-width: 1079px) { @supports selector(:has(a)) {
  html:has(.atalhos) { scroll-padding-top: 8px; }
  body:has(.atalhos) .topo { position: static; }
  .atalhos { top: 0; }
} }
@supports (timeline-scope: --a) {
  main { timeline-scope: --professores, --direcao, --rede; }
  .publico { view-timeline-inset: 49% 49%; }
  #professores { view-timeline-name: --professores; } #direcao { view-timeline-name: --direcao; } #rede { view-timeline-name: --rede; }
  .atalhos a { animation: aqui linear; }
  .atalhos a[href="#professores"] { animation-timeline: --professores; } .atalhos a[href="#direcao"] { animation-timeline: --direcao; } .atalhos a[href="#rede"] { animation-timeline: --rede; }
}
@keyframes aqui { from, to { background: var(--cor); color: #fff; } }
```

É troca de cor, sem movimento: pode ficar fora do bloco de `prefers-reduced-motion`. Na impressão, esconder `.atalhos`.

#### Gestores, seção por seção

| # | Seção e fundo | Classes e imagens | Computador | Celular |
|---|---|---|---|---|
| 1 | Abertura, azul | Palco atual, ícones da tabela de cores | Igual | Igual; atalhos empilhados, 72 px cada |
| 2 | `#dores`, branco | `.escolha`, sem mudança | Igual | Igual |
| 3 | `#como-ensina`, `secao-folha` | `.titulo`, nova `.percurso` | Cinco colunas ligadas por uma linha | Linha na vertical, imagem à esquerda |
| 4a | Professores, `secao secao-cor` | `.com-foto`, `.para-quem`, `F_SALA`; o texto vem antes da foto no HTML, sem `foto-depois` | Texto à esquerda; a foto desce e invade o branco | Texto, depois foto |
| 4b | Professores, `secao` branca | Novas `.frentes` e `.cartaz`; `.nota`, `.acoes`, `.botao` | Quatro colunas; embaixo, a frase gigante, a nota e o botão | Itens dois a dois; o resto empilhado |
| 5a | Direção, `secao secao-cor` | `.para-quem`, `.lado-a-lado`, `.titulo`, nova `.avisos`, `.nota` | Título à esquerda, avisos à direita em escada | Título, depois os três avisos |
| 5b | Direção, `secao` branca | `.frentes` com ícones `livro`, `mochila`, `conversa`, `moedas`; nova `.comece` com `degraus` | Quatro colunas; painel com ícone, texto e botão em linha | Dois a dois, sem ícones; painel empilhado, sem ícone |
| 6 | `#conta`, `secao secao-folha secao-menor`, dentro de `#direcao` | `.conta`, `.resultado` | Duas colunas, título menor | Empilhado |
| 7a | Secretarias, `secao secao-cor convite` | `.para-quem`, `.botao botao-maior`, `.nota`, grupo de Mestres | Quase a tela toda: texto à esquerda, Mestres à direita | Título, texto, botão e nota na primeira tela; Mestres embaixo |
| 7b | Secretarias, `secao secao-cor`, sem espaço no alto | `.lado-a-lado`, `.livro`, `.aviso`, ícone `escolaGrande` | Ganhos à esquerda; piloto e aviso à direita | Ganhos, frase do papel, piloto, aviso |
| 8 | `#leis`, `secao escura` | `.lado-a-lado`, `.livro`, `.nota`, `.acoes` | Título e link à esquerda, leis à direita | Título, leis, nota, link |
| 9 | Perguntas, branco | Igual | Igual | Igual |
| 10 | Chamada, azul | `.chamada escura`; os dois botões em `.acoes`: `.botao` e `.botao botao-linha` | Lado a lado | Um embaixo do outro, largura toda |

**3. Caminho.** Cada `<li>` tem `<span class="marco">` com a imagem e um `<div>` com h3 e texto. Imagens (as fotos com `decorativa: true` e `tela: 15`): 1 `professora`; 2 `alunos-amigos`; 3 `professor-aluna`; 4 figura `CAMPEAO-FEMALE`; 5 `pai-filhos-tablet`.

```css
.percurso { --lado: 88px; counter-reset: passo; display: grid; gap: 28px; }
.percurso li { counter-increment: passo; position: relative; display: grid; grid-template-columns: var(--lado) minmax(0, 1fr); gap: 16px; }
.percurso li:not(:last-child)::before { content: ""; position: absolute; left: calc(var(--lado) / 2 - 3px); top: var(--lado); bottom: -28px; width: 6px; background: var(--cor); }
.marco { position: relative; width: var(--lado); height: var(--lado); }
.marco img { width: 100%; height: 100%; border: 5px solid var(--cor); border-radius: 50%; background: #fff; object-fit: cover; }
.marco img:not(.foto) { object-position: 50% 0; }
.marco::after { content: counter(passo); position: absolute; right: -6px; bottom: -4px; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; background: var(--noite); color: #fff; font: italic 900 1.4rem/1 var(--titulo); }
.percurso p { margin-top: 6px; color: var(--tinta-suave); }
@media (min-width: 900px) {
  .percurso { --lado: clamp(132px, 13vw, 176px); grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 24px; }
  .percurso li { grid-template-columns: minmax(0, 1fr); align-content: start; }
  .percurso li:not(:last-child)::before { left: var(--lado); right: -24px; top: calc(var(--lado) / 2 - 3px); bottom: auto; width: auto; height: 6px; }
}
```

**4 e 5b. Itens sem cartão.** `<ul class="frentes">`, com um traço da cor do público em cada item. "A nota é sua. A palavra final também." usa `<p class="cartaz">`.

```css
.frentes { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 9rem), 1fr)); gap: 24px 16px; }
.frentes li { padding-top: 14px; border-top: 6px solid var(--cor); }
.frentes h3 { font-size: 1.1875rem; } .frentes p { margin-top: 6px; color: var(--tinta-suave); font-size: 1rem; line-height: 1.5; }
.frentes .icone { display: none; }
p.cartaz { margin-block: 36px 16px; color: var(--cor); font-size: var(--t-secao); line-height: 1; }
@media (min-width: 900px) {
  .frentes { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 32px; }
  .frentes .icone { display: block; width: 120px; margin: 0 0 8px -8px; }
  #professores .retrato { z-index: 1; margin-bottom: calc(var(--secao) * -1.5); }
}
```

**5a. Os três avisos, peça de destaque.** O número vira imagem: gigante e inclinado, como a palavra do palco. "Agir hoje" é amarelo; "Acompanhar" é branco. Sem moldura de tela, sino, botão ou horário, para não parecer o sistema. HTML: `<li><strong>Agir hoje</strong><p><b>2</b> <span>alunos com faltas em alerta e sem acompanhamento</span></p></li>`. O leitor de tela lê na ordem certa. A nota "Exemplo fictício…" fica logo abaixo, sempre visível.

```css
.avisos { display: grid; gap: 14px; }
.avisos li { display: grid; grid-template-columns: 4.5rem minmax(0, 1fr); align-items: center; gap: 0 12px; padding: 14px 18px; border-radius: var(--canto); background: var(--amarelo); color: #131316; rotate: -1deg; }
.avisos li:last-child { background: #fff; }
.avisos strong { grid-area: 1 / 2; align-self: end; font-size: 1rem; text-decoration: underline 3px; text-underline-offset: 4px; }
.avisos p { display: contents; } .avisos p span { grid-area: 2 / 2; align-self: start; padding-top: 6px; font-size: 1.125rem; font-weight: 600; line-height: 1.3; }
.avisos b { grid-area: 1 / 1 / 3 / 2; font: italic 900 6rem/.8 var(--titulo); font-stretch: 72%; text-align: center; }
@media (min-width: 860px) { .avisos li { grid-template-columns: 8rem minmax(0, 1fr); width: 84%; padding: 22px 28px; } .avisos li:nth-child(2) { margin-left: 8%; } .avisos li:nth-child(3) { margin-left: 16%; } .avisos b { font-size: 9rem; } .avisos p span { font-size: 1.375rem; } }
.comece { display: grid; justify-items: start; align-items: center; gap: 16px 32px; margin-top: 40px; padding: clamp(24px, 3vw, 40px); border-radius: var(--canto-grande); background: var(--folha); }
.comece .icone { display: none; }
@media (min-width: 900px) { .comece { grid-template-columns: 150px minmax(0, 1fr) auto; } .comece .icone { display: block; } }
.secao-menor { --t-secao: clamp(1.9rem, 1.5rem + 1.6vw, 3rem); --secao: clamp(40px, 5vw, 72px); }
```

Os avisos chegam com a animação `cresce`: somar `.avisos li` ao seletor de `.vantagens .icone`, já dentro do bloco sem redução de movimento. **Não usar a foto `diretora` aqui:** parece ser a mesma pessoa de `F_SALA`, que nesta página é a professora.

**7. O convite, ponto mais forte depois da abertura.** É o maior título fora do palco, o único botão de 72 px e o único grupo de Mestres antes da chamada final. O botão e a nota **sobem** para logo depois do texto; os textos não mudam e o botão não se repete no fim da seção. Mestres: `grupo('MASTER_LINGUAS-FEMALE', 'MASTER_MAPAS-MALE', 'MASTER_ERAS-FEMALE')`, diferentes dos da chamada final. Em 7b, o piloto e "O que é bom saber agora" são dois `.aviso` brancos, um embaixo do outro; o ícone fica no primeiro.

```css
.convite { --t-secao: clamp(2.8rem, 1.3rem + 6vw, 6.75rem); overflow: clip; }
.convite .dentro { display: grid; gap: 28px 48px; align-items: end; }
.convite .lide { margin-block: 18px 24px; }
.convite .nota { margin-top: 14px; }
.convite .grupo-figuras { width: min(100%, 250px); margin-inline: auto; }
.convite + .secao { padding-top: 0; }
.botao-maior { min-height: 72px; padding-inline: 40px; font-size: 1.25rem; }
.secao-cor .aviso { color: var(--tinta); --tinta-suave: #4b4b52; }
.secao-cor .aviso + .aviso { margin-top: 16px; }
.aviso .icone { float: right; width: 96px; margin: -8px -8px 0 8px; }
@media (max-width: 599px) { .botao-maior, .chamada .acoes .botao { width: 100%; padding-inline: 14px; } .botao-maior { font-size: 1.125rem; } }
@media (min-width: 900px) { .convite .dentro { grid-template-columns: minmax(0, 7fr) minmax(0, 5fr); min-height: min(72svh, 720px); } .convite .grupo-figuras { width: 100%; } .aviso .icone { width: 150px; } }
```

#### Fundamental e Médio, só o que muda

- **Cartões mais curtos no celular, nas duas páginas** (`.vantagens`): ícone ao lado do texto. Hoje, os quatro cartões passam de duas telas.

```css
@media (max-width: 699px) { .vantagens li { grid-template-columns: 84px minmax(0, 1fr); gap: 4px 14px; padding: 18px; } .vantagens .icone { grid-row: 1 / 3; width: 96px; margin: 0 0 0 -8px; } .vantagens h3 { font-size: 1.25rem; } .vantagens :is(h3, p) { grid-column: 2; } }
```

- **Fundamental:** `#em-casa` continua em `secao-folha` e `#semana` em branco; só trocam de lugar. No fim da semana: frase em `.lide depois`, botão em `.acoes depois`, nota em `.nota`. No celular, a semana segue deslizando dentro da própria faixa.
- **Médio, `#para-a-familia`:** `secao escura`, para mostrar que agora a conversa é com o adulto. `.com-foto` com `retrato('mae-filha-licao')` (chave nova `F_LICAO`), `.para-quem`, itens em `.livro`, `.botao` e `.nota`. Computador: texto à esquerda, foto à direita. Celular: texto, itens, botão e foto por último.
- **Médio, chamada final:** mesmo bloco e mesmas figuras; só mudam os textos.

#### Conferir antes de publicar

1. Em 360 e 375 px: sem rolagem lateral, toques de 44 px ou mais e "Secretarias" inteiro na faixa.
2. Em 360 x 800, cada seção de Gestores em até duas telas. As alturas são estimativa. Se Secretarias passar, esconder os Mestres no celular; se Direção passar, reduzir `.avisos b` para 4,5rem.
3. Os três atalhos param com o título visível, no celular e no computador, e o cabeçalho não cobre a faixa.
4. Com movimento reduzido e com o texto do navegador em 200%, nada some nem se sobrepõe.

## Rodada 3 (29/12/2026): página Educadores refeita

O dono reprovou a versão anterior: sem espaço, sem organização, fotos posadas e textos que falavam em ficção. O que mudou e por quê:

- **Produto e dor na primeira tela.** Em um estudo de 2018, 57% do tempo de leitura ficou na primeira tela e 17% na segunda (https://www.nngroup.com/articles/scrolling-and-attention/). Por isso as três dores vêm logo depois da abertura.
- **Foto que conta a dor.** Foto só decorativa é ignorada (https://www.nngroup.com/articles/photos-as-web-content/).
- **Dado real no lugar de exemplo.** 21% do tempo de aula vai para manter a ordem (Talis 2024, pela Agência Brasil).
- **Mesma ordem para os três públicos:** dor, cena de uso, ganhos e convite.

Ainda falta, e só o dono pode dar: uma escola parceira para citar, preço, responsável e e-mail.
