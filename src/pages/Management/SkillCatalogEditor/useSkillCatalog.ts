import React, { useEffect, useMemo, useState } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { SchoolYear, Subject, SubjectSkill } from '../../../types';
import { SUBJECTS, getSchoolYearInfo } from '../../../engine/SkillMasteryEngine';
import { validateBnccCode } from '../../../engine/Bncc';
import { addBnccSkills, bnccFor, loadBnccLibrary, type BnccEntry, type BnccLibrary } from '../../../engine/BnccLibrary';
import { skillXpForYear } from '../../../engine/HeroJourney';
import type { Draft } from './draft';

/** Catálogo: filtros, formulário, importação da BNCC e gravação */
export function useSkillCatalog() {
  const { addLog } = useSystem();
  const [skills, setSkills] = useState<SubjectSkill[]>(() => db.getSubjectSkills());
  const [assessedIds] = useState(() => new Set(db.getSkillAssessments().map(a => a.skillId)));
  const [year, setYear] = useState<SchoolYear>('EF9');
  const [subject, setSubject] = useState<Subject>('MATEMATICA');
  const [draft, setDraft] = useState<Draft | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [library, setLibrary] = useState<BnccLibrary | null>(null);
  const [libraryError, setLibraryError] = useState(false);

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

  const codeHint = draft ? validateBnccCode(draft.bnccCode ?? '', draft.subject, draft.schoolYear) : null;
  const officialText = draft?.bnccCode && library ? library[draft.bnccCode.trim().toUpperCase()] : undefined;
  const unknownCode = !!(draft?.bnccCode?.trim() && library && !codeHint && !officialText);

  return {
    skills, year, setYear, subject, setSubject, subjects, stage, list, missingCode, draft, setDraft, error, setError,
    library, libraryError, official, missing, codeHint, officialText, unknownCode, offJourneyXp, suggestedCount,
    save, importBncc, applyJourneyXp, remove,
  };
}

export type SkillCatalog = ReturnType<typeof useSkillCatalog>;
