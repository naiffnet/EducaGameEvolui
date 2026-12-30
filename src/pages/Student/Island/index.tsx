import { useMemo, useState } from 'react';
import { List, Map as MapIcon, Palmtree } from 'lucide-react';
import type { TabId } from '../../../config/tabs';
import { canOpenTab } from '../../../config/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Subject, User } from '../../../types';
import { ISLAND_YEARS, islandImage, islandOf, missionsOfPlace } from '../../../engine/Islands';
import { getMissionBoard } from '../../../engine/MissionEngine';
import { buildSubjectProgress, getSchoolYearInfo, parseSchoolYear, SUBJECTS } from '../../../engine/SkillMasteryEngine';
import { EmptyState } from '../../../components/ui/EmptyState';
import { StudentGate } from '../StudentGate';
import { Place } from './Place';
import '../../../styles/island.css';

/** Ilha do ano: o aluno entra, escolhe o lugar de uma matéria e explora os objetos dela */
export function IslandScreen({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { currentUser } = useAuth();
  return <StudentGate>{currentUser && <IslandContent user={currentUser} onNavigate={onNavigate} />}</StudentGate>;
}

function IslandContent({ user, onNavigate }: { user: User; onNavigate: (tab: TabId) => void }) {
  const { config } = useSystem();
  const [open, setOpen] = useState<Subject | null>(null);
  const [asList, setAsList] = useState(false);
  const year = parseSchoolYear(user.schoolClass);
  const island = islandOf(year);

  const data = useMemo(() => {
    const opens = (tab: TabId) => canOpenTab(user, config.enabledModules, tab);
    const skills = db.getSubjectSkills();
    return {
      skills,
      progress: year && opens('subject-skills') ? buildSubjectProgress(skills, db.getSkillAssessments(), user.id, year) : [],
      board: opens('mission-board') ? getMissionBoard(db.getMissions(), db.getSubmissionsForStudent(user.id), user) : [],
    };
  }, [user, config.enabledModules, year]);

  if (!island) {
    return (
      <div className="island">
        <h1 className="sr-only">Ilha do Reino</h1>
        <EmptyState className="card" icon={<Palmtree size={36} />} title="Esta ilha ainda está sendo construída">
          Ilhas já abertas: {new Intl.ListFormat('pt-BR').format(ISLAND_YEARS.map(y => getSchoolYearInfo(y).label))}. Suas missões e habilidades continuam no menu.
        </EmptyState>
      </div>
    );
  }

  const place = island.places.find(p => p.subject === open);
  const missionsAt = (subject: Subject) => missionsOfPlace(data.board, data.skills, subject);
  if (place) {
    return (
      <Place
        island={island} place={place} missions={missionsAt(place.subject)}
        progress={data.progress.find(p => p.subject === place.subject)}
        onBack={() => setOpen(null)} onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="island stack gap-16">
      <div className="row wrap gap-12 justify-between">
        <div>
          <h1 className="row gap-8 fs-20 text-main mt-0 mb-4"><Palmtree size={22} className="text-brand" /> {island.name}</h1>
          <p className="fs-lg text-soft m-0">{getSchoolYearInfo(island.year).label} · Escolha um lugar para entrar.</p>
        </div>
        <button type="button" className="btn btn-secondary btn-sm inline-row gap-6" onClick={() => setAsList(v => !v)}>
          {asList ? <><MapIcon size={16} /> Ver o mapa</> : <><List size={16} /> Ver em lista</>}
        </button>
      </div>
      {!asList && (
        <div className="island-scene">
          <img src={islandImage(island)} alt="" width={1024} height={800} />
          {island.places.map(p => {
            const waiting = missionsAt(p.subject).length;
            return (
              <button
                key={p.subject} type="button" className="island-pin" style={{ left: `${p.x}%`, top: `${p.y}%` }} onClick={() => setOpen(p.subject)}
                aria-label={`${p.name}, ${SUBJECTS[p.subject].label}${waiting ? `, ${waiting} ${waiting === 1 ? 'missão' : 'missões'}` : ''}`}
              >
                <span className="island-pin-icon" aria-hidden="true">{SUBJECTS[p.subject].emoji}{waiting > 0 && <span className="island-pin-count">{waiting}</span>}</span>
                <span className="island-pin-label" aria-hidden="true">{p.name}</span>
              </button>
            );
          })}
        </div>
      )}
      <ul className={asList ? 'island-list' : 'island-list island-list-mobile'}>
        {island.places.map(p => (
          <li key={p.subject}>
            <button type="button" className="adventure-link" onClick={() => setOpen(p.subject)}>
              <span aria-hidden="true" style={{ fontSize: 24 }}>{SUBJECTS[p.subject].emoji}</span>
              <span className="min-w-0 flex-1">
                <span className="block fs-lg bold text-main">{p.name}</span>
                <span className="block fs-sm text-soft">{SUBJECTS[p.subject].label}{missionsAt(p.subject).length > 0 && ' · tem missão'}</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
