// Gera as figuras de personagens.cjs no gerador local (stable-diffusion.cpp + FLUX.2 klein 4B).
// Antes, ligar o sd-server em 127.0.0.1:8368. Uso:
//   node site/cenas/gerador.cjs PASTA REFERENCIA.png [semente] [nome nome ...]
// Com REFERENCIA igual a "tons", faz os outros tons de pele a partir das figuras que já estão na pasta.
// Com "jovens", faz os heróis do Ensino Médio (jovens.cjs); com "jovens-tons", os outros tons de pele deles.
// Com "fases", faz as duas fases do meio (fases.cjs); com "fases-tons", os outros tons de pele delas; com "consertos" e o nome, fecha a luva da figura que já existe.
// Sem nomes, gera todas as que ainda não existem na pasta: dá para parar e continuar depois.
const fs = require('fs'), path = require('path');
const { lista, tons } = require('./personagens.cjs');
const { jovens, jovensTons } = require('./jovens.cjs');
const { fases, consertos, fasesTons } = require('./fases.cjs');
const [pasta, ref, semente = '7', ...nomes] = process.argv.slice(2);
const API = 'http://127.0.0.1:8368', b64 = (f) => fs.readFileSync(f).toString('base64');
const outros = (t) => t.filter((x) => !x.original), todas = { tons: outros(tons), jovens, 'jovens-tons': outros(jovensTons), fases, consertos, 'fases-tons': outros(fasesTons) }[ref] ?? lista, refs = todas === lista ? [b64(ref)] : [];

async function gera({ texto, item, base }) {
  const r = await fetch(`${API}/sdcpp/v1/img_gen`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: texto, width: 704, height: item ? 704 : 1024, seed: +semente, ref_images: base ? [b64(path.join(pasta, base + '.png'))] : refs, embed_image_metadata: false,
      sample_params: { sample_method: 'euler', sample_steps: 4, guidance: { txt_cfg: 1 } },
      vae_tiling_params: { enabled: true },
    }),
  });
  if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
  const { poll_url } = await r.json();
  for (;;) {
    await new Promise((ok) => setTimeout(ok, 1000));
    const j = await (await fetch(API + poll_url)).json();
    if (j.status === 'completed') return Buffer.from(j.result.images[0].b64_json, 'base64');
    if (j.status === 'failed' || j.status === 'cancelled') throw new Error(JSON.stringify(j.error));
  }
}

(async () => {
  fs.mkdirSync(pasta, { recursive: true });
  const fila = nomes.length ? todas.filter((x) => nomes.includes(x.nome)) : todas.filter((x) => !fs.existsSync(path.join(pasta, x.nome + '.png')));
  for (const [i, x] of fila.entries()) {
    const t = Date.now();
    try {
      fs.writeFileSync(path.join(pasta, x.nome + '.png'), await gera(x));
      console.log(`${i + 1}/${fila.length} ${x.nome} ${Math.round((Date.now() - t) / 1000)}s`);
    } catch (e) { console.log(`${x.nome} FALHOU ${e.message}`); }
  }
})();
