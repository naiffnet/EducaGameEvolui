import type React from 'react';
import { Printer, GraduationCap, ArrowLeft } from 'lucide-react';
import { formatDate } from '../../../lib/dates';
import { panelStyle } from './styles';
import { useAcademicHistory } from './useAcademicHistory';
import { StudentSelector } from './StudentSelector';
import { SummaryCards } from './SummaryCards';
import { GradesPanel } from './GradesPanel';
import { EnrollmentsPanel } from './EnrollmentsPanel';
import { AttendancePanel } from './AttendancePanel';
import { HeroStats } from './HeroStats';

interface AcademicHistoryProps {
  userId?: string;
  onBack?: () => void;
}

export const AcademicHistory: React.FC<AcademicHistoryProps> = ({ userId, onBack }) => {
  const state = useAcademicHistory(userId);
  const { isStaff, user, record, attendance } = state;

  if (!user) {
    return (
      <div style={{ padding: 40, color: '#fff', textAlign: 'center' }}>
        <h2>Nenhum aluno cadastrado no sistema ainda.</h2>
      </div>
    );
  }

  const rpg = user.rpgCharacter;
  const handlePrint = () => window.print();

  return (
    <div className="academic-history" style={{ padding: '24px 32px', maxWidth: 1000, margin: '0 auto' }}>
      {isStaff && <StudentSelector {...state} />}

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 32 }}>
        {onBack && (
          <button className="btn btn-secondary" onClick={onBack} style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeft size={16} /> Voltar
          </button>
        )}
        <div>
          <h1 style={{ fontSize: 26, fontWeight: 800, color: 'var(--text-primary)', margin: 0 }}>
            <GraduationCap size={26} style={{ marginRight: 10, verticalAlign: 'middle', color: '#8b5cf6' }} />
            Histórico Escolar
          </h1>
          <p style={{ color: 'var(--text-secondary)', margin: '4px 0 0' }}>{user.name} • {user.email} • {user.schoolClass || 'Sem Turma'}</p>
        </div>
        <button onClick={handlePrint} className="btn btn-secondary" style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, padding: '8px 14px' }}>
          <Printer size={16} /> Imprimir Boletim
        </button>
      </div>

      <SummaryCards {...state} />

      <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 32 }}>
        <GradesPanel grades={record.grades} />
        <EnrollmentsPanel enrollments={record.enrollmentHistory} />
        {attendance.length > 0 && <AttendancePanel {...state} />}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {rpg && <HeroStats hero={rpg} />}

          {/* General Observations */}
          {record.generalObservations && (
            <div style={panelStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px' }}>📋 Observações Gerais</h2>
              <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0 }}>{record.generalObservations}</p>
            </div>
          )}

          {/* Teacher Notes */}
          {user.teacherNotes && user.teacherNotes.length > 0 && (
            <div style={panelStyle}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 12px' }}>💬 Pareceres Pedagógicos</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {user.teacherNotes.map(n => (
                  <div key={n.id} style={{ background: 'var(--bg-primary)', borderRadius: 12, padding: '12px 14px' }}>
                    <div style={{ fontWeight: 600, color: '#8b5cf6', fontSize: 13 }}>{n.teacherName}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 14, margin: '4px 0', lineHeight: 1.6 }}>{n.text}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-tertiary)' }}>{formatDate(n.date, { day: '2-digit', month: 'long', year: 'numeric' })}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Print-friendly styles */}
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .academic-history { background: white !important; color: black !important; }
          .academic-history * { color: black !important; border-color: #ddd !important; background: transparent !important; }
          button { display: none !important; }
        }
      `}</style>
    </div>
  );
};
