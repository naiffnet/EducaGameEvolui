import { hasBossReward, type BossProgress } from '../../engine/BossFightEngine';
import { Gift, Zap, Sparkles, CheckCircle2, Edit3, Trash2, RotateCcw } from 'lucide-react';
import type { BossFightsState } from './useBossFights';

/** Um chefão: vida, recompensas e ações */
export function BossCard({ progress, state }: { progress: BossProgress; state: BossFightsState }) {
  const { currentUser, isInstructorOrAdmin, handleStartEdit, handleResetHp, handleDeleteBoss, handleClaimReward } = state;
  const { boss, hp, skills, missions } = progress;
  const hpPercent = Math.round((hp / boss.maxHp) * 100);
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
      <div className="row gap-16 wrap">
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
            <div className="row gap-8">
              <h4 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0, color: 'var(--text-primary)' }}>
                {boss.bossName}
              </h4>
              {isInstructorOrAdmin && (
                <span className="badge badge-secondary fs-10">
                  {boss.schoolClass}
                </span>
              )}
            </div>

            <span style={{ fontSize: 12, fontWeight: 800, color: isVictorious ? 'var(--success)' : 'var(--danger)' }}>
              {isVictorious ? 'DERROTADO! 🏆' : `HP: ${hp} / ${boss.maxHp} (${hpPercent}%)`}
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
          <p className="fs-12 text-soft mt-8 mb-0">
            Conquistas da turma: <strong>📘 {skills} {skills === 1 ? 'habilidade dominada' : 'habilidades dominadas'}</strong> · <strong>⚔️ {missions} {missions === 1 ? 'missão aprovada' : 'missões aprovadas'}</strong>
          </p>
        </div>
      </div>

      {/* Boss Fight Rewards & Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, borderTop: '1px solid var(--border)', paddingTop: 12 }}>
        <div className="flex gap-12 fs-12 bold">
          <span className="row text-brand gap-4">
            <Zap size={14} /> Recompensa de Turma: +{boss.rewardXp} XP
          </span>
          <span className="row text-accent gap-4">
            <Sparkles size={14} /> +{boss.rewardCoins} Moedas
          </span>
        </div>

        <div className="row gap-8">
          {/* Instructor Controls */}
          {isInstructorOrAdmin && (
            <>
              <button
                onClick={() => handleStartEdit(progress)}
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
                title="Restaurar HP para 100% (quem já recebeu a recompensa não recebe de novo)"
              >
                <RotateCcw size={13} /> Resetar HP
              </button>

              <button
                onClick={() => handleDeleteBoss(boss)}
                className="btn btn-danger btn-sm"
                title="Excluir Chefão do BD"
              >
                <Trash2 size={13} />
              </button>
            </>
          )}

          {isVictorious && currentUser.role === 'STUDENT' && (hasBossReward(currentUser, boss.id) ? (
            <div className="row gap-4 fs-12 extrabold text-success">
              <CheckCircle2 size={16} /> Recompensa recebida! Conte como foi no Diário do Herói, no Quadro de Missões.
            </div>
          ) : (
            <button onClick={() => handleClaimReward(boss)} className="btn btn-primary btn-sm">
              <Gift size={15} /> Receber recompensa
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
