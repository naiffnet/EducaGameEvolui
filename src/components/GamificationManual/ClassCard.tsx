import type React from 'react';
import { Award, TrendingUp, Brain } from 'lucide-react';
import { HERO_BASE_STATS, HERO_INITIAL_SKILL } from '../../engine/HeroFactory';
import { resolveHeroSpec } from '../../engine/HeroCatalog';
import { PixelHero } from '../PixelHero';
import type { ClassGuideInfo } from './classGuides';

interface InfoBoxProps {
  title: string;
  icon: React.ReactNode;
  /** Ocupa a linha inteira */
  wide?: boolean;
  children: string;
}

function InfoBox({ title, icon, wide, children }: InfoBoxProps) {
  return (
    <div style={{ background: 'var(--bg-tertiary)', padding: 20, borderRadius: 16, border: '1px solid var(--border)', ...(wide && { gridColumn: '1/-1' }) }}>
      <h4 style={{ fontSize: '0.95rem', fontWeight: 800, margin: '0 0 8px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
        {icon} {title}
      </h4>
      <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
        {children}
      </p>
    </div>
  );
}

/** Ficha da classe: herói, atributos de base, perfil e carreira */
export function ClassCard({ guide }: { guide: ClassGuideInfo }) {
  const stats = HERO_BASE_STATS[guide.id];
  return (
    <div style={{
      background: 'var(--bg-secondary)',
      border: `2px solid ${guide.color}`,
      borderRadius: 24,
      padding: 32,
      boxShadow: `0 10px 30px ${guide.color}22`
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 20, marginBottom: 24 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <div style={{
            width: 80, height: 80, borderRadius: 20,
            background: guide.bgGlow, border: `2px solid ${guide.color}`,
            overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: `0 4px 14px ${guide.color}44`, flexShrink: 0
          }}>
            <PixelHero
              spec={resolveHeroSpec(undefined, guide.id)!}
              tier={3} size={64}
              ariaLabel={guide.name}
            />
          </div>
          <div>
            <h3 style={{ fontSize: '1.7rem', fontWeight: 800, margin: '0 0 4px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>{guide.symbol}</span> {guide.name === guide.nameFemale ? guide.name : `${guide.name} / ${guide.nameFemale}`}
            </h3>
            <div style={{ fontSize: 13, fontWeight: 700, color: guide.color }}>
              ⚡ Habilidade Inicial: {HERO_INITIAL_SKILL[guide.id]}
            </div>
          </div>
        </div>

        {/* Base Stats Display */}
        <div style={{ display: 'flex', gap: 16, background: 'var(--bg-tertiary)', padding: '12px 20px', borderRadius: 16, border: '1px solid var(--border)' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600 }}>FORÇA (Prática)</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#ff7253' }}>{stats.strength}</div>
          </div>
          <div style={{ textAlign: 'center', borderLeft: '1px solid var(--border)', borderRight: '1px solid var(--border)', padding: '0 16px' }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600 }}>INTELIGÊNCIA (Saber)</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#7d62ff' }}>{stats.intelligence}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 600 }}>DESTREZA (Agilidade)</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#39db80' }}>{stats.dexterity}</div>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(300px, 100%), 1fr))', gap: 20 }}>
        <InfoBox title="Perfil Pedagógico & Cognitivo" icon={<Brain size={18} style={{ color: 'var(--primary)' }} />}>
          {guide.pedagogicalProfile}
        </InfoBox>
        <InfoBox title="Preparação para o Mercado / Futuro" icon={<Award size={18} style={{ color: '#10b981' }} />}>
          {guide.futureCareerPrep}
        </InfoBox>
        <InfoBox wide title="Como Evoluir este Personagem" icon={<TrendingUp size={18} style={{ color: '#f59e0b' }} />}>
          {guide.evolutionStrategy}
        </InfoBox>
      </div>
    </div>
  );
}
