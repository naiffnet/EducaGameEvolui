import React, { useId } from "react";
import type { RpgClass, HeroAppearance, RpgGender } from '../types';
import { getHeroTier, resolveHeroSpec } from "../engine/HeroCatalog";
import type { ArtAge } from "../engine/ArtAge";
import { heroGridSize, heroImageUrl, heroPortrait, pixelRendering } from "../engine/heroImage";
import { useHeroAge } from "../context/heroAge";

interface RpgAvatarProps {
  rpgClass: RpgClass | null;
  level: number;
  size?: number;
  gender?: RpgGender;
  ariaLabel?: string;
  avatarStyle?: 'EPIC_ADULT' | 'JUNIOR';
  birthDate?: string;
  /** Especialização de herói (HeroCatalog). Sem ela, usa a padrão da classe. */
  heroSpecId?: string;
  appearance?: HeroAppearance;
}

const TIER_RING = ['#6b7280', '#22c55e', '#3b82f6', '#f59e0b'];

export const RpgAvatar: React.FC<RpgAvatarProps> = ({
  rpgClass,
  level,
  size = 120,
  gender = 'MALE',
  ariaLabel,
  heroSpecId,
  appearance,
}) => {
  const clipId = useId();
  const classAge = useHeroAge();
  const spec = resolveHeroSpec(heroSpecId, rpgClass);
  const label = ariaLabel || (spec ? `${spec.name[gender]} nível ${level}` : "Herói sem classe");

  if (!spec) {
    return (
      <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={label} style={{ overflow: "visible" }}>
        <circle cx="60" cy="60" r="56" fill="#12131a" stroke="#5e3aee" strokeWidth="3" />
        <text x="60" y="76" textAnchor="middle" fill="#818cf8" fontSize="54" fontWeight="bold">?</text>
      </svg>
    );
  }

  const tier = getHeroTier(level);
  const ring = TIER_RING[tier - 1];
  // Num retrato pequeno a definição maior não aparece: a de 7º a 9º ano basta. O recorte amplia o desenho mais de 2 vezes
  const age = (size < 64 ? Math.min(classAge, 3) : classAge) as ArtAge;
  const grid = heroGridSize(spec.id, age, size * 2.2);
  const img = heroImageUrl({ spec, tier, gender, age, skinTone: appearance?.skinTone, hairColor: appearance?.hairColor, outfit: appearance?.outfit }, grid);
  // Enquadramento de retrato: mostra do topo da cabeça até a cintura, ampliado.
  const crop = heroPortrait(spec.id, age, grid);
  const scale = 112 / crop.size;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      role="img"
      aria-label={label}
      style={{ overflow: "visible", filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.5))" }}
    >
      <defs>
        <clipPath id={clipId}>
          <circle cx="60" cy="60" r="54" />
        </clipPath>
        <radialGradient id={`${clipId}-bg`} cx="50%" cy="40%" r="65%">
          <stop offset="0%" stopColor={spec.palette.primary} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#090a0f" />
        </radialGradient>
      </defs>

      <circle cx="60" cy="60" r="58" fill={`url(#${clipId}-bg)`} stroke={ring} strokeWidth="3" />
      {tier >= 3 && (
        <circle cx="60" cy="60" r="57" fill="none" stroke={spec.palette.fx} strokeWidth="3" strokeDasharray="6 3" opacity="0.8" />
      )}

      <g clipPath={`url(#${clipId})`}>
        <image
          href={img}
          x={4 - crop.x * scale}
          y={crop.top - crop.y * scale}
          width={grid.w * scale}
          height={grid.h * scale}
          style={{ imageRendering: pixelRendering(grid.w, grid.w * scale * size / 120) }}
        />
      </g>

      <circle cx="60" cy="60" r="54" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
};
