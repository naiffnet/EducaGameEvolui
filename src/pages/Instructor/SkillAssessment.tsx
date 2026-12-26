import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import { MISSION_PATHS, type AssessmentKind, type MissionPath, type SchoolYear, type Subject, type SubjectSkill, type User } from '../../types';
import {
  ASSESSMENT_KIND_LABELS,
  ATTRIBUTE_LABELS,
  SUBJECTS,
  getBestScore,
  getSchoolYearInfo,
  getSkillStatus,
  getStudentAssessments,
  parseSchoolYear,
} from '../../engine/SkillMasteryEngine';
import { studentsToRescue } from '../../engine/RescueMission';
import { LifeBuoy, Library, Sparkles } from 'lucide-react';

const STATUS_ICON = { MASTERED: '✅', IN_PROGRESS: '📈', AVAILABLE: '✨', LOCKED: '🔒' } as const;
const STAFF_ROLES = ['INSTRUCTOR', 'ADMIN', 'COORDINATOR', 'DIRECTOR'];

interface Feedback {
  studentName: string;
  lines: string[];
}

export const SkillAssessmentPage: React.FC = () => {
  const { currentUser, refreshUser } = useAuth();
  const { addLog } = useSystem();

  const [students, setStudents] = useState<User[]>([]);
  const [skills] = useState(() => db.getSubjectSkills());
  const [assessments, setAssessments] = useState(() => db.getSkillAssessments());
  const [selectedClass, setSelectedClass] = useState('');
  const [subject, setSubject] = useState<Subject | ''>('');
  const [editing, setEditing] = useState<{ studentId: string; skillId: string } | null>(null);
  const [score, setScore] = useState('');
  const [note, setNote] = useState('');
  const [kind, setKind] = useState<AssessmentKind>('FORMATIVE');
  const [rescuePath, setRescuePath] = useState<MissionPath>('TEXT');
  const [quests, setQuests] = useState(() => ({ missions: db.getMissions(), submissions: db.getMissionSubmissions() }));
  const [feedback, setFeedback] = useState<Feedback | null>(null);

  const load = useCallback(() => {
    setStudents(db.getUsers().filter(u => u.role === 'STUDENT'));
    setAssessments(db.getSkillAssessments());
    setQuests({ missions: db.getMissions(), submissions: db.getMissionSubmissions() });
  }, []);
  useEffect(() => { load(); }, [load]);

  const schoolClasses = useMemo(
    () => Array.from(new Set(students.map(s => s.schoolClass).filter((c): c is string => !!c))).sort(),
    [students]
  );
  useEffect(() => {
    if (!selectedClass && schoolClasses.length) setSelectedClass(schoolClasses[0]);
  }, [schoolClasses, selectedClass]);

  const year: SchoolYear | null = parseSchoolYear(selectedClass);
  const yearSkills = useMemo(() => skills.filter(s => s.schoolYear === year), [skills, year]);
  const subjects = useMemo(
    () => (Object.keys(SUBJECTS) as Subject[]).filter(sub => yearSkills.some(s => s.subject === sub)),
    [yearSkills]
  );
  useEffect(() => {
    if (!subject || !subjects.includes(subject)) setSubject(subjects[0] ?? '');
  }, [subjects, subject]);

  const columnSkills = yearSkills.filter(s => s.subject === subject);
  const classStudents = students.filter(s => s.schoolClass === selectedClass);

  if (!currentUser || !STAFF_ROLES.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à equipe pedagógica.</div>;
  }

  const canCreateMissions = currentUser.role === 'INSTRUCTOR' || currentUser.role === 'ADMIN';
  const needingRescue = (skill: SubjectSkill) => studentsToRescue(classStudents, { skill, skills, assessments, ...quests });

  const rescue = (skill: SubjectSkill) => {
    const targets = needingRescue(skill);
    if (!db.createRescueMission(skill, targets, currentUser, rescuePath)) return;
    setFeedback({ studentName: 'Missão de Resgate criada', lines: [
      `"${skill.title}" voltou como missão nova para: ${targets.map(s => s.name).join(', ')}.`,
      `Entrega pedida: ${MISSION_PATHS[rescuePath].label.toLowerCase()}. Ao aprovar no Editor de Missões, você dá a nova nota; vale sempre a melhor.`,
    ] });
    addLog('Missão de Resgate', `${skill.title}: ${targets.length} aluno(s).`);
    load();
  };

  const openEditor = (studentId: string, skillId: string) => {
    setEditing({ studentId, skillId });
    setScore('');
    setNote('');
  };

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const value = Number(score.replace(',', '.'));
    if (!Number.isFinite(value) || value < 0 || value > 10) {
      alert('Informe uma nota entre 0 e 10.');
      return;
    }
    const result = db.assessSkill(editing.studentId, editing.skillId, value, note, { id: currentUser.id, name: currentUser.name }, kind);
    if (!result) return;

    const student = students.find(s => s.id === editing.studentId);
    const skill = skills.find(s => s.id === editing.skillId);
    const lines: string[] = [`Nota ${result.assessment.score.toFixed(1)} registrada em "${skill?.title}" (avaliação ${ASSESSMENT_KIND_LABELS[kind].label.toLowerCase()}).`];
    if (kind === 'DIAGNOSTIC') lines.push('Diagnóstica: fica no histórico para planejar o ensino, sem recompensa e sem contar para o domínio.');
    const r = result.reward;
    if (r?.personalBest) lines.push('📈 Superação: melhorou a própria nota.');
    if (r?.masteredNow) lines.push(`✅ Habilidade dominada! +1 ${r.attributeBonus ? ATTRIBUTE_LABELS[r.attributeBonus.attribute] : ''}`);
    if (r?.subjectCompletedNow) lines.push('🏆 Mestre da disciplina neste ano (marco de herói)!');
    if (r && r.xpGained > 0) lines.push(`+${r.xpGained} XP para o personagem.`);
    if (r?.leveledUp) lines.push('⬆️ O personagem subiu de nível!');
    if (r && kind !== 'DIAGNOSTIC' && !r.personalBest && !r.masteredNow) lines.push('Sem recompensa nova: ainda abaixo da nota mínima ou sem melhora de 1 ponto.');
    setFeedback({ studentName: student?.name ?? 'Aluno', lines });

    addLog('Habilidade Avaliada', `${student?.name}: ${skill?.title} = ${result.assessment.score.toFixed(1)}`);
    setEditing(null);
    load();
    refreshUser();
  };

  const selectStyle: React.CSSProperties = {
    padding: '10px 12px', borderRadius: 8, border: '1px solid var(--border)',
    backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', minWidth: 200,
  };

  return (
    <div style={{ maxWidth: 1150 }}>
      <div className="row gap-12 mb-8">
        <Library size={28} color="var(--primary)" />
        <h1 className="m-0 text-main">Avaliação de Habilidades</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 20, maxWidth: 800 }}>
        Registre a nota de cada habilidade da disciplina. Nota igual ou acima da mínima marca a habilidade como dominada
        e recompensa o aluno. Uma nota pelo menos 1 ponto acima da melhor anterior conta como superação, mesmo abaixo da mínima.
        O histórico de avaliações é mantido; vale sempre a melhor nota. Use a avaliação diagnóstica para sondar o que a turma já sabe
        no início de um tema: ela fica registrada, mas não conta para o domínio nem dá recompensa.
      </p>

      <div className="flex gap-16 wrap mb-20">
        <label className="stack gap-4 fs-12 text-soft">
          Turma
          <select value={selectedClass} onChange={e => { setSelectedClass(e.target.value); setEditing(null); }} style={selectStyle}>
            {schoolClasses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </label>
        <label className="stack gap-4 fs-12 text-soft">
          Disciplina
          <select value={subject} onChange={e => { setSubject(e.target.value as Subject); setEditing(null); }} style={selectStyle} disabled={!subjects.length}>
            {subjects.length === 0 && <option value="">Sem habilidades para este ano</option>}
            {subjects.map(s => <option key={s} value={s}>{SUBJECTS[s].emoji} {SUBJECTS[s].label}</option>)}
          </select>
        </label>
        {canCreateMissions && (
          <label className="stack gap-4 fs-12 text-soft">
            Entrega das Missões de Resgate
            <select value={rescuePath} onChange={e => setRescuePath(e.target.value as MissionPath)} style={selectStyle}>
              {(Object.keys(MISSION_PATHS) as MissionPath[]).map(p => <option key={p} value={p}>{MISSION_PATHS[p].emoji} {MISSION_PATHS[p].label}</option>)}
            </select>
          </label>
        )}
        {year && (
          <div style={{ alignSelf: 'flex-end', fontSize: 13, color: 'var(--text-secondary)', paddingBottom: 10 }}>
            Ano escolar: <strong>{getSchoolYearInfo(year).label}</strong>
          </div>
        )}
      </div>

      {feedback && (
        <div role="status" className="card" style={{ marginBottom: 16, borderColor: '#16a34a', display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <Sparkles size={20} color="#16a34a" />
          <div>
            <strong className="text-main">{feedback.studentName}</strong>
            <ul style={{ margin: '4px 0 0', paddingLeft: 18, color: 'var(--text-secondary)', fontSize: 14 }}>
              {feedback.lines.map(l => <li key={l}>{l}</li>)}
            </ul>
          </div>
          <button type="button" className="btn btn-secondary" style={{ marginLeft: 'auto' }} onClick={() => setFeedback(null)}>Fechar</button>
        </div>
      )}

      {!year && selectedClass && (
        <p className="text-faint">Não foi possível identificar o ano escolar da turma "{selectedClass}". Use nomes como "9º Ano A" ou "1ª Série B".</p>
      )}

      {columnSkills.length > 0 && (
        <div className="card p-0 scroll-x">
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <caption style={{ textAlign: 'left', padding: '12px 16px', fontWeight: 700, color: 'var(--text-primary)' }}>
              {subject && `${SUBJECTS[subject].label}: melhor nota de cada aluno por habilidade`}
            </caption>
            <thead>
              <tr>
                <th scope="col" style={{ textAlign: 'left', padding: '10px 16px', borderBottom: '1px solid var(--border)' }}>Aluno</th>
                {columnSkills.map((s, i) => (
                  <th key={s.id} scope="col" style={{ textAlign: 'center', padding: '10px 12px', borderBottom: '1px solid var(--border)', minWidth: 150 }}>
                    {i + 1}. {s.title}
                    <div style={{ fontWeight: 400, fontSize: 11, color: 'var(--text-secondary)' }}>{s.bnccCode ? `${s.bnccCode} · ` : ''}mín. {s.masteryThreshold} · +{s.xpReward} XP</div>
                    {canCreateMissions && needingRescue(s).length > 0 && (
                      <button type="button" className="btn btn-secondary btn-xs inline-row gap-4 mt-6" onClick={() => rescue(s)}
                        title="Cria uma missão nova para quem já tentou e ainda não dominou. Ninguém perde XP nem nível.">
                        <LifeBuoy size={13} /> Resgate ({needingRescue(s).length})
                      </button>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {classStudents.map(student => {
                const mine = getStudentAssessments(assessments, student.id);
                return (
                  <tr key={student.id}>
                    <th scope="row" style={{ textAlign: 'left', padding: '10px 16px', borderBottom: '1px solid var(--border)', fontWeight: 600 }}>{student.name}</th>
                    {columnSkills.map(skill => {
                      const best = getBestScore(mine, skill.id);
                      const status = getSkillStatus(skill, mine, skills);
                      const isEditing = editing?.studentId === student.id && editing.skillId === skill.id;
                      return (
                        <td key={skill.id} style={{ textAlign: 'center', padding: '8px 10px', borderBottom: '1px solid var(--border)' }}>
                          {isEditing ? (
                            <form onSubmit={save} style={{ display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'stretch' }}>
                              <label className="fs-11 text-soft">
                                Nota (0–10)
                                <input
                                  autoFocus
                                  inputMode="decimal"
                                  value={score}
                                  onChange={e => setScore(e.target.value)}
                                  required
                                  style={{ width: '100%', padding: 6, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                                />
                              </label>
                              <label className="fs-11 text-soft">
                                Tipo de avaliação
                                <select
                                  value={kind}
                                  onChange={e => setKind(e.target.value as AssessmentKind)}
                                  title={ASSESSMENT_KIND_LABELS[kind].hint}
                                  style={{ width: '100%', padding: 6, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                                >
                                  {(Object.keys(ASSESSMENT_KIND_LABELS) as AssessmentKind[]).map(k => <option key={k} value={k}>{ASSESSMENT_KIND_LABELS[k].label}</option>)}
                                </select>
                              </label>
                              <label className="fs-11 text-soft">
                                Observação
                                <input
                                  value={note}
                                  onChange={e => setNote(e.target.value)}
                                  style={{ width: '100%', padding: 6, borderRadius: 6, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                                />
                              </label>
                              <div className="flex gap-4">
                                <button type="submit" className="btn btn-primary" style={{ flex: 1, padding: '6px 8px', fontSize: 12 }}>Salvar</button>
                                <button type="button" className="btn btn-secondary" style={{ padding: '6px 8px', fontSize: 12 }} onClick={() => setEditing(null)}>Cancelar</button>
                              </div>
                            </form>
                          ) : (
                            <button
                              type="button"
                              onClick={() => openEditor(student.id, skill.id)}
                              aria-label={`Avaliar ${student.name} em ${skill.title}`}
                              style={{ all: 'unset', cursor: 'pointer', padding: '6px 10px', borderRadius: 8, border: '1px dashed var(--border)', display: 'inline-block', minWidth: 80 }}
                            >
                              <span aria-hidden="true">{STATUS_ICON[status]}</span>{' '}
                              <strong>{best !== null ? best.toFixed(1) : '—'}</strong>
                              <div className="fs-11 text-soft">avaliar</div>
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
          <p style={{ padding: '10px 16px', margin: 0, fontSize: 12, color: 'var(--text-secondary)' }}>
            ✅ dominada · 📈 em progresso · ✨ disponível · 🔒 pré-requisito pendente (pode avaliar mesmo assim)
          </p>
        </div>
      )}
    </div>
  );
};
