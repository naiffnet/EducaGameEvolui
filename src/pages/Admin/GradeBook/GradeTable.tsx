import { GRADE_TEXT_COLOR } from './grades';
import type { GradeBookState } from './useGradeBook';
import { GradeRow } from './GradeRow';

export function GradeTable({ book }: { book: GradeBookState }) {
  const { term, displayCourses, classAverage, filteredStudents } = book;
  return (
    <div style={{ overflowX: 'auto', borderRadius: 20, border: '1px solid var(--border)' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 600 }}>
        <thead>
          <tr className="bg-soft">
            <th style={{ padding: '14px 20px', textAlign: 'left', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border)', minWidth: 180 }}>
              Aluno
            </th>
            {displayCourses.map(c => (
              <th key={c.id} style={{ padding: '14px 16px', textAlign: 'center', fontSize: 12, color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border)', minWidth: 140 }}>
                <div className="text-main bold mb-4">{c.title.length > 28 ? c.title.slice(0, 28) + '…' : c.title}</div>
                <div className="fs-11 text-faint">{c.difficulty} • {c.category}</div>
                {(() => {
                  const avg = classAverage(c.id);
                  return avg !== null ? (
                    <div style={{ marginTop: 4, fontSize: 12, color: GRADE_TEXT_COLOR(avg), fontWeight: 700 }}>
                      Média turma: {avg}
                    </div>
                  ) : null;
                })()}
              </th>
            ))}
            <th style={{ padding: '14px 16px', textAlign: 'center', fontSize: 13, color: 'var(--text-secondary)', fontWeight: 600, borderBottom: '1px solid var(--border)', minWidth: 90 }}>
              {term === 'REC' ? 'Média' : `Média ${term}º bim.`}
            </th>
          </tr>
        </thead>
        <tbody>
          {filteredStudents.map((student, idx) => <GradeRow key={student.id} student={student} striped={idx % 2 === 1} book={book} />)}
        </tbody>
      </table>
      {filteredStudents.length === 0 && (
        <div style={{ padding: '50px 0', textAlign: 'center', color: 'var(--text-tertiary)' }}>
          Nenhum aluno encontrado.
        </div>
      )}
    </div>
  );
}
