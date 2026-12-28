import type { User } from '../types';
import { masterOrderOf } from '../engine/MasterCatalog';
import { FigureBust, HeroFigure } from './HeroFigure';

/** Retrato do professor como Mestre do Reino: rosto quando pequeno, figura inteira quando grande. Sem figura escolhida, a inicial do nome */
export function MasterPortrait({ user, size = 48 }: { user: Pick<User, 'name' | 'masterAvatar'>; size?: number }) {
  const order = masterOrderOf(user.masterAvatar);
  if (!order || !user.masterAvatar) {
    const initial = user.name.replace(/^(Prof|Profa|Professor|Professora)\.?\s+/i, '')[0];
    return <span aria-hidden="true" className="master-initial" style={{ width: size, height: size, fontSize: size * 0.42 }}>{initial}</span>;
  }
  const { gender, appearance } = user.masterAvatar;
  const Portrait = size < 100 ? FigureBust : HeroFigure;
  return <Portrait spec={order} gender={gender} appearance={appearance} size={size} ariaLabel={`${user.name}, ${order.name[gender]}`} />;
}
