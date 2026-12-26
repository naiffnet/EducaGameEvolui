import React, { useId } from "react";
import type { RpgClass, HeroAppearance, RpgGender } from '../types';
import { getHeroTier, resolveHeroSpec } from "../engine/HeroCatalog";
import { SPRITE_W, SPRITE_H } from "../engine/PixelHeroSprite";
import { heroImageUrl } from "../engine/heroImage";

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
  const img = heroImageUrl({ spec, tier, gender, skinTone: appearance?.skinTone, hairColor: appearance?.hairColor, outfit: appearance?.outfit });
  // Enquadramento de retrato: mostra do topo da cabeça até a cintura, ampliado.
  const crop = 60;
  const scale = 112 / crop;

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
          x={60 - (SPRITE_W / 2) * scale}
          y={8 - 12 * scale}
          width={SPRITE_W * scale}
          height={SPRITE_H * scale}
          style={{ imageRendering: "pixelated" }}
        />
      </g>

      <circle cx="60" cy="60" r="54" fill="none" stroke={ring} strokeWidth="1.5" opacity="0.6" />
    </svg>
  );
};
