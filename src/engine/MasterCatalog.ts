import type { Course, MasterAvatar, Mission, User } from '../types';
import type { SpriteSpec } from './HeroCatalog';

/**
 * Mestres do Reino: a escola contada como um reino em que a magia é o conhecimento. Cada professor escolhe
 * uma figura ligada ao que ensina e ao lugar da escola em que ensina. Universo próprio: sem casas rivais,
 * feitiços, varinhas ou disputa. A figura não tem nível nem XP; a autoridade é a do professor.
 */
export interface MasterOrder extends SpriteSpec {
  /** Lugar do reino onde o Mestre ensina */
  place: string;
  /** Área de ensino, nas palavras da escola */
  area: string;
  motto: string;
}

const both = (male: string, female = male) => ({ MALE: male, FEMALE: female });
const look = (l: Pick<SpriteSpec['look'], 'body' | 'headgear' | 'item' | 'particle'> & Partial<SpriteSpec['look']>): SpriteSpec['look'] => ({
  offhand: 'none', capeFromTier: 3, companion: 'none', companionFromTier: 3, ...l,
});

export const MASTER_ORDERS: MasterOrder[] = [
  {
    id: 'MASTER_CHAMA', name: both('Guardião da Chama do Saber', 'Guardiã da Chama do Saber'), place: 'Praça do Saber', area: 'Anos Iniciais e várias matérias',
    motto: 'Acende a curiosidade e não deixa ninguém para trás.',
    palette: { primary: '#e67700', secondary: '#7c2d12', accent: '#ffe066', metal: '#dee2e6', fx: '#ffd43b' },
    look: look({ body: 'robe', headgear: 'leafCrown', item: 'lantern', particle: 'spark' }),
  },
  {
    id: 'MASTER_PALAVRAS', name: both('Guardião das Palavras', 'Guardiã das Palavras'), place: 'Biblioteca dos Ecos', area: 'Língua Portuguesa e Literatura',
    motto: 'Toda palavra bem escolhida abre uma porta.',
    palette: { primary: '#9c36b5', secondary: '#4a1259', accent: '#ffd43b', metal: '#dee2e6', fx: '#e599f7' },
    look: look({ body: 'robe', headgear: 'featheredHat', item: 'tome', particle: 'star' }),
  },
  {
    id: 'MASTER_LINGUAS', name: both('Viajante das Línguas'), place: 'Porto das Línguas', area: 'Inglês e outras línguas',
    motto: 'Cada língua é uma ponte para outro povo.',
    palette: { primary: '#0c8599', secondary: '#0b4a56', accent: '#ffd8a8', metal: '#ced4da', fx: '#66d9e8' },
    look: look({ body: 'doublet', headgear: 'featheredHat', item: 'scroll', particle: 'bubble' }),
  },
  {
    id: 'MASTER_NUMEROS', name: both('Mestre dos Números', 'Mestra dos Números'), place: 'Torre dos Números', area: 'Matemática',
    motto: 'Todo enigma cabe em passos pequenos.',
    palette: { primary: '#364fc7', secondary: '#1b1f4b', accent: '#74c0fc', metal: '#dee2e6', fx: '#91a7ff' },
    look: look({ body: 'robe', headgear: 'crown', item: 'scepter', particle: 'star' }),
  },
  {
    id: 'MASTER_NATUREZA', name: both('Alquimista da Natureza'), place: 'Jardim dos Elementos', area: 'Ciências, Biologia, Física e Química',
    motto: 'Observa, pergunta e experimenta.',
    palette: { primary: '#2b8a3e', secondary: '#1b4d2b', accent: '#c0eb75', metal: '#ced4da', fx: '#69db7c' },
    look: look({ body: 'robe', headgear: 'goggles', item: 'flask', particle: 'bubble' }),
  },
  {
    id: 'MASTER_ERAS', name: both('Cronista das Eras'), place: 'Salão das Eras', area: 'História, Filosofia e Sociologia',
    motto: 'Quem conhece o passado entende o presente.',
    palette: { primary: '#a61e4d', secondary: '#5c1030', accent: '#fcc419', metal: '#dee2e6', fx: '#ffc9c9' },
    look: look({ body: 'robe', headgear: 'hood', item: 'lantern', particle: 'star' }),
  },
  {
    id: 'MASTER_MAPAS', name: both('Cartógrafo do Reino', 'Cartógrafa do Reino'), place: 'Observatório dos Mapas', area: 'Geografia',
    motto: 'Conhece o caminho e a gente que mora nele.',
    palette: { primary: '#8d6e4f', secondary: '#4a3728', accent: '#20c997', metal: '#ced4da', fx: '#63e6be' },
    look: look({ body: 'leather', headgear: 'tricorn', item: 'spyglass', particle: 'leaf' }),
  },
  {
    id: 'MASTER_ARTES', name: both('Mestre das Cores e dos Sons', 'Mestra das Cores e dos Sons'), place: 'Ateliê das Cores', area: 'Arte e Música',
    motto: 'Transforma o que sente em algo que todos veem.',
    palette: { primary: '#d6336c', secondary: '#5f3dc4', accent: '#ffd43b', metal: '#ced4da', fx: '#f783ac' },
    look: look({ body: 'doublet', headgear: 'headband', item: 'lute', particle: 'note' }),
  },
  {
    id: 'MASTER_MOVIMENTO', name: both('Mestre do Movimento', 'Mestra do Movimento'), place: 'Campo dos Desafios', area: 'Educação Física',
    motto: 'Corpo, respeito e jogo limpo.',
    palette: { primary: '#e8590c', secondary: '#7c2d12', accent: '#fcc419', metal: '#ced4da', fx: '#ffa94d' },
    look: look({ body: 'tunic', headgear: 'headband', item: 'banner', particle: 'spark' }),
  },
  {
    id: 'MASTER_ENGENHOS', name: both('Artífice dos Engenhos'), place: 'Oficina dos Engenhos', area: 'Tecnologia, robótica e projetos',
    motto: 'Monta, testa, erra e melhora.',
    palette: { primary: '#1971c2', secondary: '#8b5a2b', accent: '#fab005', metal: '#ced4da', fx: '#74c0fc' },
    look: look({ body: 'apron', headgear: 'goggles', item: 'wrench', particle: 'gear', capeFromTier: 0 }),
  },
];

/** Todos os Mestres aparecem com o mesmo acabamento: não há Mestre melhor que outro */
export const MASTER_TIER = 3;

export const masterOrderOf = (avatar: MasterAvatar | undefined): MasterOrder | undefined =>
  avatar && MASTER_ORDERS.find(o => o.id === avatar.orderId);

/** Professores do aluno: os dos cursos em que ele está e os que passaram missão para ele ou para a turma */
export function mastersOf(student: Pick<User, 'id' | 'enrolledCourses' | 'schoolClass'>, users: User[], courses: Course[], missions: Mission[]): User[] {
  const ids = new Set([
    ...courses.filter(c => student.enrolledCourses.includes(c.id)).map(c => c.instructorId),
    ...missions.filter(m => (m.targetStudentIds ? m.targetStudentIds.includes(student.id) : !!m.schoolClass && m.schoolClass === student.schoolClass)).map(m => m.instructorId),
  ]);
  return users.filter(u => u.role === 'INSTRUCTOR' && ids.has(u.id)).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
}
