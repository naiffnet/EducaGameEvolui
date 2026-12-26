import { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { User, AttendanceRecord } from '../../../types';
import { isModuleEnabled } from '../../../config/modules';
import { getHeroFamily, resolveHeroSpec } from '../../../engine/HeroCatalog';
import { buildSubjectProgress, parseSchoolYear } from '../../../engine/SkillMasteryEngine';
import {
  attendanceStats, buildHomeTips, buildRecentAchievements, masteredSkillsTimeline, summarizeMissions,
} from '../../../engine/FamilyInsights';
import { buildWeeklyNote } from '../../../engine/FamilyWeekly';

/** Tudo o que o portal mostra de um dependente */
function loadStudentData(student: User) {
  const now = new Date();
  const attendance: AttendanceRecord[] = db.getAttendanceRecords().filter((a: AttendanceRecord) => a.studentId === student.id);
  const invoices = db.getInvoicesForStudent(student.id);
  const submissions = db.getSubmissionsForStudent(student.id);
  const academicRecord = db.getAcademicRecord(student.id);
  const year = parseSchoolYear(student.schoolClass);
  const allSkills = db.getSubjectSkills();
  const myAssessments = db.getSkillAssessments().filter(a => a.studentId === student.id);
  const progress = year ? buildSubjectProgress(allSkills, myAssessments, student.id, year) : null;
  const events = db.getHeroEvents().filter(e => e.studentId === student.id);
  const ch = student.rpgCharacter;
  const spec = ch ? resolveHeroSpec(ch.heroSpecId, ch.selectedClass) : undefined;
  const mastered = masteredSkillsTimeline(allSkills, myAssessments);
  return {
    observations: db.getObservationsOf(student.id), mastered,
    now, attendance, invoices, submissions, academicRecord, progress, spec,
    attendanceSt: attendanceStats(attendance, now),
    missions: summarizeMissions(submissions),
    averageGrade: db.getAverageGrade(student.id),
    overallProgress: db.getOverallProgress(student.id),
    skillsMastered: progress?.reduce((n, p) => n + p.mastered, 0) ?? 0,
    skillsTotal: progress?.reduce((n, p) => n + p.total, 0) ?? 0,
    achievements: buildRecentAchievements(events, submissions, mastered),
    tips: buildHomeTips(spec ? getHeroFamily(spec.familyId) : undefined, progress),
  };
}

export type StudentData = ReturnType<typeof loadStudentData>;

/** Dependentes do responsável, o escolhido e os módulos contratados */
export function useFamilyData() {
  const { currentUser } = useAuth();
  const { config } = useSystem();
  const [students, setStudents] = useState<User[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');

  useEffect(() => {
    if (currentUser && currentUser.role === 'GUARDIAN') {
      const linked = db.getStudentsForGuardian(currentUser.id);
      setStudents(linked);
      if (linked.length > 0 && !selectedStudentId) {
        setSelectedStudentId(linked[0].id);
      }
    }
  }, [currentUser, selectedStudentId]);

  const modules = config?.enabledModules;
  const show = {
    grades: isModuleEnabled(modules, 'gradebook'),
    skills: isModuleEnabled(modules, 'subject_skills'),
    attendance: isModuleEnabled(modules, 'attendance'),
    financial: isModuleEnabled(modules, 'financial'),
    missions: isModuleEnabled(modules, 'missions'),
    messages: isModuleEnabled(modules, 'messages'),
    heroes: isModuleEnabled(modules, 'rpg_heroes'),
  };

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  // Recalculado só quando troca o dependente
  const data = useMemo(() => selectedStudent ? loadStudentData(selectedStudent) : null, [selectedStudent]);

  const weekly = data && selectedStudent && buildWeeklyNote({
    firstName: selectedStudent.name.split(' ')[0], observations: data.observations,
    attendance: show.attendance ? data.attendance : undefined,
    submissions: show.missions ? data.submissions : undefined,
    mastered: show.skills ? data.mastered : undefined,
  }, data.now);

  return { weekly, currentUser, students, selectedStudent, setSelectedStudentId, show, data };
}

export type VisibleModules = ReturnType<typeof useFamilyData>['show'];
