import type React from 'react';
import { BookOpen } from 'lucide-react';
import { useGradeBook } from './useGradeBook';
import { TermTabs } from './TermTabs';
import { GradeFilters } from './GradeFilters';
import { GradeTable } from './GradeTable';
import { GradeEditor } from './GradeEditor';

const STAFF = ['ADMIN', 'INSTRUCTOR', 'COORDINATOR', 'DIRECTOR'];

export const GradeBook: React.FC = () => {
  const book = useGradeBook();
  const { currentUser, editing } = book;

  if (!currentUser || !STAFF.includes(currentUser.role)) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>
        <BookOpen size={48} style={{ opacity: 0.3 }} />
        <p>Acesso restrito a professores e administradores.</p>
      </div>
    );
  }

  return (
    <div style={{ padding: '24px 32px', maxWidth: 1200, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 28 }}>
        <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
          <BookOpen size={24} style={{ marginRight: 10, verticalAlign: 'middle', color: 'var(--primary)' }} />
          Livro de Notas
        </h1>
        <p style={{ color: 'var(--text-secondary)', margin: '6px 0 0' }}>
          Escolha o bimestre e clique em uma célula para lançar ou editar a nota. A recuperação substitui a média anual quando for maior.
          O resultado final de cada aluno fica em Resultados e Indicadores.
        </p>
      </div>

      <TermTabs {...book} />
      <GradeFilters {...book} />
      <GradeTable book={book} />

      {editing && <GradeEditor editing={editing} book={book} />}
    </div>
  );
};
