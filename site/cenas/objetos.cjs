// Descrição dos chefões, bichos das guildas, ferramentas e relíquias, no mesmo estilo das figuras (personagens.cjs).
// Só o conteúdo: quem monta o pedido é personagens.cjs. V = fundo verde, R = fundo rosa, a cor que o desenho não usa.

// Chefões da turma: imponentes e simpáticos, nunca assustadores. O nome do arquivo está em src/engine/SymbolArt.ts
const CHEFOES = {
  'chefao-dragao': ['a chubby proud crimson red dragon with golden belly plates, small golden horns, open little wings and a curled tail, thin glowing golden circuit lines on the scales, a smug playful smile', 'V'],
  'chefao-pixel': ['a cheeky retro video game monster made of many small smooth flat light blue and navy cubes, stepped pixel art silhouette with two short square antennas, every cube perfectly smooth without studs or knobs, not a building brick toy, two big square yellow eyes, cube arms raised, a wide blocky grin', 'V'],
  'chefao-sombras': ['a round mysterious shadow creature wrapped in a big flowing dark navy blue hooded cloak, two large glowing yellow eyes and no other facial features, soft dark blue smoke curls at the bottom, playful and curious, not scary', 'V'],
  'chefao-golem': ['a bulky golem made of deep brick red clay blocks and copper plates, a round glowing light blue core in the chest, square head with two glowing light blue eyes, very big stone fists', 'V'],
  'chefao-leao': ['a real animal lion standing on two legs, face fully covered with golden yellow fur, wide lion muzzle with big dark brown nose and whiskers, round furry ears, huge fluffy dark orange mane all around the face, fully dressed in a long royal blue knight coat down to the knees with gold edges, long navy blue trousers, big gold shoulder guards, furry arms crossed with big paws, not a human, no skin', 'V'],
  'chefao-eclipse': ['a floating round dark navy moon creature with a sly sleepy face, a thick solid opaque matte orange ring behind it like the sun corona with short pointed sun rays, no glow, no light effects, empty hands closed in small round fists', 'V'],
  'chefao-eletrico': ['an energetic elemental creature made of a fluffy dark blue storm cloud body with bright yellow lightning bolt arms and a lightning bolt crest on the head, big excited eyes', 'V'],
  'chefao-tita': ['a huge wide titan king made entirely of dark reddish brown rock, square rocky face with glowing light blue eyes, big golden crown, long beard made of stacked square stone blocks, heavy layered stone armor plates covering the whole body and shoulders, glowing light blue simple geometric lines on the armor, not a human, no skin', 'V'],
};

// Emblemas das guildas e símbolos da loja
const BICHOS = {
  'guilda-coruja': ['a round brown owl with big amber eyes', 'R'],
  'guilda-lobo': ['a grey wolf cub sitting, with a white chest', 'V'],
  'guilda-raposa': ['an orange fox sitting, with a big fluffy white-tipped tail', 'V'],
  'guilda-tartaruga': ['a green turtle with a brown patterned shell', 'R'],
  'guilda-aguia': ['a brown eagle with a white head, yellow beak and half open wings', 'V'],
  'guilda-golfinho': ['a blue dolphin jumping in a curve, with a light belly', 'V'],
  'guilda-cervo': ['a light brown deer standing, with small antlers and white spots', 'V'],
  'guilda-abelha': ['a round yellow and black striped bee flying, with small light blue opaque wings', 'V'],
  'simbolo-dragao': ['a small golden dragon sitting upright with a long tail curled around its feet, small wings', 'V'],
  'simbolo-fenix': ['a phoenix bird with red, orange and golden feathers, wings open upward, long glowing tail', 'V'],
};

// Uma ferramenta e uma relíquia por matéria (src/engine/StudyTools.ts)
const OBJETOS = {
  'ferramenta-PORTUGUES': ['a big white feather quill pen with a golden tip and a blue band, lying diagonally', 'V'],
  'ferramenta-MATEMATICA': ['a golden drawing compass for making circles, with two legs open in an upside down V shape, one leg with a needle and one with a pencil', 'V'],
  'ferramenta-CIENCIAS': ['a brass magnifying glass with a solid opaque light blue lens and a wooden handle', 'V'],
  'ferramenta-HISTORIA': ['a wooden hourglass with opaque light blue glass bulbs and golden sand', 'V'],
  'ferramenta-GEOGRAFIA': ['a round brass travel compass with open lid, blank cream dial and one red and blue needle, no letters', 'V'],
  'ferramenta-ARTE': ['one single big paintbrush with a wooden handle, golden ring and bristles dipped in orange paint, lying diagonally', 'V'],
  'ferramenta-EDUCACAO_FISICA': ['an orange plastic referee whistle seen from the side, a round hollow barrel body with a rectangular air slot on top and a short flat square mouthpiece sticking out to the left, a small metal ring on the back with a looped blue neck cord, no text', 'V'],
  'ferramenta-INGLES': ['one ornate golden key whose round handle is a small blue globe', 'V'],
  'ferramenta-FISICA': ['a brass ball pendulum hanging by a thin rod inside a small wooden arch frame', 'V'],
  'ferramenta-QUIMICA': ['a round laboratory flask with a cork, almost full of opaque orange liquid with bubbles', 'V'],
  'ferramenta-BIOLOGIA': ['a closed bright reddish chestnut brown leather notebook with an elastic band and a green leaf on the blank cover', 'R'],
  'ferramenta-FILOSOFIA': ['an antique brass lantern with warm yellow glowing light', 'V'],
  'ferramenta-SOCIOLOGIA': ['a small wooden tabletop weaving loom with a half woven cloth in blue and orange stripes', 'V'],
  'ferramenta-ENSINO_RELIGIOSO': ['a simple thick white candle with a warm flame on a round brass holder with a ring handle', 'V'],
  'reliquia-PORTUGUES': ['a round crystal inkwell full of glowing opaque deep blue ink, with a golden lid beside it', 'V'],
  'reliquia-MATEMATICA': ['a light blue faceted crystal polyhedron with golden edges, softly glowing', 'V'],
  'reliquia-CIENCIAS': ['a big golden glowing seed with one small green sprout growing from the top', 'R'],
  'reliquia-HISTORIA': ['a round dark red wax seal stamped with a simple hourglass shape, with two golden ribbon tails', 'V'],
  'reliquia-GEOGRAFIA': ['a half unrolled old parchment map with a painted four pointed wind star and a dotted path, no letters', 'V'],
  'reliquia-ARTE': ['a wooden painter palette with separate thick paint blobs in red, orange, yellow, green and blue', 'R'],
  'reliquia-EDUCACAO_FISICA': ['a rhythmic gymnastics ribbon, one long red satin ribbon flowing in a wide spiral from a short white stick', 'V'],
  'reliquia-INGLES': ['a shiny golden hand bell with a perfectly smooth plain surface and a blue ribbon on the handle, no letters, no engraving, no text', 'V'],
  'reliquia-FISICA': ['a solid opaque dark blue glass sphere with bright light blue lightning inside, on a small golden ring stand', 'V'],
  'reliquia-QUIMICA': ['a cluster of opaque crystals in light blue and orange growing from a dark reddish brown rock', 'V'],
  'reliquia-BIOLOGIA': ['one single big glowing green leaf with golden veins', 'R'],
  'reliquia-FILOSOFIA': ['an oval silver hand mirror with a solid opaque pale blue surface and a decorated handle', 'V'],
  'reliquia-SOCIOLOGIA': ['a short piece of a thick toy chain lying diagonally, made of three big chunky oval chain links hooked through each other like a real metal chain, the first link shiny gold, the middle link red, the last link blue', 'V'],
  'reliquia-ENSINO_RELIGIOSO': ['a round flat mosaic disc with a symmetrical flower-like geometric pattern in blue, orange, yellow and white, no religious symbols', 'V'],
  'pedra-do-saber': ['a magnificent big royal blue faceted gem in an elegant golden setting, softly glowing with golden light', 'V'],
  'mapa-da-temporada': ['an unrolled adventure treasure map on parchment with a dotted winding path through five small colored dots, a tiny mountain and a tiny tower drawn on it, no letters', 'V'],
};

module.exports = { CHEFOES, BICHOS, OBJETOS };
