import { useMemo } from 'react';
import { db } from '../../../db/database';
import type { User } from '../../../types';
import { GraduationCap, Users, TrendingUp, Award } from 'lucide-react';

export function SummaryCards({ users }: { users: User[] }) {
  const students = useMemo(() => users.filter(u => u.role === 'STUDENT'), [users]);
  const avgProgress = useMemo(() => students.length
    ? Math.round(students.reduce((acc, s) => acc + db.getOverallProgress(s.id), 0) / students.length)
    : 0, [students]);
  const totalGrades = useMemo(() => students.reduce((acc, s) => acc + db.getAcademicRecord(s.id).grades.length, 0), [students]);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(210px, 100%), 1fr))', gap: 16, marginBottom: 24 }}>
      {[
        { icon: <Users size={22} />, label: 'Usuários Cadastrados', value: users.length, color: 'var(--primary)' },
        { icon: <GraduationCap size={22} />, label: 'Estudantes Ativos', value: students.length, color: '#3b82f6' },
        { icon: <TrendingUp size={22} />, label: 'Engajamento Médio', value: `${avgProgress}%`, color: 'var(--success)' },
        { icon: <Award size={22} />, label: 'Notas Registradas', value: totalGrades, color: '#f59e0b' },
      ].map(c => (
        <div key={c.label} style={{
          background: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 16, padding: '16px 20px', display: 'flex', gap: 14, alignItems: 'center',
          boxShadow: '0 4px 12px rgba(0,0,0,0.03)'
        }}>
          <div style={{ width: 46, height: 46, borderRadius: 14, background: `${c.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color }}>{c.icon}</div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 800, color: 'var(--text-primary)' }}>{c.value}</div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>{c.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
