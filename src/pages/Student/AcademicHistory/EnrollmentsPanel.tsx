import type React from 'react';
import { BookOpen, CheckCircle, Clock, XCircle } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { ProgressBar } from '../../../components/ui/ProgressBar';
import { EmptyState } from '../../../components/ui/EmptyState';
import type { AcademicRecord } from '../../../types';
import { panelStyle, panelTitle } from './styles';

const STATUS_META: Record<string, { label: string; color: string; icon: React.ReactNode }> = {
  active:    { label: 'Ativo',      color: '#3b82f6', icon: <Clock size={14} />       },
  completed: { label: 'Concluído', color: '#22c55e', icon: <CheckCircle size={14} /> },
  dropped:   { label: 'Cancelado', color: '#ef4444', icon: <XCircle size={14} />     },
};

/** Matrículas em cursos e o andamento de cada uma */
export function EnrollmentsPanel({ enrollments }: { enrollments: AcademicRecord['enrollmentHistory'] }) {
  return (
    <div style={panelStyle}>
      <h2 style={panelTitle}>
        <BookOpen size={18} color="#3b82f6" /> Histórico de Matrículas
      </h2>
      {enrollments.length === 0 ? (
        <EmptyState icon={<BookOpen size={36} style={{ opacity: 0.3 }} />}>Nenhuma matrícula registrada.</EmptyState>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {enrollments.map(e => {
            const meta = STATUS_META[e.status];
            return (
              <div key={e.id} style={{
                background: 'var(--bg-primary)', borderRadius: 12, padding: '12px 16px',
                border: `1px solid ${meta.color}33`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: 'var(--text-primary)', fontSize: 14 }}>{e.courseName}</span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, color: meta.color, fontWeight: 600 }}>
                    {meta.icon} {meta.label}
                  </span>
                </div>
                <ProgressBar percent={e.progressPercent} color={meta.color} style={{ marginBottom: 6 }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--text-secondary)' }}>
                  <span>Início: {formatDate(e.enrolledAt)}</span>
                  <span>{e.progressPercent}% concluído</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
