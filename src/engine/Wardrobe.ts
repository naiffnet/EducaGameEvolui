import type { HeroAppearance, OutfitSlot } from '../types';
import type { Headgear, HeldItem, HeroPalette, SpriteSpec } from './HeroCatalog';

/** Guarda-roupa: como cada item da loja muda o desenho do herói. Não muda XP, atributo nem nota. */
interface Dress {
  slot: OutfitSlot;
  headgear?: Headgear;
  item?: HeldItem;
  cape?: string;
  palette?: Partial<HeroPalette>;
}

export const DRESSES: Record<string, Dress> = {
  'wear-head-stars': { slot: 'head', headgear: 'pointedHat', palette: { primary: '#3b2f8f', accent: '#ffe066', fx: '#ffffff' } },
  'wear-head-crown': { slot: 'head', headgear: 'crown', palette: { metal: '#fcc419', accent: '#74c0fc', fx: '#74c0fc' } },
  'wear-head-leaves': { slot: 'head', headgear: 'leafCrown', palette: { primary: '#2b8a3e', accent: '#ffd43b', fx: '#69db7c' } },
  'wear-head-goggles': { slot: 'head', headgear: 'goggles', palette: { metal: '#d4a017', fx: '#66d9e8' } },
  'wear-cape-ruby': { slot: 'cape', cape: '#c92a2a' },
  'wear-cape-forest': { slot: 'cape', cape: '#2b8a3e' },
  'wear-cape-dawn': { slot: 'cape', cape: '#9c36b5' },
  'wear-hand-sword': { slot: 'hand', item: 'lightSword', palette: { metal: '#fcc419', fx: '#99e9f2' } },
  'wear-hand-staff': { slot: 'hand', item: 'staffGem', palette: { metal: '#dee2e6', fx: '#b197fc' } },
  'wear-hand-spyglass': { slot: 'hand', item: 'spyglass' },
  'wear-hand-banner': { slot: 'hand', item: 'banner', palette: { primary: '#1971c2', accent: '#ffd43b' } },
  'wear-colors-sky': { slot: 'colors', palette: { primary: '#1c7ed6', secondary: '#0b3d75', accent: '#ffe066' } },
  'wear-colors-sunset': { slot: 'colors', palette: { primary: '#e8590c', secondary: '#862e9c', accent: '#ffd8a8' } },
};

/** O herói com os itens que está usando. Sem nenhum, devolve o mesmo herói */
export function dressSpec(spec: SpriteSpec, outfit: HeroAppearance['outfit']): SpriteSpec {
  const worn = (slot: OutfitSlot) => {
    const dress = DRESSES[outfit?.[slot] ?? ''];
    return dress?.slot === slot ? dress : undefined;
  };
  const head = worn('head'), cape = worn('cape'), hand = worn('hand'), colors = worn('colors');
  if (!head && !cape && !hand && !colors) return spec;
  const palette = { ...spec.palette, ...colors?.palette };
  return {
    ...spec,
    palette,
    look: {
      ...spec.look,
      ...(head && { headgear: head.headgear!, headPalette: { ...palette, ...head.palette } }),
      ...(cape && { capeColor: cape.cape, capeFromTier: 1 }),
      ...(hand && { item: hand.item!, itemPalette: { ...palette, ...hand.palette } }),
    },
  };
}
