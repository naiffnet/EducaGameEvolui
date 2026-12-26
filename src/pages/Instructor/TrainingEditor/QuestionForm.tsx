import { useState, type FormEvent } from 'react';
import type { SchoolYear, SubjectSkill, TrainingQuestion, User } from '../../../types';
import { SCHOOL_YEARS, SUBJECTS } from '../../../engine/SkillMasteryEngine';
import { newId } from '../../../lib/ids';

interface QuestionFormProps {
  question?: TrainingQuestion;
  skills: SubjectSkill[];
  author: User;
  onSave: (question: TrainingQuestion) => void;
  onCancel: () => void;
}

const MAX_OPTIONS = 4;

export function QuestionForm({ question, skills, author, onSave, onCancel }: QuestionFormProps) {
  const [year, setYear] = useState<SchoolYear>(skills.find(s => s.id === question?.skillId)?.schoolYear ?? 'EF9');
  const [skillId, setSkillId] = useState(question?.skillId ?? '');
  const [prompt, setPrompt] = useState(question?.prompt ?? '');
  const [options, setOptions] = useState(() => [...(question?.options ?? []), '', '', '', ''].slice(0, MAX_OPTIONS));
  const [answer, setAnswer] = useState(question?.answer ?? 0);
  const [explanation, setExplanation] = useState(question?.explanation ?? '');
  const [error, setError] = useState('');

  const save = (e: FormEvent) => {
    e.preventDefault();
    const filled = options.map((text, i) => ({ text: text.trim(), right: i === answer })).filter(o => o.text);
    const right = filled.findIndex(o => o.right);
    if (filled.length < 2 || right === -1) {
      setError('Escreva pelo menos duas alternativas e marque a certa.');
      return;
    }
    onSave({
      id: question?.id ?? newId('training'), skillId, prompt: prompt.trim(), options: filled.map(o => o.text), answer: right, explanation: explanation.trim(),
      authorId: question?.authorId ?? author.id, authorName: question?.authorName ?? author.name, createdAt: question?.createdAt ?? new Date().toISOString(),
    });
  };

  return (
    <form onSubmit={save} className="card p-20 stack gap-14 mb-20" style={{ border: '2px solid var(--primary)' }}>
      <h2 className="fs-16 text-main m-0">{question ? 'Editar pergunta' : 'Nova pergunta'}</h2>
      <div className="flex wrap gap-12">
        <label className="field-label">Ano
          <select className="field-area" value={year} onChange={e => { setYear(e.target.value as SchoolYear); setSkillId(''); }}>
            {SCHOOL_YEARS.map(y => <option key={y.id} value={y.id}>{y.label}</option>)}
          </select>
        </label>
        <label className="field-label flex-1" style={{ minWidth: 220 }}>Habilidade
          <select className="field-area" value={skillId} onChange={e => setSkillId(e.target.value)} required>
            <option value="">Escolha…</option>
            {skills.filter(s => s.schoolYear === year).map(s => <option key={s.id} value={s.id}>{SUBJECTS[s.subject].emoji} {s.title}</option>)}
          </select>
        </label>
      </div>
      <label className="field-label">Pergunta
        <textarea className="field-area" rows={2} maxLength={300} value={prompt} onChange={e => setPrompt(e.target.value)} required />
      </label>
      <fieldset className="stack gap-8 p-0" style={{ border: 'none', margin: 0 }}>
        <legend className="field-label p-0">Alternativas (marque a certa)</legend>
        {options.map((text, i) => (
          <div key={i} className="row gap-10">
            <input type="radio" name="answer" checked={answer === i} onChange={() => setAnswer(i)} aria-label={`Alternativa ${i + 1} é a certa`} />
            <input className="field-area" value={text} maxLength={160} aria-label={`Alternativa ${i + 1}`} placeholder={i < 2 ? `Alternativa ${i + 1}` : 'Opcional'} onChange={e => setOptions(list => list.map((o, n) => (n === i ? e.target.value : o)))} />
          </div>
        ))}
      </fieldset>
      <label className="field-label">Explicação, mostrada depois da resposta
        <textarea className="field-area" rows={2} maxLength={400} value={explanation} onChange={e => setExplanation(e.target.value)} required />
      </label>
      {error && <p role="alert" className="fs-13 bold text-danger m-0">{error}</p>}
      <div className="flex justify-end gap-10">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">Salvar pergunta</button>
      </div>
    </form>
  );
}
