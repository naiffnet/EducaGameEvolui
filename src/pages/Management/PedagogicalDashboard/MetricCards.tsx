import { Users, TrendingUp, AlertTriangle, GraduationCap } from 'lucide-react';
import type { PedagogicalData } from './usePedagogicalData';

export function MetricCards({ data }: { data: PedagogicalData }) {
  const { students, instructors, classes, globalAttendanceRate, studentsAtRisk } = data;
  return (
    <div className="no-print" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(240px, 100%), 1fr))', gap: 20, marginBottom: 32 }}>
      <div className="card p-20">
        <div className="row justify-between mb-8">
          <span className="fs-md bold text-faint">Total de Alunos</span>
          <Users size={20} className="text-brand" />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {students.length}
        </div>
        <span className="fs-11 text-soft">Em {classes.length} turmas ativas</span>
      </div>

      <div className="card p-20">
        <div className="row justify-between mb-8">
          <span className="fs-md bold text-faint">Frequência Global</span>
          <TrendingUp size={20} className="text-success" />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--success)' }}>
          {globalAttendanceRate === null ? '—' : `${globalAttendanceRate}%`}
        </div>
        <span className="fs-11 text-soft">{globalAttendanceRate === null ? 'Nenhuma chamada registrada ainda' : 'Média geral de presença na escola'}</span>
      </div>

      <div className="card p-20">
        <div className="row justify-between mb-8">
          <span className="fs-md bold text-faint">Corpo Docente</span>
          <GraduationCap size={20} className="text-accent" />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          {instructors.length}
        </div>
        <span className="fs-11 text-soft">Professores registrando chamadas</span>
      </div>

      <div className="card p-20">
        <div className="row justify-between mb-8">
          <span className="fs-md bold text-faint">Alertas de Atenção</span>
          <AlertTriangle size={20} className="text-danger" />
        </div>
        <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--danger)' }}>
          {studentsAtRisk.length}
        </div>
        <span className="fs-11 text-soft">Alunos requerendo apoio pedagógico</span>
      </div>
    </div>
  );
}
