import type { Subject } from './skills';

export interface SeasonChapter {
  id: string;
  title: string;
  /** Trecho da história, ligado ao que a turma está estudando */
  story: string;
  /** Missão que faz a história andar; sem ela, o capítulo é só leitura */
  missionId?: string;
}

/** Temporada: uma história de 6 a 8 semanas que acompanha um tema da matéria */
export interface Season {
  id: string;
  title: string;
  subject: Subject;
  schoolClass: string;
  /** AAAA-MM-DD */
  startsOn: string;
  weeks: number;
  chapters: SeasonChapter[];
  authorId: string;
  authorName: string;
  createdAt: string;
}
