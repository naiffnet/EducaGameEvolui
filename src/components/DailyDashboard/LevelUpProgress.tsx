import type { RpgCharacter } from '../../types';
import { Trophy, Sparkles } from 'lucide-react';
import { getRemainingMilestones, getMilestoneRequirements } from '../../engine/EvolutionEngine';

/** Marcos que faltam para o próximo nível */
export function LevelUpProgress({ character }: { character: RpgCharacter }) {
  const remaining = getRemainingMilestones(character);
  const req = getMilestoneRequirements(character.level);
  const personalCount = character.milestones.filter(m => m.type === 'PERSONAL').length;
  const heroCount = character.milestones.filter(m => m.type === 'HERO').length;

  return (
    <div>
      <h4 style={{ fontSize: '0.85rem', fontWeight: '800', color: 'var(--text-secondary)', textTransform: 'uppercase', margin: '0 0 12px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
        <Trophy size={16} /> Progresso para Level Up (Nv. {character.level + 1})
      </h4>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
        {/* Personal Milestones */}
        <div style={{
          padding: '14px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-tertiary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Sparkles size={14} /> Marcos Pessoais
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--primary)' }}>
            {personalCount} <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', fontWeight: '600' }}>/ {req.personal}</span>
          </div>
          {remaining.personal > 0 && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
              Faltam {remaining.personal}
            </div>
          )}
        </div>

        {/* Hero Milestones */}
        <div style={{
          padding: '14px',
          borderRadius: 'var(--radius-md)',
          backgroundColor: 'var(--bg-primary)',
          border: '1px solid var(--border)',
        }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-tertiary)', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Trophy size={14} style={{ color: 'var(--accent)' }} /> Marcos de Herói
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: '800', color: 'var(--accent)' }}>
            {heroCount} <span style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)', fontWeight: '600' }}>/ {req.hero}</span>
          </div>
          {remaining.hero > 0 && (
            <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: '4px' }}>
              Faltam {remaining.hero}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
