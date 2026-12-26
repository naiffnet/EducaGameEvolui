# Modo Rede Local do Colégio — Documento de Arquitetura

**Status:** proposta, parcialmente implementada · **Data:** 06/12/2026 · **Revisado em:** 07/12/2026
**Relacionados:** [ANALISE_AI_PDLC.md](../ANALISE_AI_PDLC.md), [ADR 0003](adr/0003-sem-multi-tenancy-e-sem-gateway-pagamento-real-na-fase-1.md) (sem multi-tenancy na Fase 1), [ADR 0004](adr/0004-habilidades-por-materia-com-dominio-avaliado-pelo-professor.md) (habilidades por matéria), [ADR 0006](adr/0006-servidor-proprio-com-permissoes-por-funcao.md) (servidor próprio), [ADR 0007](adr/0007-supabase-gratuito-com-a-mesma-api.md) (Supabase)

> **O que já existe (07/12/2026):**
> - **Servidor da escola:** Node + SQLite embutido (`server/index.ts`), com login no servidor, senhas com scrypt e regras de leitura e gravação por função (`AccessRules.ts`). Como rodar: seção "Modo servidor da escola" do [README](../README.md).
> - **Alternativa na nuvem, gratuita:** a mesma API roda no Supabase ([docs/SUPABASE.md](SUPABASE.md)). É o modo do site publicado.
> - **Ainda no navegador:** cursos, financeiro, comunicados, ouvidoria e o catálogo da loja. A camada do jogo já é compartilhada (ADR 0009).
>
> **O que continua como proposta:** Postgres e `docker compose` no servidor local, PWA com cache offline, HTTPS com DNS local, a tela "Liberar internet" e o controle de acesso à internet pela rede. A seção 1 abaixo descreve o app como era em 06/12, antes do servidor.

## 0. Objetivo

O dono do produto quer que o EducaGameEvolui seja **a plataforma dominante na rede do colégio**. O aluno entra no Wi-Fi da escola e, pelo celular, acessa a plataforma inteira: missões ligadas às habilidades, notas, frequência e RPG. Ele **não acessa a internet sem autorização prévia do professor**. O produto também precisa ser vendável para vários colégios e cursinhos, cada um com os módulos do seu contrato.

Este documento diz o que construir, em que ordem e quais limites o produto não consegue superar.

---

## 1. Por que o app atual não funciona em rede

Hoje o app é uma SPA 100% client-side: `src/db/database.ts` grava tudo no `localStorage` do navegador. Em rede, isso significa:

- **cada celular tem um banco próprio.** A missão que o professor publica no notebook dele não chega ao celular do aluno, e a chamada feita na sala não aparece para a família;
- **a segurança fica no aparelho do usuário.** A senha-mestra de demo (`AuthUtils.ts`), o login por correspondência parcial (`AuthContext.tsx`) e o RBAC aplicado só na interface (`App.tsx`) podem ser burlados por qualquer aluno que abra o DevTools (achados 1–4 da `ANALISE_AI_PDLC.md`);
- **um aluno pode conceder XP a si mesmo** editando o `localStorage`.

Para os dados serem compartilhados, é preciso um **servidor com banco único**, autenticação no servidor e regras de negócio (XP, missões, domínio de habilidade, financeiro) executadas no servidor. Os motores puros em `src/engine/` (`EvolutionEngine`, `MissionEngine`, `SkillMasteryEngine`, `FinancialEngine`) já são funções sem dependência de React e podem ser **movidos quase sem mudança** para um pacote compartilhado entre front e back.

### 1.1 Arquitetura recomendada

```mermaid
flowchart LR
    subgraph Celulares["Celulares e notebooks (VLAN Alunos / Professores)"]
        PWA["SPA React como PWA<br/>(cache offline via service worker)"]
    end
    subgraph Servidor["Servidor do colégio (mini-PC)"]
        Caddy["Caddy / Nginx<br/>HTTPS + arquivos da SPA"]
        API["API Node.js (Fastify)<br/>auth, RBAC, motores, auditoria"]
        PG[("PostgreSQL")]
        Net["Serviço de Rede<br/>(adaptador de firewall)"]
    end
    FW["Firewall / Gateway<br/>(OPNsense, pfSense, MikroTik<br/>ou o próprio servidor)"]
    Cloud["Nuvem (opcional)<br/>licenças, backup, portal da família"]

    PWA -->|https://colegio-x.educagame.app| Caddy --> API --> PG
    API --> Net -->|API do firewall| FW
    API <-.->|sincronização outbound| Cloud
```

- **API Node + Fastify:** é a mesma linguagem do front (TypeScript), então os motores e os tipos de `src/types/index.ts` são reaproveitados. O Fastify tem validação por schema e bom desempenho.
- **PostgreSQL** (recomendado) em vez de SQLite. O SQLite atende um cursinho pequeno, mas tem um único escritor: em pico de chamada ou de entrega de missão, com centenas de alunos ao mesmo tempo, o Postgres é mais tranquilo. Ele também tem bom suporte a backup e replicação lógica para a nuvem. Para manter um único código, use um ORM/query builder que suporte os dois (Drizzle ou Kysely) e reserve o SQLite para testes e demo.
- **A SPA servida como PWA** pelo próprio servidor: o aluno não instala nada da loja, só "Adicionar à tela inicial".
- **Empacotamento:** `docker compose` (caddy + api + postgres + serviço de rede), com atualização puxada da nuvem e assinada.

### 1.2 Hardware: mini-PC x86 ou Raspberry Pi 5

A carga por aluno é baixa (JSON pequeno, poucas requisições por minuto). O gargalo real costuma ser o **Wi-Fi**, não o servidor.

| Critério | Raspberry Pi 5 (8 GB, SSD NVMe via HAT) | Mini-PC x86 (classe Intel N100 ou superior, 16 GB, SSD NVMe) |
|---|---|---|
| ~300 alunos simultâneos | Atende com folga | Atende com folga |
| ~1.500 alunos simultâneos | No limite: o Postgres disputa CPU e RAM com a API e os picos (chamada de todas as turmas às 7h) podem degradar | Atende, com margem para crescer e para o serviço de rede/DNS |
| Armazenamento | Cartão SD é ponto de falha. Exige SSD, que traz acessórios extras | SSD NVMe nativo, opção de segundo disco |
| Suporte e reposição | Montagem "maker", com fonte, case e cooler à parte | Produto fechado, fácil de comprar e trocar, com BIOS e Wake-on-LAN |
| Software | ARM64: quase tudo roda, mas com mais atritos | x86-64: nenhuma surpresa com imagens Docker |

**Recomendação: mini-PC x86 com 16 GB e SSD NVMe**, com nobreak e backup diário para a nuvem. O Pi 5 serve para **demo e piloto pequeno** (até poucas centenas de alunos). Acima de ~1.000 alunos, avalie dois nós ou um mini-PC mais forte (i5/Ryzen).

**Wi-Fi:** planeje APs de nível corporativo (UniFi, Aruba Instant On, TP-Link Omada, MikroTik) com **um AP por sala ou par de salas**. Um AP doméstico não aguenta 40 celulares ao mesmo tempo.

---

## 2. Desenho da rede

```mermaid
flowchart TB
    Internet((Internet))
    FW["Firewall / Gateway<br/>OPNsense · pfSense · MikroTik"]
    Internet --- FW
    FW --- SW["Switch gerenciável (VLANs)"]
    SW --- AP["APs Wi-Fi<br/>SSIDs mapeados em VLANs"]
    SW --- SRV["Servidor EducaGame<br/>VLAN Servidores (10.10.1.10)"]
    AP -.SSID 'Colegio-Alunos'.-> VA["VLAN 30 Alunos<br/>padrão: SEM internet"]
    AP -.SSID 'Colegio-Equipe'.-> VE["VLAN 20 Professores/Adm<br/>internet normal"]
    VA -->|permitido| SRV
    VA -.bloqueado, exceto liberações.-> Internet
```

| Item | Recomendação |
|---|---|
| SSID/VLAN | **SSID de alunos separado** (VLAN 30), com isolamento de clientes no AP, para que um celular não enxergue o outro. A equipe fica em outro SSID/VLAN. Servidores ficam numa VLAN própria. |
| DHCP | No firewall, por VLAN, com lease curto (1–2 h) na VLAN de alunos. O DNS entregue aos alunos é o resolvedor local. |
| DNS local | **Split-horizon:** `colegio-x.educagame.app` resolve para o IP interno do servidor. O nome curto `educagame.escola` também resolve e redireciona por HTTP para o nome oficial. Pode ser feito com Unbound (OPNsense/pfSense), DNS estático do MikroTik ou dnsmasq/Pi-hole no servidor. |
| Firewall da VLAN de alunos | **Política padrão: bloquear internet.** Permitido: DHCP, DNS local, servidor EducaGame (443/80) e as checagens de conectividade dos sistemas (ver §4.2). Bloquear DNS externo (porta 53 para fora), DoT (853) e destinos DoH conhecidos. |
| Allowlist fixa | Domínios sempre liberados por decisão da escola, por exemplo o portal do governo ou o dicionário. É editável pela coordenação no app. |
| Captive portal | **Opcional.** É útil para exibir o termo de uso e "logar" o aparelho, mas o login no próprio app já faz a vinculação (§3.2). Comece sem ele. |

Se o colégio **não tem firewall gerenciável**, o próprio servidor EducaGame pode ser o gateway da VLAN de alunos (Linux com `nftables` + `dnsmasq`), com duas interfaces de rede. Isso simplifica a venda, mas concentra a responsabilidade (ver §8).

---

## 3. "Internet só com autorização do professor"

### 3.1 Fluxo

```mermaid
sequenceDiagram
    actor Prof as Professor (app)
    participant API as API EducaGame
    participant DB as Postgres
    participant Net as Serviço de Rede
    participant FW as Firewall
    actor Aluno as Celular do aluno

    Prof->>API: POST /internet-grants {alvo: turma 9A | alunos[], domínios[] | "livre", minutos: 20, motivo}
    API->>API: RBAC: professor da turma? limite de duração da escola?
    API->>DB: grava grant + auditoria (quem, quando, alvo, motivo)
    API->>DB: resolve alvo para dispositivos ativos (IP/MAC das sessões)
    API->>Net: aplicar(grantId, ips[], domínios[], expiraEm)
    Net->>FW: adiciona IPs ao alias/conjunto do grant + regra de domínios
    FW-->>Aluno: acesso liberado só aos domínios do grant
    Note over Net,FW: Job a cada 30 s remove grants vencidos<br/>(expiração também no próprio set com timeout)
    Prof->>API: "Encerrar agora" (opcional)
    API->>Net: revogar(grantId)
    Net->>FW: remove IPs/regras
    API->>DB: auditoria: encerrado / expirado
```

Regras de produto:

- **Escopo:** turma inteira, lista de alunos ou aluno individual. **Conteúdo:** lista de domínios (ex.: só o site da pesquisa) ou "internet livre" (perfil restrito, por exemplo só coordenação).
- **Duração obrigatória**, com teto configurável pela escola (ex.: 50 min = 1 aula). Não existe liberação sem prazo.
- **Auditoria imutável:** quem liberou, para quem, quais domínios, início, fim e motivo. Visível à coordenação.
- **Ligação pedagógica:** a liberação pode nascer de uma **missão** ("Pesquise X no site Y", vinculada a uma `SubjectSkill`, conforme o próximo passo do ADR 0004). Abrir a missão libera automaticamente os domínios dela durante a janela da missão, e o aluno vê no app o que está liberado e até quando.

**Como aplicar "só estes domínios":** o firewall trabalha com IPs, não com nomes, e sites em CDN mudam de IP o tempo todo. Há duas opções práticas:

1. **Servidor como gateway/DNS (nftables + dnsmasq):** o `dnsmasq` preenche um *set* do nftables com os IPs resolvidos de cada domínio liberado (diretiva `nftset=`). A regra fica "origem ∈ `alunos_grant_N` **e** destino ∈ `dominios_grant_N` → aceitar". Os sets aceitam `timeout`, o que dá expiração automática mesmo se a API cair. **É a opção mais precisa e a recomendada.**
2. **Firewall externo:** no OPNsense, via API REST de *aliases* (alias de host com os IPs dos alunos e alias de FQDN com os domínios, mais uma regra pré-criada que referencia os dois). No pfSense a API REST não vem no núcleo e depende de pacote de terceiros, o que precisa ser validado por versão. No MikroTik, via API RouterOS com `address-list` com timeout. O adaptador fica isolado no "Serviço de Rede" (`NetworkEnforcer` com implementações `NftablesEnforcer`, `OpnsenseEnforcer`, `MikrotikEnforcer`, `MockEnforcer`).

A precisão por domínio sempre tem limites: domínios que compartilham CDN podem "vazar" outros sites no mesmo IP. Para conteúdo sensível, a escola deve complementar com filtro de categoria do próprio firewall.

### 3.2 Como identificar o aparelho do aluno

1. O aluno conecta no SSID de alunos e abre o PWA. O **login no app** (já com auth real no servidor) registra a sessão com o **IP de origem** (na LAN, sem NAT entre o celular e o servidor) e, opcionalmente, o **MAC** consultado na tabela ARP ou no lease DHCP.
2. A vinculação `usuário ↔ IP` vale enquanto a sessão estiver ativa e o lease não mudar. O app manda um *heartbeat* a cada poucos minutos e, se o IP mudar, a vinculação é atualizada e os grants ativos são reaplicados.
3. **Aleatorização de MAC:** iOS e Android usam por padrão um MAC privado por rede. Em geral ele é estável para o mesmo SSID, mas pode rotacionar (há opções de rotação periódica em versões recentes do iOS e do Android) e muda se o aluno "esquecer" a rede. Por isso **o vínculo principal é IP + sessão do app, não o MAC**, que é só dado auxiliar. Não peça para os alunos desligarem o MAC privado.
4. **Evolução (opcional):** WPA2/WPA3-Enterprise (802.1X) com credencial por aluno via RADIUS, autenticado contra a própria API. Dá identidade forte na camada de rede, mas aumenta muito o suporte (instalar perfil em cada celular). Recomendado só para escolas com TI própria.

Abuso previsível: um aluno "liberado" pode compartilhar a conexão (hotspot) com colegas. Isolamento de clientes no AP e limite de banda por grant reduzem o problema, mas não o eliminam. A escola trata isso como questão disciplinar.

---

## 4. Limites honestos

### 4.1 Dados móveis

**A rede da escola não controla o 4G/5G do aluno.** Quem tem plano de dados acessa a internet independentemente do Wi-Fi. O controle técnico vale só para quem está no Wi-Fi. O restante depende de **política da escola** (Lei 15.100/2025, §5): celular guardado, uso apenas em atividade pedagógica. O produto deve ser vendido como **"ferramenta para o uso pedagógico orientado"**, não como "bloqueio total". Bloqueadores de sinal celular são proibidos pela regulação de telecom e não devem ser sugeridos.

### 4.2 Celular que "foge" do Wi-Fi sem internet

Android e iOS fazem uma checagem de conectividade ao entrar num Wi-Fi. Se ela falhar, o aparelho marca a rede como "sem internet" e pode **mandar o tráfego pelos dados móveis**, e aí o PWA tenta falar com o servidor pelo 4G e falha. Mitigação: **permitir os endpoints de checagem de conectividade** dos fabricantes (Google, Apple, Microsoft) na VLAN de alunos, ou configurar o captive portal para concluir a checagem após o login. Teste isso no piloto com aparelhos reais de várias marcas.

### 4.3 HTTPS e certificados sem internet

O service worker do PWA **exige HTTPS** (exceto em `localhost`), e o login também precisa de HTTPS. Opções:

| Opção | Prós | Contras |
|---|---|---|
| **A. Domínio real do fornecedor + Let's Encrypt via DNS-01** (ex.: `colegio-x.educagame.app`) | Certificado válido em qualquer celular sem configuração. O servidor só precisa de internet de saída para renovar, e quem fica sem internet é a VLAN de alunos, não o servidor | Exige um domínio do fornecedor, automação de DNS (API do provedor) e split-horizon DNS. Se o servidor ficar muito tempo sem internet, o certificado expira |
| B. CA interna instalada nos aparelhos | Funciona 100% offline | Instalar uma CA em centenas de celulares pessoais é inviável e um risco de segurança (essa CA poderia interceptar qualquer site). **Não recomendado** |
| C. HTTP puro na LAN | Simples | Sem PWA/offline, senhas trafegam em claro no Wi-Fi, navegadores marcam o site como "não seguro". Aceitável só em demo |

**Recomendação: opção A.** A nuvem do fornecedor emite o certificado (wildcard por cliente ou um por escola) via DNS-01, o servidor local busca o certificado renovado pela conexão de saída, e o DNS local aponta o nome para o IP interno. `http://educagame.escola` só redireciona para o nome oficial.

---

## 5. Contexto legal no Brasil

> **Todo este item precisa de validação jurídica antes de virar contrato ou material comercial.**

- **Lei nº 15.100/2025** restringe o uso de aparelhos eletrônicos portáteis pessoais por estudantes da educação básica, inclusive no recreio, e admite exceções como o **uso para fins pedagógicos com orientação dos profissionais de educação**, além de acessibilidade e saúde. O modelo "acesso só com autorização do professor" está **alinhado** à exceção pedagógica e pode ser posicionado como apoio à escola no cumprimento da lei. *Redação exata, regulamentação e normas estaduais/municipais: a confirmar com o jurídico.*
- **LGPD (Lei 13.709/2018), art. 14:** o tratamento de dados de crianças e adolescentes deve atender ao **melhor interesse** deles. Para crianças, há a exigência de consentimento específico de pelo menos um dos pais ou responsável (nos termos do artigo). Consequências para o produto: termo de consentimento no onboarding da família, minimização (não guardar histórico de navegação além do necessário), retenção definida, exportação e exclusão em cascata (o `deleteUser` hoje deixa órfãos), RIPD e encarregado (DPO). Papéis: a escola tende a ser **controladora** e o fornecedor **operador**, o que deve constar em contrato (*a confirmar com o jurídico*).
- **Marco Civil da Internet (Lei 12.965/2014):** ao oferecer Wi-Fi com saída para a internet, o colégio atua como **provedor de conexão**. A lei trata de forma diferente os **registros de conexão** (guarda prevista para certos provedores) e os **registros de acesso a aplicações**, que o provedor de conexão **não deve guardar**. Isso afeta diretamente o desenho: a auditoria deve registrar **grants** (quem liberou o quê, para quem e quando), não o histórico de sites visitados por aluno. Se o colégio está ou não obrigado à guarda de registros de conexão, e por quanto tempo: *a confirmar com o jurídico.*
- **ECA e normas recentes de proteção de crianças no ambiente digital** (ex.: Lei 15.211/2025, o "ECA Digital"): *avaliar aplicabilidade com o jurídico*.
- **Filtro de conteúdo é política da escola**, não do software: deve constar no regimento/contrato e ser **comunicado às famílias** (o Portal da Família pode exibir a política vigente).

---

## 6. Multi-cliente: cada colégio com seus módulos

```mermaid
flowchart TB
    subgraph Nuvem["Nuvem do fornecedor (control plane)"]
        Lic["Licenças assinadas<br/>(módulos, limites, validade)"]
        Upd["Repositório de atualizações"]
        Bkp["Backup / réplica por escola"]
        Fam["Portal da Família na nuvem<br/>(read-only, Fase D)"]
    end
    subgraph EscolaA["Colégio A"]
        SA["Servidor de borda A"]
    end
    subgraph EscolaB["Cursinho B"]
        SB["Servidor de borda B"]
    end
    SA <-->|saída HTTPS| Nuvem
    SB <-->|saída HTTPS| Nuvem
```

| Critério | 1 servidor por colégio + licença assinada | Nuvem multi-tenant + servidor de borda |
|---|---|---|
| Funciona sem internet | Sim | Só a borda. A nuvem fica para o que é remoto |
| Isolamento de dados | Físico (cada escola tem seu banco) | Lógico na nuvem (exige `tenantId` real + RLS) |
| Operação para N escolas | Atualizações e monitoramento em N máquinas | Centralizada |
| Acesso da família em casa | Exige expor o servidor da escola ou sincronizar | Natural |

**Recomendação: híbrido, com a borda como fonte da verdade.** Cada colégio tem **seu servidor e seu banco** (single-tenant, isolamento físico, alinhado ao ADR 0003). A nuvem é um *control plane* leve que emite a **licença**: um JSON assinado (Ed25519) com `escolaId`, módulos habilitados (`financeiro`, `rpg`, `controleInternet`, `portalFamilia`…), limite de alunos e validade. O servidor verifica a assinatura com a chave pública embutida, e a API **e** o menu do front respeitam os módulos. A licença tem prazo de carência offline (ex.: 30 dias) para a escola não parar por falta de internet. Multi-tenancy real na nuvem só entra com o Portal da Família remoto (Fase D). Esse é o momento de revisar o ADR 0003 com um ADR novo.

---

## 7. Plano de implementação

| Fase | Entrega | Tamanho |
|---|---|---|
| **A. Backend + auth real** | Monorepo (`packages/core` com motores e tipos, `apps/api`, `apps/web`); Fastify + Postgres + migrações; auth no servidor (argon2/bcrypt, sessão em cookie httpOnly, rate limit), sem senha-mestra; RBAC na API; motores no servidor com idempotência por chave; auditoria; licença de módulos; testes das regras B1/F1/H1/`grantXp` | **G** |
| **B. Servidor local + PWA + DNS** | Imagem `docker compose`; Caddy; manifest + service worker; cert via DNS-01 pela nuvem; guia de rede (VLAN, DNS split-horizon); backup diário; piloto em 1 escola com hardware real e teste de carga no pico | **M** |
| **C. Internet pelo professor** | Tela "Liberar internet"; `InternetGrant` + auditoria; vínculo sessão↔IP com heartbeat; `NetworkEnforcer` (nftables/dnsmasq primeiro, depois OPNsense/MikroTik); expiração; missões com domínios liberados | **M–G** |
| **D. Nuvem / família** | Replicação de saída (fila de eventos) para a nuvem; Portal da Família remoto read-only; multi-tenancy com RLS na nuvem; consentimento LGPD | **G** |

### 7.1 O que dá para prototipar já no código atual

1. **Interface `Repository` assíncrona** (`src/db/repository.ts`) com `LocalStorageRepository` (envolve o `database.ts` atual) e, depois, `HttpRepository`. As páginas passam a chamar o repositório, não `db.*` direto. É o passo que destrava a Fase A sem big-bang.
2. **Extrair os motores** para uma pasta sem imports de React/`db` (`src/core/`), já preparando o pacote compartilhado.
3. **Tela "Liberar internet"** (professor): turma/alunos, domínios, minutos e motivo, chamando um `InternetGrantService` com implementação **simulada** que grava no `localStorage` e mostra contagem regressiva. O aluno vê um selo "Internet liberada até 10h40: site X". Isso valida a UX com o dono do produto antes de existir rede.
4. **`licença` simulada:** objeto `enabledModules` lido pelo `DashboardLayout` para esconder menus. Junto com isso, criar a guarda de rota que falta (achado 4).
5. **Vincular missão a `SubjectSkill`** (próximo passo do ADR 0004) e ao campo `allowedDomains` da missão.
6. **Manifest PWA** e ícones. O service worker só vale de fato com HTTPS.

---

## 8. Riscos e decisões do dono do produto

**Riscos principais**

| Risco | Mitigação |
|---|---|
| Wi-Fi da escola não aguenta a densidade de aparelhos | Site survey antes da venda; requisitos mínimos de AP no contrato |
| Escola sem firewall gerenciável ou sem TI | Oferecer o servidor como gateway da VLAN de alunos (pacote "appliance") |
| Servidor único cai ou o disco falha | Nobreak, SSD, backup diário na nuvem, procedimento de troca em até 1 dia (máquina reserva) |
| Expectativa de "bloqueio total" | Contrato e material comercial deixam claro: controla o Wi-Fi, não o 4G |
| Responsabilidade legal por logs e conteúdo | Revisão jurídica (§5), auditoria só de grants, DPA com a escola |
| Fornecedor vira "TI do colégio" | Escopo de suporte por escrito: o que é rede da escola, o que é produto |

**Decisões necessárias**

1. **Hardware e modelo de entrega:** vender **appliance** (mini-PC pré-configurado, incluído na mensalidade ou vendido) ou só software instalado em máquina da escola. *Recomendação: appliance mini-PC x86 padronizado.*
2. **Quem administra a rede:** o EducaGame vira o gateway da VLAN de alunos (mais controle, mais responsabilidade), ou integra com o firewall que a escola/integrador já tem (OPNsense/MikroTik). *Recomendação: integrar quando existir firewall e usar o appliance como gateway quando não existir.*
3. **Modelo de suporte e nuvem:** contratar a nuvem mínima (licença, certificados, backup, atualizações) desde a Fase B, que é a condição para HTTPS e para vender a vários clientes, e definir quem faz a instalação local (equipe própria ou integradores parceiros).
4. Também: SLA de suporte, política de dados (retenção) e se o Portal da Família remoto entra no plano básico ou é módulo pago.
