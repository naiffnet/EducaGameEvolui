import type { Subject, SubjectSkill, TrainingQuestion, User } from '../types';
import { questionsFor } from './HeroTraining';
import type { SubjectProgress } from './SkillMasteryEngine';

/**
 * Ferramenta: comprada com moedas, ligada a uma habilidade, acende com as perguntas dela e pode ser trocada.
 * Relíquia: não se compra nem se troca. Aparece quando o professor confirma que o aluno dominou a habilidade.
 */
const TOOL_QUESTIONS = 3;

export const SUBJECT_OBJECTS: Record<Subject, { tool: string; relic: string; emoji: string }> = {
  PORTUGUES: { tool: 'Pena do Escriba', relic: 'Tinteiro das Palavras', emoji: '🪶' },
  MATEMATICA: { tool: 'Compasso do Arquiteto', relic: 'Prisma dos Números', emoji: '📐' },
  CIENCIAS: { tool: 'Lente do Observador', relic: 'Semente da Descoberta', emoji: '🔬' },
  HISTORIA: { tool: 'Ampulheta do Cronista', relic: 'Selo dos Tempos', emoji: '⏳' },
  GEOGRAFIA: { tool: 'Bússola do Viajante', relic: 'Mapa dos Quatro Ventos', emoji: '🧭' },
  ARTE: { tool: 'Pincel das Cores', relic: 'Paleta do Arco-Íris', emoji: '🎨' },
  EDUCACAO_FISICA: { tool: 'Apito do Treinador', relic: 'Fita do Movimento', emoji: '🏃' },
  INGLES: { tool: 'Chave dos Idiomas', relic: 'Sino das Muitas Línguas', emoji: '🗝️' },
  FISICA: { tool: 'Pêndulo do Inventor', relic: 'Esfera da Energia', emoji: '🧲' },
  QUIMICA: { tool: 'Frasco do Alquimista', relic: 'Cristal dos Elementos', emoji: '⚗️' },
  BIOLOGIA: { tool: 'Caderno do Naturalista', relic: 'Folha da Vida', emoji: '🌿' },
  FILOSOFIA: { tool: 'Lanterna do Pensador', relic: 'Espelho das Perguntas', emoji: '🏮' },
  SOCIOLOGIA: { tool: 'Tear da Comunidade', relic: 'Elo dos Povos', emoji: '🤝' },
  ENSINO_RELIGIOSO: { tool: 'Vela do Respeito', relic: 'Mandala do Encontro', emoji: '🕯️' },
};

/** Habilidades do ano do aluno que já têm perguntas: só essas ferramentas podem ser acesas */
export function toolSkills(student: User, questions: TrainingQuestion[], skills: SubjectSkill[]): SubjectSkill[] {
  const ids = new Set(questionsFor(student, questions, skills).map(q => q.skillId));
  return skills.filter(s => ids.has(s.id));
}

export const toolQuestions = (skillId: string, questions: TrainingQuestion[]) => questions.filter(q => q.skillId === skillId).slice(0, TOOL_QUESTIONS);

/** Relíquias do ano, por matéria, e a Pedra do Saber de quem dominou a matéria inteira */
export function relicsOf(progress: SubjectProgress[]) {
  return progress.filter(p => p.mastered > 0).map(p => ({
    subject: p.subject,
    label: p.info.label,
    name: SUBJECT_OBJECTS[p.subject].relic,
    emoji: SUBJECT_OBJECTS[p.subject].emoji,
    skills: p.skills.filter(s => s.status === 'MASTERED').map(s => s.skill),
    missing: p.total - p.mastered,
    stone: p.mastered === p.total,
  }));
}

/** "Compasso do Arquiteto (Cálculos com números reais)" */
export function toolName(skillId: string, skills: SubjectSkill[]): string {
  const skill = skills.find(s => s.id === skillId);
  return skill ? `${SUBJECT_OBJECTS[skill.subject].tool} (${skill.title})` : 'Ferramenta de estudo';
}
