import { useMemo, useState } from 'react';
import { Edit3, Map as MapIcon, Plus, Trash2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Season } from '../../../types';
import { seasonEnd } from '../../../engine/Seasons';
import { SUBJECTS } from '../../../engine/SkillMasteryEngine';
import { formatDate } from '../../../lib/dates';
import { EmptyState } from '../../../components/ui/EmptyState';
import { SeasonForm } from './SeasonForm';

/** Temporadas: o professor conta uma história de 6 a 8 semanas ligada à matéria */
export function SeasonEditor() {
  const { currentUser, allUsers } = useAuth();
  const { addLog } = useSystem();
  const [seasons, setSeasons] = useState(() => db.getSeasons());
  const [editing, setEditing] = useState<Season | 'new' | null>(null);
  const classes = useMemo(() => [...new Set(allUsers.filter(u => u.role === 'STUDENT' && u.schoolClass).map(u => u.schoolClass!))].sort(), [allUsers]);

  if (!currentUser || (currentUser.role !== 'INSTRUCTOR' && currentUser.role !== 'ADMIN')) {
    return <EmptyState icon={<MapIcon size={36} />}>Acesso restrito a professores e administradores.</EmptyState>;
  }

  const save = (season: Season) => {
    db.saveSeason(season);
    addLog('Temporada', `"${season.title}" salva para ${season.schoolClass}.`);
    setSeasons(db.getSeasons());
    setEditing(null);
  };
  const remove = (season: Season) => {
    if (!window.confirm(`Excluir a temporada "${season.title}"? As missões ligadas a ela continuam.`)) return;
    db.deleteSeason(season.id);
    setSeasons(db.getSeasons());
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'left' }}>
      <div className="flex justify-between items-start wrap gap-12 mb-16">
        <div>
          <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><MapIcon size={24} className="text-brand" /> Temporadas</h1>
          <p className="fs-lg text-soft m-0">Uma história de 6 a 8 semanas ligada à matéria. Os capítulos abrem pelo calendário, para a turma toda. Leia cada um em voz alta na aula: quem não tem celular acompanha junto.</p>
        </div>
        <button type="button" className="btn btn-primary row gap-6" onClick={() => setEditing('new')}><Plus size={16} /> Nova temporada</button>
      </div>

      {editing && <SeasonForm key={editing === 'new' ? 'new' : editing.id} season={editing === 'new' ? undefined : editing} classes={classes} author={currentUser} onSave={save} onCancel={() => setEditing(null)} />}

      {seasons.length === 0 && <EmptyState className="card" icon={<MapIcon size={36} />} title="Nenhuma temporada ainda">Crie a primeira: o app sugere cinco capítulos para você adaptar.</EmptyState>}
      <ul className="stack gap-12 p-0 m-0" style={{ listStyle: 'none' }}>
        {seasons.map(s => (
          <li key={s.id} className="card p-16 flex justify-between items-start gap-12">
            <div className="min-w-0">
              <span className="fs-xs bold text-soft">{SUBJECTS[s.subject].emoji} {SUBJECTS[s.subject].label} · {s.schoolClass}</span>
              <strong className="block fs-15 text-main mt-4">{s.title}</strong>
              <span className="block fs-13 text-soft mt-4">De {formatDate(s.startsOn)} a {formatDate(seasonEnd(s))} · {s.chapters.length} capítulos</span>
            </div>
            {(currentUser.role === 'ADMIN' || s.authorId === currentUser.id) && (
              <div className="flex gap-6 no-shrink">
                <button type="button" className="btn btn-secondary btn-sm" aria-label={`Editar ${s.title}`} onClick={() => setEditing(s)}><Edit3 size={14} /></button>
                <button type="button" className="btn btn-danger btn-sm" aria-label={`Excluir ${s.title}`} onClick={() => remove(s)}><Trash2 size={14} /></button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
