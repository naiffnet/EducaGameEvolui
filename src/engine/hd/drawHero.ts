import type { Headgear, HeldItem } from '../HeroCatalog';
import { drawArm, drawCoatBack, drawLegs, drawNeckline, drawTorso } from './clothes';
import { drawBackpack, drawCompanion, drawStraps } from './companions';
import { cutOf } from './cuts';
import { drawHalo, drawParticles, drawWings } from './effects';
import { drawHeadgear } from './headgear';
import { drawFrontItem, drawHeldItem, drawLeftItem } from './heldItems';
import { drawFace, drawHairTop, drawLongLocks, type FaceSpec } from './heroFace';
import { rampOf, type HdImage } from './PixelForge';
import { AGE_ART, buildRig, STEP, type HdHeroOptions, type Rig } from './rig';
import { drawBrooch, drawCape, drawCollar, drawMantle, drawNeck, drawRobe, drawRobeArm, drawRobeBoots } from './robe';

/** Cobrem o alto da cabeça: o cabelo de cima não aparece */
const COVERS_HAIR: Headgear[] = ['pointedHat', 'hood', 'helm', 'crestedHelm', 'tricorn', 'featheredHat', 'jesterHat'];
const NO_HALO: Headgear[] = ['pointedHat', 'crestedHelm', 'crown', 'featheredHat', 'jesterHat', 'tricorn'];

/** Monta o herói em camadas, de trás para a frente */
export function drawHero(options: HdHeroOptions): HdImage {
  const rig = buildRig(options), { P, age, tier, female, spec, palette, X, T, hh, pose, c, left, right } = rig, { look } = spec;
  const pack = look.backpack && tier >= 3, halo = look.haloAtTier4 && tier === 4 && !NO_HALO.includes(look.headgear);

  if (look.wingsAtTier4 && tier === 4) drawWings(rig);
  if (rig.hasCape) drawCape(rig);
  if (pack) drawBackpack(rig);
  const cut = look.body === 'robe' ? null : cutOf(spec.id, look.body);
  if (cut) {
    drawCoatBack(rig, cut); drawLegs(rig, cut); drawArm(rig, cut, left); drawTorso(rig, cut); drawNeck(rig);
    if (rig.hasCape && cut.neck !== 'fur') drawMantle(rig);
    drawNeckline(rig, cut);
    if (rig.hasCape && cut.neck !== 'scarf' && cut.neck !== 'shirt') drawBrooch(rig);
  } else {
    drawRobeBoots(rig); drawRobeArm(rig, left); drawRobe(rig); drawNeck(rig);
    if (rig.hasCape) drawMantle(rig);
    drawCollar(rig);
    if (rig.hasCape) drawBrooch(rig);
  }
  if (pack) drawStraps(rig);
  drawFrontItem(rig);
  drawLeftItem(rig);
  const light = drawRightItem(rig);
  if (cut) drawArm(rig, cut, right); else drawRobeArm(rig, right);

  const A = AGE_ART[age], cy = T + hh * 0.5, hood = look.headgear === 'hood', covered = COVERS_HAIR.includes(look.headgear);
  const face: FaceSpec = { age, x: X, cy, hh, face: A.face, jaw: A.jaw * (female ? 0.9 : 1), shade: A.shade, skin: c.skin, hair: c.hair, female, tucked: hood, blink: pose.blink, happy: pose.happy, brim: covered };
  drawFace(P, face);
  if (!covered) drawHairTop(P, face);
  if (halo) drawHalo(rig, rampOf('#ffe066', 'glow'));
  drawHeadgear(P, look.headgear, look.headPalette ?? palette, { age, tier, x: X, cy, hh });
  if (hood && female) drawLongLocks(P, face);
  if (tier >= look.companionFromTier) drawCompanion(rig, look.companion);
  drawParticles(rig);
  return P.finish({ light, aura: tier === 4 ? c.glow[3] : undefined, flash: pose.flash });
}

/** Quanto o objeto passa do alto da cabeça, em alturas de cabeça */
const above: Partial<Record<HeldItem, number>> = { banner: 0.72, staffBranch: 0.88 };

function drawRightItem({ P, spec: { look, palette }, right: { x, y, way }, age, tier, hh, T, G, pose }: Rig) {
  // Erguido no pulo, o objeto sobe só até onde cabe no quadro
  const lift = way === 'raise' ? Math.max(0, Math.min(hh * 0.65, T - hh * (above[look.item] ?? 0.55) - pose.jump * STEP + 8)) : 0;
  return drawHeldItem(P, look.item, look.itemPalette ?? palette, { age, tier, x, y, hh, top: T - lift, floor: G - 2 - lift });
}
