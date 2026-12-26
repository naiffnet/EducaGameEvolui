import type { Course, JournalEntry, Lesson, Mission, MissionSubmission, User } from '../types';
import { getPendingReflections } from './HeroJournal';
import { getMissionBoard, getSubmissionForMission } from './MissionEngine';
import type { SubjectProgress } from './SkillMasteryEngine';

/** De onde vem a quest: define a tela que ela abre */
export type QuestKind = 'retry' | 'rescue' | 'mission' | 'training' | 'lesson' | 'skill' | 'journal';

export interface Quest {
  kind: QuestKind;
  /** Missão, curso, habilidade ou conquista a que a quest se refere */
  refId: string;
  title: string;
  detail: string;
  xp?: number;
  dueAt?: string;
}

interface QuestSources {
  student: User;
  missions: Mission[];
  submissions: MissionSubmission[];
  courses: Course[];
  progress: SubjectProgress[];
  journal: JournalEntry[];
  /** Perguntas do Treino do Herói para hoje */
  trainingToday?: number;
}

/** Primeira aula do curso que o aluno ainda não concluiu */
export const nextLesson = (course: Course, completedLessons: string[]): Lesson | undefined =>
  course.modules.flatMap(m => m.lessons).find(l => !completedLessons.includes(l.id));

/** Próxima aula de cada curso em que o aluno está matriculado */
function nextLessons(student: User, courses: Course[]): Quest[] {
  return courses.filter(c => student.enrolledCourses.includes(c.id)).flatMap(course => {
    const lesson = nextLesson(course, student.completedLessons);
    return lesson ? [{ kind: 'lesson' as const, refId: course.id, title: lesson.title, detail: `Próxima aula de ${course.title}.` }] : [];
  });
}

/** Habilidades para praticar: primeiro as já começadas, depois as liberadas */
function nextSkills(progress: SubjectProgress[]): Quest[] {
  return (['IN_PROGRESS', 'AVAILABLE'] as const).flatMap(status => progress.flatMap(p => {
    const entry = p.skills.find(s => s.status === status);
    return entry ? [{
      kind: 'skill' as const, refId: entry.skill.id, title: entry.skill.title, xp: entry.skill.xpReward,
      detail: `${p.info.emoji} ${p.info.label}: ${status === 'IN_PROGRESS' ? 'você já começou, falta pouco para dominar.' : 'pronta para ser conquistada.'}`,
    }] : [];
  }));
}

/**
 * Próximos passos do aluno, sempre atividades pedagógicas reais. O primeiro é a quest do dia: missão
 * a refazer, resgate, missão que vence antes, treino, aula, habilidade e, por último, reflexão no diário. As outras são
 * mais atividades publicadas pela escola, uma de cada tipo.
 */
export function getQuests({ student, missions, submissions, courses, progress, journal, trainingToday = 0 }: QuestSources, now = new Date(), limit = 4): Quest[] {
  const board: Quest[] = getMissionBoard(missions, submissions, student, now)
    .map(m => {
      const rejected = getSubmissionForMission(m.id, student.id, submissions);
      return {
        kind: rejected ? 'retry' : m.rescue ? 'rescue' : 'mission', refId: m.id, title: m.title, xp: m.xpReward, dueAt: m.dueAt,
        detail: rejected?.reviewNote ? `Seu professor comentou: ${rejected.reviewNote}` : m.description,
      };
    });
  const reflections: Quest[] = getPendingReflections(student, journal)
    .map(m => ({ kind: 'journal', refId: m.relatedEntityId!, title: 'Escrever no Diário do Herói', detail: `O que você aprendeu com "${m.title}"?` }));

  const training: Quest[] = trainingToday > 0
    ? [{ kind: 'training', refId: 'training', title: 'Treino do Herói', detail: `${trainingToday} ${trainingToday === 1 ? 'pergunta rápida' : 'perguntas rápidas'} para não esquecer o que você aprendeu. Não vale nota.` }]
    : [];

  const all = [
    ...board, ...training, ...nextLessons(student, courses), ...nextSkills(progress), ...reflections,
  ];
  return all.filter((q, i) => all.findIndex(other => other.kind === q.kind) === i).slice(0, limit);
}
