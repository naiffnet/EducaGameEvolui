import type { User } from '../../types';
import { Trophy, BookOpen, Award } from 'lucide-react';

/** Coluna lateral do aluno: medalhas e resumo acadêmico */
export function AchievementsPanel({ user }: { user: User }) {
  return (
    <div>
      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Trophy size={18} style={{ color: 'var(--accent)' }} /> Conquistas & Medalhas
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {user.unlockedBadges.map((badge, idx) => (
            <div key={idx} className="card" style={{ padding: '12px', backgroundColor: 'var(--bg-secondary)', display: 'flex', alignItems: 'center', gap: '12px', border: '1px solid var(--border)' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'rgba(255,183,39,0.1)', display: 'flex', alignItems: 'center', color: 'var(--accent)', justifyContent: 'center' }}>
                <Award size={20} />
              </div>
              <div>
                <span style={{ fontSize: '0.9rem', fontWeight: 'bold', display: 'block' }}>{badge}</span>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-tertiary)' }}>Medalha desbloqueada</span>
              </div>
            </div>
          ))}
          {user.unlockedBadges.length === 0 && <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', margin: '12px 0' }}>Nenhuma medalha obtida.</p>}
        </div>
      </div>
      <div className="card">
        <h3 style={{ fontSize: '1.15rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <BookOpen size={18} style={{ color: 'var(--primary)' }} /> Resumo Acadêmico
        </h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Matrículas:</span>
            <strong>{user.enrolledCourses.length} cursos</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border)', paddingBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Aulas Assistidas:</span>
            <strong>{user.completedLessons.length} aulas</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: '6px' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Pareceres:</span>
            <strong>{user.teacherNotes.length} pareceres</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
