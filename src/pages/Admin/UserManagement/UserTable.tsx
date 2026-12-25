import type React from 'react';
import type { User } from '../../../types';
import { EditRow } from './EditRow';
import { UserRow, type UserAction } from './UserRow';

interface UserTableProps {
  users: User[];
  /** A busca não encontrou ninguém (diferente de uma página vazia) */
  isEmpty: boolean;
  /** Conta em edição na própria linha */
  editingId: string | null;
  onSaveEdit: (user: User) => void;
  onCancelEdit: () => void;
  onAction: (action: UserAction, user: User) => void;
  /** Rodapé (paginação) */
  children: React.ReactNode;
}

const headStyle: React.CSSProperties = { padding: '14px 18px', fontSize: 12, fontWeight: 700, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)', textTransform: 'uppercase', letterSpacing: '0.5px' };

export function UserTable({ users, isEmpty, editingId, onSaveEdit, onCancelEdit, onAction, children }: UserTableProps) {
  return (
    <div className="card" style={{ padding: 0, overflow: 'hidden', borderRadius: 20, boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-tertiary)' }}>
              <th style={{ ...headStyle, textAlign: 'left' }}>Usuário / Detalhes</th>
              <th style={{ ...headStyle, textAlign: 'left' }}>Contato / Matrícula</th>
              <th style={{ ...headStyle, textAlign: 'left' }}>Perfil / Função</th>
              <th style={{ ...headStyle, textAlign: 'left', minWidth: 140 }}>Desempenho</th>
              <th style={{ ...headStyle, textAlign: 'center', minWidth: 320 }}>Ações Rápidas</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user, idx) => (editingId === user.id
              ? <EditRow key={user.id} user={user} onSave={onSaveEdit} onCancel={onCancelEdit} />
              : <UserRow key={user.id} user={user} striped={idx % 2 !== 0} onAction={onAction} />
            ))}

            {isEmpty && (
              <tr>
                <td colSpan={5} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-tertiary)' }}>
                  <div style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 4 }}>Nenhum usuário encontrado</div>
                  <div style={{ fontSize: 13 }}>Tente ajustar a busca por nome/e-mail ou trocar de aba.</div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      {children}
    </div>
  );
}
