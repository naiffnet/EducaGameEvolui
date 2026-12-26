import { useState, useEffect, useMemo } from 'react';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import { type Mission, type MissionPath, type MissionType, type RpgClass, MISSION_TYPE_LABELS } from '../../../types';
import { parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import { deadline, endOfDay, toISODate } from '../../../lib/dates';
import { newId } from '../../../lib/ids';
import type { MissionData } from './useMissionData';

const inOneWeek = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return toISODate(d);
};

const emptyForm = () => ({
  title: '',
  description: '',
  type: 'CHALLENGE' as MissionType,
  category: 'Prática',
  xpReward: 150,
  coinsReward: 40,
  bonusStrength: 0,
  bonusIntelligence: 0,
  bonusDexterity: 0,
  minLevel: 1,
  requiredClass: 'ALL',
  milestoneType: 'PERSONAL' as Mission['milestoneType'],
  requiresValidation: true,
  schoolClassFilter: 'ALL',
  skillId: '',
  targetStudentIds: [] as string[],
  paths: [] as MissionPath[],
  guild: false,
  dueAt: inOneWeek(),
});

type MissionFormData = ReturnType<typeof emptyForm>;

/** Campos de uma missão existente (sem o prazo: ao clonar, fica o que está no formulário) */
const fromMission = (mission: Mission): Omit<MissionFormData, 'dueAt'> => ({
  title: mission.title,
  description: mission.description,
  type: mission.type,
  category: mission.category || 'Prática',
  xpReward: mission.xpReward,
  coinsReward: mission.coinsReward || 25,
  bonusStrength: mission.statBonus?.strength || 0,
  bonusIntelligence: mission.statBonus?.intelligence || 0,
  bonusDexterity: mission.statBonus?.dexterity || 0,
  minLevel: mission.minLevel || 1,
  requiredClass: mission.requiredClass || 'ALL',
  milestoneType: mission.milestoneType,
  requiresValidation: mission.requiresValidation,
  schoolClassFilter: mission.schoolClass || 'ALL',
  skillId: mission.skillId || '',
  targetStudentIds: mission.targetStudentIds || [],
  paths: mission.paths ?? [],
  guild: !!mission.guild,
});

/** Formulário de missão: nova, em edição ou clonada */
export function useMissionForm({ currentUser, students, missions, subjectSkills, selectedCourseId, load }: MissionData) {
  const { addLog } = useSystem();
  const [showForm, setShowForm] = useState(false);
  const [editingMissionId, setEditingMissionId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const set = (changes: Partial<MissionFormData>) => setForm(f => ({ ...f, ...changes }));
  const { type, milestoneType, schoolClassFilter, targetStudentIds } = form;

  useEffect(() => {
    if (milestoneType === 'HERO') set({ requiresValidation: true });
  }, [milestoneType]);

  useEffect(() => {
    if (milestoneType === 'HERO') return;
    set({ requiresValidation: type !== 'BLITZ' });
  }, [type, milestoneType]);

  const availableSchoolClasses = useMemo(() => {
    const set = new Set<string>(['9º Ano A', '10º Ano B', '11º Ano C']);
    students.forEach(s => {
      if (s.schoolClass) set.add(s.schoolClass);
    });
    return Array.from(set);
  }, [students]);

  /** Habilidades oferecidas no formulário: as do ano da turma alvo, ou todas */
  const skillOptions = useMemo(() => {
    const year = schoolClassFilter === 'ALL' ? null : parseSchoolYear(schoolClassFilter);
    return subjectSkills.filter(s => !year || s.schoolYear === year);
  }, [subjectSkills, schoolClassFilter]);

  const resetForm = () => {
    setForm(emptyForm());
    setEditingMissionId(null);
    setShowForm(false);
  };

  const handleNewClick = () => {
    resetForm();
    setShowForm(true);
  };

  const handleEditClick = (mission: Mission) => {
    setEditingMissionId(mission.id);
    setForm({
      ...fromMission(mission),
      xpReward: mission.xpReward || 100,
      milestoneType: mission.milestoneType || 'PERSONAL',
      dueAt: toISODate(deadline(mission.dueAt)),
    });
    setShowForm(true);
  };

  const handleCloneClick = (mission: Mission) => {
    set({ ...fromMission(mission), title: `${mission.title} (Cópia)` });
    setEditingMissionId(null);
    setShowForm(true);
  };

  const handleSave = () => {
    if (!currentUser || !selectedCourseId || !form.title.trim()) return;
    if (type === 'REQUESTED' && targetStudentIds.length === 0) return;

    const statBonus = (form.bonusStrength > 0 || form.bonusIntelligence > 0 || form.bonusDexterity > 0)
      ? { strength: form.bonusStrength, intelligence: form.bonusIntelligence, dexterity: form.bonusDexterity }
      : undefined;

    const original = missions.find(m => m.id === editingMissionId);
    const missionData: Mission = {
      id: editingMissionId || newId('mission'),
      courseId: selectedCourseId,
      instructorId: original?.instructorId ?? currentUser.id,
      instructorName: original?.instructorName ?? currentUser.name,
      title: form.title.trim(),
      description: form.description.trim(),
      type,
      category: form.category,
      xpReward: form.xpReward,
      coinsReward: form.coinsReward,
      statBonus,
      minLevel: Math.max(1, form.minLevel),
      requiredClass: form.requiredClass === 'ALL' ? undefined : (form.requiredClass as RpgClass),
      // Nota de habilidade é individual: não vem de entrega em grupo
      skillId: (!form.guild && form.skillId) || undefined,
      guild: form.guild || undefined,
      milestoneType,
      requiresValidation: form.requiresValidation || form.guild,
      targetStudentIds: type === 'REQUESTED' ? targetStudentIds : undefined,
      schoolClass: schoolClassFilter === 'ALL' ? undefined : schoolClassFilter,
      availableFrom: new Date().toISOString(),
      dueAt: endOfDay(form.dueAt).toISOString(),
      createdAt: original?.createdAt ?? new Date().toISOString(),
      active: true,
      paths: form.paths.length ? form.paths : undefined,
      rescue: original?.rescue,
    };

    if (editingMissionId) {
      db.updateMission(missionData);
      addLog('Missão Atualizada', `"${missionData.title}" foi editada com sucesso pelo instrutor.`);
    } else {
      db.addMission(missionData);
      addLog('Missão Criada', `"${missionData.title}" (${MISSION_TYPE_LABELS[type]}) criada com sucesso no BD.`);
    }

    resetForm();
    load();
  };

  return {
    form, set, showForm, editingMissionId, availableSchoolClasses, skillOptions,
    resetForm, handleNewClick, handleEditClick, handleCloneClick, handleSave,
  };
}

export type MissionFormState = ReturnType<typeof useMissionForm>;
