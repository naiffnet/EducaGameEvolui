import React, { useState } from 'react';
import type { Lesson } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { generateLessonDraft } from '../../../engine/LessonAssistant';
import { newId } from '../../../lib/ids';
import type { CourseEditorState } from './useCourseEditor';

const DEFAULT_VIDEO = 'https://www.youtube.com/embed/dQw4w9WgXcQ';

const CLEAN = { title: '', duration: '10 min', content: '', videoUrl: '', problemContent: '', solutionContent: '', explainerContent: '' };

/** Formulário de aula (nova ou em edição) e o assistente que gera um rascunho */
export function useLessonForm({ selectedCourse, saveModules }: CourseEditorState) {
  const { addLog } = useSystem();
  /** Módulo em que o formulário está aberto */
  const [activeModuleId, setActiveModuleId] = useState<string | null>(null);
  const [editingLessonId, setEditingLessonId] = useState<string | null>(null);
  const [draft, setDraft] = useState({ ...CLEAN, type: 'video' as Lesson['type'] });
  const [assistantTopic, setAssistantTopic] = useState('');
  const set = (changes: Partial<typeof draft>) => setDraft(d => ({ ...d, ...changes }));

  const close = () => {
    setActiveModuleId(null);
    setEditingLessonId(null);
  };

  const handleToggleNewLesson = (moduleId: string) => {
    setEditingLessonId(null);
    set(CLEAN);
    setActiveModuleId(activeModuleId === moduleId ? null : moduleId);
  };

  const handleStartEditLesson = (moduleId: string, lesson: Lesson) => {
    setEditingLessonId(lesson.id);
    setActiveModuleId(moduleId);
    set({
      title: lesson.title,
      type: lesson.type,
      duration: lesson.duration,
      content: lesson.content || '',
      videoUrl: lesson.videoUrl || '',
      problemContent: lesson.problemContent || '',
      solutionContent: lesson.solutionContent || '',
      explainerContent: lesson.explainerContent || '',
    });
  };

  const handleSaveLesson = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !activeModuleId || !draft.title) return;

    const isExercise = draft.type === 'exercise';
    const data = {
      title: draft.title,
      type: draft.type,
      duration: draft.duration,
      content: draft.content,
      videoUrl: draft.type === 'video' ? draft.videoUrl || DEFAULT_VIDEO : undefined,
      problemContent: isExercise ? draft.problemContent : undefined,
      solutionContent: isExercise ? draft.solutionContent : undefined,
      explainerContent: isExercise ? draft.explainerContent : undefined,
    };
    const updateLessons = (change: (lessons: Lesson[]) => Lesson[]) =>
      selectedCourse.modules.map(mod => mod.id === activeModuleId ? { ...mod, lessons: change(mod.lessons) } : mod);

    if (editingLessonId) {
      addLog('Edição de Aula', `Salvou alterações na aula "${draft.title}".`);
      saveModules(updateLessons(lessons => lessons.map(les => les.id === editingLessonId ? { ...les, ...data } : les)));
    } else {
      const newLesson: Lesson = { id: newId('lesson'), ...data };
      addLog('Criação de Aula', `Criou a aula "${draft.title}".`);
      saveModules(updateLessons(lessons => [...lessons, newLesson]));
    }

    set(CLEAN);
    setAssistantTopic('');
    close();
  };

  // Gerador local por template (ADR 0002) — preenche um rascunho editável nos
  // campos do formulário; não substitui a revisão do instrutor.
  const handleGenerateDraft = () => {
    if (!assistantTopic.trim()) return;
    set(generateLessonDraft(assistantTopic, draft.type));
    addLog('Assistente de Aula', `Rascunho gerado para o tema "${assistantTopic}" (${draft.type}).`);
  };

  return {
    draft, set, activeModuleId, editingLessonId, assistantTopic, setAssistantTopic,
    close, handleToggleNewLesson, handleStartEditLesson, handleSaveLesson, handleGenerateDraft,
  };
}

export type LessonFormState = ReturnType<typeof useLessonForm>;
