import type { BodyStyle } from '../HeroCatalog';

/** Corte da roupa: o que diferencia um herói do outro quando os dois usam o mesmo tipo de roupa */
export interface Cut {
  /** Comprimento abaixo do quadril, em alturas de cabeça */
  length: number;
  /** Aberta na frente, mostrando a camisa */
  open?: boolean;
  sleeve: 'long' | 'short' | 'rolled' | 'puff' | 'plate';
  sleeveColor: 'main' | 'second' | 'white' | 'metal';
  neck: 'v' | 'shirt' | 'high' | 'ruff' | 'scarf' | 'wrap' | 'fur';
  front: 'plain' | 'buttons' | 'laces' | 'slashes' | 'jersey' | 'wrap' | 'band' | 'tabard' | 'apron' | 'vest';
  belt?: 'belt' | 'sash';
  legs: 'pants' | 'shorts';
  legColor: 'second' | 'dark' | 'main' | 'white';
  shoes: 'boots' | 'sneakers' | 'sandals' | 'greaves';
}

const BY_BODY: Record<Exclude<BodyStyle, 'robe'>, Cut> = {
  armor: { length: 0.35, sleeve: 'plate', sleeveColor: 'metal', neck: 'high', front: 'tabard', belt: 'belt', legs: 'pants', legColor: 'dark', shoes: 'greaves' },
  leather: { length: 1.5, open: true, sleeve: 'long', sleeveColor: 'main', neck: 'shirt', front: 'plain', belt: 'belt', legs: 'pants', legColor: 'dark', shoes: 'boots' },
  tunic: { length: 0.6, sleeve: 'rolled', sleeveColor: 'main', neck: 'v', front: 'plain', belt: 'belt', legs: 'pants', legColor: 'second', shoes: 'boots' },
  doublet: { length: 0.32, sleeve: 'puff', sleeveColor: 'second', neck: 'ruff', front: 'slashes', belt: 'belt', legs: 'pants', legColor: 'second', shoes: 'boots' },
  apron: { length: 0.2, sleeve: 'rolled', sleeveColor: 'white', neck: 'shirt', front: 'apron', belt: 'belt', legs: 'pants', legColor: 'dark', shoes: 'boots' },
};

/** Só o que muda em relação ao corte do tipo de roupa */
const BY_HERO: Record<string, Partial<Cut>> = {
  SOBERANO: { length: 2.35, sleeve: 'long', neck: 'fur', front: 'band' },
  ACROBATA: { length: 0.22, open: false, sleeve: 'short', neck: 'wrap', front: 'wrap', belt: 'sash', legColor: 'second' },
  ATLETA: { length: 0.18, sleeve: 'short', front: 'jersey', belt: undefined, legs: 'shorts', shoes: 'sneakers' },
  CAMPEAO: { neck: 'high', front: 'buttons', belt: 'sash', legColor: 'white' },
  AVENTUREIRO: { neck: 'scarf', front: 'laces' },
  GUARDA_FLORESTAL: { length: 0.75, open: false, front: 'laces', neck: 'v' },
  GUARDIAO_ANIMAIS: { length: 0.3, open: false, sleeve: 'rolled', sleeveColor: 'white', neck: 'scarf', front: 'vest' },
  ILUSIONISTA: { front: 'buttons', length: 0.5, legColor: 'dark' },
  POETA: { length: 1.1, sleeve: 'long', sleeveColor: 'main', neck: 'ruff', front: 'buttons', legColor: 'dark' },
  MONGE: { length: 1.75, sleeve: 'rolled', neck: 'wrap', front: 'wrap', belt: 'sash', shoes: 'sandals' },
  ARQUITETO: { length: 0.28, sleeve: 'long', sleeveColor: 'white', neck: 'shirt', front: 'vest', legColor: 'dark' },
  MASTER_LINGUAS: { length: 1.2, sleeve: 'long', sleeveColor: 'main', neck: 'scarf', front: 'buttons', legColor: 'dark' },
  MASTER_ARTES: { length: 0.8, sleeve: 'puff', neck: 'scarf', front: 'slashes', legColor: 'dark' },
  MASTER_MOVIMENTO: { length: 0.18, sleeve: 'short', front: 'jersey', belt: undefined, legColor: 'dark', shoes: 'sneakers' },
};

export const cutOf = (id: string, body: Exclude<BodyStyle, 'robe'>): Cut => ({ ...BY_BODY[body], ...BY_HERO[id] });
