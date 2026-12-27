import type { ArtAge } from '../ArtAge';
import { HAIR_COLORS, SKIN_TONES, type HeldItem, type HeroPalette, type SpriteSpec } from '../HeroCatalog';
import type { HeroPose } from '../HeroAnimation';
import { PixelForge, rampOf, type Definition, type Ramp } from './PixelForge';

/** Definição e proporção do corpo em cada faixa de idade da turma */
export const AGE_ART: Record<ArtAge, Definition & { heads: number; tall: number; shoulder: number; face: number; jaw: number; shade: number }> = {
  1: { scale: 0.25, tones: 4, dither: 0, line: 0.1, rim: false, heads: 5.2, tall: 214, shoulder: 0.74, face: 0.43, jaw: 0.33, shade: 0.7 },
  2: { scale: 0.4, tones: 5, dither: 0, line: 0.08, rim: true, heads: 5.9, tall: 232, shoulder: 0.84, face: 0.41, jaw: 0.29, shade: 0.55 },
  3: { scale: 0.75, tones: 7, dither: 0.55, line: 0.05, rim: true, heads: 6.7, tall: 246, shoulder: 0.95, face: 0.4, jaw: 0.26, shade: 0.35 },
  4: { scale: 1.5, tones: 11, dither: 0.7, line: 0.04, rim: true, heads: 7.4, tall: 254, shoulder: 1.04, face: 0.39, jaw: 0.25, shade: 0.12 },
};

export interface HdHeroOptions {
  spec: SpriteSpec;
  tier: 1 | 2 | 3 | 4;
  female: boolean;
  skinTone: number;
  hairColor: number;
  pose: HeroPose;
  /** Quadro da animação: as partículas piscam. Sem ele, todas aparecem acesas */
  frame?: number;
  age: ArtAge;
}

/** Unidade do balanço e do pulo das poses, em medida lógica */
export const STEP = 340 / 76;

export interface Hand {
  x: number;
  y: number;
  /** Lado: -1 esquerda da imagem, 1 direita */
  d: -1 | 1;
  /** Como o braço chega até a mão */
  way: 'down' | 'up' | 'carry' | 'hold' | 'raise';
}

/** Medidas do corpo, cores e mãos: o que todas as peças de roupa usam para se encaixar */
export interface Rig {
  P: PixelForge;
  age: ArtAge;
  tier: 1 | 2 | 3 | 4;
  female: boolean;
  /** Definição alta: cabem dobras, costuras e brilhos */
  fine: boolean;
  spec: SpriteSpec;
  palette: HeroPalette;
  pose: HeroPose;
  frame?: number;
  /** Centro, chão e altura da cabeça (a unidade das medidas) */
  X: number; G: number; hh: number;
  /** Alturas: topo da cabeça, queixo, ombros, cintura e quadril */
  T: number; chin: number; S: number; waist: number; hip: number;
  /** Meia largura dos ombros e passada */
  sw: number; step: number;
  left: Hand; right: Hand;
  hasCape: boolean;
  c: Record<'main' | 'second' | 'accent' | 'metal' | 'fx' | 'glow' | 'cape' | 'skin' | 'hair' | 'leather' | 'wood' | 'white' | 'dark', Ramp>;
}

/** Objetos levados na mão direita. Os outros ficam na esquerda ou presos ao corpo */
const RIGHT_HAND: HeldItem[] = ['staffGem', 'staffBranch', 'flask', 'hammer', 'wrench', 'scepter', 'wand', 'magnifier', 'spyglass', 'trophy', 'ball', 'banner', 'lantern', 'lightSword', 'lute'];

export function buildRig({ spec, tier, female, skinTone, hairColor, pose, frame, age }: HdHeroOptions): Rig {
  const A = AGE_ART[age], { palette: p, look } = spec;
  const G = 306, X = 108, hh = A.tall / A.heads, bob = pose.bob * 1.8, T = G - A.tall + bob, chin = T + hh, S = chin + hh * 0.4;
  const hip = G - A.tall * 0.475, sw = hh * A.shoulder * (female ? 0.92 : 1), waist = hip - hh * 0.55;

  const side = (d: -1 | 1, up: boolean, swing: number, carries: boolean): Hand => {
    if (up) return { d, way: 'up', x: X + d * (sw + hh * 0.62), y: T + hh * 0.42 };
    if (carries) return { d, way: 'carry', x: X + d * (sw + hh * (0.34 - swing * 0.3)), y: waist + hh * 0.12 };
    return { d, way: 'down', x: X + d * (sw + hh * (0.3 - swing)), y: hip + hh * 0.34 - Math.abs(swing) * hh * 0.4 };
  };
  const swing = pose.armL === 'fwd' ? 0.3 : pose.armL === 'back' ? -0.24 : 0;
  const raised = pose.armR === 'raise' || pose.armR === 'up';
  const carries = look.offhand === 'shield' || look.item === 'tome' || look.item === 'scroll' || (look.item === 'flask' && tier >= 2);
  return {
    P: new PixelForge(A, pose.jump * STEP), age, tier, female, fine: age >= 3, spec, palette: p, pose, frame,
    X, G, hh, T, chin, S, waist, hip, sw, step: pose.leg * hh,
    left: side(-1, pose.armL === 'up', swing, carries),
    right: RIGHT_HAND.includes(look.item)
      ? { d: 1, way: raised ? 'raise' : 'hold', x: X + hh * A.shoulder + hh * 1.02, y: S + hh * (raised ? 0.3 : 0.95) }
      : side(1, raised, swing ? -swing * 0.8 : 0, false),
    hasCape: look.capeFromTier > 0 && tier >= look.capeFromTier,
    c: {
      main: rampOf(p.primary), second: rampOf(p.secondary), accent: rampOf(p.accent, 'metal'), metal: rampOf(p.metal, 'metal'), fx: rampOf(p.fx), glow: rampOf(p.fx, 'glow'),
      cape: rampOf(look.capeColor ?? (look.body === 'armor' ? p.primary : p.secondary)),
      skin: rampOf(SKIN_TONES[skinTone] ?? SKIN_TONES[1]), hair: rampOf(HAIR_COLORS[hairColor] ?? HAIR_COLORS[1]),
      leather: rampOf('#6b3d26'), wood: rampOf('#7d4a2a'), white: rampOf('#eef0f4'), dark: rampOf('#3a3d4d'),
    },
  };
}
