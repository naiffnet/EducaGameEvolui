import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { User, AttendanceRecord } from '../../types';
import { grantXp } from '../../engine/EvolutionEngine';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { DEFAULT_ATTENDANCE_POLICY, summarizeStudentAttendance } from '../../engine/AttendanceRisk';
import { ClipboardCheck, Check, X, CalendarDays, Sparkles } from 'lucide-react';
import { toISODate } from '../../lib/dates';


export const Attendance: React.FC = () => {
  const { currentUser, refreshUser } = useAuth();
  const { addLog, config } = useSystem();
  const policy = config.attendancePolicy ?? DEFAULT_ATTENDANCE_POLICY;
  const [allRecords, setAllRecords] = useState<AttendanceRecord[]>(() => db.getAttendanceRecords());

  const [students, setStudents] = useState<User[]>([]);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [date, setDate] = useState<string>(toISODate());
  const [todaysRecords, setTodaysRecords] = useState<AttendanceRecord[]>([]);
  const [justGrantedXp, setJustGrantedXp] = useState<Record<string, boolean>>({});

  const loadStudents = useCallback(() => {
    const all = db.getUsers().filter(u => u.role === 'STUDENT');
    setStudents(all);
  }, []);

  useEffect(() => { loadStudents(); }, [loadStudents]);

  // Every distinct schoolClass among students, so the instructor can pick a turma
  const schoolClasses = useMemo(() => {
    const set = new Set(students.map(s => s.schoolClass).filter((c): c is string => !!c));
    return Array.from(set).sort();
  }, [students]);

  useEffect(() => {
    if (!selectedClass && schoolClasses.length > 0) {
      setSelectedClass(schoolClasses[0]);
    }
  }, [schoolClasses, selectedClass]);

  const classStudents = useMemo(
    () => students.filter(s => s.schoolClass === selectedClass),
    [students, selectedClass]
  );

  const loadTodaysRecords = useCallback(() => {
    if (!selectedClass) return;
    setTodaysRecords(db.getAttendanceForClassAndDate(selectedClass, date));
    setAllRecords(db.getAttendanceRecords());
  }, [selectedClass, date]);

  useEffect(() => { loadTodaysRecords(); }, [loadTodaysRecords]);

  const getStatus = (studentId: string): boolean | null => {
    const record = todaysRecords.find(r => r.studentId === studentId);
    return record ? record.present : null;
  };

  const markAttendance = (student: User, present: boolean) => {
    if (!currentUser || !selectedClass) return;

    const { xpShouldBeGranted } = db.recordAttendance(
      student.id,
      selectedClass,
      date,
      present,
      currentUser.id
    );

    // Grant XP through the same EvolutionEngine used everywhere else, only once per day/student
    if (xpShouldBeGranted && student.rpgCharacter) {
      const result = grantXp(student.rpgCharacter, 'attendance_confirmed', {
        title: 'Presença Confirmada',
        description: `Presença registrada em ${selectedClass} no dia ${date}.`,
        relatedEntityId: `${student.id}-${date}`,
        schoolYear: parseSchoolYear(student.schoolClass),
        studyGoal: config.studyGoal,
      });
      const updatedStudent: User = { ...student, rpgCharacter: result.character };
      db.updateUser(updatedStudent);
      setJustGrantedXp(prev => ({ ...prev, [student.id]: true }));
      setTimeout(() => setJustGrantedXp(prev => ({ ...prev, [student.id]: false })), 2500);
    }

    addLog(
      'Chamada Registrada',
      `${present ? 'Presença' : 'Falta'} registrada para ${student.name} (${selectedClass}, ${date}).`
    );

    loadStudents();
    loadTodaysRecords();
    refreshUser();
  };

  const saveJustification = (student: User, text: string) => {
    const current = todaysRecords.find(r => r.studentId === student.id)?.justification ?? '';
    if (text.trim() === current) return;
    db.justifyAbsence(student.id, date, text);
    addLog('Falta Justificada', `${student.name} (${date}): ${text.trim() || 'justificativa removida'}`);
    loadTodaysRecords();
  };

  const presentCount = classStudents.filter(s => getStatus(s.id) === true).length;

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="row gap-12 mb-8">
        <ClipboardCheck size={28} color="var(--primary)" />
        <h1 className="m-0 text-main">Chamada</h1>
      </div>
      <p className="text-soft mb-24">
        Registre a presença da turma. Cada presença confirmada concede 20 XP ao personagem do estudante, uma única vez por dia.
        Em caso de falta, anote o motivo quando a família informar (atestado, luto…): falta justificada não abre alerta de busca ativa.
      </p>

      <div className="flex gap-16 wrap mb-24">
        <div>
          <label className="block fs-sm text-faint mb-4">Turma</label>
          <select
            value={selectedClass}
            onChange={(e) => setSelectedClass(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', minWidth: '200px' }}
          >
            {schoolClasses.length === 0 && <option value="">Nenhuma turma cadastrada</option>}
            {schoolClasses.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="block fs-sm text-faint mb-4">
            <CalendarDays size={14} style={{ verticalAlign: 'middle', marginRight: '4px' }} />
            Data
          </label>
          <input
            type="date"
            value={date}
            max={toISODate()}
            onChange={(e) => setDate(e.target.value)}
            style={{ padding: '10px 12px', borderRadius: '8px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
          />
        </div>
      </div>

      {selectedClass && (
        <p className="text-soft fs-lg mb-16">
          {presentCount} de {classStudents.length} presentes hoje nesta turma.
        </p>
      )}

      <div className="stack gap-8">
        {classStudents.length === 0 && (
          <p className="text-faint">Nenhum estudante cadastrado nesta turma ainda.</p>
        )}
        {classStudents.map(student => {
          const status = getStatus(student.id);
          const record = todaysRecords.find(r => r.studentId === student.id);
          const risk = summarizeStudentAttendance(student.id, allRecords, new Date(), policy);
          return (
            <div
              key={student.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                padding: '14px 16px',
                borderRadius: '10px',
                border: '1px solid var(--border)',
                backgroundColor: 'var(--bg-secondary)',
              }}
            >
              <div className="row gap-10">
                <span className="semibold text-main">{student.name}</span>
                {risk.risk !== 'NONE' && (
                  <span title={risk.reasons.join(' · ')} style={{ fontSize: '0.75rem', fontWeight: 700, color: risk.risk === 'HIGH' ? 'var(--danger)' : 'var(--warning)' }}>
                    ⚠ {risk.reasons[0]}
                  </span>
                )}
                {justGrantedXp[student.id] && (
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '0.8rem', color: 'var(--success, #22c55e)' }}>
                    <Sparkles size={14} /> +20 XP
                  </span>
                )}
              </div>
              <div className="flex gap-8">
                <button
                  onClick={() => markAttendance(student, true)}
                  aria-pressed={status === true}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border)',
                    backgroundColor: status === true ? 'rgba(34,197,94,0.15)' : 'transparent',
                    color: status === true ? '#22c55e' : 'var(--text-secondary)',
                    fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  <Check size={16} /> Presente
                </button>
                <button
                  onClick={() => markAttendance(student, false)}
                  aria-pressed={status === false}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '6px',
                    padding: '8px 14px', borderRadius: '8px', border: '1px solid var(--border)',
                    backgroundColor: status === false ? 'rgba(239,68,68,0.15)' : 'transparent',
                    color: status === false ? '#ef4444' : 'var(--text-secondary)',
                    fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  <X size={16} /> Falta
                </button>
              </div>
              {status === false && (
                <input
                  key={`${student.id}-${date}-${record?.justification ?? ''}`}
                  defaultValue={record?.justification ?? ''}
                  placeholder="Motivo da falta (se informado)"
                  aria-label={`Justificativa da falta de ${student.name}`}
                  onBlur={e => saveJustification(student, e.target.value)}
                  style={{ flexBasis: '100%', marginTop: 8, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)', fontSize: 13 }}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
