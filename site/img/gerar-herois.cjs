// Gera os PNGs do site com o motor de heróis do EducaGame Evolui, sem navegador.
// Uso, a partir da raiz do repositório: node site/img/gerar-herois.cjs [pasta de saída]
// Sem pasta de saída, grava ao lado deste arquivo. Fundo transparente, 1 ponto do desenho = 1 pixel.
const fs = require('fs'), zlib = require('zlib'), path = require('path'), { pathToFileURL } = require('url');
const OUT = path.resolve(process.argv[2] || __dirname);

const CRC = Array.from({ length: 256 }, (_, k) => { for (let j = 0; j < 8; j++) k = k & 1 ? 0xedb88320 ^ (k >>> 1) : k >>> 1; return k >>> 0; });
const chunk = (type, body) => {
  const z = Buffer.concat([Buffer.from(type), body]), len = Buffer.alloc(4), crc = Buffer.alloc(4);
  let c = ~0; for (const q of z) c = CRC[(c ^ q) & 255] ^ (c >>> 8);
  len.writeUInt32BE(body.length); crc.writeUInt32BE(~c >>> 0); return Buffer.concat([len, z, crc]);
};

/** Paleta de até 256 cores: agrupa tons vizinhos só quando o desenho tem mais que isso */
function paletteOf({ w, h, data }) {
  for (let step = 1; ; step++) {
    const map = new Map(), idx = Buffer.alloc(w * h), q = v => Math.min(255, Math.round(v / step) * step);
    let ok = true;
    for (let i = 0; i < w * h && ok; i++) {
      const a = data[i * 4 + 3], key = a ? [q(data[i * 4]), q(data[i * 4 + 1]), q(data[i * 4 + 2]), a].join() : '0,0,0,0';
      if (!map.has(key)) { if (map.size === 256) ok = false; else map.set(key, map.size); }
      if (ok) idx[i] = map.get(key);
    }
    if (ok) return { idx, colors: [...map.keys()].map(k => k.split(',').map(Number)) };
  }
}

function png(img) {
  const { w, h } = img, { idx, colors } = paletteOf(img), rows = Buffer.alloc((w + 1) * h), hdr = Buffer.alloc(13);
  for (let y = 0; y < h; y++) idx.copy(rows, y * (w + 1) + 1, y * w, (y + 1) * w);
  hdr.writeUInt32BE(w); hdr.writeUInt32BE(h, 4); hdr[8] = 8; hdr[9] = 3;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', hdr), chunk('PLTE', Buffer.from(colors.flatMap(c => c.slice(0, 3)))),
    chunk('tRNS', Buffer.from(colors.map(c => c[3]))), chunk('IDAT', zlib.deflateSync(rows, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

/** Recorte em medida lógica do motor (286 × 340), igual em todas as idades */
function crop(img, scale, [x0, y0, x1, y1]) {
  const X = Math.round(x0 * scale), Y = Math.round(y0 * scale), w = Math.round((x1 - x0) * scale), h = Math.round((y1 - y0) * scale), data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sx = x + X, sy = y + Y;
    if (sx < 0 || sy < 0 || sx >= img.w || sy >= img.h) continue;
    data.set(img.data.subarray((sy * img.w + sx) * 4, (sy * img.w + sx) * 4 + 4), (y * w + x) * 4);
  }
  return { w, h, data };
}

/** Só o corpo do herói: sem sombra, brilho, anel de luz e faíscas soltas, que sujariam o fundo chapado do site */
function solid({ w, h, data }) {
  const out = data.slice(), seen = new Uint8Array(w * h), islands = [];
  for (let i = 0; i < w * h; i++) {
    if (seen[i] || data[i * 4 + 3] < 255) continue;
    const island = [i]; seen[i] = 1;
    for (let k = 0; k < island.length; k++) {
      const x = island[k] % w, y = (island[k] - x) / w;
      for (let b = -1; b <= 1; b++) for (let a = -1; a <= 1; a++) {
        const n = (y + b) * w + x + a;
        if (x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && !seen[n] && data[n * 4 + 3] === 255) { seen[n] = 1; island.push(n); }
      }
    }
    islands.push(island);
  }
  const body = islands.sort((a, b) => b.length - a.length)[0], keep = new Uint8Array(w * h);
  for (const i of body) keep[i] = 1;
  for (let i = 0; i < w * h; i++) if (!keep[i]) out.fill(0, i * 4, i * 4 + 4);
  return { w, h, data: out };
}

(async () => {
  const { createServer } = await import(pathToFileURL(path.resolve('node_modules/vite/dist/node/index.js')));
  const vite = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
  try {
    const { buildHdHero, hdPortrait } = await vite.ssrLoadModule('/src/engine/hd/index.ts');
    const { AGE_ART } = await vite.ssrLoadModule('/src/engine/hd/rig.ts');
    const { HERO_SPECS } = await vite.ssrLoadModule('/src/engine/HeroCatalog.ts');
    const { MASTER_ORDERS } = await vite.ssrLoadModule('/src/engine/MasterCatalog.ts');
    const specs = [...HERO_SPECS, ...MASTER_ORDERS];
    const save = (name, look, box) => {
      const spec = specs.find(s => s.id === look.id);
      if (!spec) throw new Error('Herói não encontrado: ' + look.id);
      const drawn = look.empty ? { ...spec, look: { ...spec.look, item: 'none' } } : spec;
      const img = crop(solid(buildHdHero({ ...look, spec: drawn, frame: 2 })), AGE_ART[look.age].scale, box), file = png(img);
      fs.writeFileSync(path.join(OUT, name + '.png'), file);
      console.log(name.padEnd(28), img.w + '×' + img.h, (file.length / 1024).toFixed(1) + ' kB');
    };
    // Abertura: a mesma Poeta do 1º ano ao Ensino Médio. Cada faixa de idade coincide com uma evolução da jornada.
    for (const age of [1, 2, 3, 4]) save('jornada-' + age, { id: 'POETA', age, tier: age, gender: 'FEMALE', skinTone: 3, hairColor: 0 }, [50, 14, 184, 318]);

    // Retratos: mesmo herói, mesma evolução; só a definição muda. Sem o objeto da mão, que ficaria cortado no recorte.
    const faces = { inventora: { id: 'INVENTOR', gender: 'FEMALE', skinTone: 1, hairColor: 2 }, druida: { id: 'DRUIDA', gender: 'MALE', skinTone: 4, hairColor: 0 }, atleta: { id: 'ATLETA', gender: 'FEMALE', skinTone: 2, hairColor: 0 } };
    for (const [name, look] of Object.entries(faces)) for (const age of [1, 2, 3, 4]) {
      const p = hdPortrait({ age }), x = p.x * 286, y = p.y * 286, size = p.size * 286;
      save(`retrato-${name}-${age}`, { ...look, age, tier: 3, empty: true }, [x, y, x + size, y + size]);
    }

    // Mestres: as figuras que os professores escolhem.
    const masters = { palavras: ['FEMALE', 4, 0], numeros: ['MALE', 1, 1], natureza: ['FEMALE', 2, 2], mapas: ['MALE', 3, 0], engenhos: ['FEMALE', 0, 3] };
    for (const [name, [gender, skinTone, hairColor]] of Object.entries(masters))
      save('mestre-' + name, { id: 'MASTER_' + name.toUpperCase(), age: 3, tier: 3, gender, skinTone, hairColor }, [14, 14, 236, 318]);
    // Meio corpo em definição alta, para a chamada final e a página do pedido
    save('busto-palavras', { id: 'MASTER_PALAVRAS', age: 4, tier: 3, gender: 'FEMALE', skinTone: 4, hairColor: 0 }, [40, 30, 220, 210]);
    save('busto-engenhos', { id: 'MASTER_ENGENHOS', age: 4, tier: 3, gender: 'MALE', skinTone: 2, hairColor: 0 }, [40, 30, 220, 210]);
  } finally { await vite.close(); }
})();
