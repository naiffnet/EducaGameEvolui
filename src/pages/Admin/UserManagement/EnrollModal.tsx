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
      <div className="stack gap-12">
        {courses.map(c => {
          const status = getEnrollStatus(c.id);
          const isActive = status === 'active';
          const isDone = status === 'completed';
          return (
            <div key={c.id} style={{ background: 'var(--bg-tertiary)', border: `1px solid ${isActive ? 'var(--success)' : isDone ? 'var(--primary)' : 'var(--border)'}`, borderRadius: 12, padding: '14px 16px' }}>
              <div className="row justify-between mb-6">
                <div>
                  <div className="semibold text-main fs-14">{c.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{c.difficulty} • {c.category}</div>
                </div>
                <div className="flex gap-6">
                  {isActive && (
                    <button onClick={() => markComplete(c.id)} title="Marcar como concluído"
                      className="btn-tone tone-primary">
                      <Check size={12} /> Concluir
                    </button>
                  )}
                  <button
                    onClick={() => toggle(c.id, c.title, status)}
                    className={`btn-tone ${isActive ? 'tone-danger' : isDone ? 'tone-muted' : 'tone-success'}`}
                    disabled={isDone}
                  >
                    {isActive ? 'Cancelar' : isDone ? '✓ Concluído' : '+ Matricular'}
                  </button>
                </div>
              </div>
              {status && (
                <div className={`fs-11 semibold ${isActive ? 'tone-success' : isDone ? 'tone-primary' : 'tone-danger'}`}>
                  {isActive ? '● Ativo' : isDone ? '✓ Concluído' : '✗ Cancelado'}
                </div>
              )}
            </div>
          );
        })}
      </div>
      <button onClick={onClose} className="btn btn-primary w-full mt-24">Fechar</button>
    </FormModal>
  );
};
