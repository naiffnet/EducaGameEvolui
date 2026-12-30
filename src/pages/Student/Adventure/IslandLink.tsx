import { islandImage, islandOf } from '../../../engine/Islands';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import type { User } from '../../../types';

/** Entrada da ilha do ano do aluno; some se a ilha desse ano ainda não existe */
export function IslandLink({ user, onOpen }: { user: User; onOpen: () => void }) {
  const island = islandOf(parseSchoolYear(user.schoolClass));
  if (!island) return null;
  return (
    <button type="button" className="adventure-link" onClick={onOpen}>
      <img src={islandImage(island)} alt="" width={96} height={75} loading="lazy" className="no-shrink" style={{ borderRadius: 'var(--radius-sm)' }} />
      <span className="min-w-0 flex-1">
        <span className="block fs-xs bold text-soft">Um lugar para cada matéria</span>
        <span className="block fs-lg bold text-main">Entrar na {island.name}</span>
      </span>
    </button>
  );
}
