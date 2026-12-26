import type React from 'react';
import { useAuth } from '../../context/AuthContext';
import type { User } from '../../types';
import { Swords, Plus } from 'lucide-react';
import { BOSS_DAMAGE } from '../../engine/BossFightEngine';
import { EmptyState } from '../ui/EmptyState';
import { useBossFights } from './useBossFights';
import { BossForm } from './BossForm';
import { BossCard } from './BossCard';

export const ClassBossFight: React.FC = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return null;
  return <ClassBossFightContent currentUser={currentUser} />;
};

const ClassBossFightContent: React.FC<{ currentUser: User }> = ({ currentUser }) => {
  const state = useBossFights(currentUser);
  const { isInstructorOrAdmin, currentClass, activeFights, showCreateForm, setShowCreateForm, resetForm } = state;

  return (
    <div className="card" style={{ padding: 24, textAlign: 'left', background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: 0, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Swords size={22} className="text-danger" /> Desafio Colaborativo da Turma (Boss Fight)
          </h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', margin: '4px 0 0' }}>
            Unam forças! O Chefão perde vida com o que a turma aprende: {BOSS_DAMAGE.skill} HP por habilidade dominada e {BOSS_DAMAGE.mission} HP por missão aprovada pelo professor.
          </p>
        </div>

        <div className="row gap-10">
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

      {showCreateForm && <BossForm {...state} />}

      {activeFights.length === 0 ? (
        <EmptyState>Nenhum Chefão cadastrado no momento.</EmptyState>
      ) : (
        <div className="stack gap-16">
          {activeFights.map(progress => <BossCard key={progress.boss.id} progress={progress} state={state} />)}
        </div>
      )}
    </div>
  );
};
