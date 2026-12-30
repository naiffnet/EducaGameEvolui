// Descrição de cada personagem e objeto no estilo aprovado (docs/estilos/ESTILO-COLECIONAVEL.md).
// O texto vai em inglês porque é a língua que o gerador entende melhor. Quem gera: gerador.cjs.
// Cada herói: [roupa, objeto e pose, menino, menina, cor do fundo para o recorte]
const VERDE = 'pure chroma green #00FF00', ROSA = 'pure magenta #FF00FF';

const { CHEFOES, BICHOS, OBJETOS } = require('./objetos.cjs');

const HEROIS = {
  MAGO_ELEMENTAL: ['royal blue wizard robe-coat with navy lining and gold trim over dark cargo trousers, tall pointed blue wizard hat with a gold band', 'holding a tall silver staff topped with a glowing light-blue gem', 'fair skin, tousled dark brown hair', 'brown skin, long curly black hair', VERDE],
  MAGO_CHAMAS: ['crimson red wizard robe-coat with dark maroon lining and yellow flame-shaped trim, pointed red wizard hat', 'holding a tall staff topped with a glowing orange ember gem', 'tan skin, spiky copper hair', 'light skin, long wavy red hair', VERDE],
  MAGO_ESTRELAS: ['deep indigo hooded cloak-coat with small golden constellation embroidery, hood up over the head', 'holding a short wand with a glowing golden star on the tip', 'dark brown skin, short black curls', 'light skin, straight black hair with a fringe', VERDE],
  ERUDITO: ['ocean blue hooded scholar coat with pale yellow rune embroidery, hood up over the head, round glasses', 'holding a big old open leather book', 'light skin, straight black hair', 'dark brown skin, black braids', VERDE],
  GUARDIAO_LUZ: ['loose sky-blue padded knight coat down to the knees with a plain flat smooth white shield-shaped breastplate over it, big round shoulder guards with gold edges, long baggy navy trousers, open-face silver helmet', 'one hand holding a warm glowing lantern, the other arm with a round blue shield with a golden sun', 'brown skin, short black hair', 'fair skin, long blond hair', VERDE],
  SENTINELA: ['loose crimson padded knight coat down to the knees with a plain flat smooth silver square breastplate over it, big round shoulder guards with gold edges, long baggy charcoal trousers, open-face silver helmet with a tall red feather plume on top', 'one hand holding a tall red banner with a plain golden star, the other arm with a round red shield', 'fair skin, short light brown hair', 'dark brown skin, black hair in a bun', VERDE],
  SOBERANO: ['royal purple tunic-coat with gold embroidery, short purple cape with cream fleece trim, golden crown', 'holding a golden scepter with a violet gem', 'dark brown skin, short black curls', 'tan skin, long dark wavy hair', VERDE],
  DETETIVE: ['open brown hooded coat with the hood down and cream fleece lining, light shirt, loose orange tie, navy cargo trousers, leather messenger bag, small bandage on the cheek', 'holding a brass magnifying glass, other hand in the pocket', 'fair skin, dark brown tousled hair with a side-swept fringe', 'brown skin, dark brown curly shoulder-length hair', VERDE],
  NAVEGADOR: ['ocean blue long navigator coat with brown leather straps and gold buttons, brown three-cornered captain hat with upturned brim and gold edge, no symbol', 'one hand firmly gripping the middle of one short brass spyglass held upright beside the shoulder, fingers wrapped around the tube, the other arm relaxed and empty', 'tan skin, dark wavy hair tied back', 'light skin, long auburn braid', VERDE],
  ACROBATA: ['violet sleeveless training jacket with charcoal baggy trousers, teal sash, wrapped wrists, teal headband', 'balanced agile pose with one arm raised and empty open hands', 'light skin, spiky black hair', 'dark brown skin, high black ponytail', VERDE],
  ATLETA: ['orange varsity sports jacket with brown sleeves and yellow stripes, baggy shorts, high socks, yellow headband', 'holding an orange basketball under one arm', 'dark brown skin, short black hair with a fade', 'tan skin, brown hair in a high ponytail', VERDE],
  CAMPEAO: ['crimson and gold champion jacket with a gold sash, open-face golden helmet with a red crest', 'holding up a big golden trophy cup', 'tan skin, short brown hair', 'dark brown skin, long black braids', VERDE],
  AVENTUREIRO: ['forest green hiking jacket with orange zips, brown cargo trousers, big brown hiking backpack with a rolled blanket', 'holding a wooden hiking staff', 'light skin with freckles, messy red hair', 'brown skin, brown hair in two braids', ROSA],
  GUARDA_FLORESTAL: ['green hooded forest ranger coat with brown leather straps, hood up over the head', 'binoculars hanging on the chest, one raised hand with a small hawk standing on the closed fist, the claws touching the hand', 'brown skin, black hair', 'fair skin, long light brown hair', ROSA],
  DRUIDA: ['moss green layered robe-coat with leaf-shaped edges, crown of green leaves with small orange flowers', 'holding a twisted wooden branch staff with small leaves, a small red fox sitting beside the feet', 'dark brown skin, black dreadlocks', 'light skin, long green-tinted brown hair', ROSA],
  GUARDIAO_ANIMAIS: ['sienna brown leather jacket with cream fleece collar and lime green scarf, lime green headband', 'both arms relaxed at the sides, exactly one small friendly grey wolf sitting on the left side of the feet, nothing on the right side', 'tan skin, long dark hair', 'dark brown skin, short curly black hair', ROSA],
  BARDO: ['emerald green short jacket with golden trim and puffy sleeves, green wide hat with a big yellow feather', 'playing a wooden lute', 'light skin, wavy blond hair', 'brown skin, long wavy black hair', ROSA],
  ILUSIONISTA: ['magenta and violet harlequin jacket with gold buttons, two-pointed magenta and violet jester hat with golden bells', 'holding a short wand with a small golden star, a long knotted chain of colorful silk scarves flowing from the other hand', 'light skin, short violet hair', 'dark brown skin, curly black hair', VERDE],
  POETA: ['periwinkle blue jacket with a cream scarf and yellow details, blue beret-like hat with a yellow feather', 'holding an unrolled blank parchment scroll and a quill pen', 'dark brown skin, short black hair, round glasses', 'light skin, long straight brown hair', VERDE],
  CURANDEIRO: ['white hooded coat with green trim and green leaf embroidery, green sash, hood down on the shoulders', 'holding a wooden staff with a glowing green leaf-shaped crystal on top', 'tan skin, straight black hair', 'dark brown skin, black hair in two puffs', ROSA],
  ALQUIMISTA: ['violet laboratory coat with teal details and thick gloves, brass goggles pushed up on the forehead', 'holding a round glass flask with glowing teal liquid and bubbles', 'light skin, messy blond hair', 'brown skin, black bob hair', VERDE],
  MONGE: ['saffron orange wrapped tunic with dark orange sash and violet bead necklace, loose trousers', 'holding a simple wooden staff, calm confident expression', 'tan skin, very short shaved black hair', 'light skin, black hair in a top bun', VERDE],
  FERREIRO: ['heavy brown leather apron over a grey rolled-sleeve shirt, thick gloves, orange headband, soot marks on the cheek', 'holding a big blacksmith work hammer resting on the shoulder', 'dark brown skin, short black hair', 'fair skin with freckles, red hair in a ponytail', VERDE],
  INVENTOR: ['blue work jacket with a brown leather tool apron and brass gears, brass goggles on the forehead, small mechanical backpack', 'holding a big steel wrench', 'brown skin, curly dark hair', 'light skin, short messy pink hair', VERDE],
  ARQUITETO: ['petrol blue elegant coat with grey details and yellow buttons, thin goggles on the forehead, pencil behind the ear', 'one hand firmly gripping one big rolled white blueprint, the other arm relaxed and empty, no ruler', 'light skin, neat dark hair', 'dark brown skin, long black twisted hair', ROSA],
};

const MESTRES = {
  MASTER_CHAMA: ['long amber orange teacher robe with brown lining and yellow embroidery, crown of green leaves', 'holding a warm glowing lantern', 'brown skin, greying black beard and hair', 'tan skin, long dark hair with a grey streak', ROSA],
  MASTER_PALAVRAS: ['long purple teacher robe with gold embroidery, wide purple hat with a yellow feather', 'holding one big closed purple book in front of the chest with both hands, one hand on each side edge of the book', 'light skin, grey moustache and hair, glasses', 'dark brown skin, short curly grey hair, glasses', VERDE],
  MASTER_LINGUAS: ['teal travel coat with peach scarf and many blank luggage tags, teal hat with a feather', 'one hand firmly gripping one single rolled parchment scroll, the other arm relaxed and empty', 'dark brown skin, short black beard', 'light skin, blond bob hair', ROSA],
  MASTER_NUMEROS: ['long indigo teacher robe with light blue geometric embroidery, thin silver crown', 'holding a silver scepter with a light blue polyhedron on top', 'tan skin, neat black beard', 'brown skin, long straight black hair', VERDE],
  MASTER_NATUREZA: ['long forest green teacher robe with lime details, brass goggles on the forehead', 'holding a round glass flask with a small green plant inside', 'fair skin, curly brown beard', 'dark brown skin, big curly black hair', ROSA],
  MASTER_ERAS: ['long wine red hooded teacher robe with gold embroidery, hood up over the head', 'holding an old brass lantern, hourglass at the belt', 'light skin, long white beard', 'tan skin, long silver hair', VERDE],
  MASTER_MAPAS: ['long brown leather explorer coat with teal details, brown three-cornered captain hat with upturned brim and gold edge, no symbol', 'one hand firmly gripping the middle of one short brass spyglass held upright beside the shoulder, fingers wrapped around the tube, the lower end of the tube ends just below the fist, the other arm relaxed with an empty open hand, no maps, no paper, nothing on the belt', 'dark brown skin, grey beard', 'light skin, brown braid', VERDE],
  MASTER_ARTES: ['magenta and violet paint-splashed jacket with yellow details, yellow headband', 'playing a wooden lute, paint brushes in the chest pocket', 'light skin, wavy brown hair and short beard', 'dark brown skin, colorful long braids', VERDE],
  MASTER_MOVIMENTO: ['plain unbranded orange hooded coach jacket with dark brown shoulders and one wide yellow band across the chest, plain brown trousers, no brand marks, no stripes on the sleeves, yellow headband, whistle on the neck', 'holding a tall orange banner with a plain yellow star', 'dark brown skin, shaved head and short beard', 'tan skin, dark ponytail', VERDE],
  MASTER_ENGENHOS: ['blue workshop jacket with a brown leather tool apron and brass gears, brass goggles on the forehead', 'holding a big steel wrench', 'tan skin, grey moustache and hair', 'light skin, short red hair', VERDE],
};

// Itens da loja: só o objeto, sem ninguém
const ITENS = {
  'wear-head-stars': ['a tall pointed indigo wizard hat with golden embroidered stars', VERDE],
  'wear-head-crown': ['a golden royal crown with light blue gems', ROSA],
  'wear-head-leaves': ['a crown made of green leaves with small yellow flowers', ROSA],
  'wear-head-goggles': ['a pair of brass inventor goggles with light blue lenses and a leather strap', ROSA],
  'wear-cape-ruby': ['a ruby red hooded cape with cream fleece collar and gold clasp, floating as if worn by nobody', VERDE],
  'wear-cape-forest': ['a forest green hooded cloak with the hood up, leaf-shaped edges and a wooden clasp at the neck, long and open at the front, empty with nobody inside', ROSA],
  'wear-cape-dawn': ['a hooded cloak with the hood up, fabric fading from violet at the top to pink to soft gold at the bottom, silver clasp at the neck, sleeveless, long and open at the front, empty with nobody inside, no hands', VERDE],
  'wear-hand-sword': ['a toy fantasy sword made of soft glowing light-blue light with a golden handle, rounded tip', ROSA],
  'wear-hand-staff': ['a tall silver staff topped with a big glowing violet gem', VERDE],
  'wear-hand-spyglass': ['one single straight long telescopic brass spyglass tube lying diagonally, three sliding cylinders each thinner than the other, brown leather wrapping on the widest one', VERDE],
  'wear-hand-banner': ['a tall blue banner on a wooden pole with a plain golden star', VERDE],
  'wear-colors-sky': ['a small open paint pot set with sky blue, navy and pale yellow paint and a brush', ROSA],
  'wear-colors-sunset': ['a small open paint pot set with orange, violet and peach paint and a brush', VERDE],
};

const ROSTO = 'big almond-shaped eyes with heavy upper eyelids and dark eyeliner, thick angled eyebrows close to the eyes, tiny rosy nose, small serious mouth, big ears, soft skin with subsurface scattering';
const LUZ = (fundo) => `Large soft white studio light, fine rim light, sharp detail. The background is one flat solid ${fundo}, evenly lit, with no gradient, no floor and no shadow on it. No text, no letters, no logos.`;

function pedido(tabela, id, quem) {
  const [roupa, objeto, menino, menina, fundo] = tabela[id];
  const mestre = tabela === MESTRES, ela = quem === 'FEMALE';
  const pessoa = mestre ? `an adult ${ela ? 'woman' : 'man'} teacher, wise and confident` : `a teenage ${ela ? 'girl' : 'boy'}`;
  return `Exactly the same art style as the figure in image 1: 3D chibi urban vinyl designer toy, blind box figure, premium animated-film render, same proportions, face style, materials, pose framing and round matte black base. But this is a different new character with a different outfit, hair and object: ${pessoa}, ${ela ? menina : menino}. ${ROSTO}. Outfit: ${roupa}, realistic fabric with soft folds and fine stitching, chunky boots with laces. ${objeto[0].toUpperCase() + objeto.slice(1)}. Hands with natural fingers. Full body from head to base, oversized head, standing with legs apart, looking at the viewer, single character. ${LUZ(fundo)}`;
}

const pedidoItem = (id) => `Same materials and render quality as the figure in image 1: 3D vinyl designer toy collectible, premium animated-film render. Show only one object and no person, no character, no base: ${ITENS[id][0]}. Chunky rounded toy proportions, realistic material, fine stitching or engraving, whole object centered and fully visible with margin. ${LUZ(ITENS[id][1])}`;

const pedidoObjeto = ([texto], fundo, tipo) => `Same materials and render quality as the figure in image 1: 3D chibi vinyl designer toy collectible, premium animated-film render. Show only ${tipo === 'objeto' ? 'one object and no person, no character, no base' : `one single ${tipo} and no person, no base, no platform, no pedestal, nothing under the feet`}: ${texto}. Chunky rounded toy proportions, ${tipo === 'objeto' ? 'realistic material, fine engraving' : `oversized head, expressive eyes, ${tipo === 'creature' ? 'cartoon villain attitude with a mischievous one-sided smirk, angled eyebrows, half-closed confident eyes and a bold challenging pose, imposing and cool for teenagers but' : 'friendly and full of personality,'} not scary for young children, no blood, no weapons, realistic soft materials with fine detail`}, whole ${tipo === 'objeto' ? 'object' : 'body'} centered and fully visible with margin. ${LUZ(fundo)}`;
const objetos = (tabela, tipo, altura) => Object.entries(tabela).map(([nome, o]) => {
  const fundo = o[1] === 'V' ? VERDE : ROSA;
  return { nome, texto: pedidoObjeto(o, fundo, tipo), fundo, item: true, altura };
});

// Tons de pele: 1 claro, 2 médio, 3 escuro. A figura original já é um deles; os outros são edições dela
const tomDe = (texto) => (/^dark brown skin/.test(texto) ? 3 : /^(tan|brown) skin/.test(texto) ? 2 : 1);
const PELES = {
  1: 'natural light peach skin with a warm undertone and softly rosy cheeks, healthy, not white and not pale',
  2: 'natural warm light brown tan skin with a golden undertone, clearly lighter than dark brown',
  3: 'natural dark brown skin with warm highlights on the forehead, nose and cheeks, face clearly lit and all facial features easy to see, not black',
};
// No fundo rosa, o gerador puxa a pele média para o amarelo
const MEDIA_NO_ROSA = 'natural warm caramel brown skin with a soft reddish undertone, rosy cheeks, clearly lighter than dark brown, not yellow, not olive, not green';
// A palavra "beard" no pedido põe barba em quem não tem: só os traços da própria figura entram aqui
const pedidoPele = (tom, fundo, tracos, luva, fica = '') => `Change only the skin color of the person in image 1 to ${tom === 2 && fundo === ROSA ? MEDIA_NO_ROSA : PELES[tom]}, on the face, ears, nose, neck${luva ? '' : ', hands'} and any visible skin.${luva ? ' Both hands are fully covered by dark teal rubber gloves: keep the gloves exactly as they are, dark teal, no bare hands.' : ''}${fica && ' ' + fica} Keep everything else identical: same face and expression, same ${tracos}, same hair color, eyes, clothes, object, animal, pose, base, light and flat ${fundo} background.`;

const pessoas = (tabela) => Object.keys(tabela).flatMap((id) => ['MALE', 'FEMALE'].map((q, i) => ({
  nome: `${id}-${q}`, texto: pedido(tabela, id, q), fundo: tabela[id][4], tom: tomDe(tabela[id][2 + i]), tracos: id === 'SENTINELA' ? 'silver helmet with a red feather plume on top' : tabela[id][2 + i].split(', ').slice(1).join(', '),
})));
const lista = [
  ...pessoas(HEROIS),
  ...pessoas(MESTRES),
  ...Object.keys(ITENS).map((id) => ({ nome: id, texto: pedidoItem(id), fundo: ITENS[id][1], item: true })),
  ...objetos(CHEFOES, 'creature', 560),
  ...objetos(BICHOS, 'animal'),
  ...objetos(OBJETOS, 'objeto'),
];
/** As figuras nos tons que faltam: NOME-1, NOME-2, NOME-3 */
const tonsDe = (pessoas) => pessoas.flatMap((x) => [1, 2, 3].map((t) => ({
  nome: `${x.nome}-${t}`, base: x.nome, fundo: x.fundo, original: t === x.tom, texto: pedidoPele(t, x.fundo, x.tracos, x.nome.startsWith('ALQUIMISTA'), x.fica),
})));
const tons = tonsDe(lista.filter((x) => x.tom));
module.exports = { HEROIS, lista, tons, tomDe, tonsDe, VERDE, ROSA };
