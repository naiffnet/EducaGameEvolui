import type { RpgCharacter } from '../../../types';
import { RpgAvatar } from '../../../components/RpgAvatar';
import { Modal } from '../../../components/ui/Modal';
import type { LevelUp } from './useEvolution';

export function LevelUpModal({ levelUp, hero, onClose }: { levelUp: LevelUp; hero: RpgCharacter; onClose: () => void }) {
  return (
    <Modal
      labelledBy="levelup-title"
      onClose={onClose}
      backdrop="rgba(10, 11, 30, 0.8)"
      blur={8}
      panelClassName="card"
      panelStyle={{
        width: 450,
        backgroundColor: 'var(--bg-secondary)',
        border: '4px solid var(--accent)',
        borderRadius: 'var(--radius-lg)',
        padding: '40px',
        textAlign: 'center',
        boxShadow: 'var(--shadow-glow)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '20px'
      }}
    >
      <h2
        id="levelup-title"
        style={{
          fontSize: '2rem',
          fontWeight: '900',
          color: 'var(--accent)',
          margin: 0,
          textShadow: '0 2px 10px rgba(255, 183, 39, 0.3)'
        }}
      >
        🌟 LEVEL UP! 🌟
      </h2>
      <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', margin: 0 }}>
        Sua persistência rendeu frutos! Seu herói de aprendizado evoluiu!
      </p>

      <div style={{ margin: '10px 0' }}>
        <RpgAvatar
          rpgClass={hero.selectedClass}
          level={hero.level}
          gender={hero.gender || 'MALE'}
          heroSpecId={hero.heroSpecId}
          appearance={hero.appearance}
          size={140}
        />
      </div>

      <div>
        <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>
          Nível {levelUp.oldLevel} ➔ Nível {levelUp.newLevel}
        </span>
        <div
          style={{
            marginTop: '12px',
            backgroundColor: 'var(--primary-glow)',
            border: '1px solid rgba(94, 58, 238, 0.2)',
            color: 'var(--primary)',
            fontWeight: 'bold',
            fontSize: '0.85rem',
            padding: '8px 16px',
            borderRadius: 'var(--radius-full)',
            display: 'inline-block'
          }}
        >
          ⚡ Nova Skill: {levelUp.newSkill}
        </div>
      </div>

      <button
        className="btn btn-primary"
        style={{
          backgroundColor: 'var(--accent)',
          borderColor: 'var(--accent)',
          color: '#000000',
          fontWeight: '900',
          width: '100%',
          padding: '12px',
          fontSize: '1rem',
          boxShadow: '0 4px 12px rgba(255, 183, 39, 0.3)'
        }}
        onClick={onClose}
      >
        Continuar Aventura ⚔️
      </button>
    </Modal>
  );
}
