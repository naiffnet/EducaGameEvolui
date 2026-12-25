import { useState, useEffect } from 'react';
import { db } from '../../../db/database';
import type { Course, Module } from '../../../types';
import { useSystem } from '../../../context/SystemContext';

/** Lista de cursos e o curso aberto para edição */
export function useCourseEditor() {
  const { addLog } = useSystem();

  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  useEffect(() => {
    setCourses(db.getCourses());
  }, []);

  const reload = () => setCourses(db.getCourses());

  /** Grava os módulos do curso aberto */
  const saveModules = (modules: Module[]) => {
    if (!selectedCourse) return;
    const updated = { ...selectedCourse, modules };
    setSelectedCourse(updated);
    db.updateCourse(updated);
    reload();
  };

  const handleSaveCourseEdits = () => {
    if (!selectedCourse) return;

    db.updateCourse(selectedCourse);
    reload();
    addLog(
      'Edição de Curso',
      `Salvou alterações no curso: ${selectedCourse.title}`,
      'success'
    );
    setSelectedCourse(null);
  };

  const handleDeleteCourse = (courseId: string, title: string) => {
    if (window.confirm(`Tem certeza de que deseja deletar o curso "${title}"?`)) {
      const updated = courses.filter(c => c.id !== courseId);
      db.saveCourses(updated);
      setCourses(updated);
      addLog(
        'Exclusão de Curso',
        `Deletou o curso: ${title} do sistema`,
        'warning'
      );
    }
  };

  return { courses, reload, selectedCourse, setSelectedCourse, saveModules, handleSaveCourseEdits, handleDeleteCourse };
}

export type CourseEditorState = ReturnType<typeof useCourseEditor>;
