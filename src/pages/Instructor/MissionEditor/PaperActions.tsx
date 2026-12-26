import { useState } from 'react';
import { FileCheck, Printer } from 'lucide-react';
import type { Guild, Mission, User } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import { canSubmitMission, submitMission } from '../../../engine/MissionEngine';
import { FormModal } from '../../../components/ui/Modal';
import { PaperMission } from '../../../components/PaperMission';
import { PrintSheet } from '../../../components/PrintSheet';

/** Aventura para todos: imprimir a missão e registrar a entrega de quem fez no papel */
export function PaperActions({ mission, students, onSaved }: { mission: Mission; students: User[]; onSaved: () => void }) {
  const { config, addLog } = useSystem();
  const [open, setOpen] = useState<'print' | 'delivery' | null>(null);
  const [studentId, setStudentId] = useState('');
  const [note, setNote] = useState('');
  const submissions = db.getMissionSubmissions();
  const guilds: Guild[] = mission.guild ? db.getGuilds() : [];
  const guildOf = (id: string) => guilds.find(g => g.memberIds.includes(id));
  const waiting = students.filter(s =>
    (!mission.targetStudentIds || mission.targetStudentIds.includes(s.id)) && (!mission.guild || guildOf(s.id)) && canSubmitMission(mission.id, s.id, submissions));

  const register = () => {
    const student = waiting.find(s => s.id === studentId);
    if (!student) return;
    const sent = submitMission(mission, student.id, `Entrega em papel. ${note.trim()}`.trim(), undefined, guildOf(student.id)?.memberIds);
    // Mesmo nas missões que o aluno marca sozinho, quem registra é o professor: vai para a fila dele
    db.addMissionSubmission({ ...sent, status: 'PENDING' });
    addLog('Entrega em papel', `"${mission.title}": ${student.name}.`);
    setOpen(null);
    setStudentId('');
    setNote('');
    onSaved();
  };

  return (
    <>
      <button type="button" className="btn btn-secondary btn-sm row gap-4" onClick={() => setOpen('print')} title="Folha para fazer sem celular"><Printer size={13} /> Imprimir</button>
      <button type="button" className="btn btn-secondary btn-sm row gap-4" onClick={() => setOpen('delivery')} title="Registrar a entrega de quem fez no papel"><FileCheck size={13} /> Entrega em papel</button>
      {open === 'print' && <PrintSheet onDone={() => setOpen(null)}><PaperMission mission={mission} schoolName={config.schoolName ?? ''} /></PrintSheet>}
      {open === 'delivery' && (
        <FormModal title="Entrega em papel" subtitle={`"${mission.title}": a entrega vai para a sua fila de validação, com a mesma recompensa.`} icon={<FileCheck size={20} />} onClose={() => setOpen(null)}>
          <form className="stack gap-14" onSubmit={e => { e.preventDefault(); register(); }}>
            <label className="field-label">Aluno
              <select className="field-area" value={studentId} onChange={e => setStudentId(e.target.value)} required>
                <option value="">Escolha…</option>
                {waiting.map(s => <option key={s.id} value={s.id}>{s.name}{guildOf(s.id) ? ` (guilda ${guildOf(s.id)!.name})` : ''}</option>)}
              </select>
              {waiting.length === 0 && <span className="fs-12 text-soft">Ninguém está esperando entrega nesta missão.</span>}
            </label>
            <label className="field-label">O que foi entregue (opcional)
              <textarea className="field-area" rows={2} maxLength={400} value={note} onChange={e => setNote(e.target.value)} />
            </label>
            <button type="submit" className="btn btn-primary">Registrar entrega</button>
          </form>
        </FormModal>
      )}
    </>
  );
}
