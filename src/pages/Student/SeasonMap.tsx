import { useMemo } from 'react';
import { Check, Lock, Map as MapIcon } from 'lucide-react';
import type { TabId } from '../../config/tabs';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../db/database';
import type { User } from '../../types';
import { buildSeasonMap, seasonEnd, seasonOf } from '../../engine/Seasons';
import { SUBJECTS } from '../../engine/SkillMasteryEngine';
import { formatDate } from '../../lib/dates';
import { ReadAloud } from '../../components/ReadAloud';
import { EmptyState } from '../../components/ui/EmptyState';
import { StudentGate } from './StudentGate';

const SHORT: Intl.DateTimeFormatOptions = { day: '2-digit', month: '2-digit' };

/** Mapa da temporada: a história da turma, capítulo por capítulo */
export function SeasonMap({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { currentUser } = useAuth();
  return <StudentGate>{currentUser && <MapContent user={currentUser} onOpenMissions={() => onNavigate('mission-board')} />}</StudentGate>;
}

function MapContent({ user, onOpenMissions }: { user: User; onOpenMissions: () => void }) {
  const season = useMemo(() => seasonOf(user.schoolClass, db.getSeasons()), [user]);
  const map = useMemo(() => season && buildSeasonMap(season, user.id, db.getSubmissionsForStudent(user.id)), [season, user]);
  const missions = useMemo(() => new Map(db.getMissions().map(m => [m.id, m.title])), []);
  if (!season || !map) {
    return <div className="adventure"><h1 className="sr-only">Mapa da Temporada</h1><EmptyState className="card" icon={<MapIcon size={36} />} title="Nenhuma temporada agora">Quando seu professor abrir uma história para a turma, o mapa aparece aqui.</EmptyState></div>;
  }
  return (
    <div className="adventure stack gap-16">
      <div>
        <h1 className="row gap-8 fs-20 text-main mt-0 mb-4"><MapIcon size={22} className="text-brand" /> {season.title}</h1>
        <p className="fs-lg text-soft m-0">
          {SUBJECTS[season.subject].emoji} {SUBJECTS[season.subject].label} · {map.finished ? 'Temporada encerrada. O mapa continua aberto.' : `até ${formatDate(seasonEnd(season), SHORT)}`}
        </p>
      </div>
      <ol className="season-map">
        {map.stops.map(({ chapter, status, opensOn }, i) => (
          <li key={chapter.id} className={`season-stop ${status}`} aria-current={i === map.current && !map.finished ? 'step' : undefined}>
            <span className="season-mark" aria-hidden="true">{status === 'done' ? <Check size={20} /> : status === 'coming' ? <Lock size={18} /> : i + 1}</span>
            <div className="evolution-card p-16 min-w-0">
              <span className="fs-xs bold text-soft">
                Capítulo {i + 1}{status === 'coming' ? ` · abre em ${formatDate(opensOn, SHORT)}` : status === 'done' ? ' · concluído' : i === map.current && !map.finished ? ' · a turma está aqui' : ''}
              </span>
              <h2 className="fs-16 text-main mt-4 mb-0">{chapter.title}</h2>
              {status !== 'coming' && <><p className="fs-lg text-soft mt-6 mb-10">{chapter.story}</p><ReadAloud text={`${chapter.title}. ${chapter.story}`} /></>}
              {status === 'open' && chapter.missionId && missions.has(chapter.missionId) && (
                <button type="button" className="btn btn-primary mt-12" onClick={onOpenMissions}>Ver missão: {missions.get(chapter.missionId)}</button>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
