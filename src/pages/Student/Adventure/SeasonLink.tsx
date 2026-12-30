import { useMemo } from 'react';
import type { User } from '../../../types';
import { db } from '../../../db/database';
import { ItemImage } from '../../../components/HeroFigure';
import { SEASON_IMAGE } from '../../../engine/SymbolArt';
import { buildSeasonMap, seasonOf } from '../../../engine/Seasons';

/** Temporada da turma em uma linha: o capítulo em que ela está */
export function SeasonLink({ user, onOpen }: { user: User; onOpen: () => void }) {
  const season = useMemo(() => seasonOf(user.schoolClass, db.getSeasons()), [user]);
  if (!season) return null;
  const { stops, current, finished } = buildSeasonMap(season, user.id, []);
  if (finished) return null;
  return (
    <button type="button" className="adventure-link" onClick={onOpen}>
      <span className="no-shrink"><ItemImage id={SEASON_IMAGE} size={56} /></span>
      <span className="min-w-0 flex-1">
        <span className="block fs-xs bold text-soft">Capítulo {current + 1} de {stops.length}: {stops[current].chapter.title}</span>
        <span className="block fs-lg bold text-main">{season.title}</span>
      </span>
    </button>
  );
}
