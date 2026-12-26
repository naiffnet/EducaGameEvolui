import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { BossProgress } from '../../engine/BossFightEngine';
import type { BossFight, User } from '../../types';
import { newId } from '../../lib/ids';

const EMPTY_BOSS = {
  bossName: '',
  avatarSymbol: '🐉',
  schoolClass: '9º Ano A',
  description: '',
  maxHp: 1000,
  currentHp: 1000,
  rewardXp: 300,
  rewardCoins: 150,
};

/** Chefões da turma: lista, formulário e ações */
export function useBossFights(currentUser: User) {
  const { refreshUser } = useAuth();
  const { addLog } = useSystem();

  const [fights, setFights] = useState<BossProgress[]>(() => db.getBossFightProgress());
  const [editingBossId, setEditingBossId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draft, setDraft] = useState(EMPTY_BOSS);
  const set = (changes: Partial<typeof EMPTY_BOSS>) => setDraft(d => ({ ...d, ...changes }));
  const reload = () => setFights(db.getBossFightProgress());

  const isInstructorOrAdmin = currentUser.role === 'ADMIN' || currentUser.role === 'INSTRUCTOR';
  const currentClass = currentUser.schoolClass || '9º Ano A';

  const availableSchoolClasses = useMemo(() => {
    const set = new Set<string>(['9º Ano A', '10º Ano B', '11º Ano C']);
    db.getUsers().forEach(u => {
      if (u.schoolClass) set.add(u.schoolClass);
    });
    return Array.from(set);
  }, []);

  const activeFights = currentUser.role === 'STUDENT'
    ? fights.filter(f => f.boss.schoolClass === currentClass)
    : fights;

  const resetForm = () => {
    setDraft(EMPTY_BOSS);
    setEditingBossId(null);
    setShowCreateForm(false);
  };

  const handleStartEdit = ({ boss, hp }: BossProgress) => {
    setEditingBossId(boss.id);
    setDraft({
      bossName: boss.bossName,
      avatarSymbol: boss.avatarSymbol || '🐉',
      schoolClass: boss.schoolClass || '9º Ano A',
      description: boss.description,
      maxHp: boss.maxHp,
      currentHp: hp,
      rewardXp: boss.rewardXp,
      rewardCoins: boss.rewardCoins,
    });
    setShowCreateForm(true);
  };

  const handleSaveBoss = (e: React.FormEvent) => {
    e.preventDefault();
    const { bossName, avatarSymbol, schoolClass, description, maxHp, rewardXp, rewardCoins } = draft;
    if (!bossName.trim()) return;

    const now = new Date().toISOString();
    const existing = fights.find(f => f.boss.id === editingBossId);
    const currentHp = Math.min(maxHp, Math.max(0, draft.currentHp));
    // Mudou a vida ou a turma: o dano passa a contar de agora. Senão, a contagem continua.
    const sameFight = existing && existing.hp === currentHp && existing.boss.schoolClass === schoolClass;

    const bossData: BossFight = {
      id: existing?.boss.id ?? newId('boss'),
      courseId: existing?.boss.courseId ?? 'course-react',
      courseName: existing?.boss.courseName ?? 'Desenvolvimento Web',
      title: `Desafio da Turma ${schoolClass}`,
      schoolClass,
      bossName: bossName.trim(),
      description: description.trim() || `A turma do ${schoolClass} precisa unir forças para derrotar o chefão!`,
      maxHp: Math.max(100, maxHp),
      currentHp: sameFight ? existing.boss.currentHp : currentHp,
      hpSince: sameFight ? existing.boss.hpSince : now,
      rewardXp: Math.max(10, rewardXp),
      rewardCoins: Math.max(0, rewardCoins),
      status: currentHp === 0 ? 'VICTORIOUS' : 'ACTIVE',
      avatarSymbol: avatarSymbol || '🐉',
      createdAt: existing?.boss.createdAt ?? now,
    };

    db.saveBossFight(bossData);
    reload();

    addLog(
      editingBossId ? 'Edição de Chefão' : 'Criação de Chefão',
      `Chefão "${bossData.bossName}" da turma ${bossData.schoolClass} salvo com sucesso no BD.`
    );

    resetForm();
  };

  const handleResetHp = (boss: BossFight) => {
    db.saveBossFight({ ...boss, currentHp: boss.maxHp, hpSince: new Date().toISOString(), status: 'ACTIVE' });
    reload();
    addLog('Reset de Chefão', `Vida do Chefão "${boss.bossName}" foi restaurada para 100%.`);
  };

  const handleDeleteBoss = (boss: BossFight) => {
    if (window.confirm(`Tem certeza de que deseja excluir o Chefão "${boss.bossName}" do Banco de Dados?`)) {
      db.deleteBossFight(boss.id);
      reload();
      addLog('Exclusão de Chefão', `Chefão "${boss.bossName}" foi deletado do BD.`, 'warning');
    }
  };

  const handleClaimReward = (boss: BossFight) => {
    const reward = db.claimBossReward(boss.id, currentUser.id);
    if (reward) addLog('Vitória da Turma', `Recompensa do Chefão "${boss.bossName}": +${reward.xp} XP e +${reward.coins} moedas.`, 'success');
    refreshUser();
  };

  return {
    currentUser, isInstructorOrAdmin, currentClass, availableSchoolClasses, activeFights, editingBossId, showCreateForm, setShowCreateForm,
    draft, set, resetForm, handleStartEdit, handleSaveBoss, handleResetHp, handleDeleteBoss, handleClaimReward,
  };
}

export type BossFightsState = ReturnType<typeof useBossFights>;
