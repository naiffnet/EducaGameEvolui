import { useMemo, useState, type FormEvent } from 'react';
import { Eye, Printer, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { ObservationAspect } from '../../types';
import { OBSERVATION_ASPECTS, OBSERVATION_MAX_LENGTH, competencyOf } from '../../engine/MasterObservations';
import { studentsOfClass } from '../../engine/LearningMilestones';
import { newId } from '../../lib/ids';
import { EmptyState } from '../../components/ui/EmptyState';
import { PrintSheet } from '../../components/PrintSheet';
import { ObservationList } from '../../components/ObservationList';

const ASPECTS = Object.keys(OBSERVATION_ASPECTS) as ObservationAspect[];

/** Observação do Mestre: o professor registra o que viu em aula. Vale como devolutiva, não como nota */
export function MasterNotes() {
  const { currentUser, allUsers } = useAuth();
  const { addLog, config } = useSystem();
  const [printing, setPrinting] = useState(false);
  const classes = useMemo(() => [...new Set(allUsers.filter(u => u.role === 'STUDENT' && u.schoolClass).map(u => u.schoolClass!))].sort(), [allUsers]);
  const [schoolClass, setSchoolClass] = useState(classes[0] ?? '');
  const students = studentsOfClass(allUsers, schoolClass).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'));
  const [chosenId, setChosenId] = useState('');
  const student = students.find(s => s.id === chosenId) ?? students[0];
  const [aspect, setAspect] = useState<ObservationAspect>('COOPERATION');
  const [seen, setSeen] = useState('');
  const [nextStep, setNextStep] = useState('');
  const [, setSaved] = useState(0);

  if (!currentUser || (currentUser.role !== 'INSTRUCTOR' && currentUser.role !== 'ADMIN')) {
    return <EmptyState icon={<Eye size={36} />}>Acesso restrito a professores e administradores.</EmptyState>;
  }

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!student || !seen.trim()) return;
    db.addObservation({
      id: newId('obs'), studentId: student.id, aspect, seen: seen.trim(), nextStep: nextStep.trim() || undefined,
      authorId: currentUser.id, authorName: currentUser.name, createdAt: new Date().toISOString(),
    });
    addLog('Observação do Mestre', `${OBSERVATION_ASPECTS[aspect].label}: ${student.name}.`);
    setSeen('');
    setNextStep('');
    setSaved(n => n + 1);
  };
  const remove = (id: string) => {
    if (!window.confirm('Excluir esta observação? O aluno e a família deixam de vê-la.')) return;
    db.deleteObservation(id);
    setSaved(n => n + 1);
  };
  const observations = student ? db.getObservationsOf(student.id) : [];

  return (
    <div className="stack gap-16" style={{ maxWidth: 760, margin: '0 auto', textAlign: 'left' }}>
      <div>
        <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><Eye size={24} className="text-brand" /> Observação do Mestre</h1>
        <p className="fs-lg text-soft m-0">Conte um fato que você viu em aula e o próximo passo. O aluno e a família leem. Não vale nota, não dá XP e não forma um perfil do aluno.</p>
      </div>

      {!student ? <EmptyState className="card">Nenhum aluno com turma cadastrada.</EmptyState> : (
        <>
          <form onSubmit={save} className="card p-20 stack gap-14">
            <div className="flex wrap gap-12">
              <label className="field-label">Turma
                <select className="field-area" value={schoolClass} onChange={e => setSchoolClass(e.target.value)}>{classes.map(c => <option key={c}>{c}</option>)}</select>
              </label>
              <label className="field-label flex-1" style={{ minWidth: 200 }}>Aluno
                <select className="field-area" value={student.id} onChange={e => setChosenId(e.target.value)}>{students.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              </label>
            </div>
            <fieldset className="p-0" style={{ border: 'none', margin: 0 }}>
              <legend className="field-label p-0">O que apareceu</legend>
              <div className="flex wrap gap-8">
                {ASPECTS.map(a => (
                  <label key={a} className={`path-option${aspect === a ? ' chosen' : ''}`} style={{ minHeight: 44 }}>
                    <input type="radio" name="aspect" checked={aspect === a} onChange={() => setAspect(a)} /> {OBSERVATION_ASPECTS[a].emoji} {OBSERVATION_ASPECTS[a].label}
                  </label>
                ))}
              </div>
              <span className="block fs-12 text-soft mt-6">{competencyOf(aspect)}</span>
            </fieldset>
            <label className="field-label">O que você viu
              <textarea className="field-area" rows={2} maxLength={OBSERVATION_MAX_LENGTH} value={seen} onChange={e => setSeen(e.target.value)} placeholder={`Ex.: ${OBSERVATION_ASPECTS[aspect].example}`} required />
              <span className="fs-12 text-soft" style={{ fontWeight: 400 }}>Descreva a ação, não a pessoa. Não escreva sobre saúde ou vida familiar aqui.</span>
            </label>
            <label className="field-label">Próximo passo (opcional)
              <input className="field-area" maxLength={OBSERVATION_MAX_LENGTH} value={nextStep} onChange={e => setNextStep(e.target.value)} placeholder="Ex.: Experimentar coordenar a próxima missão da guilda." />
            </label>
            <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-end' }}>Registrar observação</button>
          </form>

          <section className="card p-16 flex justify-between items-center wrap gap-12" aria-label="Recado da semana">
            <span className="fs-lg text-soft flex-1" style={{ minWidth: 220 }}><strong className="block text-main">Recado da semana para as famílias</strong> O mesmo do Portal da Família, em papel, para quem não usa o app.</span>
            <button type="button" className="btn btn-secondary row gap-6" onClick={() => setPrinting(true)}><Printer size={16} /> Imprimir da turma {schoolClass}</button>
          </section>
          {printing && (
            <PrintSheet onDone={() => setPrinting(false)}>
              {students.map(s => {
                const note = db.getWeeklyNote(s, config.enabledModules);
                return (
                  <section key={s.id} className="print-note">
                    <strong>{config.schoolName} · Recado da semana · {s.name} · {s.schoolClass}</strong>
                    {note.lines.length === 0 ? <p>Nenhum registro novo nesta semana.</p> : <ul>{note.lines.map(l => <li key={l.text}>{l.text}</li>)}</ul>}
                    <p><strong>Para conversar em casa:</strong> {note.talk}</p>
                  </section>
                );
              })}
            </PrintSheet>
          )}

          <section className="card p-20" aria-labelledby="observations-title">
            <h2 id="observations-title" className="fs-16 text-main mt-0 mb-12">Observações de {student.name}</h2>
            {observations.length === 0 ? <p className="fs-lg text-soft m-0">Nenhuma observação ainda.</p> : (
              <ObservationList observations={observations} action={o => (currentUser.role === 'ADMIN' || o.authorId === currentUser.id) && (
                <button type="button" className="btn btn-secondary btn-xs" aria-label="Excluir observação" onClick={() => remove(o.id)}><Trash2 size={13} /></button>
              )} />
            )}
          </section>
        </>
      )}
    </div>
  );
}
