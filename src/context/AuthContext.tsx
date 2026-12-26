import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type { User } from '../types';
import { db } from '../db/database';
import { performDailyCheck, grantXp, shouldResetDailyProgress, createDefaultDailyProgress } from '../engine/EvolutionEngine';
import { findLoginUser, verifyPassword } from '../engine/AuthUtils';
import { parseSchoolYear } from '../engine/SkillMasteryEngine';
import { SERVER_MODE, SYNC_DATA_EVENT, serverImpersonate, serverLogin, serverLogout } from '../db/serverSync';

interface AuthContextType {
  currentUser: User | null;
  allUsers: User[];
  initializing: boolean;
  authError: string | null;
  /** Login real, com senha — usado pela tela de Login */
  loginWithPassword: (email: string, password: string) => Promise<boolean>;
  /** Troca de sessão sem senha — reservado ao "Simular Acesso" (só visível para ADMIN) */
  login: (userId: string) => void | Promise<void>;
  logout: () => void | Promise<void>;
  refreshUser: () => void;
  dailyLeveledUp: boolean;
  setDailyLeveledUp: (v: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [dailyLeveledUp, setDailyLeveledUp] = useState(false);
  const [initializing, setInitializing] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  const runDailyCheck = useCallback((user: User) => {
    if (!user.rpgCharacter || user.role !== 'STUDENT') return user;

    const char = user.rpgCharacter;
    let updatedChar = { ...char, dailyProgress: { ...char.dailyProgress } };

    // Initialize dailyProgress if missing
    if (!updatedChar.dailyProgress || !updatedChar.dailyProgress.lastDailyReset) {
      updatedChar.dailyProgress = createDefaultDailyProgress();
    }

    // Perform daily reset if needed
    if (shouldResetDailyProgress(updatedChar.dailyProgress)) {
      const result = performDailyCheck(updatedChar);
      updatedChar = result.character;

      if (result.leveledUp) {
        setDailyLeveledUp(true);
      }

      // Grant login XP
      const grantResult = grantXp(
        updatedChar,
        'daily_login',
        {
          title: 'Login Diário',
          description: `Dia ${updatedChar.dailyProgress.currentStreak + 1} consecutivo!`,
          schoolYear: parseSchoolYear(user.schoolClass),
        }
      );
      updatedChar = grantResult.character;
    }

    if (updatedChar !== char) {
      const updatedUser = { ...user, rpgCharacter: updatedChar };
      db.updateUser(updatedUser);
      return updatedUser;
    }

    return user;
  }, []);

  useEffect(() => {
    // Load initial user and all users list
    const user = db.getCurrentUserWithEvolution();
    if (user) {
      const checkedUser = runDailyCheck(user);
      setCurrentUser(checkedUser);
    }
    setAllUsers(db.getUsers());
    setInitializing(false);
  }, [runDailyCheck]);

  const loginWithPassword = async (emailInput: string, passwordInput: string): Promise<boolean> => {
    if (SERVER_MODE) {
      // Senha conferida no servidor, que devolve só os dados que esta conta pode ver
      const result = await serverLogin(emailInput, passwordInput);
      if ('error' in result) {
        setAuthError(result.error);
        return false;
      }
      setAuthError(null);
      const loaded = db.getCurrentUserWithEvolution();
      if (loaded) setCurrentUser(runDailyCheck(loaded));
      setAllUsers(db.getUsers());
      return true;
    }
    // Só o e-mail ou o usuário exato: nada de entrar por parte do nome ou cair em outra conta
    const user = findLoginUser(db.getUsers(), emailInput);

    // Mesma mensagem para e-mail e senha errados, para não revelar quem tem conta
    if (!user || !verifyPassword(passwordInput, user.email, user.passwordHash)) {
      setAuthError(user && !user.passwordHash
        ? 'Esta conta ainda não tem senha. Peça à secretaria para definir uma.'
        : 'E-mail ou senha incorretos.');
      if (user) db.addLog(user.id, user.name, user.role, 'Falha de Login', 'Tentativa de acesso com senha incorreta.', 'warning');
      return false;
    }

    setAuthError(null);
    db.setCurrentUser(user.id);
    const loaded = db.getCurrentUserWithEvolution();
    if (loaded) {
      const checkedUser = runDailyCheck(loaded);
      setCurrentUser(checkedUser);
    }
    setAllUsers(db.getUsers());
    return true;
  };

  const login = async (userId: string) => {
    // Simular acesso é exclusivo da administração e fica registrado no log de auditoria
    const admin = db.getCurrentUser();
    if (!admin || admin.role !== 'ADMIN') return;
    // Ninguém entra na conta master pela simulação
    if (!admin.isMaster && db.getUsers().some(u => u.id === userId && u.isMaster)) return;
    if (SERVER_MODE) {
      if (!(await serverImpersonate(userId))) return;
      const user = db.getCurrentUserWithEvolution();
      if (user) setCurrentUser(runDailyCheck(user));
      setAllUsers(db.getUsers());
      return;
    }
    const target = db.getUsers().find(u => u.id === userId);
    db.addLog(admin.id, admin.name, admin.role, 'Simulação de Acesso', `Administração entrou como ${target?.name ?? userId} (${target?.role ?? '?'}).`, 'warning');
    db.setCurrentUser(userId);
    const user = db.getCurrentUserWithEvolution();
    if (user) {
      const checkedUser = runDailyCheck(user);
      setCurrentUser(checkedUser);
    }
    // Reload user list in case logs or state changed
    setAllUsers(db.getUsers());
  };

  const logout = async () => {
    // Com servidor, a sessão é encerrada lá e os dados protegidos saem deste aparelho
    if (SERVER_MODE) await serverLogout();
    db.logout();
    setCurrentUser(null);
    setAuthError(null);
  };

  const refreshUser = useCallback(() => {
    const user = db.getCurrentUserWithEvolution();
    if (user) {
      const checkedUser = runDailyCheck(user);
      setCurrentUser(checkedUser);
    }
    setAllUsers(db.getUsers());
  }, [runDailyCheck]);

  // Novidades do servidor (missão nova, entrega aprovada): as telas abertas releem os dados
  useEffect(() => {
    window.addEventListener(SYNC_DATA_EVENT, refreshUser);
    return () => window.removeEventListener(SYNC_DATA_EVENT, refreshUser);
  }, [refreshUser]);

  return (
    <AuthContext.Provider value={{ currentUser, allUsers, initializing, authError, loginWithPassword, login, logout, refreshUser, dailyLeveledUp, setDailyLeveledUp }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
