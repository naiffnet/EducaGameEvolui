import type { User, RpgClass, RpgCharacter } from '../../types';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { Zap, Sparkles, Swords } from 'lucide-react';
import { DailyDashboard } from '../../components/DailyDashboard';
import { StreakIndicator } from '../../components/StreakIndicator';
import { HeroAppearance } from './HeroAppearance';

const CLASSES: { id: RpgClass; label: string }[] = [
  { id: 'MAGE', label: '🔮 Arcano' },
  { id: 'WARRIOR', label: '🏅 Atleta' },
  { id: 'RANGER', label: '🌲 Guarda-Florestal' },
  { id: 'NECROMANCER', label: '✨ Mago das Estrelas' },
  { id: 'QUEEN', label: '👑 Rainha/Rei' },
  { id: 'SCHOLAR', label: '📚 Erudito' },
  { id: 'SMITH', label: '🔨 Ferreiro Rúnico' },
  { id: 'PYROMANCER', label: '🔥 Dobrador de Fogo' },
  { id: 'PIRATE', label: '🧭 Navegador' },
  { id: 'JESTER', label: '🎭 Bufão' },
  { id: 'CHAMPION', label: '🏆 Campeão' },
];

interface HeroPanelProps {
  user: User;
  hero: RpgCharacter;
  nextLevelXp: number;
  onSaveHero: (hero: RpgCharacter) => void;
  onChangeClass: (rpgClass: RpgClass) => void;
}

/** Evolução, aparência, classe e habilidades do personagem */
export function HeroPanel({ user, hero, nextLevelXp, onSaveHero, onChangeClass }: HeroPanelProps) {
  const xpPercent = Math.min(100, (hero.xp / nextLevelXp) * 100);
  return (
    <>
      {/* Daily Dashboard */}
      <div style={{ marginBottom: '32px' }}>
        <DailyDashboard character={hero} schoolYear={parseSchoolYear(user.schoolClass)} />
      </div>

      {/* CONTAINER 1: Atributos e Evolução do Personagem */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Zap size={20} style={{ color: 'var(--accent)' }} /> Atributos e Evolução do Personagem
        </h3>

        <div style={{ marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <span style={{ fontWeight: 'bold' }}>Progresso para o Próximo Nível</span>
            <span>{hero.xp} / {nextLevelXp} XP</span>
          </div>
          <div style={{ height: '14px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
            <div
              style={{
                width: xpPercent + '%',
                height: '100%',
                background: 'linear-gradient(90deg, var(--primary) 0%, var(--accent) 100%)',
                borderRadius: 'var(--radius-full)',
                transition: 'width 0.4s ease'
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <StreakIndicator dailyProgress={hero.dailyProgress} size="md" />
          <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            <span style={{ fontWeight: 'bold', color: 'var(--accent)' }}>+{hero.dailyProgress.xpGainedToday} XP</span> hoje
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: '16px' }}>
          {[
            { label: 'Força (Lógica)', val: hero.stats.strength, color: '#ff7253' },
            { label: 'Inteligência (Conhecimento)', val: hero.stats.intelligence, color: '#7d62ff' },
            { label: 'Destreza (Execução/Prática)', val: hero.stats.dexterity, color: '#39db80' }
          ].map(stat => (
            <div key={stat.label} style={{ padding: '14px', backgroundColor: 'var(--bg-secondary)', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
              <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)', textTransform: 'uppercase', fontWeight: 700 }}>{stat.label}</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '6px' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: '800', color: stat.color }}>{stat.val}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <HeroAppearance hero={hero} onSaveHero={onSaveHero} />

      {/* CONTAINER 3: Seleção e Troca de Classe */}
      <div className="card" style={{ marginBottom: '24px' }}>
        <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Swords size={20} style={{ color: 'var(--warning)' }} /> Classe do Herói & Especialização
        </h3>
        <h4 style={{ fontSize: '0.9rem', fontWeight: '800', marginBottom: '14px', color: 'var(--text-secondary)' }}>
          Selecione a Classe de RPG Desejada:
        </h4>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          {CLASSES.map(({ id, label }) => {
            const isSelected = hero.selectedClass === id;
            return (
              <button
                key={id}
                className={`btn ${isSelected ? 'btn-primary' : 'btn-secondary'}`}
                style={{
                  padding: '8px 14px',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  borderRadius: 'var(--radius-full)',
                  boxShadow: isSelected ? '0 2px 8px var(--primary-glow)' : 'none'
                }}
                onClick={() => onChangeClass(id)}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="card" style={{ marginBottom: '32px' }}>
        <h3 style={{ fontSize: '1.3rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Sparkles size={20} style={{ color: 'var(--primary)' }} /> Habilidades Especiais Desbloqueadas
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))', gap: '12px' }}>
          {hero.unlockedSkills.map((skill, index) => (
            <div
              key={index}
              style={{
                padding: '12px 16px',
                backgroundColor: 'var(--bg-secondary)',
                border: '1px solid var(--border)',
                borderRadius: 'var(--radius-md)',
                display: 'flex',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: 'var(--primary)' }} />
              <span style={{ fontSize: '0.95rem', fontWeight: 'bold' }}>{skill}</span>
            </div>
          ))}
          {hero.unlockedSkills.length === 0 && (
            <p style={{ color: 'var(--text-tertiary)', gridColumn: '1 / -1' }}>Nenhuma habilidade desbloqueada ainda.</p>
          )}
        </div>
      </div>
    </>
  );
}
