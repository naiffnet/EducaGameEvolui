import type { HeroAppearance, RpgGender } from '../types';
import type { ArtAge } from './ArtAge';
import type { SpriteSpec } from './HeroCatalog';

/**
 * Poses e animações dos heróis: cada animação é uma sequência de poses a 8 quadros por segundo.
 * O desenho de cada pose fica em engine/hd.
 */

export const ANIM_FPS = 8;

export type HeroAnim = 'idle' | 'walk' | 'skill' | 'celebrate' | 'evolve';
type HandPose = 'down' | 'up' | 'fwd' | 'back' | 'hold' | 'raise';

export interface HeroPose {
  /** Balanço vertical (respiração / passo), em pixels */
  bob: number;
  /** Altura do pulo, em pixels */
  jump: number;
  /** Fase da passada: -1, 0 ou 1 */
  leg: number;
  armL: HandPose;
  armR: HandPose;
  blink: boolean;
  happy: boolean;
  /** Quadro de brilho branco (ganho de habilidade / evolução) */
  flash: boolean;
}

export const NEUTRAL_POSE: HeroPose = { bob: 0, jump: 0, leg: 0, armL: 'down', armR: 'hold', blink: false, happy: false, flash: false };

/** Quantidade de quadros de cada animação e se ela repete. */
export const ANIMATIONS: Record<HeroAnim, { frames: number; loop: boolean }> = {
  idle: { frames: 24, loop: true },
  walk: { frames: 4, loop: true },
  celebrate: { frames: 16, loop: true },
  skill: { frames: 16, loop: false },
  evolve: { frames: 12, loop: false },
};

/** Pose de cada quadro de uma animação. */
export function poseFor(anim: HeroAnim, frame: number): HeroPose {
  const base = NEUTRAL_POSE;
  switch (anim) {
    case 'idle':
      return { ...base, bob: frame % 8 < 4 ? 0 : 1, blink: frame % 24 === 0 || frame % 24 === 1 };
    case 'walk': {
      const ph = [1, 0, -1, 0][frame % 4];
      return { ...base, leg: ph, bob: ph === 0 ? -1 : 0, armL: ph > 0 ? 'back' : ph < 0 ? 'fwd' : 'down' };
    }
    case 'celebrate': {
      const J = [0, 0, 3, 5, 6, 5, 3, 0, 0, 0, 3, 5, 6, 5, 3, 0];
      const j = J[frame % 16];
      return { ...base, jump: j, armL: j > 0 ? 'up' : 'down', armR: j > 0 ? 'raise' : 'hold', happy: true };
    }
    case 'skill': {
      const i = Math.min(frame, 15);
      return { ...base, armR: i > 3 && i < 13 ? 'raise' : 'hold', happy: i > 8, flash: i >= 9 && i <= 11 && i % 2 === 1 };
    }
    case 'evolve': {
      const i = Math.min(frame, 11);
      return { ...base, flash: i % 2 === 1 && i < 10, happy: i >= 10 };
    }
  }
}

export interface SpriteOptions {
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  gender?: RpgGender;
  skinTone?: number;
  hairColor?: number;
  outfit?: HeroAppearance['outfit'];
  pose?: HeroPose;
  /** Quadro da animação (partículas piscando, companheiro). Sem ele, tudo aparece aceso. */
  frame?: number;
  /** Faixa de idade da turma: define quanta definição o desenho tem */
  age?: ArtAge;
}

function poseKey(p: HeroPose) {
  return [p.bob, p.jump, p.leg, p.armL, p.armR, +p.blink, +p.happy, +p.flash].join(',');
}

/** Chave estável de um quadro (para cache de imagens). */
export function spriteKey(opts: SpriteOptions): string {
  return [opts.spec.id, opts.tier, opts.gender ?? 'MALE', opts.skinTone ?? '', opts.hairColor ?? '', JSON.stringify(opts.outfit ?? ''),
    poseKey(opts.pose ?? NEUTRAL_POSE), opts.frame ?? '', opts.age ?? ''].join('|');
}
