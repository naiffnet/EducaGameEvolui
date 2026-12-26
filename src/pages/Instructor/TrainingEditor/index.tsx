import { useMemo, useState } from 'react';
import { Edit3, ListChecks, Plus, Printer, Trash2 } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { TrainingQuestion } from '../../../types';
import { questionStats } from '../../../engine/HeroTraining';
import { SCHOOL_YEARS, SUBJECTS } from '../../../engine/SkillMasteryEngine';
import { EmptyState } from '../../../components/ui/EmptyState';
import { PaperTraining } from '../../../components/PaperTraining';
import { PrintSheet } from '../../../components/PrintSheet';
import { QuestionForm } from './QuestionForm';

/** Perguntas do Treino do Herói: o professor escreve, o aluno revisa. Não gera nota */
export function TrainingEditor() {
  const { currentUser } = useAuth();
  const { addLog, config } = useSystem();
  const [questions, setQuestions] = useState(() => db.getTrainingQuestions());
  const [printing, setPrinting] = useState(false);
  const [skillFilter, setSkillFilter] = useState('');
  const [editing, setEditing] = useState<TrainingQuestion | 'new' | null>(null);
  const [skills] = useState(() => db.getSubjectSkills());
  const records = useMemo(() => db.getTrainingRecords(), [currentUser]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentUser || (currentUser.role !== 'INSTRUCTOR' && currentUser.role !== 'ADMIN')) {
    return <EmptyState icon={<ListChecks size={36} />}>Acesso restrito a professores e administradores.</EmptyState>;
  }

  const shown = questions.filter(q => !skillFilter || q.skillId === skillFilter);
  const save = (question: TrainingQuestion) => {
    db.saveTrainingQuestion(question);
    addLog('Pergunta de Treino', `"${question.prompt}" salva.`);
    setQuestions(db.getTrainingQuestions());
    setEditing(null);
  };
  const remove = (question: TrainingQuestion) => {
    if (!window.confirm(`Excluir a pergunta "${question.prompt}"?`)) return;
    db.deleteTrainingQuestion(question.id);
    addLog('Pergunta de Treino', `"${question.prompt}" excluída.`);
    setQuestions(db.getTrainingQuestions());
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', textAlign: 'left' }}>
      <div className="flex justify-between items-start wrap gap-12 mb-16">
        <div>
          <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><ListChecks size={24} className="text-brand" /> Perguntas de Treino</h1>
          <p className="fs-lg text-soft m-0">Perguntas curtas de revisão. Cada aluno recebe até 5 por dia, e elas voltam em intervalos maiores conforme ele acerta. Não valem nota.</p>
        </div>
        <button type="button" className="btn btn-primary row gap-6" onClick={() => setEditing('new')}><Plus size={16} /> Nova pergunta</button>
      </div>

      {editing && (
        <QuestionForm key={editing === 'new' ? 'new' : editing.id} question={editing === 'new' ? undefined : editing} skills={skills} author={currentUser} onSave={save} onCancel={() => setEditing(null)} />
      )}

      {questions.length === 0 && <EmptyState className="card" icon={<ListChecks size={36} />} title="Nenhuma pergunta ainda">Comece por um conteúdo que a turma já viu em aula.</EmptyState>}
      {questions.length > 0 && (
        <div className="flex wrap items-end gap-10 mb-14">
          <label className="field-label flex-1" style={{ minWidth: 220, marginBottom: 0 }}>Habilidade
            <select className="field-area" value={skillFilter} onChange={e => setSkillFilter(e.target.value)}>
              <option value="">Todas</option>
              {skills.filter(s => questions.some(q => q.skillId === s.id)).map(s => <option key={s.id} value={s.id}>{SUBJECTS[s.subject].emoji} {s.title}</option>)}
            </select>
          </label>
          <button type="button" className="btn btn-secondary row gap-6" onClick={() => setPrinting(true)}><Printer size={16} /> Imprimir treino</button>
        </div>
      )}
      {printing && (
        <PrintSheet onDone={() => setPrinting(false)}>
          <PaperTraining questions={shown} title={skills.find(s => s.id === skillFilter)?.title ?? 'revisão geral'} schoolName={config.schoolName ?? ''} />
        </PrintSheet>
      )}
      <ul className="stack gap-12 p-0 m-0" style={{ listStyle: 'none' }}>
        {shown.map(q => {
          const skill = skills.find(s => s.id === q.skillId);
          const { answered, struggling } = questionStats(q.id, records);
          const canEdit = currentUser.role === 'ADMIN' || q.authorId === currentUser.id;
          return (
            <li key={q.id} className="card p-16 flex justify-between items-start gap-12">
              <div className="min-w-0">
                <span className="fs-xs bold text-soft">
                  {skill ? `${SUBJECTS[skill.subject].emoji} ${skill.title} · ${SCHOOL_YEARS.find(y => y.id === skill.schoolYear)?.label}` : 'Habilidade removida'}
                </span>
                <strong className="block fs-15 text-main mt-4">{q.prompt}</strong>
                <span className="block fs-13 text-soft mt-4">Certa: {q.options[q.answer]}</span>
                {answered > 0 && <span className="block fs-12 text-soft mt-4">{answered} {answered === 1 ? 'aluno respondeu' : 'alunos responderam'} · {struggling} ainda com dificuldade</span>}
              </div>
              {canEdit && (
                <div className="flex gap-6 no-shrink">
                  <button type="button" className="btn btn-secondary btn-sm" aria-label={`Editar: ${q.prompt}`} onClick={() => setEditing(q)}><Edit3 size={14} /></button>
                  <button type="button" className="btn btn-danger btn-sm" aria-label={`Excluir: ${q.prompt}`} onClick={() => remove(q)}><Trash2 size={14} /></button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
