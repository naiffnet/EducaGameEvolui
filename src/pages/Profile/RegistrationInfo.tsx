import type { User } from '../../types';
import { IdCard, Phone } from 'lucide-react';
import { formatDate } from '../../lib/dates';

/** Cadastro estendido do aluno (somente leitura) */
export function RegistrationInfo({ user }: { user: User }) {
  if (!user.registrationId && !user.birthDate && !user.phoneNumber && !user.guardianName) return null;
  return (
    <div style={{
      display: 'flex', flexWrap: 'wrap', gap: '20px', marginBottom: '24px',
      padding: '16px 20px', borderRadius: '14px', background: 'var(--bg-secondary)', border: '1px solid var(--border)',
    }}>
      {user.registrationId && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}><IdCard size={13} /> Matrícula</div>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user.registrationId}</div>
        </div>
      )}
      {user.birthDate && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Nascimento</div>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{formatDate(user.birthDate)}</div>
        </div>
      )}
      {user.phoneNumber && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', display: 'flex', alignItems: 'center', gap: '4px' }}><Phone size={13} /> Telefone</div>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user.phoneNumber}</div>
        </div>
      )}
      {user.guardianName && (
        <div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)' }}>Responsável</div>
          <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{user.guardianName}{user.guardianPhone && ` · ${user.guardianPhone}`}</div>
        </div>
      )}
    </div>
  );
}
