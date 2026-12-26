import { useState, useEffect, useCallback, useMemo } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { Course, JournalEntry, User, Mission, MissionSubmission, SubjectSkill } from '../../../types';
import { SUBJECTS, SCHOOL_YEARS } from '../../../engine/SkillMasteryEngine';

/** Cursos, missões e entregas do professor, com o curso escolhido */
export function useMissionData() {
  const { currentUser } = useAuth();
  const { addLog } = useSystem();

  const [courses, setCourses] = useState<Course[]>([]);
  const [students, setStudents] = useState<User[]>([]);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [submissions, setSubmissions] = useState<MissionSubmission[]>([]);
  const [journal, setJournal] = useState<JournalEntry[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [subjectSkills, setSubjectSkills] = useState<SubjectSkill[]>([]);

  const load = useCallback(() => {
    if (!currentUser) return;
    const allCourses = db.getCourses();
    const myCourses = currentUser.role === 'ADMIN' ? allCourses : allCourses.filter(c => c.instructorId === currentUser.id);
    setCourses(myCourses);
    setSelectedCourseId(prev => prev || (myCourses.length > 0 ? myCourses[0].id : ''));
    setStudents(db.getUsers().filter(u => u.role === 'STUDENT'));
    setMissions(db.getMissions());
    setSubmissions(db.getMissionSubmissions());
    setSubjectSkills(db.getSubjectSkills());
    setJournal(db.getJournalEntries());
  }, [currentUser]);

  useEffect(() => { load(); }, [load]);

  const courseMissions = useMemo(
    () => missions.filter(m => m.courseId === selectedCourseId).sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [missions, selectedCourseId]
  );

  const courseStudents = useMemo(
    () => students.filter(s => s.enrolledCourses.includes(selectedCourseId)),
    [students, selectedCourseId]
  );

  const courseJournal = useMemo(() => {
    const ids = new Set(courseStudents.map(s => s.id));
    return journal.filter(e => ids.has(e.studentId));
  }, [journal, courseStudents]);

  const skillLabel = (id?: string) => {
    const s = id ? subjectSkills.find(x => x.id === id) : undefined;
    if (!s) return null;
    const year = SCHOOL_YEARS.find(y => y.id === s.schoolYear)?.label ?? s.schoolYear;
    return `${SUBJECTS[s.subject].emoji} ${s.title} (${SUBJECTS[s.subject].label}, ${year})`;
  };

  const pendingQueue = useMemo(() => {
    if (!currentUser) return [];
    const relevantMissionIds = new Set(
      (currentUser.role === 'ADMIN' ? missions : missions.filter(m => m.instructorId === currentUser.id))
        .map(m => m.id)
    );
    return submissions
      .filter(s => s.status === 'PENDING' && relevantMissionIds.has(s.missionId))
      .map(s => ({ submission: s, mission: missions.find(m => m.id === s.missionId) }))
      .filter((x): x is { submission: MissionSubmission; mission: Mission } => !!x.mission);
  }, [currentUser, missions, submissions]);

  const handleCloseEarly = (mission: Mission) => {
    db.updateMission({ ...mission, closedEarly: true });
    addLog('Missão Encerrada', `"${mission.title}" encerrada no BD.`);
    load();
  };

  const handleDelete = (mission: Mission) => {
    if (window.confirm(`Tem certeza que deseja excluir a missão "${mission.title}" do Banco de Dados?`)) {
      db.deleteMission(mission.id);
      addLog('Missão Excluída', `"${mission.title}" removida do BD.`);
      load();
    }
  };

  return {
    currentUser, courses, students, missions, submissions, subjectSkills, selectedCourseId, setSelectedCourseId, load,
    courseMissions, courseStudents, courseJournal, pendingQueue, skillLabel, handleCloseEarly, handleDelete,
  };
}

export type MissionData = ReturnType<typeof useMissionData>;
