import type { RpgCharacter, SchoolYear } from '../../types';
import { TrendingUp } from 'lucide-react';
import { getXpProgress, currentCampaign } from '../../engine/EvolutionEngine';
import { MAX_LEVEL, journeyTier, otherXpCap } from '../../engine/HeroJourney';

interface XpTodayProps {
  character: RpgCharacter;
  schoolYear?: SchoolYear | null;
}

/** XP de hoje, nível atual e o teto anual do XP que não vem de habilidades */
export function XpToday({ character, schoolYear }: XpTodayProps) {
  const tier = journeyTier(character.level);
  const campaign = schoolYear ? currentCampaign(character, schoolYear) : null;
  const cap = schoolYear ? otherXpCap(schoolYear) : 0;
  const xpProgress = getXpProgress(character);
  return (
    <div style={{
      background: 'var(--bg-tertiary)',
      borderRadius: 'var(--radius-md)',
      padding: '16px',
      marginBottom: '20px',
      border: '1px solid var(--border)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <span style={{ fontSize: '0.85rem', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <TrendingUp size={16} style={{ color: 'var(--accent-green)' }} />XP Ganho Hoje
        </span>
        <span style={{ fontSize: '1.1rem', fontWeight: '800', color: 'var(--accent)' }}>
          +{character.dailyProgress.xpGainedToday} XP
        </span>
      </div>

      {/* XP to next level */}
      <div style={{ marginTop: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px' }}>
          <span style={{ color: 'var(--text-secondary)' }}>Nível {character.level} de {MAX_LEVEL} · {tier.name}</span>
          <span>{character.level >= MAX_LEVEL ? 'Jornada completa!' : `${xpProgress.current.toLocaleString('pt-BR')} / ${xpProgress.needed.toLocaleString('pt-BR')} XP`}</span>
        </div>
        <div style={{ width: '100%', height: '10px', backgroundColor: 'var(--bg-primary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
          <div style={{
            width: `${xpProgress.percent}%`,
            height: '100%',
            background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)',
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.5s ease',
          }} />
        </div>
        {campaign && (
          <p style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', margin: '8px 0 0' }}>
            Neste ano: {campaign.skillXp.toLocaleString('pt-BR')} XP de habilidades dominadas · {campaign.otherXp.toLocaleString('pt-BR')} de {cap.toLocaleString('pt-BR')} XP de presença, missões e aulas
            {campaign.otherXp >= cap && ' (limite do ano atingido: agora o XP vem das habilidades)'}.
          </p>
        )}
      </div>
    </div>
  );
}
