import type React from 'react';
import { db } from '../../../db/database';
import type { User, EnrollmentEntry } from '../../../types';
import { BookOpen, Check } from 'lucide-react';
import { FormModal } from '../../../components/ui/Modal';

interface EnrollModalProps {
  user: User;
  onClose: () => void;
  onSave: () => void;
}

/** Matrículas do aluno em cada curso */
export const EnrollModal: React.FC<EnrollModalProps> = ({ user, onClose, onSave }) => {
  const courses = db.getCourses();
  const record = db.getAcademicRecord(user.id);

  const getEnrollStatus = (courseId: string): EnrollmentEntry['status'] | null => {
    const e = record.enrollmentHistory.find(x => x.courseId === courseId);
    return e?.status ?? null;
  };

  const toggle = (courseId: string, courseName: string, currentStatus: EnrollmentEntry['status'] | null) => {
    if (currentStatus === 'active') {
      db.updateEnrollmentStatus(user.id, courseId, 'dropped');
    } else {
      db.addEnrollment(user.id, {
        courseId,
        courseName,
        enrolledAt: new Date().toISOString(),
        status: 'active',
        progressPercent: 0,
      });
    }
    onSave();
  };

  const markComplete = (courseId: string) => {
    db.updateEnrollmentStatus(user.id, courseId, 'completed');
    onSave();
  };

  return (
    <FormModal title={`Matrículas — ${user.name}`} icon={<BookOpen size={18} />} width={480} onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {courses.map(c => {
          const status = getEnrollStatus(c.id);
          const isActive = status === 'active';
          const isDone = status === 'completed';
          return (
            <div key={c.id} style={{ background: 'rgba(255,255,255,0.04)', border: `1px solid ${isActive ? 'rgba(34,197,94,0.3)' : isDone ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.08)'}`, borderRadius: 12, padding: '14px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <div>
                  <div style={{ fontWeight: 600, color: '#fff', fontSize: 14 }}>{c.title}</div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{c.difficulty} • {c.category}</div>
                </div>
                <div style={{ display: 'flex', gap: 6 }}>
                  {isActive && (
                    <button onClick={() => markComplete(c.id)} title="Marcar como concluído"
                      style={{ background: 'rgba(139,92,246,0.2)', border: '1px solid rgba(139,92,246,0.4)', borderRadius: 8, padding: '4px 8px', color: '#8b5cf6', cursor: 'pointer', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Check size={12} /> Concluir
                    </button>
                  )}
                  <button
                    onClick={() => toggle(c.id, c.title, status)}
                    style={{
                      background: isActive ? 'rgba(239,68,68,0.15)' : isDone ? 'rgba(255,255,255,0.08)' : 'rgba(34,197,94,0.15)',
                      border: `1px solid ${isActive ? 'rgba(239,68,68,0.4)' : isDone ? 'rgba(255,255,255,0.2)' : 'rgba(34,197,94,0.4)'}`,
                      borderRadius: 8, padding: '4px 10px', cursor: isDone ? 'not-allowed' : 'pointer', color: isActive ? '#ef4444' : isDone ? 'rgba(255,255,255,0.4)' : '#22c55e',
                      fontSize: 12, display: 'flex', alignItems: 'center', gap: 4,
                    }}
                    disabled={isDone}
                  >
                    {isActive ? 'Cancelar' : isDone ? '✓ Concluído' : '+ Matricular'}
                  </button>
                </div>
              </div>
              {status && (
                <div style={{ fontSize: 11, color: isActive ? '#22c55e' : isDone ? '#8b5cf6' : '#ef4444', fontWeight: 600 }}>
                  {isActive ? '● Ativo' : isDone ? '✓ Concluído' : '✗ Cancelado'}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button onClick={onClose} className="btn btn-primary" style={{ width: '100%', marginTop: 24 }}>Fechar</button>
    </FormModal>
  );
};
