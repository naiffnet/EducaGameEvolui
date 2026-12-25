import type { RpgClass, RpgCharacter } from '../../../types';
import { RpgAvatar } from '../../../components/RpgAvatar';
import { Zap, Shield, Sword, TrendingUp } from 'lucide-react';
import { StreakIndicator } from '../../../components/StreakIndicator';
import { getXpProgress, canLevelUp } from '../../../engine/EvolutionEngine';
import { ProgressBar } from '../../../components/ui/ProgressBar';

const HERO_TITLES: Record<RpgClass, string> = {
  MAGE: 'Mago do Design',
  WARRIOR: 'Atleta do Código',
  RANGER: 'Patrulheiro da Qualidade',
  NECROMANCER: 'Mago das Estrelas',
  QUEEN: 'Rainha Encantada',
  SCHOLAR: 'Guardião do Saber',
  SMITH: 'Mestre das Forjas',
  PYROMANCER: 'Feiticeira do Fogo',
  PIRATE: 'Senhor dos Mares',
  JESTER: 'Mestre da Ilusão',
  CHAMPION: 'Herói Lendário',
};

const STATS = [
  { key: 'strength', label: 'Força (Lógica)', icon: Sword, color: 'var(--accent-coral)' },
  { key: 'intelligence', label: 'Inteligência (Código)', icon: Zap, color: 'var(--primary)' },
  { key: 'dexterity', label: 'Destreza (Arquitetura)', icon: Shield, color: 'var(--accent-green)' },
] as const;

const SECTION_STYLE = { width: '100%', borderTop: '1px solid var(--border)', paddingTop: '16px', marginTop: '16px', textAlign: 'left' } as const;
const SECTION_TITLE_STYLE = { fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' } as const;

function MilestoneCount({ label, count, background, color, countColor = color }: { label: string; count: number; background: string; color: string; countColor?: string }) {
  return (
    <div style={{ flex: 1, padding: '8px 12px', backgroundColor: background, borderRadius: 'var(--radius-md)', textAlign: 'center' }}>
      <div style={{ fontSize: '0.65rem', fontWeight: 'bold', color, textTransform: 'uppercase' }}>{label}</div>
      <div style={{ fontSize: '1.2rem', fontWeight: '800', color: countColor }}>{count}</div>
    </div>
  );
}

/** Ficha do herói: nível, XP, atributos, conquistas e habilidades */
export function HeroSheet({ hero }: { hero?: RpgCharacter }) {
  return (
    <div className="evolution-card" style={{ textAlign: 'center', alignItems: 'center' }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: '0 0 12px 0', alignSelf: 'flex-start' }}>
        Ficha do Herói RPG
      </h3>

      {hero ? (
        <>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '16px', marginBottom: '16px' }}>
            <RpgAvatar rpgClass={hero.selectedClass} level={hero.level} gender={hero.gender || 'MALE'} heroSpecId={hero.heroSpecId} appearance={hero.appearance} size={100} />
            <div style={{ textAlign: 'left' }}>
              <h4 style={{ fontSize: '1.3rem', fontWeight: '800', margin: 0 }}>
                {hero.selectedClass && HERO_TITLES[hero.selectedClass]}
              </h4>
              <p style={{ color: 'var(--primary)', fontWeight: '800', margin: '4px 0 0 0', fontSize: '1.05rem' }}>
                Nível {hero.level}
              </p>
              <StreakIndicator dailyProgress={hero.dailyProgress} size="sm" />
            </div>
          </div>

          {/* XP Progress Bar */}
          <div style={{ width: '100%', marginTop: '12px', textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', fontWeight: 'bold', marginBottom: '4px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Experiência (XP)</span>
              <span>{hero.xp} / {getXpProgress(hero).needed} XP</span>
            </div>
            <ProgressBar
              percent={(hero.xp / getXpProgress(hero).needed) * 100}
              color="linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)"
              height={10}
            />
          </div>

          {/* Level up indicator */}
          {canLevelUp(hero) && (
            <div style={{
              marginTop: '12px',
              padding: '10px 16px',
              borderRadius: 'var(--radius-md)',
              backgroundColor: 'rgba(255, 183, 39, 0.15)',
              border: '1px solid var(--accent)',
              color: 'var(--accent)',
              fontWeight: '800',
              fontSize: '0.85rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              animation: 'pulse-glow 2s ease-in-out infinite',
            }}>
              <TrendingUp size={18} /> Pronto para evoluir! Complete mais atividades para subir de nível!
            </div>
          )}

          {/* Stats details */}
          <div style={SECTION_STYLE}>
            <span style={SECTION_TITLE_STYLE}>Atributos:</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
              {STATS.map(({ key, label, icon: Icon, color }) => (
                <div key={key}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '2px' }}>
                    <span><Icon size={12} style={{ verticalAlign: 'middle', marginRight: '4px' }} /> {label}</span>
                    <strong>{hero.stats[key]}</strong>
                  </div>
                  <ProgressBar percent={(hero.stats[key] / 40) * 100} color={color} />
                </div>
              ))}
            </div>
          </div>

          {/* Milestone count in character sheet */}
          <div style={SECTION_STYLE}>
            <span style={SECTION_TITLE_STYLE}>Conquistas (Marcos):</span>
            <div style={{ display: 'flex', gap: '12px', marginTop: '8px' }}>
              <MilestoneCount label="Pessoais" count={hero.milestones.filter(m => m.type === 'PERSONAL').length} background="rgba(94, 58, 238, 0.1)" color="var(--primary)" />
              <MilestoneCount label="Herói" count={hero.milestones.filter(m => m.type === 'HERO').length} background="rgba(255, 183, 39, 0.1)" color="var(--accent)" />
              <MilestoneCount label="Total" count={hero.milestones.length} background="var(--bg-tertiary)" color="var(--text-tertiary)" countColor="var(--text-primary)" />
            </div>
          </div>

          {/* Unlocked RPG Skills tree list */}
          <div style={SECTION_STYLE}>
            <span style={SECTION_TITLE_STYLE}>Habilidades Aprendidas:</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '10px' }}>
              {hero.unlockedSkills.map((skill, idx) => (
                <span
                  key={idx}
                  style={{
                    fontSize: '0.75rem',
                    backgroundColor: 'var(--primary-glow)',
                    color: 'var(--primary)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-full)',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    border: '1px solid rgba(94, 58, 238, 0.2)'
                  }}
                >
                  ⚡ {skill}
                </span>
              ))}
            </div>
          </div>
        </>
      ) : (
        <p>Carregando dados de RPG...</p>
      )}

    </div>
  );
}
