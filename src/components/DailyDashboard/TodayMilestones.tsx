import { useState } from 'react';
import type { RpgCharacter } from '../../types';
import { Trophy, Sparkles } from 'lucide-react';

/** Conquistas de hoje: mostra 3 e abre o resto */
export function TodayMilestones({ character }: { character: RpgCharacter }) {
  const [showAllActivities, setShowAllActivities] = useState(false);

  const todayMilestones = character.milestones.filter(m => {
    const today = new Date();
    const achieved = new Date(m.achievedAt);
    return achieved.getFullYear() === today.getFullYear() &&
      achieved.getMonth() === today.getMonth() &&
      achieved.getDate() === today.getDate();
  });

  if (todayMilestones.length === 0) return null;

  return (
    <div style={{ marginTop: '20px', borderTop: '1px solid var(--border)', paddingTop: '16px' }}>
      <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: '0 0 12px 0' }}>
        Conquistas de Hoje
      </h4>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {todayMilestones.slice(0, showAllActivities ? undefined : 3).map((ms, idx) => (
          <div key={ms.id || idx} style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            padding: '10px 14px',
            backgroundColor: 'rgba(255, 183, 39, 0.08)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid rgba(255, 183, 39, 0.2)',
          }}>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              backgroundColor: ms.type === 'HERO' ? 'rgba(255, 183, 39, 0.2)' : 'rgba(94, 58, 238, 0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              flexShrink: 0,
            }}>
              {ms.type === 'HERO' ? <Trophy size={16} style={{ color: 'var(--accent)' }} /> : <Sparkles size={16} style={{ color: 'var(--primary)' }} />}
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: '700', fontSize: '0.85rem' }}>{ms.title}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>{ms.description}</div>
            </div>
            <span style={{
              fontSize: '0.6rem', fontWeight: '800', textTransform: 'uppercase',
              padding: '2px 8px', borderRadius: 'var(--radius-full)',
              backgroundColor: ms.type === 'HERO' ? 'rgba(255, 183, 39, 0.2)' : 'rgba(94, 58, 238, 0.2)',
              color: ms.type === 'HERO' ? 'var(--accent)' : 'var(--primary)',
            }}>
              {ms.type === 'HERO' ? 'Herói' : 'Pessoal'}
            </span>
          </div>
        ))}
        {todayMilestones.length > 3 && !showAllActivities && (
          <button
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '8px', width: '100%' }}
            onClick={() => setShowAllActivities(true)}
          >
            Ver mais {todayMilestones.length - 3} conquistas
          </button>
        )}
      </div>
    </div>
  );
}
