import React, { useMemo } from 'react';
import type { HeroAppearance, RpgGender } from '../types';
import type { HeroSpec } from '../engine/HeroCatalog';
import type { HeroAnim } from '../engine/HeroAnimation';
import { FIGURE_RATIO } from '../engine/Figures';
import { HeroFigure } from './HeroFigure';
import '../styles/hero-stage.css';

export type StageEffect = 'none' | 'skill' | 'celebrate' | 'evolve';

interface HeroStageProps {
  spec: HeroSpec;
  tier: 1 | 2 | 3 | 4;
  gender?: RpgGender;
  appearance?: HeroAppearance;
  anim: HeroAnim;
  /** Efeito sobreposto (ícone caindo, anel, confete) */
  effect?: StageEffect;
  /** Ícone que cai no efeito de habilidade */
  icon?: string;
  /** Faixa de texto que aparece sobre o herói */
  label?: string;
  caption?: React.ReactNode;
  height?: number;
  night?: boolean;
  onAnimEnd?: () => void;
  /** Muda para reiniciar os efeitos (ex.: id do evento) */
  playKey?: string | number;
}

const CONFETTI_COLORS = ['#ffe066', '#ff8787', '#74c0fc', '#8ce99a', '#e599f7'];

/** Palco com cenário e efeitos para as animações do herói. */
export const HeroStage: React.FC<HeroStageProps> = ({
  spec, tier, gender, appearance, anim, effect = 'none', icon = '📘', label, caption,
  height = 300, night, onAnimEnd, playKey,
}) => {
  // Posições do confete sorteadas uma vez por execução do efeito
  const confetti = useMemo(
    () => Array.from({ length: 26 }, (_, i) => ({
      left: 4 + ((i * 37) % 92),
      delay: ((i * 53) % 60) / 100,
      color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    })),
    [],
  );

  return (
    <div
      className={`hero-stage${anim === 'walk' ? ' walking' : ''}${night ? ' night' : ''}`}
      style={{ height, '--hero': spec.palette.primary } as React.CSSProperties}
    >
      <div className="hs-ground" />
      {caption && <div className="hs-caption">{caption}</div>}
      <div className="hs-hero">
        <HeroFigure spec={spec} tier={tier} gender={gender} appearance={appearance} anim={anim} size={Math.round((height * 0.84) / FIGURE_RATIO)} onAnimEnd={onAnimEnd} />
      </div>
      <div className="hs-fx" key={playKey} aria-hidden="true">
        {effect === 'skill' && (
          <>
            <div className="fx-icon">{icon}</div>
            <div className="fx-ring" />
          </>
        )}
        {effect === 'celebrate' && confetti.map((c, i) => (
          <span key={i} className="confetti" style={{ left: `${c.left}%`, background: c.color, animationDelay: `${c.delay}s` }} />
        ))}
        {effect === 'evolve' && <div className="fx-ring" style={{ borderColor: '#fff', animationDelay: '.2s' }} />}
        {label && <div className="fx-label" style={{ top: caption ? undefined : 8, animationDelay: effect === 'skill' ? '.9s' : '.2s' }}>{label}</div>}
      </div>
    </div>
  );
};
