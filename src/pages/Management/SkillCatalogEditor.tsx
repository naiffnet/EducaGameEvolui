import React, { useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { SchoolYear, Subject, SubjectSkill } from '../../types';
import { SCHOOL_YEARS, SUBJECTS, getSchoolYearInfo } from '../../engine/SkillMasteryEngine';
import { BNCC_GENERAL_COMPETENCIES, OPTIONAL_SUBJECTS, validateBnccCode } from '../../engine/Bncc';
import { addBnccSkills, bnccFor, loadBnccLibrary, suggestCompetencies, type BnccEntry, type BnccLibrary } from '../../engine/BnccLibrary';
import { skillXpForYear } from '../../engine/HeroJourney';
import { BookOpen, Library, Plus, Save, Trash2, X } from 'lucide-react';

const EDITORS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

type Draft = Omit<SubjectSkill, 'id'> & { id?: string };

const emptyDraft = (subject: Subject, schoolYear: SchoolYear): Draft => ({
  subject, schoolYear, title: '', description: '', prerequisiteIds: [], masteryThreshold: 7, xpReward: skillXpForYear(schoolYear), bnccCode: '', competencies: [],
});

/**
 * Catálogo de habilidades por matéria, editável pela coordenação: código BNCC validado,
 * competências gerais, pré-requisitos (a ordem da trilha é escolha do currículo da escola),
 * nota de domínio e XP da recompensa.
 */
export const SkillCatalogEditor: React.FC = () => {
  const { currentUser } = useAuth();
  const { addLog } = useSystem();
  const [skills, setSkills] = useState<SubjectSkill[]>(() => db.getSubjectSkills());
  const [assessedIds] = useState(() => new Set(db.getSkillAssessments().map(a => a.skillId)));
  const [year, setYear] = useState<SchoolYear>('EF9');
  const [subject, setSubject] = useState<Subject>('MATEMATICA');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [library, setLibrary] = useState<BnccLibrary | null>(null);
  const [libraryError, setLibraryError] = useState(false);
  const [showLibrary, setShowLibrary] = useState(false);

  useEffect(() => {
    let alive = true;
    loadBnccLibrary().then(lib => { if (alive) setLibrary(lib); }, () => { if (alive) setLibraryError(true); });
    return () => { alive = false; };
  }, []);

  const stage = getSchoolYearInfo(year).stage;
  const subjects = (Object.keys(SUBJECTS) as Subject[]).filter(s => SUBJECTS[s].stages.includes(stage));
  const list = useMemo(() => skills.filter(s => s.schoolYear === year && s.subject === subject), [skills, year, subject]);
  const missingCode = skills.filter(s => !s.bnccCode).length;
  const official = useMemo(() => (library ? bnccFor(library, subject, year) : []), [library, subject, year]);
  const inCatalog = useMemo(() => new Set(list.map(s => s.bnccCode)), [list]);
  const missing = official.filter(e => !inCatalog.has(e.code));

  if (!currentUser || !EDITORS.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à coordenação e à direção.</div>;
  }

  const persist = (next: SubjectSkill[]) => {
    db.saveSubjectSkills(next);
    setSkills(next);
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.title.trim()) return setError('Dê um título à habilidade.');
    const codeError = validateBnccCode(draft.bnccCode ?? '', draft.subject, draft.schoolYear);
    if (codeError) return setError(codeError);
    if (unknownCode) return setError('Este código não existe na BNCC. Confira o número.');
    if (!(draft.masteryThreshold > 0 && draft.masteryThreshold <= 10)) return setError('A nota de domínio deve ficar entre 0 e 10.');
    if (!(draft.xpReward >= 0 && draft.xpReward <= 1000)) return setError('O XP deve ficar entre 0 e 1000.');
    const skill: SubjectSkill = {
      ...draft,
      id: draft.id ?? `sk-${draft.schoolYear.toLowerCase()}-${draft.subject.toLowerCase()}-${Date.now().toString(36)}`,
      title: draft.title.trim(),
      description: draft.description.trim(),
      bnccCode: draft.bnccCode?.trim().toUpperCase() || undefined,
      competencies: draft.competencies?.length ? [...draft.competencies].sort((a, b) => a - b) : undefined,
      // Salvar pelo formulário conta como conferência das competências
      competenciesSuggested: undefined,
    };
    const exists = skills.some(s => s.id === skill.id);
    persist(exists ? skills.map(s => (s.id === skill.id ? skill : s)) : [...skills, skill]);
    addLog('Catálogo de Habilidades', `${exists ? 'Editada' : 'Criada'}: ${skill.title}${skill.bnccCode ? ` (${skill.bnccCode})` : ''}`);
    setDraft(null);
    setError(null);
  };

  const importBncc = (entries: BnccEntry[]) => {
    if (entries.length > 1 && !window.confirm(`Adicionar ${entries.length} habilidades da BNCC a ${SUBJECTS[subject].label} no ${getSchoolYearInfo(year).label}? Elas entram sem pré-requisitos; a ordem da trilha pode ser ajustada depois.`)) return;
    const { skills: next, added } = addBnccSkills(skills, entries, subject, year);
    if (added === 0) return;
    persist(next);
    addLog('Catálogo de Habilidades', added === 1 ? `Importada da BNCC: ${entries[0].code}` : `Importadas ${added} habilidades da BNCC (${SUBJECTS[subject].label}, ${getSchoolYearInfo(year).label})`);
  };

  const offJourneyXp = skills.filter(s => s.xpReward !== skillXpForYear(s.schoolYear));
  const suggestedCount = skills.filter(s => s.competenciesSuggested).length;

  const applyJourneyXp = () => {
    if (!window.confirm(`Aplicar o XP da jornada a ${offJourneyXp.length} habilidade(s) do catálogo? Cada uma passa a valer o XP do seu ano (de 20 no 1º ano a 190 na 3ª série). O XP que os alunos já ganharam não muda.`)) return;
    persist(skills.map(s => ({ ...s, xpReward: skillXpForYear(s.schoolYear) })));
    addLog('Catálogo de Habilidades', `XP da jornada aplicado a ${offJourneyXp.length} habilidade(s)`);
  };

  const remove = (skill: SubjectSkill) => {
    if (assessedIds.has(skill.id)) {
      setError('Esta habilidade já tem avaliações registradas: o histórico dos alunos depende dela. Edite o texto em vez de excluir.');
      return;
    }
    if (!window.confirm(`Excluir a habilidade "${skill.title}"?`)) return;
    persist(skills.filter(s => s.id !== skill.id).map(s => ({ ...s, prerequisiteIds: s.prerequisiteIds.filter(id => id !== skill.id) })));
    addLog('Catálogo de Habilidades', `Excluída: ${skill.title}`, 'warning');
  };

  const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', width: '100%', boxSizing: 'border-box' };
  const labelStyle: React.CSSProperties = { fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4, color: 'var(--text-secondary)' };
  const codeHint = draft ? validateBnccCode(draft.bnccCode ?? '', draft.subject, draft.schoolYear) : null;
  const officialText = draft?.bnccCode && library ? library[draft.bnccCode.trim().toUpperCase()] : undefined;
  const unknownCode = !!(draft?.bnccCode?.trim() && library && !codeHint && !officialText);

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <Library size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Catálogo de Habilidades (BNCC)</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 860 }}>
        As habilidades que os professores avaliam e que dão XP aos heróis. Informe o código oficial da BNCC (ex: EF04MA10)
        e as competências gerais que cada uma mobiliza. A numeração da BNCC não impõe ordem (BNCC, p. 31): os pré-requisitos
        definem a trilha do currículo da escola.
        {missingCode > 0 && <> <strong style={{ color: 'var(--warning)' }}>{missingCode} habilidade(s) ainda sem código BNCC.</strong></>}
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center', fontSize: 13, color: 'var(--text-secondary)', marginBottom: 14 }}>
        <span>
          XP por habilidade no {getSchoolYearInfo(year).label}: <strong style={{ color: 'var(--text-primary)' }}>{skillXpForYear(year)} XP</strong> (jornada de 20 níveis, do 1º ano à 3ª série).
        </span>
        {offJourneyXp.length > 0 && (
          <button type="button" className="btn btn-secondary" onClick={applyJourneyXp} style={{ fontSize: 12, padding: '4px 10px' }}>
            Aplicar o XP da jornada a {offJourneyXp.length} habilidade(s)
          </button>
        )}
        {suggestedCount > 0 && (
          <span style={{ color: 'var(--warning)' }}>{suggestedCount} habilidade(s) com competências sugeridas automaticamente, a conferir.</span>
        )}
      </div>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end', marginBottom: 16 }}>
        <label style={labelStyle}>
          Ano escolar
          <select value={year} onChange={e => { const y = e.target.value as SchoolYear; setYear(y); setDraft(null); const st = getSchoolYearInfo(y).stage; if (!SUBJECTS[subject].stages.includes(st)) setSubject('PORTUGUES'); }} style={{ ...inputStyle, width: 200 }}>
            {SCHOOL_YEARS.map(y => <option key={y.id} value={y.id}>{y.label} — {y.stage === 'MEDIO' ? 'Ensino Médio' : 'Ensino Fundamental'}</option>)}
          </select>
        </label>
        <label style={labelStyle}>
          Disciplina
          <select value={subject} onChange={e => { setSubject(e.target.value as Subject); setDraft(null); }} style={{ ...inputStyle, width: 220 }}>
            {subjects.map(s => <option key={s} value={s}>{SUBJECTS[s].emoji} {SUBJECTS[s].label}{OPTIONAL_SUBJECTS.includes(s) ? ' (facultativa)' : ''}</option>)}
          </select>
        </label>
        <button type="button" className="btn btn-primary" onClick={() => { setDraft(emptyDraft(subject, year)); setError(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <Plus size={15} /> Nova habilidade
        </button>
      </div>

      <section className="card" aria-label="Habilidades da BNCC" style={{ padding: 14, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <BookOpen size={18} color="var(--primary)" />
            {libraryError ? (
              <span style={{ color: 'var(--danger)' }}>Não foi possível carregar a BNCC. Recarregue a página.</span>
            ) : !library ? (
              <span style={{ color: 'var(--text-secondary)' }}>Carregando a BNCC…</span>
            ) : official.length === 0 ? (
              <span style={{ color: 'var(--text-secondary)' }}>A BNCC não tem habilidades próprias de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</span>
            ) : (
              <span>
                <strong>{official.length - missing.length} de {official.length}</strong> habilidades da BNCC de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label} estão no catálogo.
              </span>
            )}
          </div>
          {library && missing.length > 0 && (
            <div style={{ display: 'flex', gap: 8 }}>
              <button type="button" className="btn btn-secondary" aria-expanded={showLibrary} onClick={() => setShowLibrary(v => !v)} style={{ fontSize: 13 }}>
                {showLibrary ? 'Esconder' : `Ver as ${missing.length} que faltam`}
              </button>
              <button type="button" className="btn btn-primary" onClick={() => importBncc(missing)} style={{ fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
                <Plus size={14} /> Adicionar todas
              </button>
            </div>
          )}
        </div>
        {stage === 'MEDIO' && library && official.length > 0 && (
          <p style={{ fontSize: 12, color: 'var(--text-tertiary)', margin: '8px 0 0' }}>
            No Ensino Médio a BNCC organiza as habilidades por área (EM13), valendo para as três séries. Escolha em qual série cada uma será trabalhada.
          </p>
        )}
        {showLibrary && missing.length > 0 && (
          <ul style={{ listStyle: 'none', margin: '12px 0 0', padding: 0, maxHeight: 420, overflowY: 'auto', borderTop: '1px solid var(--border)' }}>
            {missing.map(e => (
              <li key={e.code} style={{ padding: '10px 4px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ flex: 1, fontSize: 13, color: 'var(--text-secondary)' }}>
                  <strong style={{ color: 'var(--text-primary)', marginRight: 6 }}>{e.code}</strong>{e.text}
                </div>
                <button type="button" className="btn btn-secondary" aria-label={`Adicionar ${e.code} ao catálogo`} onClick={() => importBncc([e])} style={{ fontSize: 12, padding: '4px 10px', whiteSpace: 'nowrap' }}>
                  Adicionar
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && !draft && <div role="alert" className="card" style={{ padding: 12, marginBottom: 12, color: 'var(--danger)' }}>{error}</div>}

      {draft && (
        <form onSubmit={save} className="card" style={{ padding: 16, marginBottom: 16, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 12 }} aria-label={draft.id ? 'Editar habilidade' : 'Nova habilidade'}>
          <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>
            Título
            <input required value={draft.title} onChange={e => setDraft({ ...draft, title: e.target.value })} style={inputStyle} placeholder="Ex: Frações unitárias na reta numérica" />
          </label>
          <label style={{ ...labelStyle, gridColumn: '1 / -1' }}>
            Descrição (o que o aluno precisa mostrar)
            <textarea rows={2} value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} style={{ ...inputStyle, resize: 'vertical' }} />
          </label>
          <label style={labelStyle}>
            Código BNCC
            <input value={draft.bnccCode ?? ''} onChange={e => setDraft({ ...draft, bnccCode: e.target.value.toUpperCase() })} placeholder={draft.schoolYear.startsWith('EF') ? `EF0${draft.schoolYear.slice(2)}…` : 'EM13…'} style={inputStyle} aria-describedby="bncc-hint" />
            <span id="bncc-hint" style={{ fontSize: 11, color: codeHint || unknownCode ? 'var(--danger)' : 'var(--text-tertiary)' }}>
              {codeHint ?? (unknownCode ? 'Este código não existe na BNCC.' : draft.bnccCode ? 'Código confere com a disciplina e o ano.' : 'Opcional, mas recomendado.')}
            </span>
          </label>
          {officialText && !codeHint && (
            <div style={{ gridColumn: '1 / -1', fontSize: 12, color: 'var(--text-secondary)', background: 'var(--bg-secondary)', borderRadius: 8, padding: 10 }}>
              <strong>Texto oficial da BNCC ({draft.bnccCode?.toUpperCase()}):</strong> {officialText}
              {draft.description.trim() !== officialText && (
                <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 8px', marginLeft: 8 }} onClick={() => setDraft({ ...draft, description: officialText })}>
                  Usar como descrição
                </button>
              )}
            </div>
          )}
          <label style={labelStyle}>
            Nota de domínio (0–10)
            <input type="number" min={0.5} max={10} step={0.5} value={draft.masteryThreshold} onChange={e => setDraft({ ...draft, masteryThreshold: Number(e.target.value) })} style={inputStyle} />
          </label>
          <label style={labelStyle}>
            XP ao dominar
            <input type="number" min={0} max={1000} step={10} value={draft.xpReward} onChange={e => setDraft({ ...draft, xpReward: Number(e.target.value) })} style={inputStyle} />
          </label>
          <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
            <legend style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Pré-requisitos (habilidades desta disciplina e ano)</legend>
            {list.filter(s => s.id !== draft.id).length === 0 ? <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>Nenhuma outra habilidade cadastrada.</span> : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                {list.filter(s => s.id !== draft.id).map(s => (
                  <label key={s.id} style={{ fontSize: 13, display: 'flex', gap: 4, alignItems: 'center', color: 'var(--text-primary)' }}>
                    <input type="checkbox" checked={draft.prerequisiteIds.includes(s.id)} onChange={e => setDraft({ ...draft, prerequisiteIds: e.target.checked ? [...draft.prerequisiteIds, s.id] : draft.prerequisiteIds.filter(id => id !== s.id) })} />
                    {s.title}
                  </label>
                ))}
              </div>
            )}
          </fieldset>
          <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--border)', borderRadius: 8, padding: 10 }}>
            <legend style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Competências gerais da BNCC</legend>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8, fontSize: 12, color: 'var(--text-tertiary)' }}>
              {draft.competenciesSuggested && <span style={{ color: 'var(--warning)' }}>Sugeridas automaticamente: confira e salve.</span>}
              {(draft.bnccCode || draft.description) && (
                <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '4px 8px' }}
                  onClick={() => setDraft({ ...draft, competencies: suggestCompetencies(draft.bnccCode?.trim().toUpperCase() ?? '', officialText ?? draft.description) })}>
                  Sugerir pelo texto da habilidade
                </button>
              )}
              <span>A BNCC não liga cada habilidade a competências gerais; a sugestão usa o componente e as palavras do texto.</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: 6 }}>
              {BNCC_GENERAL_COMPETENCIES.map(c => (
                <label key={c.id} title={c.summary} style={{ fontSize: 13, display: 'flex', gap: 6, alignItems: 'center', color: 'var(--text-primary)' }}>
                  <input type="checkbox" checked={draft.competencies?.includes(c.id) ?? false} onChange={e => setDraft({ ...draft, competencies: e.target.checked ? [...(draft.competencies ?? []), c.id] : (draft.competencies ?? []).filter(x => x !== c.id) })} />
                  {c.id}. {c.name}
                </label>
              ))}
            </div>
          </fieldset>
          {error && <div role="alert" style={{ gridColumn: '1 / -1', color: 'var(--danger)', fontSize: 13 }}>{error}</div>}
          <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 8 }}>
            <button type="submit" className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Save size={14} /> Salvar</button>
            <button type="button" className="btn btn-secondary" onClick={() => { setDraft(null); setError(null); }} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><X size={14} /> Cancelar</button>
          </div>
        </form>
      )}

      <div className="card" style={{ padding: 0 }}>
        {list.length === 0 ? (
          <p style={{ padding: 16, margin: 0, color: 'var(--text-tertiary)' }}>Nenhuma habilidade de {SUBJECTS[subject].label} no {getSchoolYearInfo(year).label}.</p>
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
            {list.map((s, i) => (
              <li key={s.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <strong style={{ color: 'var(--text-primary)' }}>{i + 1}. {s.title}</strong>
                  <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 700, color: s.bnccCode ? 'var(--success)' : 'var(--warning)' }}>{s.bnccCode ?? 'sem código BNCC'}</span>
                  <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{s.description}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-tertiary)', marginTop: 2 }}>
                    Domínio com {s.masteryThreshold} · +{s.xpReward} XP
                    {s.prerequisiteIds.length > 0 && <> · depois de: {s.prerequisiteIds.map(id => skills.find(x => x.id === id)?.title ?? id).join(', ')}</>}
                    {s.competencies?.length ? <> · competências {s.competencies.join(', ')}{s.competenciesSuggested && <em style={{ color: 'var(--warning)' }}> (sugeridas, a conferir)</em>}</> : null}
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 6, alignItems: 'flex-start' }}>
                  <button type="button" className="btn btn-secondary" style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => { setDraft({ ...s, bnccCode: s.bnccCode ?? '', competencies: s.competencies ?? [] }); setError(null); }}>Editar</button>
                  <button type="button" className="btn btn-secondary" aria-label={`Excluir ${s.title}`} style={{ fontSize: 12, padding: '6px 10px' }} onClick={() => remove(s)}><Trash2 size={13} /></button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
