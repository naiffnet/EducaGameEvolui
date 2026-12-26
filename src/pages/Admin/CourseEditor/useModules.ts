import React, { useState } from 'react';
import type { Module } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { newId } from '../../../lib/ids';
import type { CourseEditorState } from './useCourseEditor';

/** Módulos do curso aberto: criar, renomear, excluir e excluir aulas */
export function useModules({ selectedCourse, saveModules }: CourseEditorState) {
  const { addLog } = useSystem();
  const [newModuleTitle, setNewModuleTitle] = useState('');
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);
  const [editingModuleTitle, setEditingModuleTitle] = useState('');

  const handleAddModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCourse || !newModuleTitle) return;

    const newModule: Module = {
      id: newId('module'),
      title: newModuleTitle,
      lessons: []
    };

    saveModules([...selectedCourse.modules, newModule]);
    setNewModuleTitle('');
    addLog('Criação de Módulo', `Criou o módulo "${newModule.title}" no curso.`);
  };

  const handleStartEditModule = (mod: Module) => {
    setEditingModuleId(mod.id);
    setEditingModuleTitle(mod.title);
  };

  const handleSaveEditModule = (moduleId: string) => {
    if (!selectedCourse || !editingModuleTitle.trim()) return;

    saveModules(selectedCourse.modules.map(mod => {
      if (mod.id === moduleId) {
        return { ...mod, title: editingModuleTitle.trim() };
      }
      return mod;
    }));
    setEditingModuleId(null);
    addLog('Edição de Módulo', `Atualizou o nome do módulo para "${editingModuleTitle}".`);
  };

  const handleDeleteModule = (moduleId: string, moduleTitle: string) => {
    if (!selectedCourse) return;
    if (!window.confirm(`Tem certeza de que deseja excluir o módulo "${moduleTitle}" e todas as suas aulas?`)) return;

    saveModules(selectedCourse.modules.filter(mod => mod.id !== moduleId));
    addLog('Exclusão de Módulo', `Deletou o módulo "${moduleTitle}".`, 'warning');
  };

  const handleDeleteLesson = (moduleId: string, lessonId: string, lessonTitle: string) => {
    if (!selectedCourse) return;
    if (!window.confirm(`Tem certeza de que deseja excluir a aula "${lessonTitle}"?`)) return;

    saveModules(selectedCourse.modules.map(mod => {
      if (mod.id === moduleId) {
        return {
          ...mod,
          lessons: mod.lessons.filter(les => les.id !== lessonId)
        };
      }
      return mod;
    }));
    addLog('Exclusão de Aula', `Deletou a aula "${lessonTitle}".`, 'warning');
  };

  return {
    newModuleTitle, setNewModuleTitle, handleAddModule,
    editingModuleId, setEditingModuleId, editingModuleTitle, setEditingModuleTitle, handleStartEditModule, handleSaveEditModule,
    handleDeleteModule, handleDeleteLesson,
  };
}

export type ModulesState = ReturnType<typeof useModules>;
