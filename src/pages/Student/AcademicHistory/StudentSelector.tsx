import { Users } from 'lucide-react';
import type { AcademicHistoryState } from './useAcademicHistory';

/** Escolha do aluno, para a equipe da escola */
export function StudentSelector({ allStudents, selectedStudentId, setSelectedStudentId }: AcademicHistoryState) {
  return (
    <div className="no-print" style={{
      backgroundColor: 'var(--bg-secondary)',
      border: '2px solid var(--primary)',
      borderRadius: 'var(--radius-md)',
      padding: '16px 20px',
      marginBottom: 28,
      display: 'flex',
      gap: 16,
      alignItems: 'center',
      flexWrap: 'wrap',
      boxShadow: 'var(--shadow-sm)'
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontWeight: 800, fontSize: '0.95rem' }}>
        <Users size={20} style={{ color: 'var(--primary)' }} /> Selecionar Aluno da Escola:
      </div>

      <select
        value={selectedStudentId}
        onChange={(e) => setSelectedStudentId(e.target.value)}
        style={{
          flex: 1,
          minWidth: 260,
          padding: '10px 14px',
          backgroundColor: 'var(--bg-tertiary)',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-primary)',
          fontWeight: 700,
          fontSize: '0.9rem'
        }}
      >
        {allStudents.map(s => (
          <option key={s.id} value={s.id}>
            {s.name} ({s.schoolClass || 'Sem Turma'}) — {s.email}
          </option>
        ))}
      </select>
    </div>
  );
}
