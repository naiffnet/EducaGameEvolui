import { type Mission, MISSION_TYPE_LABELS } from '../../../types';
import { Users, Zap, Ban, Trophy, Coins, Edit3, Copy, Trash2 } from 'lucide-react';
import type { MissionData } from './useMissionData';

interface MissionCardProps {
  mission: Mission;
  approvedCount: number;
  audienceSize: number;
  skillLabel: MissionData['skillLabel'];
  onEdit: () => void;
  onClone: () => void;
  onCloseEarly: () => void;
  onDelete: () => void;
}

export function MissionCard({ mission, approvedCount, audienceSize, skillLabel, onEdit, onClone, onCloseEarly, onDelete }: MissionCardProps) {
  const expired = new Date(mission.dueAt).getTime() < Date.now();
  return (
    <div className="card" style={{ padding: 18, opacity: mission.closedEarly || expired ? 0.75 : 1 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: 280 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <strong style={{ fontSize: '1.1rem', color: 'var(--text-primary)' }}>{mission.title}</strong>
            <span className="badge badge-primary" style={{ fontSize: 10 }}>
              {MISSION_TYPE_LABELS[mission.type] || mission.type}
            </span>
            {mission.category && (
              <span className="badge badge-secondary" style={{ fontSize: 10 }}>
                {mission.category}
              </span>
            )}
            {mission.milestoneType === 'HERO' && (
              <span className="badge badge-warning" style={{ fontSize: 10, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Trophy size={11} /> Marco de Herói
              </span>
            )}
            {mission.skillId && (
              <span className="badge badge-success" style={{ fontSize: 10 }}>Avalia: {skillLabel(mission.skillId) ?? 'habilidade removida'}</span>
            )}
          </div>

          <p style={{ fontSize: '0.88rem', color: 'var(--text-secondary)', margin: '8px 0 12px 0', lineHeight: 1.4 }}>
            {mission.description}
          </p>

          {/* Attribute Pills */}
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
            <span style={{ color: 'var(--primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <Zap size={13} /> +{mission.xpReward} XP
            </span>
            {mission.coinsReward && (
              <span style={{ color: 'var(--accent)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Coins size={13} /> +{mission.coinsReward} Moedas
              </span>
            )}
            {mission.statBonus && (
              <span style={{ color: 'var(--success)', fontWeight: 700 }}>
                Bônus: {mission.statBonus.strength ? `+${mission.statBonus.strength} FOR ` : ''}
                {mission.statBonus.intelligence ? `+${mission.statBonus.intelligence} INT ` : ''}
                {mission.statBonus.dexterity ? `+${mission.statBonus.dexterity} DES` : ''}
              </span>
            )}
            <span>
              <Users size={12} style={{ verticalAlign: 'middle' }} /> Concluídas: <strong style={{ color: 'var(--text-primary)' }}>{approvedCount}/{audienceSize}</strong>
            </span>
            <span>
              Prazo: <strong style={{ color: expired ? 'var(--danger)' : 'var(--text-primary)' }}>{new Date(mission.dueAt).toLocaleDateString('pt-BR')}</strong>
            </span>
          </div>
        </div>

        {/* Actions Toolbar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            onClick={onEdit}
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
            title="Editar Atributos da Missão"
          >
            <Edit3 size={13} /> Editar
          </button>

          <button
            onClick={onClone}
            className="btn btn-secondary"
            style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
            title="Duplicar esta Missão no BD"
          >
            <Copy size={13} /> Clonar
          </button>

          {!mission.closedEarly && !expired && (
            <button
              onClick={onCloseEarly}
              className="btn btn-secondary"
              style={{ padding: '6px 12px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
              title="Encerrar Inscrições Antecipadamente"
            >
              <Ban size={13} /> Encerrar
            </button>
          )}

          <button
            onClick={onDelete}
            className="btn btn-danger"
            style={{ padding: '6px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}
            title="Excluir Definitivamente do BD"
          >
            <Trash2 size={13} />
          </button>
        </div>
      </div>
    </div>
  );
}
