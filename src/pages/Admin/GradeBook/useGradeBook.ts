import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../../context/AuthContext';
import { db } from '../../../db/database';
import type { User, Course, GradeEntry } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { DEFAULT_GRADING_POLICY, termOf } from '../../../engine/AcademicResult';
import { CONCEPT_FOR_GRADE, type TermView, type CellEditorState } from './grades';

/** Notas por aluno, curso e bimestre, com o lançamento em edição */
export function useGradeBook() {
  const { currentUser } = useAuth();
  const { config } = useSystem();
  const policy = config.gradingPolicy ?? DEFAULT_GRADING_POLICY;
  const [term, setTerm] = useState<TermView>(1);
  const [students, setStudents] = useState<User[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<CellEditorState | null>(null);
  const [saveFlash, setSaveFlash] = useState<string | null>(null);
  const [filterCourse, setFilterCourse] = useState<string>('all');

  const loadData = useCallback(() => {
    const allUsers = db.getUsers();
    setStudents(allUsers.filter(u => u.role === 'STUDENT'));
    setCourses(db.getCourses());
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.email.toLowerCase().includes(search.toLowerCase())
  );

  const displayCourses = filterCourse === 'all' ? courses : courses.filter(c => c.id === filterCourse);

  const getGrade = (userId: string, courseId: string): GradeEntry | null => {
    const record = db.getAcademicRecord(userId);
    return record.grades.find(g => g.courseId === courseId && (term === 'REC'
      ? g.kind === 'RECUPERACAO'
      : g.kind !== 'RECUPERACAO' && termOf(g) === term)) || null;
  };

  const classAverage = (courseId: string): number | null => {
    const grades = students
      .map(s => getGrade(s.id, courseId))
      .filter((g): g is GradeEntry => g !== null)
      .map(g => g.grade);
    if (!grades.length) return null;
    return Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) / 10;
  };

  const studentAverage = (userId: string): number | null => {
    const grades = courses
      .map(c => getGrade(userId, c.id))
      .filter((g): g is GradeEntry => g !== null)
      .map(g => g.grade);
    if (!grades.length) return null;
    return Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) / 10;
  };

  const openEditor = (userId: string, courseId: string) => {
    const existing = getGrade(userId, courseId);
    setEditing({
      userId,
      courseId,
      value: existing ? String(existing.grade) : '',
      concept: existing?.concept || 'Bom',
      observations: existing?.observations || '',
      existingId: existing?.id,
    });
  };

  const saveGrade = () => {
    if (!editing || !currentUser) return;
    const grade = parseFloat(editing.value);
    if (isNaN(grade) || grade < 0 || grade > 10) return;

    const course = courses.find(c => c.id === editing.courseId);
    const autoConept = CONCEPT_FOR_GRADE(grade);
    const termFields: Pick<GradeEntry, 'term' | 'kind'> = term === 'REC' ? { kind: 'RECUPERACAO' } : { term, kind: 'REGULAR' };

    if (editing.existingId) {
      db.updateGrade(editing.userId, {
        id: editing.existingId,
        courseId: editing.courseId,
        courseName: course?.title || editing.courseId,
        grade,
        concept: autoConept,
        instructorName: currentUser.name,
        date: new Date().toISOString(),
        observations: editing.observations,
        ...termFields,
      });
    } else {
      db.addGrade(editing.userId, {
        courseId: editing.courseId,
        courseName: course?.title || editing.courseId,
        grade,
        concept: autoConept,
        instructorName: currentUser.name,
        date: new Date().toISOString(),
        observations: editing.observations,
        ...termFields,
      });
    }

    db.addLog(currentUser.id, currentUser.name, currentUser.role, 'Nota Lançada',
      `Nota ${grade} (${term === 'REC' ? 'recuperação' : `${term}º bimestre`}) lançada para userId=${editing.userId} no curso ${course?.title}.`);

    setSaveFlash(`${editing.userId}-${editing.courseId}`);
    setTimeout(() => setSaveFlash(null), 1500);
    setEditing(null);
    loadData();
  };

  const removeGrade = (userId: string, courseId: string) => {
    const g = getGrade(userId, courseId);
    if (g) { db.removeGrade(userId, g.id); loadData(); }
  };

  return {
    currentUser, policy, term, setTerm, students, courses, search, setSearch, filterCourse, setFilterCourse, filteredStudents, displayCourses,
    editing, setEditing, saveFlash, getGrade, classAverage, studentAverage, openEditor, saveGrade, removeGrade,
  };
}

export type GradeBookState = ReturnType<typeof useGradeBook>;
