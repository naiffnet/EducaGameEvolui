import type { User } from '../../types';
import { isModuleEnabled, type ModuleId } from '../../config/modules';
import { masteredSkillsTimeline } from '../../engine/FamilyInsights';
import { buildWeeklyNote } from '../../engine/FamilyWeekly';
import { attendanceRepository } from '../repositories/attendance';
import { missionsRepository } from '../repositories/missions';
import { observationsRepository } from '../repositories/observations';
import { skillsRepository } from '../repositories/skills';

/** Recado da semana de um aluno, só com os módulos que a escola usa */
export function getWeeklyNote(student: User, modules: ModuleId[] | undefined, now = new Date()) {
  const on = (id: ModuleId) => isModuleEnabled(modules, id);
  return buildWeeklyNote({
    firstName: student.name.split(' ')[0],
    observations: observationsRepository.getObservationsOf(student.id),
    attendance: on('attendance') ? attendanceRepository.getAttendanceForStudent(student.id) : undefined,
    submissions: on('missions') ? missionsRepository.getSubmissionsForStudent(student.id) : undefined,
    mastered: on('subject_skills')
      ? masteredSkillsTimeline(skillsRepository.getSubjectSkills(), skillsRepository.getSkillAssessments().filter(a => a.studentId === student.id))
      : undefined,
  }, now);
}
