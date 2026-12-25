import React, { useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { ClassSchedule, ClassShift } from '../../types';
import { FULL_TIME_MIN_DAILY_HOURS, FULL_TIME_MIN_WEEKLY_HOURS, SHIFT_LABELS, checkSchedule, isFullTime, weeklyHours } from '../../engine/SchoolSchedule';
import { Clock, Plus, Save, Trash2 } from 'lucide-react';
import { newId } from '../../lib/ids';

const EDITORS = ['ADMIN', 'COORDINATOR', 'DIRECTOR'];

const blank = (schoolClass: string): ClassSchedule => ({ schoolClass, shift: 'MANHA', dailyHours: 4, daysPerWeek: 5, activities: [] });

/**
 * Jornada de cada turma: turno, horas e as atividades da jornada ampliada (oficinas, projetos).
 * Tempo integral pede no mínimo 7h diárias ou 35h semanais e a integração dos tempos ao
 * currículo, sem separar "turno" e "contraturno" (Res. CNE/CEB nº 7/2025; guia do MEC, p. 9).
 */
export const SchoolScheduleEditor: React.FC = () => {
  const { currentUser } = useAuth();
  const { config, updateConfig, addLog } = useSystem();
  const classes = useMemo(
    () => Array.from(new Set(db.getUsers().filter(u => u.role === 'STUDENT').map(u => u.schoolClass).filter((c): c is string => !!c))).sort(),
    [],
  );
  const [schedules, setSchedules] = useState<ClassSchedule[]>(() =>
    classes.map(c => config.classSchedules?.find(s => s.schoolClass === c) ?? blank(c)));
  const [saved, setSaved] = useState(false);

  if (!currentUser || !EDITORS.includes(currentUser.role)) {
    return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-secondary)' }}>Acesso restrito à coordenação e à direção.</div>;
  }

  const update = (i: number, patch: Partial<ClassSchedule>) => {
    setSaved(false);
    setSchedules(list => list.map((s, j) => (j === i ? { ...s, ...patch } : s)));
  };

  const save = () => {
    updateConfig({ classSchedules: schedules });
    addLog('Jornada das Turmas', `${schedules.filter(isFullTime).length} turma(s) em tempo integral de ${schedules.length}.`);
    setSaved(true);
  };

  const inputStyle: React.CSSProperties = { padding: 8, borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' };
  const labelStyle: React.CSSProperties = { fontSize: 12, display: 'flex', flexDirection: 'column', gap: 4, color: 'var(--text-secondary)' };
  const fullTimeCount = schedules.filter(isFullTime).length;

  return (
    <div style={{ maxWidth: 1000 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
        <Clock size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Jornada das Turmas</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginTop: 0, maxWidth: 820 }}>
        Turno e horas de cada turma. Em tempo integral, a jornada é de no mínimo {FULL_TIME_MIN_DAILY_HOURS}h por dia ou {FULL_TIME_MIN_WEEKLY_HOURS}h
        por semana, com oficinas e projetos integrados ao currículo (Resolução CNE/CEB nº 7/2025). Hoje: <strong>{fullTimeCount}</strong> de {schedules.length} turma(s) em tempo integral.
      </p>

      {schedules.length === 0 && <p style={{ color: 'var(--text-tertiary)' }}>Nenhuma turma com alunos cadastrados.</p>}

      <div style={{ display: 'grid', gap: 14 }}>
        {schedules.map((s, i) => {
          const problems = checkSchedule(s);
          return (
            <section key={s.schoolClass} className="card" style={{ padding: 16 }} aria-label={`Jornada da turma ${s.schoolClass}`}>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'flex-end' }}>
                <strong style={{ color: 'var(--text-primary)', fontSize: 16, minWidth: 110 }}>{s.schoolClass}</strong>
                <label style={labelStyle}>
                  Turno
                  <select value={s.shift} onChange={e => update(i, { shift: e.target.value as ClassShift })} style={inputStyle}>
                    {(Object.keys(SHIFT_LABELS) as ClassShift[]).map(k => <option key={k} value={k}>{SHIFT_LABELS[k]}</option>)}
                  </select>
                </label>
                <label style={labelStyle}>
                  Horas por dia
                  <input type="number" min={1} max={12} step={0.5} value={s.dailyHours} onChange={e => update(i, { dailyHours: Number(e.target.value) })} style={{ ...inputStyle, width: 90 }} />
                </label>
                <label style={labelStyle}>
                  Dias por semana
                  <input type="number" min={1} max={6} value={s.daysPerWeek} onChange={e => update(i, { daysPerWeek: Number(e.target.value) })} style={{ ...inputStyle, width: 90 }} />
                </label>
                <span style={{ fontSize: 13, color: 'var(--text-secondary)', paddingBottom: 8 }}>
                  = {weeklyHours(s)}h por semana{isFullTime(s) ? ' · tempo integral' : ''}
                </span>
              </div>

              {(s.shift === 'INTEGRAL' || s.activities.length > 0) && (
                <div style={{ marginTop: 12 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 6 }}>Atividades da jornada ampliada</div>
                  {s.activities.map((a, k) => (
                    <div key={a.id} style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
                      <input aria-label="Atividade" value={a.title} placeholder="Oficina, projeto…" onChange={e => update(i, { activities: s.activities.map((x, j) => (j === k ? { ...x, title: e.target.value } : x)) })} style={{ ...inputStyle, flex: 2, minWidth: 180 }} />
                      <input aria-label="Integra-se a" value={a.area} placeholder="Integra-se a (ex: Ciências, Arte)" onChange={e => update(i, { activities: s.activities.map((x, j) => (j === k ? { ...x, area: e.target.value } : x)) })} style={{ ...inputStyle, flex: 1, minWidth: 150 }} />
                      <input aria-label="Horas por semana" type="number" min={0.5} step={0.5} value={a.weeklyHours} onChange={e => update(i, { activities: s.activities.map((x, j) => (j === k ? { ...x, weeklyHours: Number(e.target.value) } : x)) })} style={{ ...inputStyle, width: 80 }} />
                      <button type="button" className="btn btn-secondary" aria-label={`Remover ${a.title || 'atividade'}`} onClick={() => update(i, { activities: s.activities.filter((_, j) => j !== k) })} style={{ padding: '6px 10px' }}><Trash2 size={13} /></button>
                    </div>
                  ))}
                  <button type="button" className="btn btn-secondary" style={{ fontSize: 12 }} onClick={() => update(i, { activities: [...s.activities, { id: newId('act'), title: '', area: '', weeklyHours: 2 }] })}>
                    <Plus size={13} /> Adicionar atividade
                  </button>
                </div>
              )}

              {problems.length > 0 && (
                <ul role="alert" style={{ margin: '10px 0 0', paddingLeft: 18, color: 'var(--warning)', fontSize: 13 }}>
                  {problems.map(p => <li key={p}>{p}</li>)}
                </ul>
              )}
            </section>
          );
        })}
      </div>

      {schedules.length > 0 && (
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}>
          <button type="button" className="btn btn-primary" onClick={save} style={{ display: 'flex', alignItems: 'center', gap: 6 }}><Save size={14} /> Salvar jornada</button>
          {saved && <span role="status" style={{ color: 'var(--success)', fontSize: 13 }}>Jornada salva.</span>}
        </div>
      )}
    </div>
  );
};
