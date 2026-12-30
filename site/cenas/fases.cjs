// As duas fases do meio dos heróis: PRE (4º ao 6º ano) e ADOLESCENTE (7º ao 9º ano).
// Traço aprovado em docs/estilos/detetive-por-idade.png. A criança está em personagens.cjs e o Ensino Médio em jovens.cjs.
const { HEROIS, ROSA, tomDe, tonsDe } = require('./personagens.cjs');
const { JOVENS, PELE, PELE_NO_ROSA } = require('./jovens.cjs');

const LUZ = (fundo) => `Large soft white studio light, fine rim light, sharp detail. The background is one flat solid ${fundo}, evenly lit, with no gradient, no floor and no shadow on it. No text, no letters, no logos.`;
const MAOS = 'Hands with five natural fingers, hands exactly the same skin color as the face, no green or yellow light reflected on the skin.';

// Estes não partem da figura pequena: ela passava defeitos adiante (estrela na bandeira, martelo de dois cabos, luneta, dedos no escudo, marcas na roupa).
// O objeto é o do jovem, já corrigido
const SEM_REFERENCIA = ['GUARDIAO_LUZ', 'SENTINELA', 'NAVEGADOR', 'ACROBATA', 'ATLETA', 'CAMPEAO', 'CURANDEIRO', 'AVENTUREIRO', 'GUARDA_FLORESTAL', 'DRUIDA', 'GUARDIAO_ANIMAIS', 'POETA', 'MONGE', 'FERREIRO', 'INVENTOR', 'ARQUITETO', 'BARDO', 'ALQUIMISTA', 'MAGO_CHAMAS', 'ERUDITO'];
const ROUPA_PRE = {
  GUARDA_FLORESTAL: 'plain green hooded forest ranger coat with plain green cuffs and wooden buttons, hood up over the head, one full brown leather glove covering all the fingers of the raised hand, olive trousers, plain solid brown lace-up boots',
  ERUDITO: 'round dark-rimmed glasses on the face, plain ocean blue hooded long coat with one thin pale yellow zigzag border on the hem and cuffs, hood up over the head, cream sweater, grey trousers, plain solid brown chunky boots',
  BARDO: 'emerald green short jacket with golden trim and an empty chest over a cream shirt, green wide hat with one big yellow feather, brown trousers, plain solid brown chunky boots',
  ALQUIMISTA: 'violet laboratory coat with teal cuffs over a teal t-shirt, thick dark teal rubber gloves on both hands, brass goggles pushed up on the forehead, clean face, charcoal trousers, plain solid brown chunky boots',
  ATLETA: 'plain orange sports jacket with brown sleeves and yellow cuffs, white t-shirt, plain solid brown knee-length shorts with nothing on them, white socks, yellow headband, plain solid orange high-top sneakers with white soles',
  FERREIRO: 'heavy brown leather apron over a grey rolled-sleeve shirt, orange headband, clean face, dark grey trousers, plain solid brown chunky boots',
  NAVEGADOR: 'ocean blue long navigator coat with brown leather straps and gold buttons, plain brown captain cap with a gold cord, navy trousers, plain solid brown chunky boots',
  CAMPEAO: 'crimson and gold champion jacket with a gold sash and an empty chest, golden headband, black trousers, plain solid red chunky boots',
  GUARDIAO_ANIMAIS: 'sienna brown leather jacket with cream fleece collar, lime green scarf, dark brown trousers, plain solid brown chunky boots',
};

// O pré-adolescente parte da figura pequena. O pedido fala em 16 anos porque a referência puxa o corpo de volta: o resultado tem 10 ou 11
function pre(id, g) {
  const [roupa, objeto, ele, ela, fundo] = HEROIS[id], pessoa = g === 'MALE' ? ele : ela, tom = tomDe(pessoa);
  const tracos = (pessoa.includes('freckles') ? 'freckles, ' : '') + pessoa.split(', ').slice(1).join(', ');
  if (SEM_REFERENCIA.includes(id)) return {
    nome: `${id}-${g}-PRE`, fundo, tom, tracos,
    texto: `Stylized 3D animated feature-film character render, a 10 year old elementary school ${g === 'MALE' ? 'boy' : 'girl'}, ${(fundo === ROSA ? PELE_NO_ROSA : PELE)[tom]}, ${tracos}, brown eyes. Proportions: about three heads tall, very big expressive head, slim neck, small body, short legs. Face: lively 10 year old child face, soft cheeks, big bright eyes, thick expressive eyebrows, one raised, confident playful half smile, realistic soft skin, natural skin color. Outfit: ${ROUPA_PRE[id] ?? `${roupa}, baggy trousers, plain solid brown chunky boots`}, plain unbranded clothes without any patch, mark, stripe or swoosh, thick fabric with clearly visible weave, seams and folds. ${id === 'ATLETA' ? 'Exactly one single orange basketball in the picture, held under the right arm, the other hand empty and relaxed' : JOVENS[id][1]}. Pose: weight on one leg, slight body tilt. ${MAOS} Full body from head to shoes, whole figure and object inside the frame with margin, single character, no base. ${LUZ(fundo)}`,
  };
  return {
    nome: `${id}-${g}-PRE`, base: `${id}-${g}`, fundo, tom, tracos,
    texto: `Same character identity, hair color, skin tone, outfit colors and object as the figure in image 1, but completely redrawn older and taller, not chibi, not a toy, without any base. Stylized 3D animated feature-film character render, a 16 year old high school ${g === 'MALE' ? 'boy' : 'girl'}, ${(fundo === ROSA ? PELE_NO_ROSA : PELE)[tom]}, ${tracos}. Teen proportions: about four and a half heads tall, slightly large expressive head, slim neck, long arms and long legs. Face: lively stylized teenager, defined jaw and cheekbones, medium-large bright eyes, thick expressive eyebrows, one raised, confident playful half smile, realistic soft skin, detailed hair strands. Outfit, as modern oversized streetwear: ${roupa.replace('small bandage on the cheek', 'exactly one small bandage, on one cheek only, the other cheek bare')}, baggy cargo trousers, plain solid chunky boots, thick fabric with clearly visible weave, seams and folds. ${objeto[0].toUpperCase() + objeto.slice(1)}. Relaxed confident pose with attitude, weight on one leg, slight body tilt. ${MAOS} Full body from head to shoes, whole figure inside the frame with margin, single character. ${LUZ(fundo)}`,
  };
}

// Roupa do adolescente: entre a da criança e a do Ensino Médio. O objeto, o cabelo e o tom são os do jovem
const ADOLESCENTES = {
  DETETIVE: 'open brown jacket with a cream fleece-lined hood down, orange zip hoodie under it, small round plain badge, loose navy cargo trousers, plain solid chocolate brown chunky sneakers with cream soles, small leather crossbody bag',
  MAGO_ELEMENTAL: 'open royal blue hooded jacket down to the hips with gold trim over a light grey t-shirt, tall pointed blue wizard hat with a gold band, loose navy cargo trousers, plain solid royal blue chunky sneakers with white soles, small dark blue crossbody bag',
  CURANDEIRO: 'open white hooded jacket down to the hips with green trim and small green leaf embroidery, hood down, over a light green t-shirt, green sash bag across the chest, loose light grey cargo trousers, plain solid white chunky sneakers with green soles',
  SOBERANO: 'open royal purple jacket with gold embroidery on the collar and cuffs over a cream hoodie, thin golden crown, loose dark purple cargo trousers, plain solid purple chunky sneakers with cream soles',
  ATLETA: 'orange zip sports jacket with brown sleeves over a white t-shirt, yellow headband, loose plain solid brown knee-length shorts with nothing on them, white socks, plain solid orange high-top sneakers with white soles',
  ERUDITO: 'ocean blue hooded jacket with pale yellow geometric embroidery on the hem, hood down on the shoulders, cream sweater, loose navy trousers, plain solid brown lace-up boots, no bag',
  ILUSIONISTA: 'open harlequin jacket split in magenta and violet diamonds with gold buttons over a plain cream t-shirt, two-pointed magenta and violet jester hat with golden bells, loose black cargo trousers, plain solid violet chunky sneakers with white soles',
  ACROBATA: 'plain solid violet short-sleeved training hoodie with teal trim and an empty chest, teal sash at the waist, loose charcoal joggers, wrapped wrists, plain solid light violet sneakers with white soles',
  MAGO_CHAMAS: 'open crimson hooded jacket down to the hips with yellow flame-shaped trim on the hem over a dark maroon t-shirt, pointed red wizard hat, loose black cargo trousers, plain solid red chunky sneakers with white soles',
  INVENTOR: 'open blue work jacket with rolled sleeves over a cream t-shirt, brown leather tool belt with brass gears, loose grey cargo trousers, plain solid brown chunky work boots',
  GUARDIAO_ANIMAIS: 'open sienna brown leather jacket with cream fleece collar over a cream t-shirt, lime green scarf, loose dark brown cargo trousers, plain solid brown hiking boots',
  GUARDIAO_LUZ: 'sky-blue padded jacket down to the hips with a plain smooth white armor chest plate with gold edges over it, small rounded shoulder guards, loose navy trousers, silver and white boots',
  BARDO: 'open emerald green short jacket with golden trim over a cream shirt, green wide hat with a yellow feather, loose brown cargo trousers, plain solid brown chunky sneakers with cream soles',
  POETA: 'open periwinkle blue jacket down to the hips over a cream sweater, yellow scarf, blue beret with a small yellow feather, loose navy trousers, plain solid brown lace-up boots',
  MAGO_ESTRELAS: 'deep indigo hooded jacket down to the hips with small golden constellation embroidery, hood up over the head, over a grey t-shirt, loose black cargo trousers, plain solid indigo chunky sneakers with white soles',
  SENTINELA: 'crimson padded jacket down to the hips with a plain smooth silver armor chest plate with gold edges over it, small rounded shoulder guards, open-face silver helmet with a short red crest, loose charcoal trousers, silver and dark grey boots',
  NAVEGADOR: 'open ocean blue navigator jacket down to the hips with gold buttons over a cream sweater, plain brown captain cap with a gold cord, loose navy trousers, plain solid brown chunky boots',
  CAMPEAO: 'crimson zip jacket with gold sleeves and an empty chest over a white t-shirt, golden medal on a red ribbon, golden headband, loose black track trousers, plain solid red high-top sneakers with white soles',
  AVENTUREIRO: 'open forest green hiking jacket with orange zips over a cream t-shirt, big brown hiking backpack with a rolled blanket, loose brown cargo trousers, plain solid brown hiking boots',
  GUARDA_FLORESTAL: 'green hooded ranger jacket down to the hips with brown leather straps, hood down on the shoulders, cream t-shirt, binoculars hanging on the chest, loose dark olive cargo trousers, plain solid brown lace-up boots',
  DRUIDA: 'open moss green hooded jacket with leaf-shaped edges over a cream t-shirt, hood down, crown of green leaves with small orange flowers, loose brown cargo trousers, plain solid brown boots',
  ALQUIMISTA: 'open violet laboratory coat down to the hips with teal cuffs over a teal t-shirt, thick dark teal rubber gloves, brass goggles on the forehead, loose charcoal trousers, plain solid violet chunky sneakers with white soles',
  MONGE: 'saffron orange wrap-front jacket with a dark orange sash, violet bead necklace, loose dark brown trousers, plain simple solid brown sneakers',
  FERREIRO: 'short brown leather apron over a grey t-shirt with a grey open hoodie, sleeves pushed up, orange headband, clean face, loose dark grey work trousers, plain solid brown chunky work boots',
  ARQUITETO: 'open petrol blue jacket down to the hips with yellow buttons over a light grey hoodie, thin goggles on the forehead, loose dark grey trousers, plain solid petrol blue sneakers with white soles',
};
function adolescente(id, g) {
  const [, objeto, ele, ela, fundo] = JOVENS[id], [tom, cabelo] = g === 'MALE' ? ele : ela;
  return {
    nome: `${id}-${g}-ADOLESCENTE`, fundo, tom, tracos: cabelo,
    texto: `Stylized 3D animated feature-film character render, a 13 year old middle school ${g === 'MALE' ? 'boy' : 'girl'}, ${(fundo === ROSA ? PELE_NO_ROSA : PELE)[tom]}, ${cabelo}, brown eyes. Proportions: about four heads tall, slightly large expressive head, slim neck, legs getting longer. Face: lively young teenager face, less round cheeks, bright curious eyes, one eyebrow raised, playful half smile, realistic soft skin, natural skin color. Outfit: ${ADOLESCENTES[id]}, loose fit, plain unbranded clothes and plain shoes without any side mark, stripe or swoosh, thick fabric with clearly visible weave, seams and folds. ${objeto}. Pose: weight on one leg, slight body tilt. ${MAOS} Full body from head to shoes, whole figure and object inside the frame with margin, single character, no base. ${LUZ(fundo)}`,
  };
}

// O que o pedido dos tons mudava sem querer: a bota e a luva pegavam a cor da pele, o cabelo curto virava comprido
const BOTAS = 'The boots are brown leather, not skin: keep both boots exactly the same dark brown leather color as in image 1.';
const LUVA = 'The raised hand under the bird wears one full brown leather glove that covers the thumb and every finger completely: the whole hand is brown leather, no bare finger, no skin on that hand.';
// O conserto da luva deste deu a ele um par: os outros tons também ficam com as duas
const PAR = 'Both hands wear full brown leather gloves that cover every finger: keep both gloves exactly as they are in image 1, brown leather, no skin on the hands.';
const FICA = {
  'ACROBATA-FEMALE-PRE': BOTAS, 'ARQUITETO-FEMALE-PRE': BOTAS, 'DRUIDA-MALE-PRE': BOTAS, 'SENTINELA-FEMALE-PRE': BOTAS,
  'GUARDA_FLORESTAL-MALE-PRE': PAR, 'GUARDA_FLORESTAL-MALE-ADOLESCENTE': LUVA, 'GUARDA_FLORESTAL-FEMALE-ADOLESCENTE': LUVA,
};
const TRACOS = { 'GUARDIAO_ANIMAIS-MALE-PRE': 'short dark hair above the shoulders' };

const quem = ['MALE', 'FEMALE'];
const fases = Object.keys(ADOLESCENTES).flatMap((id) => quem.flatMap((g) => [pre(id, g), adolescente(id, g)])).map((x) => ({ ...x, tracos: TRACOS[x.nome] ?? x.tracos, fica: FICA[x.nome] }));
// Nestas figuras a luva saiu com dedos nus: a própria figura volta ao gerador só para fechar a luva. Usar sempre com o nome
const consertos = fases.filter((x) => x.fica === LUVA || x.fica === PAR).map((x) => ({ ...x, base: x.nome, texto: `Change only the raised hand under the bird in image 1. ${LUVA} The glove is one single even brown leather color on all fingers. Keep everything else identical: same face, skin color, hair, clothes, bird, other hand, pose, light and flat ${x.fundo} background.` }));
module.exports = { fases, consertos, fasesTons: tonsDe(fases) };
