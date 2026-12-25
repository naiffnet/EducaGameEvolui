import type React from 'react';
import { db } from '../../../db/database';
import { getRpgClassName, type User } from '../../../types';
import { Trash2, Eye, Edit3, BookOpen, GraduationCap, Users, IdCard, KeyRound } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { canSetPassword, viewerOf } from '../../../engine/AccessRules';
import { ROLE_LABELS } from '../../../config/roles';
import { ProgressBar } from '../../../components/ui/ProgressBar';

/** O que a linha pede para a tela fazer com a conta */
export type UserAction = 'profile' | 'academic' | 'enroll' | 'registration' | 'guardians' | 'edit' | 'password' | 'delete';

interface UserRowProps {
  user: User;
  striped: boolean;
  onAction: (action: UserAction, user: User) => void;
}

const actionStyle: React.CSSProperties = { padding: '5px 10px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 };

export function UserRow({ user, striped, onAction }: UserRowProps) {
  const { currentUser } = useAuth();
  // Contas de administração só são alteradas pela própria administração, e ninguém exclui a si mesmo
  const canManage = user.role === 'STUDENT' || (!!currentUser && canSetPassword(user, viewerOf(currentUser)));
  const canDelete = canManage && user.id !== currentUser?.id;
  const progress = user.role === 'STUDENT' ? db.getOverallProgress(user.id) : null;
  const avg = user.role === 'STUDENT' ? db.getAverageGrade(user.id) : null;

  return (
    <tr style={{ background: striped ? 'var(--bg-tertiary)' : 'transparent', transition: 'background 0.2s' }}>
      <td style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 38, height: 38, borderRadius: 12,
            background: user.role === 'STUDENT' ? 'rgba(139,92,246,0.15)' : user.role === 'INSTRUCTOR' ? 'rgba(59,130,246,0.15)' : 'rgba(245,158,11,0.15)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800,
            color: user.role === 'STUDENT' ? '#8b5cf6' : user.role === 'INSTRUCTOR' ? '#3b82f6' : '#f59e0b', fontSize: 14
          }}>
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: 14 }}>{user.name}</div>
            {user.rpgCharacter ? (
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                <span>⚔️ Nv.{user.rpgCharacter.level} {getRpgClassName(user.rpgCharacter.selectedClass)}</span>
                {user.schoolClass && <span style={{ color: 'var(--primary)', fontWeight: 600 }}>· 🏫 {user.schoolClass}</span>}
              </div>
            ) : (
              user.schoolClass && <div style={{ fontSize: 11, color: 'var(--primary)', fontWeight: 600 }}>🏫 {user.schoolClass}</div>
            )}
          </div>
        </div>
      </td>

      <td style={{ padding: '14px 18px', fontSize: 13, color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }}>
        <div>{user.email}</div>
        {user.registrationId && (
          <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 2 }}>
            Matrícula: <strong style={{ color: 'var(--text-secondary)' }}>{user.registrationId}</strong>
          </div>
        )}
      </td>

      <td style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
        <span className={`badge badge-${user.role.toLowerCase()}`} style={{ fontWeight: 700, padding: '4px 10px', borderRadius: 8 }}>
          {ROLE_LABELS[user.role]}
        </span>
      </td>

      <td style={{ padding: '14px 18px', borderBottom: '1px solid var(--border)', minWidth: 140 }}>
        {progress !== null ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <ProgressBar percent={progress} color={progress >= 70 ? 'var(--success)' : progress >= 40 ? 'var(--warning)' : 'var(--danger)'} style={{ flex: 1 }} />
              <span style={{ fontSize: 11, color: 'var(--text-secondary)', minWidth: 28 }}>{progress}%</span>
            </div>
            {avg !== null && (
              <div style={{ fontSize: 11, color: 'var(--text-tertiary)', marginTop: 4 }}>
                Média: <span style={{ color: avg >= 7 ? 'var(--success)' : avg >= 5 ? 'var(--warning)' : 'var(--danger)', fontWeight: 700 }}>{avg}</span>
              </div>
            )}
          </div>
        ) : (
          <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>N/A</span>
        )}
      </td>

      <td style={{ padding: '12px 14px', borderBottom: '1px solid var(--border)' }}>
        <div style={{ display: 'flex', gap: 6, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button
            onClick={() => onAction('profile', user)}
            className="btn btn-primary"
            style={actionStyle}
            title="Ver Perfil Detalhado"
          >
            <Eye size={13} /> Perfil
          </button>

          {user.role === 'STUDENT' && (
            <>
              <button
                onClick={() => onAction('academic', user)}
                className="btn btn-secondary"
                style={actionStyle}
                title="Histórico Escolar"
              >
                <GraduationCap size={13} /> Histórico
              </button>
              <button
                onClick={() => onAction('enroll', user)}
                className="btn btn-secondary"
                style={actionStyle}
                title="Gerenciar Matrículas"
              >
                <BookOpen size={13} /> Matrículas
              </button>
              <button
                onClick={() => onAction('registration', user)}
                className="btn btn-secondary"
                style={actionStyle}
                title="Cadastro Estendido"
              >
                <IdCard size={13} /> Cadastro
              </button>
            </>
          )}

          {(user.role === 'GUARDIAN' || user.role === 'STUDENT') && (
            <button
              onClick={() => onAction('guardians', user)}
              className="btn btn-secondary"
              style={actionStyle}
              title="Gerenciar Vínculos Familiares"
            >
              <Users size={13} /> Vínculos
            </button>
          )}

          {canManage && <button
            onClick={() => onAction('edit', user)}
            className="btn btn-secondary"
            style={actionStyle}
            title="Editar Registro"
          >
            <Edit3 size={13} /> Editar
          </button>}

          {canManage && <button
            onClick={() => onAction('password', user)}
            className="btn btn-secondary"
            style={actionStyle}
            title="Redefinir Senha de Acesso"
          >
            <KeyRound size={13} />
          </button>}

          {canDelete && <button
            onClick={() => onAction('delete', user)}
            className="btn btn-secondary"
            style={{ ...actionStyle, color: 'var(--danger)', borderColor: 'var(--danger)' }}
            title="Excluir Usuário"
          >
            <Trash2 size={13} />
          </button>}
        </div>
      </td>
    </tr>
  );
}
