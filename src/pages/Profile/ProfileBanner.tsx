import { useAuth } from '../../context/AuthContext';
import { canManageAccount, viewerOf } from '../../engine/AccessRules';
import { getRpgClassName, type User } from '../../types';
import { RpgAvatar } from '../../components/RpgAvatar';
import { resolveHeroSpec, getSpecName, getHeroFamily } from '../../engine/HeroCatalog';
import { User as UserIcon, Mail, Zap, Sparkles, GraduationCap, IdCard, Edit3, Shield } from 'lucide-react';
import { ROLE_BADGE_STYLE, ROLE_LABELS } from '../../config/roles';
import { StudentStats } from './StudentStats';

interface ProfileBannerProps {
  user: User;
  nextLevelXp: number;
  isEditing: boolean;
  setIsEditing: (editing: boolean) => void;
}

/** Topo do perfil: herói, nome, função, contato e números do aluno */
export function ProfileBanner({ user, nextLevelXp, isEditing, setIsEditing }: ProfileBannerProps) {
  const { currentUser } = useAuth();
  const canEdit = !!currentUser && canManageAccount(user, viewerOf(currentUser));
  return (
    <div
      className="card profile-hero-banner"
      style={{
        position: 'relative',
        overflow: 'hidden',
        borderRadius: 'var(--radius-lg)',
        background: 'linear-gradient(135deg, var(--bg-secondary) 0%, var(--bg-tertiary) 100%)',
        border: '1px solid var(--border)',
        padding: '32px 36px',
        marginBottom: '32px',
        boxShadow: 'var(--shadow-lg)',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
      }}
    >
      {/* Background Decorative Ambient Glow Orb */}
      <div
        style={{
          position: 'absolute',
          top: '-50px',
          right: '-50px',
          width: '260px',
          height: '260px',
          borderRadius: 'var(--radius-full)',
          background: user.role === 'ADMIN' ? 'var(--danger-glow)' : user.role === 'INSTRUCTOR' ? 'var(--accent-glow)' : 'var(--primary-glow)',
          filter: 'blur(60px)',
          pointerEvents: 'none',
          opacity: 0.85,
        }}
      />

      {/* Top Main Section: Avatar, Info, Actions */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '24px',
          position: 'relative',
          zIndex: 1,
        }}
      >
        {/* Avatar + Main Details */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '24px', flexWrap: 'wrap', flex: 1, minWidth: '300px' }}>
          {/* Avatar Frame with Level Badge Overlay */}
          <div style={{ position: 'relative', display: 'inline-flex', flexShrink: 0 }}>
            {user.rpgCharacter?.selectedClass ? (
              <RpgAvatar
                rpgClass={user.rpgCharacter.selectedClass}
                level={user.rpgCharacter.level}
                size={108}
                gender={user.rpgCharacter.gender || 'MALE'}
                heroSpecId={user.rpgCharacter.heroSpecId}
                appearance={user.rpgCharacter.appearance}
                avatarStyle={user.rpgCharacter.avatarStyle || 'EPIC_ADULT'}
                birthDate={user.birthDate}
              />
            ) : (
              <div
                style={{
                  width: '108px',
                  height: '108px',
                  borderRadius: 'var(--radius-full)',
                  background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#fff',
                  fontWeight: 800,
                  fontSize: '2.5rem',
                  boxShadow: 'var(--shadow-md)',
                  border: '3px solid var(--border)'
                }}
              >
                {user.name[0]}
              </div>
            )}

            {/* RPG Level Badge Overlay */}
            {user.rpgCharacter && (
              <div
                style={{
                  position: 'absolute',
                  bottom: '-6px',
                  left: '50%',
                  transform: 'translateX(-50%)',
                  backgroundColor: 'var(--bg-secondary)',
                  border: '2px solid var(--accent)',
                  color: 'var(--accent)',
                  fontWeight: 800,
                  fontSize: '0.72rem',
                  padding: '2px 10px',
                  borderRadius: 'var(--radius-full)',
                  whiteSpace: 'nowrap',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                }}
              >
                <Zap size={12} fill="var(--accent)" /> Nível {user.rpgCharacter.level}
              </div>
            )}
          </div>

          {/* Name, Role Badge, Email, Class Title */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
              <h1 style={{ fontSize: '2.1rem', fontWeight: '800', margin: 0, letterSpacing: '-0.03em', color: 'var(--text-primary)' }}>
                {user.name}
              </h1>

              {/* Role Pill Badge */}
              <span
                style={{
                  fontSize: '0.75rem',
                  padding: '4px 12px',
                  borderRadius: 'var(--radius-full)',
                  fontWeight: 800,
                  letterSpacing: '0.04em',
                  textTransform: 'uppercase',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  boxShadow: '0 2px 6px rgba(0,0,0,0.06)',
                  ...ROLE_BADGE_STYLE[user.role],
                }}
              >
                {user.role === 'STUDENT' && <GraduationCap size={14} />}
                {user.role === 'INSTRUCTOR' && <Sparkles size={14} />}
                {user.role === 'ADMIN' && <Shield size={14} />}
                {user.role === 'MAINTENANCE' && <IdCard size={14} />}
                {user.role === 'GUARDIAN' && <UserIcon size={14} />}
                {ROLE_LABELS[user.role]}
              </span>
            </div>

            {/* Email & RPG Class Subtitle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flexWrap: 'wrap', marginTop: 2 }}>
              <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                <Mail size={15} style={{ color: 'var(--primary)' }} />
                <span>{user.email}</span>
              </div>

              {user.rpgCharacter?.selectedClass && (
                <div
                  style={{
                    fontSize: '0.85rem',
                    fontWeight: 800,
                    color: 'var(--accent)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    background: 'var(--accent-glow)',
                    padding: '3px 10px',
                    borderRadius: 'var(--radius-md)',
                    border: '1px solid var(--accent)',
                  }}
                >
                  {(() => {
                    const ch = user.rpgCharacter;
                    const g = ch.gender || 'MALE';
                    const hero = resolveHeroSpec(ch.heroSpecId, ch.selectedClass);
                    return hero
                      ? <><span>{getHeroFamily(hero.familyId).emoji}</span><span>{getSpecName(hero, g)}</span></>
                      : <span>{getRpgClassName(ch.selectedClass!, g)}</span>;
                  })()}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        {canEdit && <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {isEditing ? (
            <button
              className="btn btn-secondary"
              onClick={() => setIsEditing(false)}
              style={{ padding: '10px 18px', borderRadius: 'var(--radius-md)', fontWeight: 700 }}
            >
              Cancelar
            </button>
          ) : (
            <button
              className="btn btn-primary"
              onClick={() => setIsEditing(true)}
              style={{
                padding: '10px 20px',
                borderRadius: 'var(--radius-md)',
                fontWeight: 800,
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                boxShadow: 'var(--shadow-md)',
              }}
            >
              <Edit3 size={16} /> Editar Dados
            </button>
          )}
        </div>}
      </div>

      {user.role === 'STUDENT' && user.rpgCharacter && <StudentStats user={user} hero={user.rpgCharacter} nextLevelXp={nextLevelXp} />}
    </div>
  );
}
