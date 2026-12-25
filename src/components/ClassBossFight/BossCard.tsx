import type { BossFight } from '../../types';
import { Swords, Zap, Sparkles, CheckCircle2, Edit3, Trash2, RotateCcw } from 'lucide-react';
import type { BossFightsState } from './useBossFights';

/** Um chefão: vida, recompensas e ações */
export function BossCard({ boss, state }: { boss: BossFight; state: BossFightsState }) {
  const { isInstructorOrAdmin, handleStartEdit, handleResetHp, handleDeleteBoss, handleAttackBoss } = state;
  const hpPercent = Math.round((boss.currentHp / boss.maxHp) * 100);
  const isVictorious = boss.status === 'VICTORIOUS';

  return (
    <div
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
}
