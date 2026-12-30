import { useEffect, useRef, type CSSProperties } from 'react';
import type { HeroAppearance, RpgGender } from '../types';
import type { SpriteSpec } from '../engine/HeroCatalog';
import type { ArtAge } from '../engine/ArtAge';
import { useHeroAge } from '../context/heroAge';
import { ANIMATIONS, ANIM_FPS, type HeroAnim } from '../engine/HeroAnimation';
import { FIGURE_RATIO, figureName, figureUrl, toneOf, wornItems } from '../engine/Figures';
import { symbolImage, type SymbolKind } from '../engine/SymbolArt';
import { prefersReducedMotion } from '../engine/heroImage';
import '../styles/hero-figure.css';

interface HeroFigureProps {
  spec: Pick<SpriteSpec, 'id' | 'name'>;
  /** Evolução do herói: muda o brilho atrás da figura. Mestres não têm */
  tier?: 1 | 2 | 3 | 4;
  gender?: RpgGender;
  appearance?: HeroAppearance;
  /** Faixa de idade da figura. Sem ela, vale a turma de quem está usando o sistema */
  age?: ArtAge;
  /** Largura; a altura segue a proporção da figura */
  size: number;
  anim?: HeroAnim;
  /** Chamado quando uma animação que não repete (habilidade, evolução) termina */
  onAnimEnd?: () => void;
  ariaLabel?: string;
  className?: string;
}

/** Abaixo desta largura, os itens da loja ficariam pequenos demais para reconhecer */
const MIN_SIZE_FOR_ITEMS = 72;

/** Figura 3D de um herói ou Mestre, com os itens da loja ao lado */
export function HeroFigure({ spec, tier, gender = 'MALE', appearance, age, size, anim, onAnimEnd, ariaLabel, className = '' }: HeroFigureProps) {
  const classAge = useHeroAge();
  const endRef = useRef(onAnimEnd);
  useEffect(() => { endRef.current = onAnimEnd; }, [onAnimEnd]);
  useEffect(() => {
    if (!anim || ANIMATIONS[anim].loop) return;
    const t = window.setTimeout(() => endRef.current?.(), prefersReducedMotion() ? 600 : (ANIMATIONS[anim].frames / ANIM_FPS) * 1000);
    return () => window.clearTimeout(t);
  }, [anim]);

  const items = size >= MIN_SIZE_FOR_ITEMS ? wornItems(appearance?.outfit) : [];
  return (
    <span className={`hero-figure${tier ? ` tier-${tier}` : ''} ${className}`} style={{ width: size, height: Math.round(size * FIGURE_RATIO), '--fig': `${size}px` } as CSSProperties}>
      <img key={anim} className={`fig-body${anim ? ` fig-${anim}` : ''}`} src={figureUrl(figureName(spec.id, gender, toneOf(appearance?.skinTone), age ?? classAge))} alt={ariaLabel ?? spec.name[gender]} loading="lazy" decoding="async" />
      {items.length > 0 && (
        <span className="fig-items" aria-hidden="true">
          {items.map(id => <img key={id} src={figureUrl(id)} alt="" loading="lazy" decoding="async" />)}
        </span>
      )}
    </span>
  );
}

/** Retrato redondo de um Mestre: o rosto da figura */
export function FigureBust({ spec, gender = 'MALE', appearance, size, ariaLabel }: Pick<HeroFigureProps, 'spec' | 'gender' | 'appearance' | 'size' | 'ariaLabel'>) {
  return (
    <span className="figure-bust" style={{ width: size, height: size }}>
      <img src={figureUrl(figureName(spec.id, gender, toneOf(appearance?.skinTone)))} alt={ariaLabel ?? spec.name[gender]} loading="lazy" decoding="async" />
    </span>
  );
}

/** Objeto da loja em 3D. O nome do item já está escrito ao lado, por isso a imagem é decorativa */
export function ItemImage({ id, size }: { id: string; size: number }) {
  return <img src={figureUrl(id)} alt="" width={size} height={size} loading="lazy" decoding="async" className="shop-preview" />;
}

/** Chefão, emblema de guilda ou símbolo da loja em 3D. O nome está escrito ao lado, por isso é decorativo */
export function SymbolImage({ kind, symbol, size }: { kind: SymbolKind; symbol: string; size: number }) {
  const image = symbolImage(kind, symbol);
  if (!image) return <span aria-hidden="true" style={{ fontSize: size * 0.7, lineHeight: 1 }}>{symbol}</span>;
  return <img src={figureUrl(image)} alt="" width={size} height={size} loading="lazy" decoding="async" className="symbol-image" />;
}
