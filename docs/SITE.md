# Site de captação

Páginas públicas que apresentam o EducaGame Evolui às famílias, às escolas e às secretarias de educação, e recebem pedidos de demonstração. Ficam em [`site/`](../site), separadas do aplicativo: HTML e CSS puros, sem cookies, sem rastreadores e sem arquivos de outros sites (a letra vem junto com o site).

## Ver no computador

```powershell
npm run dev:site
```

Abre em `http://localhost:5174`. O comando `npm run build` gera o aplicativo em `dist/` e o site em `dist/site/`.

## Páginas

| Página | Para quem |
|---|---|
| `index.html` | Todos: só a escolha entre Ensino Fundamental e Ensino Médio, com "Sou gestor ou secretaria", "Quero na minha escola" e "Já faço parte" embaixo. Sem menu nem rodapé, a pedido do dono |
| `medio.html` | Alunos do Ensino Médio, com os personagens jovens |
| `fundamental.html` | Famílias do Ensino Fundamental. No fim, antes do rodapé, o caminho "Você é diretor ou gestor educacional?" |
| `gestores.html` | Página **Educadores**, a que mais precisa converter: professores (`#professores`), gestores educacionais (`#direcao`) e secretarias municipais (`#rede`, com orçamento). Cada um tem a dor, a cena de uso em três passos e o convite |
| `secretarias.html` | Só um desvio para `gestores.html#rede`, para não quebrar links já enviados. Fora do sitemap e dos buscadores |
| `acesso.html` | Só um desvio para o login, para não quebrar links antigos. "Já faço parte" abre direto o login do sistema |
| `seguranca.html`, `demonstracao.html`, `privacidade.html` | Todos |

O menu e o rodapé têm só três caminhos: Ensino Fundamental, Ensino Médio e Educadores. Segurança só é aberta por link dentro das páginas. Com `demonstracao.html?de=secretarias`, o formulário mostra os textos do orçamento para a rede (`site/pedido.ts`).

Quem abre o endereço principal sem uma conta aberta naquele aparelho é levado ao site (`vite.config.ts`, `abrirNoSite`). Quem já está com a conta aberta entra direto no sistema.

"Já faço parte" leva ao endereço do sistema com `?entrar` (`entrar`, em `site/site.config.ts`): sem isso, a regra acima devolveria a pessoa ao site. Quem decide o que ela vê é a conta e a senha.

## Onde mexer

| O quê | Arquivo |
|---|---|
| Texto de cada página | `site/*.html` |
| Menu, rodapé, títulos e descrições para buscadores | `site/partes.ts` |
| Mensagens prontas do WhatsApp e endereço indicado | `site/partes.ts` (o "Copiar link" e seus avisos em `site/copiar.ts`) |
| Fotos, descrições e corte | `site/cenas/imagens.ts` (autores e cuidados em `site/img/fotos/CREDITOS.md`) |
| Abertura do Fundamental e do Médio: palavra, personagens, cores e lugares | `site/cenas/palco.ts` (movimento em `site/palco.ts`; textos em `site/partes.ts`) |
| História e três características de cada personagem (o pensamento que sai dele ao tocar, no Fundamental e no Médio) | `site/cenas/convites.ts` (devem combinar com `src/engine/HeroCatalog.ts`) |
| Abertura de Educadores e Segurança, com foto | `site/cenas/capa.ts` (textos em `site/partes.ts`) |
| Figuras usadas no site e imagem de compartilhamento | `site/cenas/vitrine.cjs` (copia de `public/figuras`) |
| Cor das mãos igual à do rosto (o fundo do gerador amarela ou avermelha a pele) | `site/cenas/maos.cjs`: ao refazer uma figura, conferir a marca das mãos e ampliar as mãos antes de publicar |
| Turma do Ensino Médio: os mesmos personagens, crescidos | `site/cenas/jovens.cjs` (gerar com `gerador.cjs PASTA jovens`, recortar com `recorta.cjs PASTA site/img/figuras 560 NOMES`). Os mesmos aparecem no sistema, nos três tons: `gerador.cjs PASTA jovens-tons` e recorte em `public/figuras` |
| Fases do meio, só no sistema: 4º ao 6º e 7º ao 9º ano | `site/cenas/fases.cjs` (gerar com `gerador.cjs PASTA fases` e depois `fases-tons`; recortar em `public/figuras`) |
| Ícones em 3D | `site/cenas/gerar.cjs` (refazer: `node site/cenas/gerar.cjs`) |
| Endereços do site e do sistema, e data do aviso de privacidade | `site/site.config.ts` |
| Cores e formas | `site/site.css` |
| Envio do formulário, no navegador | `site/pedido.ts` |
| Validação, limites e gravação, no servidor | `server/site/pedidos.ts` |
| Tabela dos pedidos | `supabase-site/supabase/migrations/` |

## Regras do texto

- Só o que o sistema faz hoje. Nada de clientes, depoimentos, números de resultado ou selos que não existem.
- Sem telas do sistema e sem explicar como cada ferramenta funciona: o site mostra o problema e a facilidade. O resto fica para a demonstração.
- As "Perguntas de quem vai decidir" (`gestores.html`) devem ser atualizados a cada recurso que ficar pronto.
- "Alinhado à BNCC" pode. "Aprovado pelo MEC" não.
- Mudou o uso dos dados do formulário? Atualize `privacidade.html` e `AVISO_VERSAO` antes de publicar.

## Cores e técnicas

- **Personagens só para o aluno:** as páginas do Fundamental e do Médio abrem com um palco (cor chapada, palavra branca gigante, personagens em 3D). Quem contrata (Educadores, Segurança e Demonstração) vê fundo claro, letras retas, bastante respiro e fotos naturais, sem personagens (`body.adulto`, em `site/site.css`).
- **Cena de uso, sem nome e sem depoimento:** mostrar o professor, o diretor ou a secretaria resolvendo o problema com recursos que existem. Não escrever que é fictício nem apresentar como cliente real.
- **Primeiro, a etapa:** a primeira página é só a escolha entre Ensino Fundamental (personagem pequeno) e Ensino Médio (o mesmo personagem, jovem). Cada uma leva à própria página.
- **O personagem cresce com o aluno:** cinco fases aprovadas em `docs/estilos/detetive-por-idade.png`. O site usa a primeira e a do Ensino Médio; o sistema usa quatro, conforme a turma: criança (1º ao 3º ano), pré-adolescente (4º ao 6º), adolescente (7º ao 9º) e jovem (Ensino Médio).
- **Uma cor por página** (`COR`, em `site/partes.ts`): laranja no Fundamental, azul no Médio e em gestores, roxo em segurança. Em Gestores, cada público tem a sua cor, do atalho à seção: laranja queimado para professores, azul para a direção e petróleo para as secretarias. No Fundamental e no Médio, a cor muda com o personagem. Toda cor tem contraste de 4,5 ou mais com o texto branco.
- **Preto e branco** fazem o resto. O botão principal é preto sobre fundo claro e branco sobre cor, para sempre se destacar pelo contraste.
- **Limites:** associar uma cor a uma emoção não prova que ela provoque a emoção, e o contexto muda o significado. Fonte: [resumo dos autores de uma revisão de 132 estudos](https://www.psychologytoday.com/us/blog/color-psychology/202501/consistent-color-emotion-correspondences-across-128-years). Sobre confiança em sites, só o resumo de [um teste com mais de 200 pessoas](https://research.utwente.nl/en/publications/color-matters-color-as-trustworthiness-cue-in-web-sites/) foi visto: efeito limitado. Os textos completos não foram lidos.
- **Fotos** de gente nas cenas que o texto descreve: a conversa em casa, a direção, o professor ao lado do aluno.
- **Ordem do texto:** a situação que a pessoa vive, o que muda, por que confiar, a dúvida respondida e uma ação só.
- **Momentos, não listas:** o Recado da semana (texto fiel a `src/engine/FamilyWeekly.ts`), a semana de uma aluna fictícia, o começo do dia da direção (avisos que existem no Painel do Gestor). São exemplos desenhados para o site, sem telas do sistema, e sempre avisam que são fictícios.
- **A pessoa participa:** o gestor escolhe o problema, e ele já vai escrito no pedido (`?tema=`); a conta (`site/conta.ts`) usa só os números que ele informa e não promete economia.
- **Sem pressão falsa:** nada de contagem regressiva, "últimas vagas" ou depoimento inventado.

## O que falta decidir antes de divulgar

1. **Responsável e e-mail de privacidade.** A LGPD pede que o aviso diga quem responde pelos dados.
2. **Prazo de resposta.** É opcional, e só vale prometer o que dá para cumprir.
3. **Hospedagem.** Os termos do GitHub Pages não permitem usá-lo para operar um negócio online ou serviço comercial. Antes de divulgar, leve `dist/site` para outra hospedagem ou domínio próprio, mude `SITE_URL` e troque "GitHub" em `privacidade.html`.
4. **Preço, nome e logotipo.** O site diz que o preço depende do tamanho da escola, e `site/img/marca.svg` é provisória.
5. **Revisão jurídica** do aviso de privacidade.

Enquanto faltar o responsável ou o e-mail, o formulário fica desligado e as páginas pedem para não aparecer em buscadores. **Juntar esta parte na `main` já coloca as páginas no ar**, em `/site/`, mesmo com o formulário desligado.

## Ligar o formulário

Os pedidos ficam em um projeto Supabase **só do site**, nunca no banco da escola ([ADR 0012](adr/0012-pedidos-do-site-em-projeto-separado.md)).

1. Crie o projeto no Supabase, na região de São Paulo.
2. Ligue esta pasta a ele, trocando `REF` pelo código do projeto:

   ```powershell
   npx supabase@latest --workdir supabase-site link --project-ref REF
   ```

3. No painel do projeto, em Edge Functions → Secrets, crie `PEDIDOS_SEGREDO` com um texto longo e aleatório. Se o site mudar de endereço, crie também `ALLOWED_ORIGINS` com a nova origem.
4. Crie as tabelas:

   ```powershell
   npm run site:db
   ```

5. Publique a função:

   ```powershell
   npm run site:deploy
   ```

6. No GitHub, em Settings → Secrets and variables → Actions → Variables, crie:

   | Variável | Valor |
   |---|---|
   | `VITE_PEDIDOS_URL` | `https://REF.supabase.co/functions/v1/pedidos` |
   | `VITE_SITE_RESPONSAVEL` | Nome da pessoa ou empresa responsável |
   | `VITE_SITE_EMAIL` | E-mail de contato e de privacidade |
   | `VITE_SITE_PRAZO` | Opcional. Completa "Vamos responder…", por exemplo `em até 2 dias úteis` |

   Os três últimos aparecem no site. Não coloque segredos aqui.

7. Publique o site de novo e faça um pedido de teste. Confira se dois aparelhos em redes diferentes são contados separados no limite de envios: isso depende do endereço IP que o Supabase repassa e só dá para testar lá.

### Aviso por e-mail (opcional)

Com `RESEND_API_KEY` e `AVISO_PARA` nos segredos da função, chega um aviso a cada pedido, sem os dados da pessoa. O aviso sai pelo Resend.

## Atender os pedidos

No painel do Supabase, abra o schema `site` e a visão `pedidos_abertos`. Nas colunas `etapa`, `proximo_passo_em` e `anotacoes` da tabela `pedidos` dá para acompanhar a conversa. Não anote dados de alunos.

Pedidos são apagados depois de 12 meses, e os suspeitos depois de 30 dias. Para manter um pedido durante uma conversa, mude a data em `guardar_ate`.

O projeto gratuito do Supabase pausa sem uso. A rotina `Formulário do site`, no GitHub Actions, consulta a função uma vez por dia e falha se ela não responder.
