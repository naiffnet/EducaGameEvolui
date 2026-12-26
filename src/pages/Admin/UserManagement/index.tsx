import React, { useState } from 'react';
import { db } from '../../../db/database';
import type { User } from '../../../types';
import { useSystem } from '../../../context/SystemContext';
import { hashPassword } from '../../../engine/AuthUtils';
import { UserPlus, Users, ChevronLeft } from 'lucide-react';
import { Profile } from '../../Profile';
import { AcademicHistory } from '../../Student/AcademicHistory';
import { useUserList } from './useUserList';
import { useNewUser } from './useNewUser';
import { EnrollModal } from './EnrollModal';
import { RegistrationModal } from './RegistrationModal';
import { PasswordResetModal } from './PasswordResetModal';
import { GuardianLinkModal } from './GuardianLinkModal';
import type { UserAction } from './UserRow';
import { UserTable } from './UserTable';
import { UserFilters } from './UserFilters';
import { NewUserForm } from './NewUserForm';
import { CategoryTabs } from './CategoryTabs';
import { Pagination } from './Pagination';
import { SummaryCards } from './SummaryCards';
import { AccessInfo } from './AccessInfo';

/** Gestão de contas: lista com filtros, cadastro, edição, matrículas, vínculos e senha. */
export const UserManagement: React.FC = () => {
  const { addLog } = useSystem();
  const { users, loadUsers, counts, isStudentOnlyMode, paginatedUsers, filters, paging } = useUserList();
  const newUser = useNewUser(created => {
    loadUsers();
    addLog('Criação de Usuário', `Novo usuário criado: ${created.name} (${created.role})`, 'success');
  });
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  /** Janela ou tela aberta sobre a lista, e a conta dela */
  const [opened, setOpened] = useState<{ action: UserAction; user: User } | null>(null);
  const close = () => setOpened(null);
  const backToList = () => { close(); loadUsers(); };

  const handleDeleteUser = (userId: string, userName: string) => {
    if (!window.confirm(`Excluir "${userName}"? A conta, as mensagens e os vínculos são apagados. Notas, frequência e cobranças ficam guardadas, como a lei exige da escola.`)) return;
    db.deleteUser(userId);
    loadUsers();
    addLog('Exclusão de Usuário', `Usuário ${userName} excluído da base de dados.`, 'error');
  };

  const saveUser = (updated: User, action: string, details: string, status: 'success' | 'warning' = 'success') => {
    db.updateUser(updated);
    loadUsers();
    addLog(action, details, status);
  };

  const handleAction = (action: UserAction, user: User) => {
    if (action === 'edit') setEditingUserId(user.id);
    else if (action === 'delete') handleDeleteUser(user.id, user.name);
    else setOpened({ action, user });
  };

  if (opened?.action === 'profile' || opened?.action === 'academic') {
    return (
      <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'left' }}>
        <button
          onClick={backToList}
          className="btn btn-secondary"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 20, padding: '8px 16px' }}
        >
          <ChevronLeft size={18} /> Voltar para a Gestão de Usuários
        </button>
        {opened.action === 'profile'
          ? <Profile userId={opened.user.id} onBack={backToList} />
          : <AcademicHistory userId={opened.user.id} onBack={backToList} />}
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '4px 0' }} role="region" aria-label="Gerenciador de Usuários">
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24, flexWrap: 'wrap', gap: 16 }}>
        <div>
          <h2 style={{ fontSize: '1.6rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
            <Users size={28} className="text-brand" /> {isStudentOnlyMode ? 'Gestão de Alunos' : 'Gestão Integrada de Usuários'}
          </h2>
          <p className="text-soft m-0 fs-14">
            {isStudentOnlyMode ? 'Controle de alunos matriculados · Filtros por turma · Matrículas · Vínculos familiares' : 'Controle de perfis por categoria · Filtros de turma · Matrículas · Vínculos familiares · RBAC'}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => newUser.setOpen(!newUser.open)} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px', fontSize: 14 }}>
          <UserPlus size={18} /> {isStudentOnlyMode ? 'Novo Aluno' : 'Novo Usuário'}
        </button>
      </div>

      <SummaryCards users={users} />
      {newUser.open && <NewUserForm {...newUser} />}
      {/* Na Gestão de Alunos (professor) não há categorias */}
      {!isStudentOnlyMode && <CategoryTabs active={filters.activeTab} counts={counts} onChange={filters.setActiveTab} />}
      <UserFilters {...filters} />

      <UserTable
        users={paginatedUsers}
        isEmpty={paging.total === 0}
        editingId={editingUserId}
        onSaveEdit={updated => {
          setEditingUserId(null);
          saveUser(updated, 'Edição de Usuário', `Dados de ${updated.name} (${updated.role}) atualizados.`);
        }}
        onCancelEdit={() => setEditingUserId(null)}
        onAction={handleAction}
      >
        {paging.total > 0 && <Pagination {...paging} />}
      </UserTable>

      {opened?.action === 'enroll' && <EnrollModal user={opened.user} onClose={backToList} onSave={loadUsers} />}
      {opened?.action === 'registration' && (
        <RegistrationModal
          user={opened.user}
          onClose={close}
          onSave={updated => { close(); saveUser(updated, 'Cadastro Atualizado', `Cadastro estendido de ${updated.name} atualizado.`); }}
        />
      )}
      {opened?.action === 'password' && (
        <PasswordResetModal
          user={opened.user}
          onClose={close}
          onSave={password => {
            const { user } = opened;
            close();
            saveUser({ ...user, passwordHash: hashPassword(password, user.email) }, 'Senha Redefinida', `Senha de ${user.name} foi redefinida pelo administrador.`, 'warning');
          }}
        />
      )}
      {opened?.action === 'guardians' && <GuardianLinkModal user={opened.user} allUsers={users} onClose={close} onRefresh={loadUsers} />}

      <AccessInfo />
    </div>
  );
};
