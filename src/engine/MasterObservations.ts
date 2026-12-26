import type { MasterObservation, ObservationAspect } from '../types';
import { BNCC_GENERAL_COMPETENCIES } from './Bncc';

/**
 * Observação do Mestre: devolutiva sobre atitudes, como pede a avaliação contínua da LDB (art. 24, V, "a").
 * De propósito não há nível, contagem nem comparação: o registro é de um fato, nunca um perfil do aluno.
 */
export const OBSERVATION_ASPECTS: Record<ObservationAspect, { label: string; emoji: string; competency: number; example: string }> = {
  COOPERATION: { label: 'Cooperação', emoji: '🤝', competency: 9, example: 'Explicou a divisão para dois colegas antes de terminar a sua.' },
  PERSISTENCE: { label: 'Persistência', emoji: '⛰️', competency: 10, example: 'Refez o experimento três vezes até entender o resultado.' },
  ARGUMENTATION: { label: 'Argumentação', emoji: '💬', competency: 7, example: 'Usou dados do gráfico para defender a opinião no debate.' },
  CURIOSITY: { label: 'Curiosidade', emoji: '🔎', competency: 2, example: 'Trouxe uma pergunta sobre o céu e foi pesquisar a resposta.' },
  COMMUNICATION: { label: 'Comunicação', emoji: '📣', competency: 4, example: 'Apresentou o cartaz olhando para a turma e ouviu as perguntas.' },
};

export const OBSERVATION_MAX_LENGTH = 300;

export const competencyOf = (aspect: ObservationAspect) => {
  const c = BNCC_GENERAL_COMPETENCIES.find(x => x.id === OBSERVATION_ASPECTS[aspect].competency)!;
  return `Competência geral ${c.id} da BNCC: ${c.name}`;
};

/** Do aluno, da mais nova para a mais antiga */
export const observationsOf = (studentId: string, observations: MasterObservation[]) =>
  observations.filter(o => o.studentId === studentId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
