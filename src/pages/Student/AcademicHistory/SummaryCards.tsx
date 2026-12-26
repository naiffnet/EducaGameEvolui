import type React from 'react';
import { BookOpen, Award, TrendingUp } from 'lucide-react';
import type { AcademicHistoryState } from './useAcademicHistory';

function SummaryCard({ icon, label, value, color }: { icon: React.ReactNode; label: string; value: string | number; color: string }) {
  return (
    <div style={{
      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
      borderRadius: 16, padding: '20px 24px', display: 'flex', gap: 16, alignItems: 'center',
      flex: 1, minWidth: 160,
    }}>
      <div style={{ width: 48, height: 48, borderRadius: 12, background: `${color}22`, display: 'flex', alignItems: 'center', justifyContent: 'center', color }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--text-primary)' }}>{value}</div>
        <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</div>
      </div>
    </div>
  );
}

export function SummaryCards({ averageGrade, overallProgress, activeEnrollments, completedEnrollments }: AcademicHistoryState) {
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, marginBottom: 32 }}>
      <SummaryCard icon={<Award size={22} />} label="Média Geral" value={averageGrade !== null ? averageGrade : '—'} color="#8b5cf6" />
      <SummaryCard icon={<TrendingUp size={22} />} label="Progresso Geral" value={`${overallProgress}%`} color="#3b82f6" />
      <SummaryCard icon={<BookOpen size={22} />} label="Matrículas Ativas" value={activeEnrollments} color="#22c55e" />
      <SummaryCard icon={<Award size={22} />} label="Cursos Concluídos" value={completedEnrollments} color="#eab308" />
    </div>
  );
}
