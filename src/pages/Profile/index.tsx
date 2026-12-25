import React, { useState } from 'react';
import { AcademicHistory } from '../Student/AcademicHistory';
import { User as UserIcon, Zap, ArrowLeft, MessageSquare, GraduationCap } from 'lucide-react';
import { useProfile } from './useProfile';
import { ProfileBanner } from './ProfileBanner';
import { RegistrationInfo } from './RegistrationInfo';
import { EditProfileForm } from './EditProfileForm';
import { HeroPanel } from './HeroPanel';
import { TeacherNotes } from './TeacherNotes';
import { AchievementsPanel } from './AchievementsPanel';

type ProfileTab = 'geral' | 'historico' | 'pareceres' | 'rpg';

interface ProfileProps {
  userId?: string;
  onBack?: () => void;
}

export const Profile: React.FC<ProfileProps> = ({ userId, onBack }) => {
  const { targetUser, isInstructorOrAdmin, saveAndApplyUser, handleChangeClass, saveStatus, isEditing, setIsEditing, form, notes } = useProfile(userId);
  const [activeTab, setActiveTab] = useState<ProfileTab>('geral');

  if (!targetUser) {
    return (
      <div style={{ padding: '40px', textAlign: 'center' }}>
        <h2>Usuário não encontrado</h2>
        {onBack && (
          <button className="btn btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} /> Voltar
          </button>
        )}
      </div>
    );
  }

  const isStudent = targetUser.role === 'STUDENT';
  const hero = targetUser.rpgCharacter;
  const nextLevelXp = (hero?.level || 1) * 200;

  // Tab nav labels — only show RPG/historico tabs for students
  const tabs: { id: ProfileTab; label: string; icon: React.ReactNode }[] = [
    { id: 'geral', label: 'Perfil Geral', icon: <UserIcon size={15} /> },
    ...(isStudent ? [
      { id: 'historico' as ProfileTab, label: 'Histórico Escolar', icon: <GraduationCap size={15} /> },
      { id: 'pareceres' as ProfileTab, label: 'Pareceres', icon: <MessageSquare size={15} /> },
      { id: 'rpg' as ProfileTab, label: 'Personagem RPG', icon: <Zap size={15} /> },
    ] : [
      { id: 'pareceres' as ProfileTab, label: 'Pareceres', icon: <MessageSquare size={15} /> },
    ]),
  ];

  return (
    <div style={{ maxWidth: '960px', margin: '0 auto', textAlign: 'left' }}>
      {onBack && (
        <button
          className="btn btn-secondary"
          onClick={onBack}
          style={{ marginBottom: '20px', display: 'inline-flex', alignItems: 'center', gap: '8px' }}
        >
          <ArrowLeft size={16} /> Voltar para Gerenciamento
        </button>
      )}

      <ProfileBanner user={targetUser} nextLevelXp={nextLevelXp} isEditing={isEditing} setIsEditing={setIsEditing} />
      {isStudent && <RegistrationInfo user={targetUser} />}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 28, borderBottom: '1px solid var(--border)', paddingBottom: 0, overflowX: 'auto' }}>
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            aria-pressed={activeTab === tab.id}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0, whiteSpace: 'nowrap',
              padding: '10px 16px', background: 'none', border: 'none',
              cursor: 'pointer', fontSize: 14, fontWeight: 600,
              color: activeTab === tab.id ? 'var(--accent)' : 'var(--text-secondary)',
              borderBottom: activeTab === tab.id ? '2px solid var(--accent)' : '2px solid transparent',
              transition: 'all 0.2s', marginBottom: -1,
            }}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Histórico Escolar Tab */}
      {activeTab === 'historico' && (
        <AcademicHistory userId={targetUser.id} />
      )}

      {isEditing && <EditProfileForm {...form} />}

      {saveStatus === 'success' && (
        <div className="badge badge-success" style={{ padding: '12px', fontSize: '1rem', width: '100%', marginBottom: '20px', textAlign: 'center' }}>
          Dados salvos com sucesso!
        </div>
      )}

      {activeTab === 'geral' && (
        <div className="split-layout" style={{ display: 'grid', gridTemplateColumns: isStudent ? '2fr 1fr' : '1fr', gap: '32px' }}>
          <div>
            {isStudent && hero && (
              <HeroPanel
                user={targetUser}
                hero={hero}
                nextLevelXp={nextLevelXp}
                onSaveHero={rpgCharacter => saveAndApplyUser({ ...targetUser, rpgCharacter })}
                onChangeClass={handleChangeClass}
              />
            )}
            {!isStudent && <TeacherNotes notes={targetUser.teacherNotes} canEdit={isInstructorOrAdmin} editor={notes} />}
          </div>
          {isStudent && <AchievementsPanel user={targetUser} />}
        </div>
      )}
    </div>
  );
};
