# ADR 0005: Heróis em pixel art, perfis de personalidade, módulos por cliente e missões ligadas a habilidades

Status: Aceita · Data: 2026-12-06

## Contexto

Antes desta decisão o aluno tinha 11 classes, cada uma com uma única imagem PNG de cerca de 1 MB e sem evolução visual. O produto quer:
- que o RPG pareça um jogo de verdade, com classes e famílias, evoluções por nível e ligação com o jeito de ser do aluno;
- vender a plataforma moldada para cada cliente;
- ligar as missões às habilidades por matéria (ADR 0004).

## Decisão

**Catálogo de heróis (`src/engine/HeroCatalog.ts`)**
- São 8 famílias e 25 especializações:
  - Arcanistas: Mago Elemental, Mago das Chamas, Mago das Estrelas, Erudito.
  - Guardiões: Guardião da Luz, Sentinela, Rei/Rainha.
  - Estrategistas: Detetive, Navegador, Acrobata.
  - Competidores: Atleta, Campeão, Aventureiro.
  - Naturalistas: Guarda-Florestal, Druida, Guardião dos Animais.
  - Bardos: Bardo, Ilusionista, Poeta.
  - Curandeiros: Curandeiro, Alquimista, Monge.
  - Artífices: Ferreiro, Inventor, Arquiteto.
- **Sem violência (revisão de 2026-12-06).** Nenhum nome, título ou objeto pode remeter a violência, por ser ambiente escolar:
  - saíram Assassino, Necromante, Pirata, Ninja, Bárbaro, Guerreiro, Templário, Caçador, Gladiador e Lich;
  - espadas, machados, adagas e caveiras viraram lupa, luneta, binóculo, troféu, bola, estandarte e lanterna.

  **Exceção (ADR 0010):** a loja tem a Espada de Luz, um enfeite de cristal. Nenhum herói nasce com ela.

  Um teste (`tests/Heroes.test.ts`) barra palavras violentas no catálogo, no quiz e nos nomes das classes legadas. Os ids antigos (`ASSASSINO`, `NECROMANTE`…) continuam funcionando por um mapa de compatibilidade.
- Cada especialização tem 4 evoluções, nos níveis 1–2, 3–5, 6–9 e 10+, com títulos no masculino e no feminino.
- Os Anos Iniciais (1º–5º ano) usam nomes alternativos quando o original não é adequado à idade. Exemplo: o Necromante vira "Guardião dos Espíritos".
- Cada especialização aponta para uma classe legada (`legacyClass`). Assim, os ganhos de atributo, a Árvore de Habilidades e as missões restritas por classe continuam funcionando. Personagens antigos, sem `heroSpecId`, recebem a especialização padrão da classe.
- **A personalidade é afinidade, não diagnóstico.** Cada família tem:
  - 5 traços inspirados no Big Five;
  - interesses de Holland (RIASEC);
  - pontos fortes e desafios de crescimento;
  - jeito de aprender, matérias afins e profissões.
- O quiz (`HeroQuiz.ts`, 10 perguntas) só sugere uma família. O aluno escolhe e pode trocar quando quiser.

**Sprites procedurais em pixel art HD (`src/engine/PixelHeroSprite.ts`), revisão de 2026-12-06**
- **Atualização de 2026-12-26:** a grade única de 64×76 foi trocada por quatro níveis de definição conforme a idade da turma (ver a ADR 0011). As poses e animações ficaram em `src/engine/HeroAnimation.ts`.
- Entre três estilos comparados em `docs/estilos/estilos-herois.html` (pixel 32 px, pixel art HD 64 px e vetorial com esqueleto), a escolha foi o **pixel art HD animado por quadros**.
- O desenho é uma grade de 64×76 (64×64 de herói e 12 px de folga em cima para chapéus altos e pulos), montada em camadas: costas, pernas, tronco, braços, objetos, cabeça, chapéu e companheiro.
- O sombreamento e o contorno são automáticos.
- Cada evolução acrescenta detalhes: acabamento, capa, brilho no objeto, companheiro animal ou drone, asas, auréola, aura e partículas.
- A aparência aceita 6 tons de pele, 7 cores de cabelo e 2 gêneros.
- **Animação por poses.** Cada quadro é desenhado a partir de uma pose (mãos, passada, pulo, piscada, sorriso e brilho), a 8 quadros por segundo. As animações são: parado, andando, ganhou habilidade, comemorando e evoluindo. O mesmo esqueleto de poses vale para as 25 classes. Animação nova é uma nova sequência de poses, sem desenhar cada classe.
- O desenho é feito num `<canvas>` ampliado com `image-rendering: pixelated`. O avatar redondo (`RpgAvatar`) usa uma imagem PNG gerada uma vez e guardada em cache. São poucos KB e não há arquivos de imagem, o que também atende o cenário de rede local sem internet.
- Com "reduzir movimento" ligado no sistema, o herói fica parado na pose final (sorrindo) e os efeitos de confete, anel e rolagem do cenário são desligados. As mensagens continuam aparecendo.

**Eventos e cenas de animação**
- `src/engine/HeroEvents.ts` transforma recompensas em eventos: habilidade melhorada, habilidade dominada, mestre da disciplina, missão conquistada, subiu de nível e evoluiu.
- Os eventos são gerados em `db.assessSkill`, `db.reviewMissionSubmission` (aprovação) e nas missões aprovadas na hora (Blitz). Ficam guardados (`lms_hero_events`, até 40 por aluno), porque quem gera costuma ser o professor, em outra conta.
- O `HeroEventPlayer` toca a fila do aluno quando ele entra, num palco com cenário e efeitos (`HeroStage`), com "Continuar" e "Pular todas".
- No Quadro de Missões, antes de enviar, o herói caminha de casa até a missão (cerca de 2 s, com botão para pular).
- O Salão dos Heróis tem botões para testar cada animação.

**Módulos por cliente (`src/config/modules.ts`)**
- São 15 módulos contratáveis e 4 pacotes: Escola completa, Cursinho, Curso livre e Só gamificação.
- `SystemConfig.enabledModules` fica ausente em instalações antigas, e ausente significa tudo ligado.
- O menu esconde as abas desligadas e o roteador mostra "Módulo não disponível".
- Início, catálogo, perfil, gestão de usuários e manutenção são sempre ligados.
- Os módulos são configurados pelo perfil Manutenção (o fornecedor), na tela "Módulos do Cliente".

**Missão → habilidade**
- `Mission.skillId` é opcional.
- Ao aprovar a entrega, o professor é obrigado a dar a nota de 0 a 10 da habilidade. A nota vira `SkillAssessment` por `db.assessSkill`, com as mesmas recompensas idempotentes da ADR 0004.

## Consequências

- O `enabledModules` vive no localStorage, então qualquer aluno conseguiria editá-lo no navegador. **Atualização (ADR 0006):** no modo servidor, a configuração é gravada no servidor e só o perfil Manutenção altera os módulos. A assinatura da licença de módulos, descrita em `docs/REDE_LOCAL_COLEGIO.md`, continua pendente.
- Ainda falta:
  - trocar os nomes de classe fixos da Home ("Mago do Design"…) pelos títulos de evolução;
  - permitir que o próprio aluno escolha o herói no `CharacterCreator`, que ainda usa as 11 classes legadas;
  - criar uma tela para o fornecedor editar o catálogo de habilidades.
