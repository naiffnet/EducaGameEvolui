import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { conviteDe } from '../site/cenas/convites.ts';
import { HEROIS, JOVENS } from '../site/cenas/palco.ts';
import { partes } from '../site/partes.ts';
import { APP_URL, donoCompleto, entrar, lerDono, PAGINAS, SITE_URL } from '../site/site.config.ts';

/** O site de captação: links que existem, estrutura de cada página e promessas proibidas */
const pasta = new URL('../site/', import.meta.url);
const html = Object.fromEntries(PAGINAS.map(p => {
  const blocos = partes(p, false);
  return [p, readFileSync(new URL(`${p}.html`, pasta), 'utf8').replace(/\{\{(\w+)\}\}/g, (_, n: string) => blocos[n] ?? '')];
}));

describe('site de captação', () => {
  it.each(PAGINAS)('%s: título, descrição, âncoras e links certos', pagina => {
    const h = html[pagina];
    expect(h.match(/<title>/g)).toHaveLength(1);
    expect(h.match(/<h1/g)).toHaveLength(pagina === 'demonstracao' ? 2 : 1); // o segundo é o "recebemos", escondido
    const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]);
    expect(new Set(ids).size).toBe(ids.length);
    for (const [, alvo] of h.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (/^https:/.test(alvo)) continue;
      const [caminho, ancora] = alvo.split('#');
      const arquivo = caminho.split('?')[0].replace('./', '');
      if (arquivo) expect(existsSync(new URL(arquivo, pasta)), alvo).toBe(true);
      if (ancora) expect(arquivo ? html[arquivo.replace('.html', '')] : h, alvo).toContain(` id="${ancora}"`);
    }
  });

  it('não promete o que o sistema não tem', () => {
    for (const p of PAGINAS) expect(html[p].replace(/<[^>]+>/g, ' '), p).not.toMatch(/Educação Infantil|Harry Potter|D&D|aprovado pelo MEC|fict[íi]ci|hipot[ée]tic|100%|melhor sistema|integra com/i);
    expect(html.gestores).toContain('id="em-desenvolvimento"');
  });

  it('a primeira página é só a escolha da etapa, com os botões do gestor e de quem quer indicar', () => {
    const conteudo = html.index.split('<main')[1].split('</main>')[0];
    const destinos = [...conteudo.matchAll(/href="([^"?]+)/g)].map(m => m[1]);
    expect(destinos).toEqual(['./fundamental.html', './medio.html', './gestores.html', 'https://wa.me/', APP_URL]);
    expect(html.index).not.toMatch(/<header|<footer/);
  });

  it('o Médio usa os personagens crescidos, e o Fundamental, os pequenos', () => {
    const palco = (p: 'fundamental' | 'medio') => [...html[p].split('class="roda"')[1].split('class="barra"')[0].matchAll(/figuras\/([\w-]+)\.webp/g)].map(m => m[1]);
    expect(palco('medio')).toHaveLength(palco('fundamental').length);
    expect(palco('medio').every(f => f.endsWith('-JOVEM'))).toBe(true);
    expect(palco('fundamental').some(f => f.endsWith('-JOVEM'))).toBe(false);
  });

  it('tocar em um personagem abre a história e três características dele, no Fundamental e no Médio', () => {
    for (const [p, figuras] of [['fundamental', HEROIS], ['medio', JOVENS]] as const) {
      const arquivos = [...html[p].matchAll(/data-arquivo="([^"]+)"/g)].map(m => m[1]);
      expect(arquivos).toEqual(figuras.map(f => f[0]));
      expect(html[p]).toContain('id="pensamento"');
      const historias = arquivos.map(a => conviteDe(a)!);
      for (const c of historias) expect(new Set(c.qualidades).size).toBe(3);
      expect(new Set(historias.map(c => c.historia)).size).toBe(figuras.length);
    }
    expect(conviteDe('DETETIVE-MALE')!.historia).not.toBe(conviteDe('DETETIVE-MALE-JOVEM')!.historia);
  });

  it('quem contrata vê gente de verdade: nenhum personagem em Gestores, Segurança e Demonstração', () => {
    for (const p of ['gestores', 'seguranca', 'demonstracao'] as const) {
      expect(html[p], p).not.toMatch(/img\/figuras\/|img\/3d\//);
      expect(html[p], p).toContain('og-gestores.png');
    }
    expect(html.fundamental.split('class="caminho"')[1].split('</main>')[0]).not.toContain('img/figuras/');
  });

  it('no Fundamental a indicação vem antes do caminho do gestor, e o acesso fica no alto de todas as páginas com menu', () => {
    const indicar = html.fundamental.indexOf('id="t-indicar"'), caminho = html.fundamental.indexOf('href="./gestores.html">Ver a página para educadores');
    expect(indicar).toBeGreaterThan(0);
    expect(caminho).toBeGreaterThan(indicar);
    expect(html.fundamental.slice(caminho).split('</main>')[0]).not.toContain('<section');
    for (const p of PAGINAS.filter(x => x !== 'index')) expect(html[p].split('</header>')[0], p).toContain('Já faço parte');
  });

  it('a prévia é a mensagem que vai no WhatsApp, e o Médio tem a mensagem do aluno', () => {
    const enviada = (h: string) => decodeURIComponent(h.match(/class="botao" href="https:\/\/wa\.me\/\?text=([^"]+)"/)![1]);
    const chamada = (p: 'fundamental' | 'medio') => html[p].split('class="chamada chamada-familia"')[1];
    expect(chamada('fundamental').match(/<blockquote class="previa">([^<]+)</)![1]).toBe(enviada(chamada('fundamental')));
    expect(enviada(chamada('medio'))).toMatch(/^Oi!/);
  });

  it('o menu e o rodapé têm só os três caminhos', () => {
    const tres = ['./fundamental.html|Ensino Fundamental', './medio.html|Ensino Médio', './gestores.html|Educadores'];
    const links = (trecho: string) => [...trecho.matchAll(/<a href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m => `${m[1]}|${m[2]}`);
    for (const p of PAGINAS.filter(x => x !== 'index')) {
      expect(links(html[p].split('class="menu"')[1].split('</nav>')[0]), p).toEqual(tres);
      const rodape = links(html[p].split('class="rodape-links"')[1].split('</ul>')[0]);
      expect(rodape.slice(0, 3), p).toEqual(tres);
      expect(rodape.join(), p).not.toMatch(/seguranca\.html|secretarias\.html/);
    }
    expect(links(html.fundamental.split('class="portas"')[1].split('</nav>')[0]).at(-1)).toBe('./gestores.html|Educadores');
  });

  it('o endereço antigo das secretarias leva à parte da rede em Gestores, fora dos buscadores', () => {
    const desvio = readFileSync(new URL('secretarias.html', pasta), 'utf8');
    expect(desvio).toContain('<meta http-equiv="refresh" content="0; url=./gestores.html#rede">');
    expect(desvio).toContain('<a href="./gestores.html#rede">');
    expect(desvio).toContain('noindex');
    expect(PAGINAS as readonly string[]).not.toContain('secretarias'); // sitemap e menus saem daqui
    expect(readFileSync(new URL('../vite.site.config.ts', import.meta.url), 'utf8')).toContain("[...PAGINAS, 'secretarias', 'acesso']");
    for (const id of ['professores', 'direcao', 'rede']) expect(html.gestores).toContain(`class="publico" id="${id}"`);
  });

  it('as seções seguem a ordem do plano', () => {
    const ordem = (h: string, marcas: string[]) => {
      const onde = marcas.map(m => h.indexOf(m));
      expect(onde, marcas.join()).not.toContain(-1);
      expect(onde, marcas.join()).toEqual([...onde].sort((a, b) => a - b));
    };
    ordem(html.gestores, ['class="capa', 'class="atalhos"', 'id="dores"', 'id="professores"', 'id="direcao"', 'id="conta"', 'id="rede"', 'id="como-ensina"', 'id="leis"', 'id="em-desenvolvimento"', 'id="t-chamada"']);
    ordem(html.fundamental, ['class="palco', 'id="em-casa"', 'id="semana"', 'id="t-filhos"', 'id="t-compromissos"', 'id="t-perguntas"', 'id="t-indicar"', 'id="t-caminho"']);
    ordem(html.medio, ['class="palco', 'id="para-voce"', 'id="evolucao"', 'id="para-a-familia"', 'id="t-combinado"', 'id="t-perguntas"', 'id="t-indicar"']);
  });

  it('o aluno mostra a página do Médio à família, e não é mandado à direção', () => {
    const endereco = `${SITE_URL}medio.html`;
    const mensagens = [...html.medio.matchAll(/href="https:\/\/wa\.me\/\?text=([^"]+)"[^>]*>(?:<span>)?Mostrar à minha família/g)].map(m => decodeURIComponent(m[1]));
    expect(mensagens).toHaveLength(1); // no fim da página
    for (const m of mensagens) expect(m.endsWith(endereco), m).toBe(true);
    expect([...html.medio.matchAll(/data-copiar="([^"]+)"/g)].map(m => m[1])).toEqual([endereco]);
    expect(html.medio).not.toMatch(/Quero na minha escola|grêmio/);
  });

  it('o orçamento da rede tem caminho próprio, com a origem aceita no navegador e no servidor', () => {
    expect(html.gestores.match(/href="\.\/demonstracao\.html\?de=secretarias"[^>]*>Pedir orçamento para a rede</g)).toHaveLength(3); // capa, parte da rede e fim
    const pedido = readFileSync(new URL('pedido.ts', pasta), 'utf8');
    const servidor = readFileSync(new URL('../server/site/pedidos.ts', import.meta.url), 'utf8');
    const origens = (codigo: string) => [...codigo.match(/const ORIGENS = \[([^\]]+)\]/)![1].matchAll(/'(\w+)'/g)].map(m => m[1]);
    expect(origens(pedido)).toContain('secretarias');
    expect(origens(servidor)).toEqual(['direto', ...origens(pedido)]);
    // Cada texto trocado para a rede aponta para algo que existe no formulário
    const trocas = [...pedido.matchAll(/troca\('([^']+)'/g)].map(m => m[1]);
    expect(trocas).toHaveLength(8);
    for (const seletor of trocas) {
      const id = seletor.match(/^#([\w-]+)/)?.[1] ?? seletor.match(/\[for="(\w+)"\]/)![1];
      expect(html.demonstracao, seletor).toContain(`id="${id}"`);
    }
    expect(html.demonstracao).toContain('<option value="rede">Secretaria municipal de educação</option>');
  });

  it('"Já faço parte" abre direto o login, e o endereço antigo também', () => {
    const login = entrar(APP_URL);
    for (const p of PAGINAS) expect([...html[p].matchAll(/href="([^"]+)"[^>]*>Já faço parte</g)].every(m => m[1] === login), p).toBe(true);
    expect(html.index).toContain(`href="${login}">Já faço parte`);
    // Sem nada depois do endereço, o sistema devolveria a pessoa ao site
    expect(new URL(login).search).not.toBe('');
    expect(readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8')).toContain('!location.search');
    const desvio = readFileSync(new URL('acesso.html', pasta), 'utf8');
    expect(desvio).toContain(`content="0; url=${login}"`);
    expect(desvio).toContain('noindex');
  });

  it('Educadores fala com os três públicos: a dor, a cena de uso e o convite de cada um', () => {
    const h = html.gestores;
    expect([...h.split('class="atalhos"')[1].split('</nav>')[0].matchAll(/">([^<]+)<\/a>/g)].map(m => m[1])).toEqual(['Professores', 'Gestores educacionais', 'Secretarias municipais']);
    const dores = h.split('class="dores"')[1].split('</ul>')[0];
    for (const id of ['professores', 'direcao', 'rede']) {
      expect(dores).toContain(`href="#${id}"`);
      const parte = h.split(`class="publico" id="${id}"`)[1].split('class="publico"')[0];
      expect(parte, id).toContain('class="passos"');
      expect(parte, id).toContain('./demonstracao.html?de=');
    }
    // O assunto do botão chega escrito no pedido
    const pedido = readFileSync(new URL('pedido.ts', pasta), 'utf8');
    for (const [, tema] of h.matchAll(/tema=(\w+)"/g)) expect(pedido).toContain(`${tema}: '`);
  });

  it('só libera o formulário e os buscadores com responsável e e-mail definidos', () => {
    expect(donoCompleto(lerDono({}))).toBe(false);
    expect(donoCompleto(lerDono({ VITE_SITE_RESPONSAVEL: 'Fulano', VITE_SITE_EMAIL: ' ' }))).toBe(false);
    expect(donoCompleto(lerDono({ VITE_SITE_RESPONSAVEL: 'Fulano', VITE_SITE_EMAIL: 'a@b.com' }))).toBe(true);
    expect(html.index).toContain('noindex');
    expect(partes('index', true).CABECA).not.toContain('noindex');
    expect(html.demonstracao).toMatch(/<fieldset id="pedido-campos"[^>]* disabled>/);
  });
});
