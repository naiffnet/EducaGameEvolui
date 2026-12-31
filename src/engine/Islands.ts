import type { Mission, SchoolYear, Subject, SubjectSkill } from '../types';
import { ISLAND_EF5 } from '../data/islandEF5';
import { ISLAND_EF6 } from '../data/islandEF6';
import { ISLAND_EF7 } from '../data/islandEF7';
import { ISLAND_EF8 } from '../data/islandEF8';
import { ISLAND_EF9 } from '../data/islandEF9';

/**
 * Ilha do ano escolar: cada matéria tem um lugar, e cada lugar tem objetos ligados ao que se estuda no ano.
 * Visitar não dá XP nem fica registrado: a recompensa vem só de aprender, nas missões e avaliações do professor.
 */
export interface IslandObject {
  name: string;
  /** Habilidade da BNCC de onde o objeto parte */
  bncc: string;
  look: string;
  think: string;
  tryIt: string;
  /** Posição na imagem do lugar, em % */
  x: number;
  y: number;
}

export interface IslandPlace {
  subject: Subject;
  name: string;
  /** Mestre do Reino que recebe o aluno (engine/MasterCatalog.ts) */
  masterId: string;
  intro: string;
  /** Posição na imagem da ilha, em % */
  x: number;
  y: number;
  objects: IslandObject[];
}

export interface Island {
  year: SchoolYear;
  name: string;
  places: IslandPlace[];
}

/** Ilhas prontas. As dos outros anos entram aqui quando o conteúdo delas for aprovado */
const ISLANDS: Partial<Record<SchoolYear, Island>> = { EF5: ISLAND_EF5, EF6: ISLAND_EF6, EF7: ISLAND_EF7, EF8: ISLAND_EF8, EF9: ISLAND_EF9 };

export const ISLAND_YEARS = Object.keys(ISLANDS) as SchoolYear[];

export const islandOf = (year: SchoolYear | null): Island | undefined => (year ? ISLANDS[year] : undefined);

export const islandImage = (island: Island, place?: IslandPlace) =>
  `${import.meta.env.BASE_URL}ilhas/${island.year}${place ? `-${place.subject}` : ''}.webp`;

/** Missões abertas do aluno que avaliam uma habilidade desta matéria */
export function missionsOfPlace(board: Mission[], skills: SubjectSkill[], subject: Subject): Mission[] {
  const ids = new Set(skills.filter(s => s.subject === subject).map(s => s.id));
  return board.filter(m => m.skillId && ids.has(m.skillId));
}
