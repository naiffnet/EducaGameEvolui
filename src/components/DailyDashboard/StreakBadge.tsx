import type { RpgCharacter } from '../../types';
import { Flame } from 'lucide-react';

/** Dias seguidos de atividade */
export function StreakBadge({ character }: { character: RpgCharacter }) {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      padding: '8px 16px',
      borderRadius: 'var(--radius-full)',
      background: character.dailyProgress.currentStreak >= 7
        ? 'linear-gradient(135deg, #ff6b35, #ffd700)'
        : character.dailyProgress.currentStreak >= 3
        ? 'linear-gradient(135deg, #ff9f43, #ffd700)'
        : 'var(--bg-tertiary)',
      color: character.dailyProgress.currentStreak >= 3 ? '#000' : 'var(--text-primary)',
      fontWeight: '800',
      fontSize: '0.85rem',
      border: '1px solid var(--border)'
    }}>
      <Flame size={18} style={{ color: character.dailyProgress.currentStreak >= 3 ? '#dc2626' : 'var(--accent)' }} />
      <span>Streak: <strong>{character.dailyProgress.currentStreak}</strong> dias</span>
    </div>
  );
}
