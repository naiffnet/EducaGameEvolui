import { Users, TrendingUp, AlertTriangle, GraduationCap } from 'lucide-react';
import type { PedagogicalData } from './usePedagogicalData';

export function MetricCards({ data }: { data: PedagogicalData }) {
  const { students, instructors, classes, globalAttendanceRate, studentsAtRisk } = data;
  return (
    <div className="no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 20, marginBottom: 32 }}>
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Total de Alunos</span>
          <Users size={20} style={{ color: 'var(--primary)' }} />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {students.length}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Em {classes.length} turmas ativas</span>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Frequência Global</span>
          <TrendingUp size={20} style={{ color: 'var(--success)' }} />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }}>
          {globalAttendanceRate === null ? '—' : `${globalAttendanceRate}%`}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{globalAttendanceRate === null ? 'Nenhuma chamada registrada ainda' : 'Média geral de presença na escola'}</span>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Corpo Docente</span>
          <GraduationCap size={20} style={{ color: 'var(--accent)' }} />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {instructors.length}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Professores registrando chamadas</span>
      </div>

      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-tertiary)' }}>Alertas de Atenção</span>
          <AlertTriangle size={20} style={{ color: 'var(--danger)' }} />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)' }}>
          {studentsAtRisk.length}
        </div>
        <span style={{ fontSize: 11, color: 'var(--text-secondary)' }}>Alunos requerendo apoio pedagógico</span>
      </div>
    </div>
  );
}
