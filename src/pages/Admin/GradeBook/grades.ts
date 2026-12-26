import type { GradeEntry, SchoolTerm } from '../../../types';

export type TermView = SchoolTerm | 'REC';

export const termLabel = (term: TermView) => term === 'REC' ? 'Recuperação final' : `${term}º bimestre`;

export interface CellEditorState {
  userId: string;
  courseId: string;
  value: string;
  concept: GradeEntry['concept'];
  observations: string;
  existingId?: string;
}

export const CONCEPT_FOR_GRADE = (g: number): GradeEntry['concept'] =>
  g >= 9 ? 'Excelente' : g >= 7 ? 'Ótimo' : g >= 6 ? 'Bom' : g >= 5 ? 'Regular' : 'Insuficiente';

// Usa os tokens de tema do app (var(--success)/--warning/--danger e suas variantes -glow)
// em vez de branco fixo, para funcionar nos temas claro, escuro e alto contraste.
export const GRADE_COLOR = (g: number | null) => {
  if (g === null) return 'var(--bg-tertiary)';
  if (g >= 7) return 'var(--success-glow)';
  if (g >= 5) return 'var(--warning-glow)';
  return 'var(--danger-glow)';
};

export const GRADE_TEXT_COLOR = (g: number | null) => {
  if (g === null) return 'var(--text-tertiary)';
  if (g >= 7) return 'var(--success)';
  if (g >= 5) return 'var(--warning)';
  return 'var(--danger)';
};
