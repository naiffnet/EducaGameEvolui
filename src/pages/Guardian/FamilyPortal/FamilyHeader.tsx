import type React from 'react';
import type { User } from '../../../types';
import { HeroFigure } from '../../../components/HeroFigure';
import { getHeroFamily, getHeroTier, getSpecName, getTierTitle } from '../../../engine/HeroCatalog';
import { artAgeFor } from '../../../engine/ArtAge';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { MIN_ATTENDANCE } from '../../../engine/FamilyInsights';
import { Users } from 'lucide-react';
import type { StudentData, VisibleModules } from './useFamilyData';

function Metric({ value, label, color }: { value: React.ReactNode; label: string; color: string }) {
  return (
    <div style={{ textAlign: 'center', minWidth: 96 }}>
      <div style={{ fontSize: 20, fontWeight: 800, color }}>{value}</div>
      <div className="fs-11 text-faint">{label}</div>
    </div>
  );
}

interface FamilyHeaderProps {
  guardian: User;
  students: User[];
  student: User;
  onSelectStudent: (id: string) => void;
  data: StudentData;
  show: VisibleModules;
}

/** Topo do portal: saudação, troca de dependente, herói e números */
export function FamilyHeader({ guardian, students, student, onSelectStudent, data, show }: FamilyHeaderProps) {
  const { averageGrade, attendanceSt, missions, spec } = data;
  const ch = student.rpgCharacter;
  const firstName = student.name.split(' ')[0];
  return (
    <div style={{
      background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
      border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '22px 26px',
      marginBottom: 20, boxShadow: 'var(--shadow-md)', display: 'flex', flexDirection: 'column', gap: 16,
    }}>
      <div className="row justify-between wrap gap-16">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--primary)', fontSize: 12, fontWeight: 800, marginBottom: 4, letterSpacing: '.04em' }}>
            <Users size={16} /> PORTAL DA FAMÍLIA
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
            Olá, {guardian.name.split(' ')[0]}! Veja como {firstName} está indo.
          </h1>
        </div>

        {students.length > 1 && (
          <div role="group" aria-label="Escolher dependente" style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'var(--bg-primary)', padding: 6, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)' }}>
            {students.map(st => (
              <button
                key={st.id}
                onClick={() => onSelectStudent(st.id)}
                aria-pressed={student.id === st.id}
                className={`btn ${student.id === st.id ? 'btn-primary' : 'btn-secondary'}`}
                style={{ padding: '6px 14px', fontSize: 13, fontWeight: 700 }}
              >
                {st.name.split(' ')[0]}
              </button>
            ))}
          </div>
        )}
      </div>

      <div style={{
        display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center', justifyContent: 'space-between',
        background: 'var(--bg-primary)', padding: '14px 20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 260 }}>
          {ch && spec && show.heroes ? (
            <div style={{ width: 76, height: 100, borderRadius: 12, background: 'linear-gradient(#bfe6ff, #dff3ff)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
              <HeroFigure spec={spec} tier={getHeroTier(ch.level)} gender={ch.gender} appearance={ch.appearance} age={artAgeFor(parseSchoolYear(student.schoolClass))} anim="idle" size={66}
                ariaLabel={`Herói de ${firstName}: ${getTierTitle(spec, getHeroTier(ch.level), ch.gender ?? 'MALE')}`} />
            </div>
          ) : (
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Users size={28} color="var(--primary)" />
            </div>
          )}
          <div>
            <h2 style={{ margin: '0 0 2px', fontSize: '1.15rem', fontWeight: 800, color: 'var(--text-primary)' }}>{student.name}</h2>
            <div className="fs-13 text-soft">
              {student.schoolClass ? `Turma ${student.schoolClass}` : 'Sem turma'}
            </div>
            {ch && spec && show.heroes && (
              <div className="fs-12 bold text-brand mt-4">
                {getHeroFamily(spec.familyId).emoji} {getTierTitle(spec, getHeroTier(ch.level), ch.gender ?? 'MALE')} · {getSpecName(spec, ch.gender ?? 'MALE')} · Nível {ch.level}
              </div>
            )}
          </div>
        </div>

        <div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', justifyContent: 'center' }}>
          {show.grades && (
            <Metric
              value={averageGrade !== null ? averageGrade : '—'}
              label={averageGrade !== null ? 'Média escolar' : 'Sem notas ainda'}
              color={averageGrade === null ? 'var(--text-tertiary)' : averageGrade >= 7 ? 'var(--success)' : 'var(--warning)'}
            />
          )}
          {show.attendance && (
            <Metric
              value={attendanceSt.rate !== null ? `${attendanceSt.rate}%` : '—'}
              label={attendanceSt.total ? `Frequência (${attendanceSt.present}/${attendanceSt.total} dias)` : 'Sem chamadas ainda'}
              color={attendanceSt.rate === null ? 'var(--text-tertiary)' : attendanceSt.rate >= MIN_ATTENDANCE ? 'var(--success)' : 'var(--danger)'}
            />
          )}
          {show.skills && data.skillsTotal > 0 && <Metric value={`${data.skillsMastered}/${data.skillsTotal}`} label="Habilidades dominadas" color="var(--primary)" />}
          {show.missions && <Metric value={missions.approved} label={missions.approved === 1 ? 'Missão concluída' : 'Missões concluídas'} color="var(--primary)" />}
        </div>
      </div>
    </div>
  );
}
