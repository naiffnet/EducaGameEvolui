import React, { useState } from 'react';
import { db } from '../../../db/database';
import type { User, UserRole, RpgClass } from '../../../types';
import { createHero } from '../../../engine/HeroFactory';
import { hashPassword } from '../../../engine/AuthUtils';
import { newId } from '../../../lib/ids';

const EMPTY_FORM = {
  name: '', email: '', password: '', role: 'STUDENT' as UserRole, rpgClass: 'MAGE' as RpgClass, schoolClass: '',
  registrationId: '', birthDate: '', phone: '', guardianName: '', guardianPhone: '',
};

/** Formulário de nova conta. Fechar sem cadastrar mantém o que foi digitado. */
export function useNewUser(onCreated: (user: User) => void) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const set = (patch: Partial<typeof EMPTY_FORM>) => setForm(f => ({ ...f, ...patch }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = form.name.trim(), email = form.email.trim();
    if (!name || !email) return;
    if (form.password.length < 4) {
      alert('A senha deve ter pelo menos 4 caracteres.');
      return;
    }
    if (db.getUsers().some(u => u.email.toLowerCase() === form.email.toLowerCase())) {
      alert('Este e-mail já está sendo utilizado!');
      return;
    }
    const isStudent = form.role === 'STUDENT';
    const studentField = (value: string) => (isStudent && value.trim()) || undefined;
    const newUser: User = {
      id: newId('user'),
      name,
      email,
      passwordHash: hashPassword(form.password, email),
      role: form.role,
      schoolClass: studentField(form.schoolClass),
      registrationId: studentField(form.registrationId),
      birthDate: studentField(form.birthDate),
      phoneNumber: studentField(form.phone),
      guardianName: studentField(form.guardianName),
      guardianPhone: studentField(form.guardianPhone),
      enrolledCourses: [],
      completedLessons: [],
      unlockedBadges: isStudent ? ['Recruta Arcano'] : [],
      teacherNotes: [],
      rpgCharacter: isStudent ? createHero(form.rpgClass) : undefined,
    };
    db.addUser(newUser);
    setForm(f => ({ ...EMPTY_FORM, rpgClass: f.rpgClass }));
    setOpen(false);
    onCreated(newUser);
  };

  return { open, setOpen, form, set, submit };
}

export type NewUser = ReturnType<typeof useNewUser>;
