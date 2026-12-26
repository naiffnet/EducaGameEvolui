import { useState } from 'react';
import { CalendarCheck, Save } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import type { StudyGoal, StudyGoalMode } from '../../types';
import { XP_DAILY_GOAL, XP_WEEKLY_GOAL } from '../../engine/EvolutionEngine';
import { DEFAULT_STUDY_GOAL, STUDY_GOAL_MODES, WEEKLY_DAYS_OPTIONS } from '../../engine/StudyRhythm';
import { EmptyState } from '../../components/ui/EmptyState';

const EDITORS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

/** Meta de estudo da escola: a gestão escolhe entre diária, semanal ou as duas */
export function StudyGoalEditor() {
  const { currentUser } = useAuth();
  const { config, updateConfig } = useSystem();
  const [goal, setGoal] = useState<StudyGoal>(config.studyGoal ?? DEFAULT_STUDY_GOAL);
  const [saved, setSaved] = useState(false);

  if (!currentUser || !EDITORS.includes(currentUser.role)) {
    return <EmptyState icon={<CalendarCheck size={36} />}>Acesso restrito à coordenação e à direção.</EmptyState>;
  }
  const change = (patch: Partial<StudyGoal>) => { setGoal(g => ({ ...g, ...patch })); setSaved(false); };

  return (
    <div className="stack gap-16" style={{ maxWidth: 760, margin: '0 auto', textAlign: 'left' }}>
      <div>
        <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><CalendarCheck size={24} className="text-brand" /> Meta de Estudo</h1>
        <p className="fs-lg text-soft m-0">Escolha o ritmo que combina com o projeto pedagógico da escola. Vale para todos os alunos.</p>
      </div>
      <form className="card p-20 stack gap-14" onSubmit={e => { e.preventDefault(); updateConfig({ studyGoal: goal }); setSaved(true); }}>
        <fieldset className="stack gap-8 p-0" style={{ border: 'none', margin: 0 }}>
          <legend className="field-label p-0 mb-8">Frequência da meta</legend>
          {(Object.keys(STUDY_GOAL_MODES) as StudyGoalMode[]).map(mode => (
            <label key={mode} className={`path-option${goal.mode === mode ? ' chosen' : ''}`}>
              <input type="radio" name="study-goal" checked={goal.mode === mode} onChange={() => change({ mode })} />
              <span className="fs-md text-soft"><strong className="block fs-lg text-main">{STUDY_GOAL_MODES[mode].label}</strong> {STUDY_GOAL_MODES[mode].hint}</span>
            </label>
          ))}
        </fieldset>
        {goal.mode !== 'DAILY' && (
          <label className="field-label row wrap gap-10">Dias de estudo na semana
            <select className="field-area" style={{ maxWidth: 200 }} value={goal.weeklyDays} onChange={e => change({ weeklyDays: Number(e.target.value) })}>
              {WEEKLY_DAYS_OPTIONS.map(d => <option key={d} value={d}>{d} dias</option>)}
            </select>
          </label>
        )}
        <ul className="fs-md text-soft m-0" style={{ paddingLeft: 18, lineHeight: 1.6 }}>
          <li>Contam presença na aula, aula concluída, exercício, missão entregue e treino. Só abrir o aplicativo não conta.</li>
          <li>A meta do dia vale {XP_DAILY_GOAL} XP e a da semana, {XP_WEEKLY_GOAL} XP, dentro do teto anual. Nenhuma das duas altera nota.</li>
          <li>Quem não cumpre não perde nada. Trocar a escolha não apaga o que os alunos já fizeram.</li>
        </ul>
        <div className="row gap-12">
          <button type="submit" className="btn btn-primary row gap-6"><Save size={15} /> Salvar meta</button>
          {saved && <span role="status" className="fs-13 bold text-success">Meta salva.</span>}
        </div>
      </form>
    </div>
  );
}
