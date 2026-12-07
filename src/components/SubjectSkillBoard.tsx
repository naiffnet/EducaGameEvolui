import React, { useMemo, useState } from 'react';
import { db } from '../db/database';
import type { SchoolYear, SkillMasteryStatus, User } from '../types';
import {
  ATTRIBUTE_LABELS,
  SCHOOL_STAGE_LABELS,
  SCHOOL_YEARS,
  buildSubjectProgress,
  getSchoolYearInfo,
  parseSchoolYear,
  type SkillProgressEntry,
} from '../engine/SkillMasteryEngine';

const STATUS_META: Record<SkillMasteryStatus, { label: string; icon: string; color: string; bg: string }> = {
  MASTERED: { label: 'Dominada', icon: '✅', color: '#15803d', bg: 'rgba(34,197,94,0.12)' },
  IN_PROGRESS: { label: 'Em progresso', icon: '📈', color: '#b45309', bg: 'rgba(245,158,11,0.14)' },
  AVAILABLE: { label: 'Disponível', icon: '✨', color: 'var(--primary)', bg: 'rgba(94,58,238,0.10)' },
  LOCKED: { label: 'Bloqueada', icon: '🔒', color: 'var(--text-secondary)', bg: 'var(--bg-tertiary, rgba(0,0,0,0.04))' },
};

function nextStepText(entry: SkillProgressEntry): string {
  const { skill, status, bestScore } = entry;
  switch (status) {
    case 'MASTERED':
      return entry.stars < 3
        ? 'Dominada! Uma nota maior rende mais estrelas e o marco de superação.'
        : 'Domínio máximo nesta habilidade. Parabéns!';
    case 'IN_PROGRESS': {
      const missing = Math.max(0, skill.masteryThreshold - (bestScore ?? 0));
      return `Faltam ${missing.toFixed(1)} ponto(s) para dominar. Subir 1 ponto sobre sua melhor nota já vale XP de superação!`;
    }
    case 'AVAILABLE':
      return `Pronta para ser conquistada: tire ${skill.masteryThreshold} ou mais na avaliação do professor.`;
    case 'LOCKED':
      return `Domine antes: ${entry.missingPrerequisites.join(', ')}.`;
  }
}

const Stars: React.FC<{ count: number }> = ({ count }) => (
  <span aria-label={`${count} de 3 estrelas`} style={{ letterSpacing: 1, color: '#d97706' }}>
    {'★'.repeat(count)}
    <span style={{ color: 'var(--border)' }}>{'★'.repeat(3 - count)}</span>
  </span>
);

interface SubjectSkillBoardProps {
  student: User;
  /** Visão da família: sem textos dirigidos ao aluno */
  readOnlyAudience?: 'student' | 'guardian';
}

export const SubjectSkillBoard: React.FC<SubjectSkillBoardProps> = ({ student, readOnlyAudience = 'student' }) => {
  const currentYear = parseSchoolYear(student.schoolClass);
  const [skills] = useState(() => db.getSubjectSkills());
  const [assessments] = useState(() => db.getSkillAssessments());

  // Anos com habilidades cadastradas: até o ano atual do aluno (para rever o que já conquistou)
  const yearOptions = useMemo(() => {
    const withSkills = new Set(skills.map(s => s.schoolYear));
    const currentIndex = currentYear ? SCHOOL_YEARS.findIndex(y => y.id === currentYear) : SCHOOL_YEARS.length - 1;
    return SCHOOL_YEARS.filter((y, i) => withSkills.has(y.id) && i <= currentIndex);
  }, [skills, currentYear]);

  const [year, setYear] = useState<SchoolYear | null>(() =>
    currentYear && skills.some(s => s.schoolYear === currentYear) ? currentYear : yearOptions[yearOptions.length - 1]?.id ?? null
  );
  const [expanded, setExpanded] = useState<string | null>(null);

  const progress = useMemo(
    () => (year ? buildSubjectProgress(skills, assessments, student.id, year) : []),
    [skills, assessments, student.id, year]
  );

  const totals = progress.reduce(
    (acc, p) => ({ total: acc.total + p.total, mastered: acc.mastered + p.mastered }),
    { total: 0, mastered: 0 }
  );

  if (!year) {
    return (
      <div className="card" style={{ padding: 24, textAlign: 'center', color: 'var(--text-secondary)' }}>
        Ainda não há habilidades cadastradas para o ano escolar de {student.name.split(' ')[0]}.
      </div>
    );
  }

  const yearInfo = getSchoolYearInfo(year);
  const isGuardian = readOnlyAudience === 'guardian';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            {SCHOOL_STAGE_LABELS[yearInfo.stage]}
          </div>
          <div style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {yearInfo.label}: {totals.mastered} de {totals.total} habilidades dominadas
          </div>
        </div>
        {yearOptions.length > 1 && (
          <label style={{ display: 'flex', flexDirection: 'column', fontSize: 12, color: 'var(--text-secondary)', gap: 4 }}>
            Ano escolar
            <select
              value={year}
              onChange={e => { setYear(e.target.value as SchoolYear); setExpanded(null); }}
              style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
            >
              {yearOptions.map(y => (
                <option key={y.id} value={y.id}>{y.label}{y.id === currentYear ? ' (atual)' : ''}</option>
              ))}
            </select>
          </label>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 14 }}>
        {progress.map(p => {
          const isOpen = expanded === p.subject;
          return (
            <section key={p.subject} className="card" style={{ padding: 16, gridColumn: isOpen ? '1 / -1' : undefined }}>
              <button
                type="button"
                onClick={() => setExpanded(isOpen ? null : p.subject)}
                aria-expanded={isOpen}
                style={{ all: 'unset', cursor: 'pointer', display: 'block', width: '100%' }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                  <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                    <span aria-hidden="true">{p.info.emoji}</span> {p.info.label}
                  </h3>
                  <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)' }}>{p.mastered}/{p.total}</span>
                </div>
                <div
                  role="progressbar"
                  aria-label={`Progresso em ${p.info.label}`}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={p.percent}
                  style={{ height: 8, borderRadius: 4, background: 'var(--border)', margin: '10px 0 6px', overflow: 'hidden' }}
                >
                  <div style={{ width: `${p.percent}%`, height: '100%', background: p.percent === 100 ? '#16a34a' : 'var(--primary)', transition: 'width .3s' }} />
                </div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                  Fortalece <strong>{ATTRIBUTE_LABELS[p.info.attribute]}</strong> · {isOpen ? 'clique para recolher' : 'clique para ver a trilha'}
                </div>
              </button>

              {isOpen && (
                <ol style={{ listStyle: 'none', padding: 0, margin: '14px 0 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {p.skills.map((entry, i) => {
                    const meta = STATUS_META[entry.status];
                    return (
                      <li key={entry.skill.id} style={{ border: '1px solid var(--border)', borderRadius: 10, padding: 12, background: meta.bg, opacity: entry.status === 'LOCKED' ? 0.8 : 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', alignItems: 'baseline' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>{i + 1}. {entry.skill.title}</strong>
                          <span style={{ fontSize: 12, fontWeight: 700, color: meta.color }}>
                            <span aria-hidden="true">{meta.icon}</span> {meta.label}
                          </span>
                        </div>
                        <p style={{ margin: '4px 0 8px', fontSize: 13, color: 'var(--text-secondary)' }}>{entry.skill.description}</p>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, fontSize: 12, color: 'var(--text-secondary)' }}>
                          <span>Melhor nota: <strong style={{ color: 'var(--text-primary)' }}>{entry.bestScore !== null ? entry.bestScore.toFixed(1) : '—'}</strong> (mínimo {entry.skill.masteryThreshold})</span>
                          <span>Avaliações: {entry.attempts}</span>
                          <span>Recompensa: +{entry.skill.xpReward} XP</span>
                          {entry.status === 'MASTERED' && <Stars count={entry.stars} />}
                          {entry.skill.bnccCode && <span>BNCC {entry.skill.bnccCode}</span>}
                        </div>
                        {!isGuardian && (
                          <p style={{ margin: '8px 0 0', fontSize: 12, color: meta.color, fontWeight: 600 }}>{nextStepText(entry)}</p>
                        )}
                      </li>
                    );
                  })}
                </ol>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
