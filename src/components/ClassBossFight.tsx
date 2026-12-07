import React, { useState, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { db } from '../db/database';
import type { BossFight, User } from '../types';
import { 
  Swords, 
  Zap, 
  Sparkles, 
  CheckCircle2, 
  Edit3, 
  Plus, 
  Trash2, 
  RotateCcw,
  Save,
  X
} from 'lucide-react';

export const ClassBossFight: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return null;
  return <ClassBossFightContent currentUser={currentUser} />;
};

const ClassBossFightContent: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const { addLog } = useSystem();

  const [fights, setFights] = useState<BossFight[]>(() => db.getBossFights());
  const [editingBossId, setEditingBossId] = useState<string | null>(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  // Form states
  const [bossName, setBossName] = useState('');
  const [avatarSymbol, setAvatarSymbol] = useState('🐉');
  const [schoolClass, setSchoolClass] = useState('9º Ano A');
  const [description, setDescription] = useState('');
  const [maxHp, setMaxHp] = useState(1000);
  const [currentHp, setCurrentHp] = useState(1000);
  const [rewardXp, setRewardXp] = useState(300);
  const [rewardCoins, setRewardCoins] = useState(150);
  const [status, setStatus] = useState<'ACTIVE' | 'VICTORIOUS'>('ACTIVE');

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
    setBossName('');
    setAvatarSymbol('🐉');
    setSchoolClass('9º Ano A');
    setDescription('');
    setMaxHp(1000);
    setCurrentHp(1000);
    setRewardXp(300);
    setRewardCoins(150);
    setStatus('ACTIVE');
    setEditingBossId(null);
    setShowCreateForm(false);
  };

  const handleStartEdit = (boss: BossFight) => {
    setEditingBossId(boss.id);
    setBossName(boss.bossName);
    setAvatarSymbol(boss.avatarSymbol || '🐉');
    setSchoolClass(boss.schoolClass || '9º Ano A');
    setDescription(boss.description);
    setMaxHp(boss.maxHp);
    setCurrentHp(boss.currentHp);
    setRewardXp(boss.rewardXp);
    setRewardCoins(boss.rewardCoins);
    setStatus(boss.status);
    setShowCreateForm(true);
  };

  const handleSaveBoss = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bossName.trim()) return;

    const bossData: BossFight = {
      id: editingBossId || `boss-${Date.now()}`,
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

  const inputStyle: React.CSSProperties = {
    width: '100%', boxSizing: 'border-box', padding: '8px 12px', background: 'var(--bg-tertiary)',
    border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13,
  };
  const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 700 };

  return (
    <div className="card" style={{ padding: 24, textAlign: 'left', background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Swords size={22} style={{ color: 'var(--danger)' }} /> Desafio Colaborativo da Turma (Boss Fight)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Unam forças! O esforço da turma (aulas assistidas e chamadas) causa dano direto ao Chefão.
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isInstructorOrAdmin && (
            <button 
              className="btn btn-primary"
              style={{ padding: '6px 14px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: 6 }}
              onClick={() => { resetForm(); setShowCreateForm(true); }}
            >
              <Plus size={14} /> Novo Chefão no BD
            </button>
          )}

          {currentUser.role === 'STUDENT' && (
            <span className="badge badge-instructor" style={{ fontSize: 11, padding: '4px 12px' }}>
              {currentClass}
            </span>
          )}
        </div>
      </div>

      {/* FORM: Create or Edit Boss Fight */}
      {showCreateForm && (
        <form onSubmit={handleSaveBoss} style={{ background: 'var(--bg-secondary)', padding: 20, borderRadius: 'var(--radius-md)', border: '2px solid var(--primary)', marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
            <h4 style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
              <Edit3 size={16} style={{ color: 'var(--primary)' }} />
              {editingBossId ? `Editar Chefão: "${bossName}"` : 'Criar Novo Chefão para Turma'}
            </h4>
            <button type="button" className="btn btn-secondary" onClick={resetForm} style={{ padding: '3px 8px', fontSize: 12 }}>
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 12, marginBottom: 14 }}>
            <div>
              <label style={labelStyle}>Nome do Chefão *</label>
              <input type="text" value={bossName} onChange={e => setBossName(e.target.value)} style={inputStyle} placeholder="Ex: O Dragão dos Algoritmos" required />
            </div>

            <div>
              <label style={labelStyle}>Ícone / Emoji Avatar</label>
              <select value={avatarSymbol} onChange={e => setAvatarSymbol(e.target.value)} style={inputStyle}>
                <option value="🐉">🐉 Dragão Épico</option>
                <option value="👾">👾 Monstro Pixel</option>
                <option value="👹">👹 Oculto das Sombras</option>
                <option value="🤖">🤖 Golem de Código</option>
                <option value="🦁">🦁 Leão Guardião</option>
                <option value="🌑">🌑 Eclipse da Distração</option>
                <option value="⚡">⚡ Elemental Elétrico</option>
                <option value="👑">👑 Titã Rúnico</option>
              </select>
            </div>

            <div>
              <label style={labelStyle}>Turma Alvo da Escola</label>
              <select value={schoolClass} onChange={e => setSchoolClass(e.target.value)} style={inputStyle}>
                {availableSchoolClasses.map(sc => (
                  <option key={sc} value={sc}>{sc}</option>
                ))}
              </select>
            </div>

            <div>
              <label style={labelStyle}>Vida Máxima (HP)</label>
              <input type="number" min={100} value={maxHp} onChange={e => setMaxHp(Math.max(100, parseInt(e.target.value) || 100))} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Vida Atual (HP)</label>
              <input type="number" min={0} max={maxHp} value={currentHp} onChange={e => setCurrentHp(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Recompensa XP</label>
              <input type="number" min={10} value={rewardXp} onChange={e => setRewardXp(Math.max(10, parseInt(e.target.value) || 0))} style={inputStyle} />
            </div>

            <div>
              <label style={labelStyle}>Recompensa Moedas</label>
              <input type="number" min={0} value={rewardCoins} onChange={e => setRewardCoins(Math.max(0, parseInt(e.target.value) || 0))} style={inputStyle} />
            </div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={labelStyle}>Descrição do Desafio</label>
            <input type="text" value={description} onChange={e => setDescription(e.target.value)} style={inputStyle} placeholder="Instruções e lore do chefão..." />
          </div>

          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>
            <button type="submit" className="btn btn-primary" style={{ fontWeight: 800 }}>
              <Save size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
              {editingBossId ? 'Salvar Chefão no BD' : 'Criar Chefão no BD'}
            </button>
          </div>
        </form>
      )}

      {/* List of Active Boss Fights */}
      {activeFights.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', textAlign: 'center', padding: '24px 0', margin: 0 }}>
          Nenhum Chefão cadastrado no momento.
        </p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {activeFights.map(boss => {
            const hpPercent = Math.round((boss.currentHp / boss.maxHp) * 100);
            const isVictorious = boss.status === 'VICTORIOUS';

            return (
              <div
                key={boss.id}
                style={{
                  backgroundColor: 'var(--bg-secondary)',
                  border: isVictorious ? '2px solid var(--success)' : '1px solid var(--border)',
                  borderRadius: 'var(--radius-lg)',
                  padding: 20,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                  <div
                    style={{
                      width: 56,
                      height: 56,
                      borderRadius: 'var(--radius-full)',
                      background: isVictorious ? 'var(--success-glow)' : 'var(--danger-glow)',
                      border: `2px solid ${isVictorious ? 'var(--success)' : 'var(--danger)'}`,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '2rem',
                      flexShrink: 0,
                    }}
                  >
                    {boss.avatarSymbol || '🐉'}
                  </div>

                  <div style={{ flex: 1, minWidth: 200 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4, flexWrap: 'wrap', gap: 8 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                          {boss.bossName}
                        </h4>
                        {isInstructorOrAdmin && (
                          <span className="badge badge-secondary" style={{ fontSize: 10 }}>
                            {boss.schoolClass}
                          </span>
                        )}
                      </div>

                      <span style={{ fontSize: 12, fontWeight: 800, color: isVictorious ? 'var(--success)' : 'var(--danger)' }}>
                        {isVictorious ? 'DERROTADO! 🏆' : `HP: ${boss.currentHp} / ${boss.maxHp} (${hpPercent}%)`}
                      </span>
                    </div>

                    <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '0 0 10px' }}>
                      {boss.description}
                    </p>

                    {/* Health Bar */}
                    <div
                      style={{
                        width: '100%',
                        height: 14,
                        backgroundColor: 'var(--bg-tertiary)',
                        borderRadius: 'var(--radius-full)',
                        overflow: 'hidden',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div
                        style={{
                          width: `${hpPercent}%`,
                          height: '100%',
                          background: isVictorious
                            ? 'linear-gradient(90deg, #34d399 0%, #059669 100%)'
                            : 'linear-gradient(90deg, #ff7253 0%, #dc2626 100%)',
                          transition: 'width 0.4s ease',
                        }}
                      />
                    </div>
                  </div>
                </div>

                {/* Boss Fight Rewards & Action Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div style={{ display: 'flex', gap: 12, fontSize: 12, fontWeight: 700 }}>
                    <span style={{ color: 'var(--primary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Zap size={14} /> Recompensa de Turma: +{boss.rewardXp} XP
                    </span>
                    <span style={{ color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Sparkles size={14} /> +{boss.rewardCoins} Moedas
                    </span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    {/* Instructor Controls */}
                    {isInstructorOrAdmin && (
                      <>
                        <button
                          onClick={() => handleStartEdit(boss)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                          title="Editar Nome, HP e Recompensas deste Chefão"
                        >
                          <Edit3 size={13} /> Editar
                        </button>

                        <button
                          onClick={() => handleResetHp(boss)}
                          className="btn btn-secondary"
                          style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
                          title="Restaurar HP para 100%"
                        >
                          <RotateCcw size={13} /> Resetar HP
                        </button>

                        <button
                          onClick={() => handleDeleteBoss(boss)}
                          className="btn btn-danger"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          title="Excluir Chefão do BD"
                        >
                          <Trash2 size={13} />
                        </button>
                      </>
                    )}

                    {!isVictorious ? (
                      <button
                        onClick={() => handleAttackBoss(boss)}
                        className="btn btn-primary"
                        style={{ padding: '8px 16px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 6 }}
                      >
                        <Swords size={15} /> Atacar Chefão (-60 HP)
                      </button>
                    ) : (
                      <div style={{ color: 'var(--success)', fontWeight: 800, fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
                        <CheckCircle2 size={16} /> Recompensa Coletiva Reivindicada!
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
