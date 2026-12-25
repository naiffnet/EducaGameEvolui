import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { User, RpgClass } from '../../types';
import { changeHeroClass } from '../../engine/HeroFactory';
import { newId } from '../../lib/ids';

/** Dados e ações de um perfil: o da própria pessoa ou, com `userId`, o de outra conta. */
export function useProfile(userId?: string) {
  const { currentUser: loggedInUser, refreshUser } = useAuth();
  const { addLog } = useSystem();

  const [userRecord, setUserRecord] = useState<User | null>(() => {
    return userId ? db.getUsers().find(u => u.id === userId) || loggedInUser : loggedInUser;
  });

  const targetUser = userRecord || loggedInUser;

  const [name, setName] = useState(targetUser?.name || '');
  const [email, setEmail] = useState(targetUser?.email || '');
  const [isEditing, setIsEditing] = useState(false);
  const [newFeedbackText, setNewFeedbackText] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');

  useEffect(() => {
    const found = userId ? db.getUsers().find(u => u.id === userId) || loggedInUser : loggedInUser;
    setUserRecord(found || null);
    if (found) {
      setName(found.name);
      setEmail(found.email);
    }
  }, [userId, loggedInUser]);

  const saveAndApplyUser = (updatedUser: User) => {
    db.updateUser(updatedUser);
    setUserRecord(updatedUser);
    setName(updatedUser.name);
    setEmail(updatedUser.email);
    refreshUser();
  };

  const isSelf = targetUser?.id === loggedInUser?.id;
  const isInstructorOrAdmin = loggedInUser?.role === 'INSTRUCTOR' || loggedInUser?.role === 'ADMIN';

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser) return;
    if (!name || !email) {
      setSaveStatus('error');
      return;
    }

    const updatedUser: User = {
      ...targetUser,
      name,
      email,
    };

    saveAndApplyUser(updatedUser);
    setSaveStatus('success');
    setIsEditing(false);
    setTimeout(() => setSaveStatus('idle'), 3000);

    addLog(
      'Atualização de Perfil',
      `Dados do perfil de ${targetUser.name} foram atualizados.`
    );
  };

  const handleChangeClass = (newClass: RpgClass) => {
    if (!targetUser) return;
    const updatedUser: User = { ...targetUser, rpgCharacter: changeHeroClass(targetUser.rpgCharacter, newClass) };

    saveAndApplyUser(updatedUser);

    addLog(
      'Mudança de Classe',
      `Classe de RPG de ${targetUser.name} alterada para ${newClass}.`
    );
  };

  const handleAddFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUser || !newFeedbackText.trim()) return;

    const newNote = {
      id: newId('note'),
      teacherName: loggedInUser?.name || 'Professor',
      text: newFeedbackText,
      date: new Date().toISOString()
    };

    const updatedUser: User = {
      ...targetUser,
      teacherNotes: [newNote, ...targetUser.teacherNotes]
    };

    db.updateUser(updatedUser);
    setNewFeedbackText('');
    if (isSelf) {
      refreshUser();
    } else {
      setName(updatedUser.name);
    }

    addLog(
      'Parecer Pedagógico',
      `Adicionado parecer pedagógico para o aluno ${targetUser.name} por ${loggedInUser?.name}`,
      'success'
    );
  };

  const handleDeleteFeedback = (noteId: string) => {
    if (!targetUser) return;
    const updatedUser: User = {
      ...targetUser,
      teacherNotes: targetUser.teacherNotes.filter(n => n.id !== noteId)
    };

    db.updateUser(updatedUser);
    if (isSelf) {
      refreshUser();
    } else {
      setName(updatedUser.name);
    }

    addLog(
      'Remoção de Parecer',
      `Parecer pedagógico removido do perfil de ${targetUser.name}`,
      'warning'
    );
  };

  return {
    targetUser, isInstructorOrAdmin, saveAndApplyUser, handleChangeClass, saveStatus, isEditing, setIsEditing,
    form: { name, setName, email, setEmail, handleUpdateProfile },
    notes: { newFeedbackText, setNewFeedbackText, handleAddFeedback, handleDeleteFeedback },
  };
}

export type ProfileState = ReturnType<typeof useProfile>;
