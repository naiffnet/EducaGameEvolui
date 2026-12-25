import React, { useState, useMemo } from 'react';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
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
  status: 'ACTIVE' as BossFight['status'],
};

/** Chefões da turma: lista, formulário e ações */
export function useBossFights(currentUser: User) {
  const { addLog } = useSystem();

  const [fights, setFights] = useState<BossFight[]>(() => db.getBossFights());
  const [editingBossId, setEditingBossId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [draft, setDraft] = useState(EMPTY_BOSS);
  const set = (changes: Partial<typeof EMPTY_BOSS>) => setDraft(d => ({ ...d, ...changes }));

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
    ? fights.filter(f => f.schoolClass === currentClass)
    : fights;

  const resetForm = () => {
    setDraft(EMPTY_BOSS);
    setEditingBossId(null);
    setShowCreateForm(false);
  };

  const handleStartEdit = (boss: BossFight) => {
    setEditingBossId(boss.id);
    setDraft({
      bossName: boss.bossName,
      avatarSymbol: boss.avatarSymbol || '🐉',
      schoolClass: boss.schoolClass || '9º Ano A',
      description: boss.description,
      maxHp: boss.maxHp,
      currentHp: boss.currentHp,
      rewardXp: boss.rewardXp,
      rewardCoins: boss.rewardCoins,
      status: boss.status,
    });
    setShowCreateForm(true);
  };

  const handleSaveBoss = (e: React.FormEvent) => {
    e.preventDefault();
    const { bossName, avatarSymbol, schoolClass, description, maxHp, currentHp, rewardXp, rewardCoins, status } = draft;
    if (!bossName.trim()) return;

    const bossData: BossFight = {
      id: editingBossId || newId('boss'),
      courseId: 'course-react',
      courseName: 'Desenvolvimento Web',
      title: `Desafio da Turma ${schoolClass}`,
      schoolClass,
      bossName: bossName.trim(),
      description: description.trim() || `A turma do ${schoolClass} precisa unir forças para derrotar o chefão!`,
      maxHp: Math.max(100, maxHp),
      currentHp: Math.min(maxHp, Math.max(0, currentHp)),
      rewardXp: Math.max(10, rewardXp),
      rewardCoins: Math.max(0, rewardCoins),
      status: currentHp === 0 ? 'VICTORIOUS' : status,
      avatarSymbol: avatarSymbol || '🐉',
      createdAt: new Date().toISOString()
    };

    db.saveBossFight(bossData);
    setFights(db.getBossFights());

    addLog(
      editingBossId ? 'Edição de Chefão' : 'Criação de Chefão',
      `Chefão "${bossData.bossName}" da turma ${bossData.schoolClass} salvo com sucesso no BD.`
    );

    resetForm();
  };

  const handleResetHp = (boss: BossFight) => {
    const resetBoss: BossFight = {
      ...boss,
      currentHp: boss.maxHp,
      status: 'ACTIVE'
    };
    db.saveBossFight(resetBoss);
    setFights(db.getBossFights());
    addLog('Reset de Chefão', `Vida do Chefão "${boss.bossName}" foi restaurada para 100%.`);
  };

  const handleDeleteBoss = (boss: BossFight) => {
    if (window.confirm(`Tem certeza de que deseja excluir o Chefão "${boss.bossName}" do Banco de Dados?`)) {
      db.deleteBossFight(boss.id);
      setFights(db.getBossFights());
      addLog('Exclusão de Chefão', `Chefão "${boss.bossName}" foi deletado do BD.`, 'warning');
    }
  };

  const handleAttackBoss = (boss: BossFight) => {
    const damage = 60;
    const updated = db.dealDamageToBoss(boss.id, damage);
    if (updated) {
      setFights(db.getBossFights());
      if (updated.status === 'VICTORIOUS') {
        alert(`🏆 INCRÍVEL! A turma do ${updated.schoolClass} derrotou "${updated.bossName}"! Todos os alunos ganharam +${updated.rewardXp} XP e +${updated.rewardCoins} Moedas!`);
      } else {
        alert(`⚔️ Ataque realizado! Você causou ${damage} de dano a "${boss.bossName}"! HP restante do Boss: ${updated.currentHp}/${updated.maxHp}`);
      }
    }
  };

  return {
    isInstructorOrAdmin, currentClass, availableSchoolClasses, activeFights, editingBossId, showCreateForm, setShowCreateForm,
    draft, set, resetForm, handleStartEdit, handleSaveBoss, handleResetHp, handleDeleteBoss, handleAttackBoss,
  };
}

export type BossFightsState = ReturnType<typeof useBossFights>;
