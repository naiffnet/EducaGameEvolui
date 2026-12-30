import { useMemo, useState } from 'react';
import { Plus, Shield, Shuffle, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { Guild } from '../../types';
import { GUILD_EMBLEMS, GUILD_MAX, GUILD_MIN, drawGroups, guildOf, guildRole, moveMember, nextGuildIdentity, withoutGuild } from '../../engine/Guilds';
import { studentsOfClass } from '../../engine/LearningMilestones';
import { newId } from '../../lib/ids';
import { SymbolImage } from '../../components/HeroFigure';
import { EmptyState } from '../../components/ui/EmptyState';

const STAFF = ['INSTRUCTOR', 'ADMIN'];

/** Guildas da turma: o professor forma os grupos; os papéis rodam sozinhos a cada semana */
export function GuildEditor() {
  const { currentUser, allUsers } = useAuth();
  const { addLog } = useSystem();
  const [guilds, setGuilds] = useState(() => db.getGuilds());
  const classes = useMemo(() => [...new Set(allUsers.filter(u => u.role === 'STUDENT' && u.schoolClass).map(u => u.schoolClass!))].sort(), [allUsers]);
  const [schoolClass, setSchoolClass] = useState(classes[0] ?? '');
  const students = studentsOfClass(allUsers, schoolClass).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const mine = guilds.filter(g => g.schoolClass === schoolClass);
  const free = withoutGuild(students, mine);

  if (!currentUser || !STAFF.includes(currentUser.role)) {
    return <EmptyState icon={<Shield size={36} />}>Acesso restrito a professores e administradores.</EmptyState>;
  }

  const save = (changed: Guild[]) => { db.saveGuilds(changed); setGuilds(db.getGuilds()); };
  const build = (memberIds: string[], offset: number): Guild =>
    ({ id: newId('guild'), ...nextGuildIdentity(mine.map(g => g.name), offset), schoolClass, memberIds, createdAt: new Date().toISOString() });
  const draw = () => {
    save(drawGroups(free.map(s => s.id)).map(build));
    addLog('Guildas', `Grupos sorteados na turma ${schoolClass}.`);
  };
  const remove = (guild: Guild) => {
    if (!window.confirm(`Desfazer a guilda "${guild.name}"? As missões já entregues continuam valendo.`)) return;
    db.deleteGuild(guild.id);
    setGuilds(db.getGuilds());
  };

  return (
    <div className="stack gap-16" style={{ maxWidth: 860, margin: '0 auto', textAlign: 'left' }}>
      <div>
        <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><Shield size={24} className="text-brand" /> Guildas</h1>
        <p className="fs-lg text-soft m-0">Grupos de {GUILD_MIN} a {GUILD_MAX} colegas para missões em comum. Os papéis mudam toda segunda-feira. As guildas não competem entre si.</p>
      </div>
      <div className="flex wrap items-end gap-12">
        <label className="field-label" style={{ marginBottom: 0 }}>Turma
          <select className="field-area" value={schoolClass} onChange={e => setSchoolClass(e.target.value)}>{classes.map(c => <option key={c}>{c}</option>)}</select>
        </label>
        <button type="button" className="btn btn-primary row gap-6" onClick={draw} disabled={free.length === 0}><Shuffle size={16} /> Sortear quem está sem guilda ({free.length})</button>
        <button type="button" className="btn btn-secondary row gap-6" onClick={() => save([build([], 0)])}><Plus size={16} /> Guilda vazia</button>
      </div>

      {mine.length > 0 && (
        <div className="grid gap-14" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))' }}>
          {mine.map(g => (
            <section key={g.id} className="card p-16" aria-label={g.name}>
              <div className="row gap-8 mb-10">
                <SymbolImage kind="guild" symbol={g.emblem} size={48} />
                <select className="field-area" style={{ width: 64 }} aria-label={`Emblema de ${g.name}`} value={g.emblem} onChange={e => save([{ ...g, emblem: e.target.value }])}>{GUILD_EMBLEMS.map(e => <option key={e}>{e}</option>)}</select>
                <input className="field-area bold" aria-label="Nome da guilda" defaultValue={g.name} maxLength={40} onBlur={e => e.target.value.trim() && e.target.value !== g.name && save([{ ...g, name: e.target.value.trim() }])} />
                <button type="button" className="btn btn-danger btn-sm" aria-label={`Desfazer ${g.name}`} onClick={() => remove(g)}><Trash2 size={14} /></button>
              </div>
              <ul className="stack gap-6 p-0 m-0 fs-lg" style={{ listStyle: 'none' }}>
                {g.memberIds.map(id => (
                  <li key={id} className="flex justify-between gap-8"><span className="text-main">{allUsers.find(u => u.id === id)?.name ?? 'Aluno removido'}</span><span className="text-soft">{guildRole(g.memberIds, id)?.emoji} {guildRole(g.memberIds, id)?.name}</span></li>
                ))}
              </ul>
              {(g.memberIds.length < GUILD_MIN || g.memberIds.length > GUILD_MAX) && <p className="fs-sm text-soft mt-8 mb-0">⚠️ {g.memberIds.length} {g.memberIds.length === 1 ? 'aluno' : 'alunos'}. O recomendado é de {GUILD_MIN} a {GUILD_MAX}.</p>}
            </section>
          ))}
        </div>
      )}

      <section className="card p-16" aria-labelledby="guild-students">
        <h2 id="guild-students" className="fs-16 text-main mt-0 mb-10">Alunos da turma</h2>
        {students.length === 0 && <p className="text-soft m-0">Nenhum aluno nesta turma.</p>}
        <ul className="stack gap-8 p-0 m-0" style={{ listStyle: 'none' }}>
          {students.map(s => (
            <li key={s.id} className="flex justify-between items-center wrap gap-8">
              <span className="fs-lg text-main">{s.name}</span>
              <select className="field-area" style={{ width: 200 }} aria-label={`Guilda de ${s.name}`} value={guildOf(s.id, mine)?.id ?? ''} onChange={e => save(moveMember(guilds, s.id, e.target.value || null))}>
                <option value="">Sem guilda</option>
                {mine.map(g => <option key={g.id} value={g.id}>{g.emblem} {g.name}</option>)}
              </select>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
