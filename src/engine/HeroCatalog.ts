import type { RpgClass, RpgGender, SchoolYear, Subject } from '../types';
import { MAX_LEVEL } from './HeroJourney';

/**
 * Catálogo de heróis: 8 famílias (arquétipos) → especializações → 4 evoluções por nível.
 *
 * Ambiente escolar: nenhuma classe, título ou objeto remete a violência (sem assassinos, piratas,
 * bárbaros, armas de corte etc.). Os heróis carregam ferramentas de conhecimento, natureza, arte,
 * esporte e proteção.
 *
 * A personalidade de cada família é uma AFINIDADE de estilo e interesses, inspirada no modelo
 * dos Cinco Grandes Fatores (Big Five) e nos interesses vocacionais de Holland (RIASEC).
 * Não é teste psicológico nem diagnóstico: serve para o aluno se reconhecer e para o professor
 * conversar sobre pontos fortes e desafios de crescimento.
 */

export type HeroFamilyId =
  | 'ARCANISTA' | 'GUARDIAO' | 'ESTRATEGISTA' | 'COMPETIDOR'
  | 'NATURALISTA' | 'BARDO' | 'CURANDEIRO' | 'ARTIFICE';

export type BodyStyle = 'robe' | 'armor' | 'leather' | 'tunic' | 'doublet' | 'apron';
export type Headgear =
  | 'pointedHat' | 'hood' | 'helm' | 'crown' | 'leafCrown' | 'headband'
  | 'tricorn' | 'featheredHat' | 'jesterHat' | 'goggles' | 'crestedHelm' | 'none';
/** Objeto que o herói segura: só ferramentas, instrumentos e símbolos. A espada é de luz, item de fantasia da loja */
export type HeldItem =
  | 'staffGem' | 'staffBranch' | 'lute' | 'flask' | 'hammer' | 'wrench' | 'tome' | 'scepter'
  | 'wand' | 'scroll' | 'magnifier' | 'spyglass' | 'binoculars' | 'trophy' | 'ball' | 'banner'
  | 'lantern' | 'lightSword' | 'none';
type Offhand = 'shield' | 'none';
export type Companion = 'hawk' | 'wolf' | 'fox' | 'drone' | 'none';
export type Particle = 'spark' | 'flame' | 'leaf' | 'note' | 'gear' | 'star' | 'smoke' | 'heart' | 'bubble';

export interface HeroPalette {
  primary: string;
  secondary: string;
  accent: string;
  metal: string;
  /** Cor do elemento/magia: brilho do objeto, aura e partículas */
  fx: string;
}

interface HeroLook {
  body: BodyStyle;
  headgear: Headgear;
  item: HeldItem;
  offhand: Offhand;
  /** Evolução a partir da qual aparece a capa (0 = nunca) */
  capeFromTier: 1 | 2 | 3 | 4 | 0;
  companion: Companion;
  /** Evolução a partir da qual o companheiro aparece */
  companionFromTier: 1 | 2 | 3 | 4;
  particle: Particle;
  wingsAtTier4?: boolean;
  haloAtTier4?: boolean;
  /** Mochila a partir da evolução 3 */
  backpack?: boolean;
  /** Cores próprias de itens da loja (engine/Wardrobe.ts) */
  capeColor?: string;
  headPalette?: HeroPalette;
  itemPalette?: HeroPalette;
}

interface GenderedName { MALE: string; FEMALE: string }

export interface HeroSpec {
  id: string;
  familyId: HeroFamilyId;
  name: GenderedName;
  /** Nome alternativo para os Anos Iniciais (1º–5º ano), quando o original é difícil para a idade */
  kidName?: GenderedName;
  /** Títulos das 4 evoluções */
  tiers: [GenderedName, GenderedName, GenderedName, GenderedName];
  kidTiers?: [GenderedName, GenderedName, GenderedName, GenderedName];
  description: string;
  /** Classe legada usada para ganho de atributos e a Árvore de Habilidades por classe */
  legacyClass: RpgClass;
  palette: HeroPalette;
  look: HeroLook;
}

/** O que o desenho em pixel art precisa: serve aos heróis e aos Mestres */
export type SpriteSpec = Pick<HeroSpec, 'id' | 'name' | 'palette' | 'look'>;

export interface PersonalityTraits {
  /** 0–5 em cada dimensão, inspiradas no Big Five */
  curiosidade: number;
  organizacao: number;
  energiaSocial: number;
  cooperacao: number;
  calmaSobPressao: number;
}

export interface HeroFamily {
  id: HeroFamilyId;
  name: string;
  archetype: string;
  emoji: string;
  personality: string;
  traits: PersonalityTraits;
  /** Interesses vocacionais (Holland/RIASEC) */
  interests: string[];
  strengths: string[];
  growth: string[];
  learningStyle: string;
  subjects: Subject[];
  careers: string[];
  defaultSpecId: string;
}

const g = (male: string, female = male): GenderedName => ({ MALE: male, FEMALE: female });

// ─── Famílias ────────────────────────────────────────────────────────────────

export const HERO_FAMILIES: HeroFamily[] = [
  {
    id: 'ARCANISTA', name: 'Arcanistas', archetype: 'O Investigador Curioso', emoji: '🔮',
    personality: 'Quer entender o porquê de tudo. Faz perguntas, testa hipóteses e se concentra fundo quando um assunto o fascina.',
    traits: { curiosidade: 5, organizacao: 3, energiaSocial: 2, cooperacao: 3, calmaSobPressao: 3 },
    interests: ['Investigativo'],
    strengths: ['Raciocínio lógico', 'Pesquisa e leitura', 'Resolver problemas difíceis'],
    growth: ['Compartilhar ideias com o grupo', 'Colocar a teoria em prática'],
    learningStyle: 'Aprende explorando conceitos, lendo e experimentando sozinho antes de discutir.',
    subjects: ['MATEMATICA', 'CIENCIAS', 'FISICA', 'QUIMICA'],
    careers: ['Cientista', 'Programador(a)', 'Pesquisador(a)', 'Astrônomo(a)'],
    defaultSpecId: 'MAGO_ELEMENTAL',
  },
  {
    id: 'GUARDIAO', name: 'Guardiões', archetype: 'O Líder Protetor', emoji: '🛡️',
    personality: 'Tem forte senso de justiça, cumpre o que promete e cuida de quem precisa. Costuma assumir a liderança quando o grupo se perde.',
    traits: { curiosidade: 3, organizacao: 5, energiaSocial: 4, cooperacao: 4, calmaSobPressao: 4 },
    interests: ['Social', 'Empreendedor'],
    strengths: ['Liderança', 'Responsabilidade', 'Senso ético'],
    growth: ['Aceitar o erro como parte do aprendizado', 'Ser flexível com outras opiniões'],
    learningStyle: 'Aprende com metas claras, regras justas e responsabilidade pelo grupo.',
    subjects: ['HISTORIA', 'FILOSOFIA', 'SOCIOLOGIA', 'EDUCACAO_FISICA'],
    careers: ['Advogado(a)', 'Gestor(a) público(a)', 'Médico(a)', 'Professor(a)'],
    defaultSpecId: 'GUARDIAO_LUZ',
  },
  {
    id: 'ESTRATEGISTA', name: 'Estrategistas', archetype: 'O Estrategista Independente', emoji: '🧩',
    personality: 'Observa antes de agir, adora enigmas e acha caminhos que ninguém viu. Prefere autonomia e mantém a calma sob pressão.',
    traits: { curiosidade: 4, organizacao: 3, energiaSocial: 2, cooperacao: 2, calmaSobPressao: 5 },
    interests: ['Investigativo', 'Convencional'],
    strengths: ['Estratégia', 'Foco sob pressão', 'Pensamento criativo para atalhos'],
    growth: ['Trabalhar em equipe', 'Explicar o próprio raciocínio'],
    learningStyle: 'Aprende com desafios, quebra-cabeças e tempo para planejar.',
    subjects: ['MATEMATICA', 'GEOGRAFIA', 'INGLES'],
    careers: ['Segurança da informação', 'Perito(a) criminal', 'Analista de dados', 'Designer de jogos'],
    defaultSpecId: 'DETETIVE',
  },
  {
    id: 'COMPETIDOR', name: 'Competidores', archetype: 'O Competidor Determinado', emoji: '🏅',
    personality: 'Cheio de energia e coragem. Não desiste fácil, gosta de desafios e de superar os próprios limites, e aprende fazendo.',
    traits: { curiosidade: 2, organizacao: 3, energiaSocial: 5, cooperacao: 3, calmaSobPressao: 4 },
    interests: ['Realista', 'Empreendedor'],
    strengths: ['Persistência', 'Coragem', 'Energia para começar'],
    growth: ['Planejar antes de agir', 'Paciência com tarefas longas'],
    learningStyle: 'Aprende na prática, com desafios, metas e um pouco de competição saudável.',
    subjects: ['EDUCACAO_FISICA', 'HISTORIA'],
    careers: ['Atleta', 'Bombeiro(a)', 'Empreendedor(a)', 'Educador(a) físico(a)'],
    defaultSpecId: 'ATLETA',
  },
  {
    id: 'NATURALISTA', name: 'Naturalistas', archetype: 'O Explorador Observador', emoji: '🌿',
    personality: 'Atento aos detalhes e apaixonado pela natureza e pelos animais. Calmo, independente e paciente para observar.',
    traits: { curiosidade: 4, organizacao: 3, energiaSocial: 2, cooperacao: 3, calmaSobPressao: 4 },
    interests: ['Realista', 'Investigativo'],
    strengths: ['Observação', 'Paciência', 'Conexão com a natureza'],
    growth: ['Falar em público', 'Pedir ajuda quando precisa'],
    learningStyle: 'Aprende observando, saindo da sala e conectando o conteúdo ao mundo real.',
    subjects: ['GEOGRAFIA', 'CIENCIAS', 'BIOLOGIA'],
    careers: ['Biólogo(a)', 'Veterinário(a)', 'Geógrafo(a)', 'Engenheiro(a) ambiental'],
    defaultSpecId: 'GUARDA_FLORESTAL',
  },
  {
    id: 'BARDO', name: 'Bardos', archetype: 'O Comunicador Criativo', emoji: '🎻',
    personality: 'Expressivo, bem-humorado e cheio de histórias. Anima o grupo e transforma ideias em arte e palavras.',
    traits: { curiosidade: 4, organizacao: 2, energiaSocial: 5, cooperacao: 4, calmaSobPressao: 3 },
    interests: ['Artístico', 'Social'],
    strengths: ['Comunicação', 'Criatividade', 'Empatia com o público'],
    growth: ['Organização e prazos', 'Foco em tarefas repetitivas'],
    learningStyle: 'Aprende conversando, criando, apresentando e contando histórias.',
    subjects: ['PORTUGUES', 'ARTE', 'INGLES'],
    careers: ['Jornalista', 'Músico(a)', 'Publicitário(a)', 'Ator/Atriz'],
    defaultSpecId: 'BARDO',
  },
  {
    id: 'CURANDEIRO', name: 'Curandeiros', archetype: 'O Cuidador Empático', emoji: '💚',
    personality: 'Percebe quando alguém não está bem e gosta de ajudar. Escuta, acolhe e faz o grupo funcionar junto.',
    traits: { curiosidade: 3, organizacao: 4, energiaSocial: 3, cooperacao: 5, calmaSobPressao: 4 },
    interests: ['Social'],
    strengths: ['Empatia', 'Cooperação', 'Escuta atenta'],
    growth: ['Dizer "não" quando precisa', 'Defender as próprias ideias'],
    learningStyle: 'Aprende em grupo, ajudando colegas e vendo o impacto do conteúdo nas pessoas.',
    subjects: ['BIOLOGIA', 'CIENCIAS', 'SOCIOLOGIA'],
    careers: ['Enfermeiro(a)', 'Psicólogo(a)', 'Pedagogo(a)', 'Assistente social'],
    defaultSpecId: 'CURANDEIRO',
  },
  {
    id: 'ARTIFICE', name: 'Artífices', archetype: 'O Construtor Prático', emoji: '⚙️',
    personality: 'Mão na massa: monta, desmonta, conserta e inventa. Organizado e caprichoso com o que constrói.',
    traits: { curiosidade: 4, organizacao: 5, energiaSocial: 2, cooperacao: 3, calmaSobPressao: 3 },
    interests: ['Realista', 'Convencional'],
    strengths: ['Construir e consertar', 'Organização', 'Pensamento técnico'],
    growth: ['Lidar com o imprevisto', 'Apresentar o que criou'],
    learningStyle: 'Aprende construindo protótipos, seguindo passos e testando na prática.',
    subjects: ['MATEMATICA', 'FISICA', 'ARTE'],
    careers: ['Engenheiro(a)', 'Arquiteto(a)', 'Técnico(a) em robótica', 'Designer de produto'],
    defaultSpecId: 'FERREIRO',
  },
];

// ─── Especializações ─────────────────────────────────────────────────────────

const look = (l: Partial<HeroLook> & Pick<HeroLook, 'body' | 'headgear' | 'item'>): HeroLook => ({
  offhand: 'none', capeFromTier: 3, companion: 'none', companionFromTier: 3, particle: 'spark', ...l,
});

export const HERO_SPECS: HeroSpec[] = [
  // ARCANISTAS
  {
    id: 'MAGO_ELEMENTAL', familyId: 'ARCANISTA', name: g('Mago Elemental', 'Maga Elemental'), legacyClass: 'MAGE',
    description: 'Entende raios, ventos e tempestades com estudo e precisão.',
    tiers: [g('Aprendiz Arcano', 'Aprendiz Arcana'), g('Mago', 'Maga'), g('Arquimago', 'Arquimaga'), g('Sábio dos Elementos', 'Sábia dos Elementos')],
    palette: { primary: '#3b5bdb', secondary: '#1e2a78', accent: '#fcc419', metal: '#ced4da', fx: '#4dabf7' },
    look: look({ body: 'robe', headgear: 'pointedHat', item: 'staffGem', particle: 'spark' }),
  },
  {
    id: 'MAGO_CHAMAS', familyId: 'ARCANISTA', name: g('Mago das Chamas', 'Maga das Chamas'), legacyClass: 'PYROMANCER',
    description: 'Estuda a energia e o calor; intenso e apaixonado pelo que aprende.',
    tiers: [g('Faísca'), g('Mago das Chamas', 'Maga das Chamas'), g('Mestre do Fogo', 'Mestra do Fogo'), g('Fênix Arcana')],
    palette: { primary: '#c92a2a', secondary: '#5c0f0f', accent: '#ffd43b', metal: '#adb5bd', fx: '#ff922b' },
    look: look({ body: 'robe', headgear: 'pointedHat', item: 'staffGem', particle: 'flame' }),
  },
  {
    id: 'MAGO_ESTRELAS', familyId: 'ARCANISTA', name: g('Mago das Estrelas', 'Maga das Estrelas'), legacyClass: 'NECROMANCER',
    description: 'Observa o céu, mapeia constelações e sonha com os mistérios do universo.',
    tiers: [g('Observador de Estrelas', 'Observadora de Estrelas'), g('Mago das Estrelas', 'Maga das Estrelas'), g('Mestre das Constelações', 'Mestra das Constelações'), g('Guardião do Cosmos', 'Guardiã do Cosmos')],
    palette: { primary: '#364fc7', secondary: '#1b1f4b', accent: '#ffe066', metal: '#dee2e6', fx: '#ffe066' },
    look: look({ body: 'robe', headgear: 'hood', item: 'wand', particle: 'star' }),
  },
  {
    id: 'ERUDITO', familyId: 'ARCANISTA', name: g('Erudito Arcano', 'Erudita Arcana'), legacyClass: 'SCHOLAR',
    description: 'Guarda o conhecimento dos livros antigos e lê runas como ninguém.',
    tiers: [g('Estudante de Runas'), g('Erudito', 'Erudita'), g('Guardião da Biblioteca', 'Guardiã da Biblioteca'), g('Oráculo do Saber')],
    palette: { primary: '#1864ab', secondary: '#0b3a63', accent: '#ffe066', metal: '#dee2e6', fx: '#ffe066' },
    look: look({ body: 'robe', headgear: 'hood', item: 'tome', particle: 'star' }),
  },
  // GUARDIÕES
  {
    id: 'GUARDIAO_LUZ', familyId: 'GUARDIAO', name: g('Guardião da Luz', 'Guardiã da Luz'), legacyClass: 'CHAMPION',
    description: 'Protege os colegas e ilumina o caminho do grupo com coragem e justiça.',
    tiers: [g('Aprendiz da Luz'), g('Guardião da Luz', 'Guardiã da Luz'), g('Protetor da Luz', 'Protetora da Luz'), g('Campeão da Luz', 'Campeã da Luz')],
    palette: { primary: '#1c7ed6', secondary: '#f8f9fa', accent: '#fcc419', metal: '#dee2e6', fx: '#ffe8a1' },
    look: look({ body: 'armor', headgear: 'helm', item: 'lantern', offhand: 'shield', particle: 'star', wingsAtTier4: true, haloAtTier4: true }),
  },
  {
    id: 'SENTINELA', familyId: 'GUARDIAO', name: g('Sentinela'), legacyClass: 'WARRIOR',
    description: 'Disciplinado e leal, carrega o estandarte e cuida da segurança de todos.',
    tiers: [g('Vigia'), g('Sentinela'), g('Capitão da Guarda', 'Capitã da Guarda'), g('Guardião Eterno', 'Guardiã Eterna')],
    palette: { primary: '#c92a2a', secondary: '#f1f3f5', accent: '#ffd43b', metal: '#adb5bd', fx: '#ffa8a8' },
    look: look({ body: 'armor', headgear: 'crestedHelm', item: 'banner', offhand: 'shield', particle: 'star', haloAtTier4: true }),
  },
  {
    id: 'SOBERANO', familyId: 'GUARDIAO', name: g('Rei', 'Rainha'), legacyClass: 'QUEEN',
    description: 'Lidera com sabedoria e cuida do reino e de quem vive nele.',
    tiers: [g('Herdeiro', 'Herdeira'), g('Príncipe', 'Princesa'), g('Rei', 'Rainha'), g('Soberano Lendário', 'Soberana Lendária')],
    palette: { primary: '#862e9c', secondary: '#4a1259', accent: '#fcc419', metal: '#fcc419', fx: '#e599f7' },
    look: look({ body: 'tunic', headgear: 'crown', item: 'scepter', capeFromTier: 2, particle: 'star' }),
  },
  // ESTRATEGISTAS
  {
    id: 'DETETIVE', familyId: 'ESTRATEGISTA', name: g('Detetive'), legacyClass: 'PIRATE',
    description: 'Junta pistas, observa detalhes e resolve qualquer mistério com lógica.',
    tiers: [g('Aprendiz de Detetive'), g('Detetive'), g('Investigador Chefe', 'Investigadora Chefe'), g('Mestre dos Enigmas', 'Mestra dos Enigmas')],
    palette: { primary: '#8d6e4f', secondary: '#4a3728', accent: '#f08c00', metal: '#ced4da', fx: '#ffd43b' },
    look: look({ body: 'leather', headgear: 'hood', item: 'magnifier', particle: 'spark' }),
  },
  {
    id: 'NAVEGADOR', familyId: 'ESTRATEGISTA', name: g('Navegador', 'Navegadora'), legacyClass: 'PIRATE',
    description: 'Explorador dos mares: lê mapas e estrelas e planeja cada rota.',
    tiers: [g('Grumete'), g('Navegador', 'Navegadora'), g('Capitão', 'Capitã'), g('Lenda dos Sete Mares')],
    palette: { primary: '#1971c2', secondary: '#5c3a1e', accent: '#fcc419', metal: '#ced4da', fx: '#63e6be' },
    look: look({ body: 'leather', headgear: 'tricorn', item: 'spyglass', capeFromTier: 3, particle: 'bubble' }),
  },
  {
    id: 'ACROBATA', familyId: 'ESTRATEGISTA', name: g('Acrobata'), legacyClass: 'RANGER',
    description: 'Ágil e disciplinado, treina todos os dias para ser mais rápido e preciso.',
    tiers: [g('Iniciado', 'Iniciada'), g('Acrobata'), g('Mestre Acrobata', 'Mestra Acrobata'), g('Lenda do Vento')],
    palette: { primary: '#5f3dc4', secondary: '#343a40', accent: '#20c997', metal: '#dee2e6', fx: '#66d9e8' },
    look: look({ body: 'leather', headgear: 'headband', item: 'none', particle: 'star' }),
  },
  // COMPETIDORES
  {
    id: 'ATLETA', familyId: 'COMPETIDOR', name: g('Atleta'), legacyClass: 'WARRIOR',
    description: 'Encara qualquer desafio de frente e não desiste no meio do caminho.',
    tiers: [g('Novato', 'Novata'), g('Atleta'), g('Atleta de Elite'), g('Lenda do Esporte')],
    palette: { primary: '#e8590c', secondary: '#7c2d12', accent: '#fcc419', metal: '#ced4da', fx: '#ffa94d' },
    look: look({ body: 'tunic', headgear: 'headband', item: 'ball', particle: 'spark' }),
  },
  {
    id: 'CAMPEAO', familyId: 'COMPETIDOR', name: g('Campeão', 'Campeã'), legacyClass: 'CHAMPION',
    description: 'Treina com disciplina e espírito esportivo para vencer os maiores desafios.',
    tiers: [g('Desafiante'), g('Competidor', 'Competidora'), g('Campeão', 'Campeã'), g('Campeão Lendário', 'Campeã Lendária')],
    palette: { primary: '#c92a2a', secondary: '#7a1515', accent: '#fcc419', metal: '#fcc419', fx: '#ffd43b' },
    look: look({ body: 'doublet', headgear: 'crestedHelm', item: 'trophy', particle: 'star' }),
  },
  {
    id: 'AVENTUREIRO', familyId: 'COMPETIDOR', name: g('Aventureiro', 'Aventureira'), legacyClass: 'WARRIOR',
    description: 'Força e coração enorme: escala montanhas e puxa o grupo para a próxima aventura.',
    tiers: [g('Andarilho', 'Andarilha'), g('Aventureiro', 'Aventureira'), g('Desbravador', 'Desbravadora'), g('Lenda das Montanhas')],
    palette: { primary: '#2f9e44', secondary: '#5c3a1e', accent: '#f08c00', metal: '#adb5bd', fx: '#8ce99a' },
    look: look({ body: 'tunic', headgear: 'none', item: 'staffBranch', particle: 'leaf', backpack: true, capeFromTier: 0 }),
  },
  // NATURALISTAS
  {
    id: 'GUARDA_FLORESTAL', familyId: 'NATURALISTA', name: g('Guarda-Florestal'), legacyClass: 'RANGER',
    description: 'Olhar de águia: percebe o detalhe que todos deixaram passar e protege a floresta.',
    tiers: [g('Explorador', 'Exploradora'), g('Guarda-Florestal'), g('Patrulheiro', 'Patrulheira'), g('Guardião da Floresta', 'Guardiã da Floresta')],
    palette: { primary: '#2b8a3e', secondary: '#5c3a1e', accent: '#d9480f', metal: '#ced4da', fx: '#8ce99a' },
    look: look({ body: 'leather', headgear: 'hood', item: 'binoculars', companion: 'hawk', companionFromTier: 3, particle: 'leaf' }),
  },
  {
    id: 'DRUIDA', familyId: 'NATURALISTA', name: g('Druida'), legacyClass: 'RANGER',
    description: 'Fala a língua das plantas e entende o equilíbrio da natureza.',
    tiers: [g('Semente'), g('Druida'), g('Arquidruida'), g('Espírito da Natureza')],
    palette: { primary: '#5c940d', secondary: '#2b5a10', accent: '#f08c00', metal: '#ced4da', fx: '#c0eb75' },
    look: look({ body: 'robe', headgear: 'leafCrown', item: 'staffBranch', companion: 'fox', companionFromTier: 3, particle: 'leaf' }),
  },
  {
    id: 'GUARDIAO_ANIMAIS', familyId: 'NATURALISTA', name: g('Guardião dos Animais', 'Guardiã dos Animais'), legacyClass: 'RANGER',
    description: 'Faz amizade com qualquer bicho e cuida da matilha com respeito.',
    tiers: [g('Amigo dos Animais', 'Amiga dos Animais'), g('Cuidador de Animais', 'Cuidadora de Animais'), g('Mestre dos Animais', 'Mestra dos Animais'), g('Protetor da Vida Selvagem', 'Protetora da Vida Selvagem')],
    palette: { primary: '#a0522d', secondary: '#5c3a1e', accent: '#74b816', metal: '#ced4da', fx: '#ffd8a8' },
    look: look({ body: 'leather', headgear: 'headband', item: 'none', companion: 'wolf', companionFromTier: 2, particle: 'heart' }),
  },
  // BARDOS
  {
    id: 'BARDO', familyId: 'BARDO', name: g('Bardo', 'Barda'), legacyClass: 'JESTER',
    description: 'Transforma qualquer aula em uma canção que ninguém esquece.',
    tiers: [g('Menestrel'), g('Bardo', 'Barda'), g('Trovador', 'Trovadora'), g('Maestro Lendário', 'Maestrina Lendária')],
    palette: { primary: '#0ca678', secondary: '#087f5b', accent: '#fcc419', metal: '#ced4da', fx: '#ffd43b' },
    look: look({ body: 'doublet', headgear: 'featheredHat', item: 'lute', particle: 'note' }),
  },
  {
    id: 'ILUSIONISTA', familyId: 'BARDO', name: g('Ilusionista'), legacyClass: 'JESTER',
    description: 'Mestre das surpresas: criativo, divertido e imprevisível.',
    tiers: [g('Truqueiro', 'Truqueira'), g('Ilusionista'), g('Mestre das Ilusões', 'Mestra das Ilusões'), g('Arquiteto dos Sonhos', 'Arquiteta dos Sonhos')],
    palette: { primary: '#d6336c', secondary: '#5f3dc4', accent: '#fcc419', metal: '#ced4da', fx: '#f783ac' },
    look: look({ body: 'doublet', headgear: 'jesterHat', item: 'wand', particle: 'star' }),
  },
  {
    id: 'POETA', familyId: 'BARDO', name: g('Poeta'), legacyClass: 'SCHOLAR',
    description: 'Escreve as lendas da turma e encontra as palavras certas.',
    tiers: [g('Escriba'), g('Poeta'), g('Contador de Lendas', 'Contadora de Lendas'), g('Voz das Eras')],
    palette: { primary: '#5c7cfa', secondary: '#364fc7', accent: '#ffd43b', metal: '#ced4da', fx: '#bac8ff' },
    look: look({ body: 'doublet', headgear: 'featheredHat', item: 'scroll', particle: 'note' }),
  },
  // CURANDEIROS
  {
    id: 'CURANDEIRO', familyId: 'CURANDEIRO', name: g('Curandeiro', 'Curandeira'), legacyClass: 'SCHOLAR',
    description: 'Cuida dos colegas e transforma o grupo em uma equipe de verdade.',
    tiers: [g('Aprendiz de Cuidador', 'Aprendiz de Cuidadora'), g('Curandeiro', 'Curandeira'), g('Mestre da Cura', 'Mestra da Cura'), g('Oráculo da Vida')],
    palette: { primary: '#f1f3f5', secondary: '#2f9e44', accent: '#fcc419', metal: '#ced4da', fx: '#69db7c' },
    look: look({ body: 'robe', headgear: 'hood', item: 'staffBranch', particle: 'heart', haloAtTier4: true }),
  },
  {
    id: 'ALQUIMISTA', familyId: 'CURANDEIRO', name: g('Alquimista'), kidName: g('Cientista Mirim'), legacyClass: 'SMITH',
    description: 'Mistura, testa e descobre: o laboratório é seu lugar favorito.',
    tiers: [g('Aprendiz de Poções'), g('Alquimista'), g('Mestre Alquimista', 'Mestra Alquimista'), g('Transmutador Lendário', 'Transmutadora Lendária')],
    kidTiers: [g('Cientista Mirim'), g('Pequeno Cientista', 'Pequena Cientista'), g('Mestre das Misturas', 'Mestra das Misturas'), g('Gênio do Laboratório', 'Gênia do Laboratório')],
    palette: { primary: '#5f3dc4', secondary: '#3b2a7a', accent: '#20c997', metal: '#ced4da', fx: '#38d9a9' },
    look: look({ body: 'robe', headgear: 'goggles', item: 'flask', particle: 'bubble' }),
  },
  {
    id: 'MONGE', familyId: 'CURANDEIRO', name: g('Monge', 'Monja'), legacyClass: 'SCHOLAR',
    description: 'Calma e equilíbrio: respira fundo e ajuda o grupo a manter o foco.',
    tiers: [g('Discípulo', 'Discípula'), g('Monge', 'Monja'), g('Mestre Zen', 'Mestra Zen'), g('Iluminado', 'Iluminada')],
    palette: { primary: '#f08c00', secondary: '#c2410c', accent: '#862e9c', metal: '#ced4da', fx: '#ffe066' },
    look: look({ body: 'tunic', headgear: 'none', item: 'staffBranch', capeFromTier: 0, particle: 'star', haloAtTier4: true }),
  },
  // ARTÍFICES
  {
    id: 'FERREIRO', familyId: 'ARTIFICE', name: g('Ferreiro', 'Ferreira'), legacyClass: 'SMITH',
    description: 'Transforma ideias em objetos reais com paciência e capricho.',
    tiers: [g('Aprendiz de Forja'), g('Ferreiro', 'Ferreira'), g('Mestre Forjador', 'Mestra Forjadora'), g('Forjador de Lendas', 'Forjadora de Lendas')],
    palette: { primary: '#495057', secondary: '#8b5a2b', accent: '#fd7e14', metal: '#adb5bd', fx: '#ff922b' },
    look: look({ body: 'apron', headgear: 'headband', item: 'hammer', capeFromTier: 0, particle: 'spark' }),
  },
  {
    id: 'INVENTOR', familyId: 'ARTIFICE', name: g('Inventor', 'Inventora'), legacyClass: 'SMITH',
    description: 'Tem sempre uma engenhoca nova para resolver o problema da turma.',
    tiers: [g('Curioso', 'Curiosa'), g('Inventor', 'Inventora'), g('Engenheiro Arcano', 'Engenheira Arcana'), g('Gênio Mecânico', 'Gênia Mecânica')],
    palette: { primary: '#1971c2', secondary: '#8b5a2b', accent: '#fab005', metal: '#ced4da', fx: '#74c0fc' },
    look: look({ body: 'apron', headgear: 'goggles', item: 'wrench', capeFromTier: 0, companion: 'drone', companionFromTier: 4, particle: 'gear', backpack: true }),
  },
  {
    id: 'ARQUITETO', familyId: 'ARTIFICE', name: g('Arquiteto', 'Arquiteta'), legacyClass: 'SMITH',
    description: 'Planeja cada detalhe e constrói cidades inteiras no papel.',
    tiers: [g('Desenhista'), g('Arquiteto', 'Arquiteta'), g('Construtor de Cidades', 'Construtora de Cidades'), g('Mestre das Maravilhas', 'Mestra das Maravilhas')],
    palette: { primary: '#0b7285', secondary: '#495057', accent: '#fcc419', metal: '#ced4da', fx: '#66d9e8' },
    look: look({ body: 'tunic', headgear: 'goggles', item: 'scroll', particle: 'gear' }),
  },
];

// ─── Evolução por nível ──────────────────────────────────────────────────────

/** Nível em que começa cada evolução (1 a 4): os 4 patamares da jornada (engine/HeroJourney.ts) */
export const TIER_MIN_LEVEL = [1, 5, 11, 17] as const;

export function getHeroTier(level: number): 1 | 2 | 3 | 4 {
  if (level >= TIER_MIN_LEVEL[3]) return 4;
  if (level >= TIER_MIN_LEVEL[2]) return 3;
  if (level >= TIER_MIN_LEVEL[1]) return 2;
  return 1;
}

export function getTierLevelRange(tier: 1 | 2 | 3 | 4): string {
  const min = TIER_MIN_LEVEL[tier - 1];
  return tier === 4 ? `Níveis ${min}–${MAX_LEVEL}` : `Níveis ${min}–${TIER_MIN_LEVEL[tier] - 1}`;
}

// ─── Consultas ───────────────────────────────────────────────────────────────

/** Especialização padrão para personagens antigos que só têm a classe legada */
const LEGACY_DEFAULT_SPEC: Record<RpgClass, string> = {
  MAGE: 'MAGO_ELEMENTAL', PYROMANCER: 'MAGO_CHAMAS', NECROMANCER: 'MAGO_ESTRELAS', SCHOLAR: 'ERUDITO',
  CHAMPION: 'GUARDIAO_LUZ', QUEEN: 'SOBERANO', WARRIOR: 'ATLETA', PIRATE: 'NAVEGADOR',
  RANGER: 'GUARDA_FLORESTAL', JESTER: 'BARDO', SMITH: 'FERREIRO',
};

/** Ids da primeira versão do catálogo (nomes trocados por não violentos) → ids atuais */
const RENAMED_SPEC_IDS: Record<string, string> = {
  PIROMANTE: 'MAGO_CHAMAS', NECROMANTE: 'MAGO_ESTRELAS', PALADINO_LUZ: 'GUARDIAO_LUZ', TEMPLARIO: 'SENTINELA',
  ASSASSINO: 'DETETIVE', PIRATA: 'NAVEGADOR', NINJA: 'ACROBATA', GUERREIRO: 'ATLETA', BARBARO: 'AVENTUREIRO',
  CACADOR: 'GUARDA_FLORESTAL', DOMADOR: 'GUARDIAO_ANIMAIS',
};

function getHeroSpec(specId: string | undefined | null): HeroSpec | undefined {
  if (!specId) return undefined;
  const id = RENAMED_SPEC_IDS[specId] ?? specId;
  return HERO_SPECS.find(s => s.id === id);
}

export function resolveHeroSpec(specId: string | undefined | null, legacyClass: RpgClass | null | undefined): HeroSpec | undefined {
  return getHeroSpec(specId) ?? (legacyClass ? getHeroSpec(LEGACY_DEFAULT_SPEC[legacyClass]) : undefined);
}

export function getHeroFamily(id: HeroFamilyId): HeroFamily {
  return HERO_FAMILIES.find(f => f.id === id)!;
}

export function getSpecsOfFamily(id: HeroFamilyId): HeroSpec[] {
  return HERO_SPECS.filter(s => s.familyId === id);
}

/** Anos Iniciais (1º–5º ano) usam nomes alternativos quando existem */
function isEarlyYears(schoolYear: SchoolYear | null | undefined): boolean {
  return !!schoolYear && ['EF1', 'EF2', 'EF3', 'EF4', 'EF5'].includes(schoolYear);
}

export function getSpecName(spec: HeroSpec, gender: RpgGender = 'MALE', schoolYear?: SchoolYear | null): string {
  const names = isEarlyYears(schoolYear) && spec.kidName ? spec.kidName : spec.name;
  return names[gender];
}

export function getTierTitle(spec: HeroSpec, tier: 1 | 2 | 3 | 4, gender: RpgGender = 'MALE', schoolYear?: SchoolYear | null): string {
  const tiers = isEarlyYears(schoolYear) && spec.kidTiers ? spec.kidTiers : spec.tiers;
  return tiers[tier - 1][gender];
}

// ─── Aparência ───────────────────────────────────────────────────────────────

export const SKIN_TONES = ['#f8d9bf', '#ebbd94', '#cf9468', '#9c6644', '#6b4228', '#4a2d1b'];
export const HAIR_COLORS = ['#2b1d14', '#5a3825', '#a0522d', '#d9a441', '#e9e4d8', '#c2255c', '#1c7ed6'];
