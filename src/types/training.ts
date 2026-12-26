/** Pergunta curta de revisão, escrita pelo professor. Não vale nota */
export interface TrainingQuestion {
  id: string;
  skillId: string;
  prompt: string;
  options: string[];
  /** Posição da alternativa certa em `options` */
  answer: number;
  /** Mostrada depois da resposta, certa ou errada */
  explanation: string;
  authorId: string;
  authorName: string;
  createdAt: string;
}

/** Quando a pergunta volta para o aluno (engine/HeroTraining.ts) */
export interface TrainingRecord {
  /** `<aluno>:<pergunta>` */
  id: string;
  studentId: string;
  questionId: string;
  /** Acertos seguidos: quanto maior, mais longe a próxima revisão */
  box: number;
  /** Dia (AAAA-MM-DD) da próxima revisão */
  dueOn: string;
  /** Dia da última resposta */
  answeredOn: string;
}
