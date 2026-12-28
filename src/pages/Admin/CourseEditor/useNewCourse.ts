import React, { useState } from 'react';
import { db } from '../../../db/database';
import type { Course } from '../../../types';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { newId } from '../../../lib/ids';

/** Formulário de curso novo */
export function useNewCourse(onCreated: () => void) {
  const { addLog } = useSystem();
  const { currentUser } = useAuth();
  const [draft, setDraft] = useState({ title: '', description: '', category: '', difficulty: 'Iniciante' as Course['difficulty'], image: '' });
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));

  const handleCreateCourse = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !draft.title || !draft.description) return;

    const newCourse: Course = {
      id: newId('course'),
      title: draft.title,
      description: draft.description,
      instructorId: currentUser.id,
      instructorName: currentUser.name,
      category: draft.category || 'Geral',
      difficulty: draft.difficulty,
      image: draft.image || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=800',
      modules: []
    };

    db.addCourse(newCourse);
    onCreated();
    addLog(
      'Criação de Curso',
      `Criou um novo curso no catálogo: ${newCourse.title}`,
      'success'
    );

    set({ title: '', description: '', category: '', image: '' });
  };

  return { draft, set, handleCreateCourse };
}

export type NewCourseState = ReturnType<typeof useNewCourse>;
