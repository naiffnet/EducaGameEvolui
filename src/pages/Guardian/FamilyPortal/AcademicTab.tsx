import { termOf } from '../../../engine/AcademicResult';
import { Award, BookOpen } from 'lucide-react';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { sectionTitle } from './shared';
import type { StudentData } from './useFamilyData';

/** Boletim e progresso nos cursos */
export function AcademicTab({ data, firstName }: { data: StudentData; firstName: string }) {
  const { academicRecord, overallProgress } = data;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="card">
        <h3 style={sectionTitle}><Award size={18} style={{ color: 'var(--primary)' }} /> Boletim escolar</h3>
        {academicRecord.grades.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>Nenhuma nota lançada até o momento.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ background: 'var(--bg-tertiary)', borderBottom: '1px solid var(--border)' }}>
                  <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Disciplina / Curso</th>
                  <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Nota (0-10)</th>
                  <th scope="col" style={{ padding: '12px 14px', textAlign: 'center', fontSize: 12 }}>Conceito</th>
                  <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Professor</th>
                  <th scope="col" style={{ padding: '12px 14px', textAlign: 'left', fontSize: 12 }}>Observações</th>
                </tr>
              </thead>
              <tbody>
                {academicRecord.grades.slice().sort((a, b) => a.courseName.localeCompare(b.courseName) || (a.kind === 'RECUPERACAO' ? 9 : termOf(a)) - (b.kind === 'RECUPERACAO' ? 9 : termOf(b))).map(g => (
                  <tr key={g.id} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, fontSize: 13 }}>
                      {g.courseName}{' '}
                      <span style={{ fontWeight: 400, color: 'var(--text-tertiary)' }}>· {g.kind === 'RECUPERACAO' ? 'Recuperação' : `${termOf(g)}º bimestre`}</span>
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center', fontWeight: 800, color: g.grade >= 7 ? 'var(--success)' : g.grade >= 5 ? 'var(--warning)' : 'var(--danger)' }}>
                      {g.grade.toFixed(1)}
                    </td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <span className="badge badge-info">{g.concept}</span>
                    </td>
                    <td style={{ padding: '12px 14px', fontSize: 13, color: 'var(--text-secondary)' }}>{g.instructorName}</td>
                    <td style={{ padding: '12px 14px', fontSize: 12, color: 'var(--text-tertiary)' }}>{g.observations || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="card">
        <h3 style={sectionTitle}><BookOpen size={18} style={{ color: 'var(--accent)' }} /> Cursos e progresso ({overallProgress}% no geral)</h3>
        {academicRecord.enrollmentHistory.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 13 }}>{firstName} não está matriculado(a) em cursos no momento.</p>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 14 }}>
            {academicRecord.enrollmentHistory.map(e => (
              <div key={e.id} style={{ padding: 16, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
                <div style={{ fontWeight: 700, fontSize: 14, marginBottom: 6 }}>{e.courseName}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-tertiary)', marginBottom: 8 }}>
                  <span>Status: <strong style={{ color: 'var(--primary)' }}>{e.status === 'active' ? 'Em andamento' : e.status === 'completed' ? 'Concluído' : 'Trancado'}</strong></span>
                  <span>{e.progressPercent}% concluído</span>
                </div>
                <ProgressBar percent={e.progressPercent} label={`Progresso em ${e.courseName}`} track="var(--bg-primary)" />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
