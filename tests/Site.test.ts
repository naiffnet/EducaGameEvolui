import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { partes } from '../site/partes.ts';
import { ACCESS_PROFILES, profileFromUrl } from '../src/config/accessProfiles.ts';
import { donoCompleto, lerDono, PAGINAS } from '../site/site.config.ts';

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
    for (const p of PAGINAS) expect(html[p].replace(/<[^>]+>/g, ' '), p).not.toMatch(/Educação Infantil|Harry Potter|D&D|aprovado pelo MEC|100%|melhor sistema|integra com/i);
    expect(html.gestores).toContain('id="em-desenvolvimento"');
  });

  it('a primeira página é só a escolha da etapa, com os botões do gestor e de quem quer indicar', () => {
    const conteudo = html.index.split('<main')[1].split('</main>')[0];
    const destinos = [...conteudo.matchAll(/href="([^"?]+)/g)].map(m => m[1]);
    expect(destinos).toEqual(['./fundamental.html', './medio.html', './gestores.html', 'https://wa.me/', './acesso.html']);
    expect(html.index).not.toMatch(/<header|<footer/);
  });

  it('o Médio usa os personagens crescidos, e o Fundamental, os pequenos', () => {
    const palco = (p: 'fundamental' | 'medio') => [...html[p].split('class="roda"')[1].split('class="barra"')[0].matchAll(/figuras\/([\w-]+)\.webp/g)].map(m => m[1]);
    expect(palco('medio')).toHaveLength(palco('fundamental').length);
    expect(palco('medio').every(f => f.endsWith('-JOVEM'))).toBe(true);
    expect(palco('fundamental').some(f => f.endsWith('-JOVEM'))).toBe(false);
  });

  it('logo depois da abertura do Fundamental há o caminho do gestor, e o acesso fica no alto de todas as páginas com menu', () => {
    const abertura = html.fundamental.indexOf('id="t-abertura"'), caminho = html.fundamental.indexOf('href="./gestores.html">Clique aqui');
    expect(caminho).toBeGreaterThan(abertura);
    expect(html.fundamental.slice(abertura, caminho).match(/<section/g)).toHaveLength(1);
    for (const p of PAGINAS.filter(x => x !== 'index')) expect(html[p].split('</header>')[0], p).toContain('Já faço parte');
  });

  it('cada botão de acesso prepara o login do seu perfil', () => {
    const perfis = [...html.acesso.matchAll(/\?perfil=(\w+)"/g)].map(m => m[1]);
    expect(perfis).toEqual(Object.keys(ACCESS_PROFILES));
    expect(profileFromUrl('?perfil=professor')).toBe('professor');
    for (const estranho of ['', '?perfil=', '?perfil=admin', '?perfil=constructor']) expect(profileFromUrl(estranho)).toBeNull();
  });

  it('cada problema da página de gestores tem resposta e chega escrito no pedido', () => {
    const pedido = readFileSync(new URL('pedido.ts', pasta), 'utf8');
    const dores = [...html.gestores.matchAll(/name="dor" value="(\w+)"/g)].map(m => m[1]);
    expect(dores).toHaveLength(6);
    for (const d of dores) {
      expect(html.gestores).toContain(`data-dor="${d}"`);
      expect(html.gestores).toContain(`tema=${d}"`);
      expect(pedido).toContain(`${d}: '`);
    }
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
