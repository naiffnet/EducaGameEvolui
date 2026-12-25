import { getRpgClassName, type User } from '../../../types';
import { CheckCircle, Plus } from 'lucide-react';
import { GRADE_COLOR, GRADE_TEXT_COLOR } from './grades';
import type { GradeBookState } from './useGradeBook';

/** Notas de um aluno em cada curso */
export function GradeRow({ student, striped, book }: { student: User; striped: boolean; book: GradeBookState }) {
  const { displayCourses, getGrade, openEditor, saveFlash, studentAverage } = book;
  const avg = studentAverage(student.id);
  return (
    <tr style={{ background: striped ? 'var(--bg-tertiary)' : 'transparent' }}>
      <td style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{student.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{getRpgClassName(student.rpgCharacter?.selectedClass)} • Nível {student.rpgCharacter?.level || 1}</div>
      </td>
      {displayCourses.map(c => {
        const grade = getGrade(student.id, c.id);
        const flashKey = `${student.id}-${c.id}`;
        return (
          <td
            key={c.id}
            onClick={() => openEditor(student.id, c.id)}
            style={{
              padding: '10px 12px', textAlign: 'center',
              borderBottom: '1px solid var(--border)',
              cursor: 'pointer', transition: 'background 0.2s',
              background: saveFlash === flashKey ? 'var(--success-glow)' : GRADE_COLOR(grade?.grade ?? null),
            }}
            title={grade ? `${grade.concept} — ${grade.instructorName}` : 'Clique para lançar nota'}
          >
            {saveFlash === flashKey ? (
              <CheckCircle size={18} color="var(--success)" />
            ) : grade ? (
              <div>
                <div style={{ fontWeight: 800, fontSize: 18, color: GRADE_TEXT_COLOR(grade.grade) }}>{grade.grade.toFixed(1)}</div>
                <div style={{ fontSize: 10, color: 'var(--text-tertiary)' }}>{grade.concept}</div>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4, color: 'var(--text-tertiary)' }}>
                <Plus size={14} />
              </div>
            )}
          </td>
        );
      })}
      <td style={{ padding: '10px 16px', textAlign: 'center', borderBottom: '1px solid var(--border)' }}>
        {avg !== null ? (
          <span style={{ fontWeight: 800, fontSize: 16, color: GRADE_TEXT_COLOR(avg) }}>{avg}</span>
        ) : (
          <span style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>—</span>
        )}
      </td>
    </tr>
  );
}
