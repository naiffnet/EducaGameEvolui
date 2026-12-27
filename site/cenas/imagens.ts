/** Imagens em 3D do site (site/img/3d), desenhadas por site/cenas/gerar.cjs */
export const icone = (nome: string) => `<img class="icone" src="./img/3d/${nome}.webp" alt="" width="400" height="400" loading="lazy">`;

const CENAS = { degraus: [1300, 1300], escolaGrande: [1400, 1160], rede: [1400, 1160], cadeado: [1200, 1160], arco: [1300, 1160] };
/** `logo`: já aparece ao abrir a página, então carrega antes */
export const cena = (nome: keyof typeof CENAS, logo = true) =>
  `<img class="cena" src="./img/3d/${nome}.webp" alt="" width="${CENAS[nome][0]}" height="${CENAS[nome][1]}" ${logo ? 'fetchpriority="high"' : 'loading="lazy"'}>`;
