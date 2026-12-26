import { useState, type FormEvent } from 'react';
import { Plus, Sparkles, Trash2 } from 'lucide-react';
import { db } from '../../../db/database';
import type { Season, SeasonChapter, Subject, User } from '../../../types';
import { MAX_CHAPTERS, MIN_CHAPTERS, SEASON_WEEKS, chapterOpensOn, draftChapters } from '../../../engine/Seasons';
import { SUBJECTS } from '../../../engine/SkillMasteryEngine';
import { formatDate, startOfWeek, toISODate } from '../../../lib/dates';
import { newId } from '../../../lib/ids';

interface SeasonFormProps {
  season?: Season;
  classes: string[];
  author: User;
  onSave: (season: Season) => void;
  onCancel: () => void;
}

const withIds = (chapters: Omit<SeasonChapter, 'id'>[]): SeasonChapter[] => chapters.map(c => ({ ...c, id: newId('chapter') }));

export function SeasonForm({ season, classes, author, onSave, onCancel }: SeasonFormProps) {
  const [form, setForm] = useState<Season>(() => season ?? {
    id: newId('season'), title: '', subject: 'MATEMATICA', schoolClass: classes[0] ?? '', startsOn: toISODate(startOfWeek()), weeks: 7,
    chapters: withIds(draftChapters('')), authorId: author.id, authorName: author.name, createdAt: new Date().toISOString(),
  });
  const [theme, setTheme] = useState('');
  const [missions] = useState(() => db.getMissions().filter(m => (author.role === 'ADMIN' || m.instructorId === author.id) && !m.targetStudentIds));
  const set = (change: Partial<Season>) => setForm(f => ({ ...f, ...change }));
  const setChapter = (id: string, change: Partial<SeasonChapter>) => set({ chapters: form.chapters.map(c => (c.id === id ? { ...c, ...change } : c)) });

  const save = (e: FormEvent) => {
    e.preventDefault();
    onSave({ ...form, title: form.title.trim(), chapters: form.chapters.map(c => ({ ...c, title: c.title.trim(), story: c.story.trim(), missionId: c.missionId || undefined })) });
  };
  const suggest = () => {
    if (season && !window.confirm('Trocar os capítulos escritos pela sugestão?')) return;
    set({ chapters: withIds(draftChapters(theme)) });
  };

  return (
    <form onSubmit={save} className="card p-20 stack gap-14 mb-20" style={{ border: '2px solid var(--primary)' }}>
      <h2 className="fs-16 text-main m-0">{season ? 'Editar temporada' : 'Nova temporada'}</h2>
      <label className="field-label">Nome da história
        <input className="field-area" value={form.title} maxLength={80} onChange={e => set({ title: e.target.value })} placeholder="Ex.: A Cidade das Mil Peças" required />
      </label>
      <div className="flex wrap gap-12">
        <label className="field-label">Matéria
          <select className="field-area" value={form.subject} onChange={e => set({ subject: e.target.value as Subject })}>
            {(Object.keys(SUBJECTS) as Subject[]).map(s => <option key={s} value={s}>{SUBJECTS[s].label}</option>)}
          </select>
        </label>
        <label className="field-label">Turma
          <select className="field-area" value={form.schoolClass} onChange={e => set({ schoolClass: e.target.value })} required>{classes.map(c => <option key={c}>{c}</option>)}</select>
        </label>
        <label className="field-label">Começa em
          <input type="date" className="field-area" value={form.startsOn} onChange={e => e.target.value && set({ startsOn: e.target.value })} required />
        </label>
        <label className="field-label">Duração
          <select className="field-area" value={form.weeks} onChange={e => set({ weeks: Number(e.target.value) })}>{SEASON_WEEKS.map(w => <option key={w} value={w}>{w} semanas</option>)}</select>
        </label>
      </div>
      <div className="flex wrap items-end gap-10">
        <label className="field-label flex-1" style={{ minWidth: 200, marginBottom: 0 }}>Tema da matéria, para a sugestão
          <input className="field-area" value={theme} maxLength={60} onChange={e => setTheme(e.target.value)} placeholder="Ex.: a energia elétrica" />
        </label>
        <button type="button" className="btn btn-secondary row gap-6" onClick={suggest}><Sparkles size={15} /> Sugerir capítulos</button>
      </div>

      {form.chapters.map((c, i) => (
        <fieldset key={c.id} className="p-14 stack gap-8" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)', margin: 0 }}>
          <legend className="fs-13 bold text-main">Capítulo {i + 1} · abre em {formatDate(chapterOpensOn(form, i))}</legend>
          <div className="flex gap-8">
            <input className="field-area bold" aria-label={`Título do capítulo ${i + 1}`} value={c.title} maxLength={60} onChange={e => setChapter(c.id, { title: e.target.value })} required />
            {form.chapters.length > MIN_CHAPTERS && <button type="button" className="btn btn-secondary btn-sm" aria-label={`Tirar o capítulo ${i + 1}`} onClick={() => set({ chapters: form.chapters.filter(x => x.id !== c.id) })}><Trash2 size={14} /></button>}
          </div>
          <textarea className="field-area" rows={3} aria-label={`História do capítulo ${i + 1}`} value={c.story} maxLength={600} onChange={e => setChapter(c.id, { story: e.target.value })} required />
          <select className="field-area" aria-label={`Missão do capítulo ${i + 1}`} value={c.missionId ?? ''} onChange={e => setChapter(c.id, { missionId: e.target.value })}>
            <option value="">Só leitura, sem missão</option>
            {missions.map(m => <option key={m.id} value={m.id}>Missão: {m.title}</option>)}
          </select>
        </fieldset>
      ))}
      {form.chapters.length < MAX_CHAPTERS && (
        <button type="button" className="btn btn-secondary row gap-6" style={{ alignSelf: 'flex-start' }} onClick={() => set({ chapters: [...form.chapters, { id: newId('chapter'), title: '', story: '' }] })}><Plus size={15} /> Mais um capítulo</button>
      )}
      <div className="flex justify-end gap-10">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button type="submit" className="btn btn-primary">Salvar temporada</button>
      </div>
    </form>
  );
}
