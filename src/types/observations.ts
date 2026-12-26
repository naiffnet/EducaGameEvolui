/** O que o professor pode observar no dia a dia, ligado às competências gerais da BNCC */
export type ObservationAspect = 'COOPERATION' | 'PERSISTENCE' | 'ARGUMENTATION' | 'CURIOSITY' | 'COMMUNICATION';

/** Observação do Mestre: um fato visto em aula e o próximo passo. Não é nota nem descreve como a pessoa é */
export interface MasterObservation {
  id: string;
  studentId: string;
  aspect: ObservationAspect;
  /** O que o professor viu */
  seen: string;
  nextStep?: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}
