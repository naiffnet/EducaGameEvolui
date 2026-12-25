import { GraduationCap } from 'lucide-react';
import { inputStyle, labelStyle } from './styles';
import type { MissionData } from './useMissionData';

/** Curso em que as missões são criadas */
export function CourseSelector({ data }: { data: MissionData }) {
  const { courses, selectedCourseId, setSelectedCourseId, courseStudents, courseMissions } = data;
  return (
    <div style={{ padding: '16px 20px', borderRadius: 'var(--radius-md)', background: 'var(--bg-secondary)', border: '1px solid var(--border)', marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <GraduationCap size={20} style={{ color: 'var(--primary)' }} />
        <div>
          <label style={{ ...labelStyle, marginBottom: 0 }}>Selecione o Curso Alvo:</label>
          <select value={selectedCourseId} onChange={e => setSelectedCourseId(e.target.value)} style={{ ...inputStyle, minWidth: 260, marginTop: 4 }}>
            {courses.length === 0 && <option value="">Nenhum curso cadastrado</option>}
            {courses.map(c => <option key={c.id} value={c.id}>{c.title} ({c.category})</option>)}
          </select>
        </div>
      </div>

      <div style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', display: 'flex', gap: 16 }}>
        <span>Alunos Matriculados: <strong style={{ color: 'var(--text-primary)' }}>{courseStudents.length}</strong></span>
        <span>Missões Ativas: <strong style={{ color: 'var(--primary)' }}>{courseMissions.filter(m => !m.closedEarly).length}</strong></span>
      </div>
    </div>
  );
}
