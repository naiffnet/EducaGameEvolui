/**
 * Página do Diário do Herói: o que o aluno pensa sobre uma missão ou um chefão que concluiu.
 * É reflexão, não avaliação: não vale nota, XP nem moedas. Só o aluno e a equipe pedagógica leem.
 */
export interface JournalEntry {
  /** Uma página por conquista (ver engine/HeroJournal.ts) */
  id: string;
  studentId: string;
  /** Missão ou chefão da conquista */
  relatedEntityId: string;
  title: string;
  learned: string;
  wouldChange: string;
  createdAt: string; // ISO datetime
  updatedAt?: string; // ISO datetime
}
