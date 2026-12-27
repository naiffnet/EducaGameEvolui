import React, { useEffect, useRef, useState } from 'react';
import type { HeroAppearance, RpgGender } from '../types';
import type { SpriteSpec } from '../engine/HeroCatalog';
import type { ArtAge } from '../engine/ArtAge';
import { useHeroAge } from '../context/heroAge';
import { poseFor, ANIMATIONS, ANIM_FPS, NEUTRAL_POSE, type HeroAnim } from '../engine/HeroAnimation';
import { heroGridSize, paintHero as paint, pixelRendering, prefersReducedMotion, queuePaint } from '../engine/heroImage';

interface PixelHeroProps {
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  gender?: RpgGender;
  appearance?: HeroAppearance;
  size?: number;
  /** Faixa de idade do desenho. Sem ela, vale a turma de quem está usando o sistema */
  age?: ArtAge;
  /** Animação por quadros. Sem ela, o herói fica parado. */
  anim?: HeroAnim;
  /** Chamado quando uma animação que não repete (habilidade, evolução) termina. */
  onAnimEnd?: () => void;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

/** Herói em pixel art, animado por quadros, gerado a partir do catálogo (sem imagens externas). */
export const PixelHero: React.FC<PixelHeroProps> = ({
  spec, tier, gender = 'MALE', appearance, size = 128, age, anim, onAnimEnd, ariaLabel, className, style,
}) => {
  const ref = useRef<HTMLCanvasElement>(null);
  const classAge = useHeroAge();
  const artAge = age ?? classAge;
  const grid = heroGridSize(artAge, size), { step } = grid;
  const [reduced] = useState(prefersReducedMotion);
  const endRef = useRef(onAnimEnd);
  useEffect(() => { endRef.current = onAnimEnd; }, [onAnimEnd]);

  const skinTone = appearance?.skinTone;
  const hairColor = appearance?.hairColor;
  // Texto, e não objeto: a roupa igual não redesenha
  const outfit = JSON.stringify(appearance?.outfit ?? {});

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const base = { spec, tier, gender, age: artAge, skinTone, hairColor, outfit: JSON.parse(outfit) as HeroAppearance['outfit'] };
    if (!anim || reduced) {
      // Sem movimento: mostra a pose final da animação (sorrindo), sem quadros.
      const pose = anim && anim !== 'idle' && anim !== 'walk' ? { ...NEUTRAL_POSE, happy: true } : NEUTRAL_POSE;
      const giveUp = queuePaint(() => paint(canvas, { ...base, pose }, step));
      const t = anim && !ANIMATIONS[anim].loop ? window.setTimeout(() => endRef.current?.(), 600) : undefined;
      return () => { giveUp(); window.clearTimeout(t); };
    }
    const { frames, loop } = ANIMATIONS[anim];
    let frame = 0;
    paint(canvas, { ...base, pose: poseFor(anim, 0), frame: 0 }, step);
    const timer = window.setInterval(() => {
      frame++;
      if (!loop && frame >= frames) {
        window.clearInterval(timer);
        endRef.current?.();
        return;
      }
      paint(canvas, { ...base, pose: poseFor(anim, frame), frame }, step);
    }, 1000 / ANIM_FPS);
    return () => window.clearInterval(timer);
  }, [spec, tier, gender, artAge, step, skinTone, hairColor, outfit, anim, reduced]);

  return (
    <canvas
      ref={ref}
      width={grid.w}
      height={grid.h}
      role="img"
      aria-label={ariaLabel ?? spec.name[gender]}
      className={className}
      style={{ width: size, height: (size * grid.h) / grid.w, imageRendering: pixelRendering(grid.w, size), ...style }}
    />
  );
};
