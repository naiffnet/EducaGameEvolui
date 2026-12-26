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
          <div className="row fs-xs text-faint gap-4"><IdCard size={13} /> Matrícula</div>
          <div className="text-main semibold">{user.registrationId}</div>
        </div>
      )}
      {user.birthDate && (
        <div>
          <div className="fs-xs text-faint">Nascimento</div>
          <div className="text-main semibold">{formatDate(user.birthDate)}</div>
        </div>
      )}
      {user.phoneNumber && (
        <div>
          <div className="row fs-xs text-faint gap-4"><Phone size={13} /> Telefone</div>
          <div className="text-main semibold">{user.phoneNumber}</div>
        </div>
      )}
      {user.guardianName && (
        <div>
          <div className="fs-xs text-faint">Responsável</div>
          <div className="text-main semibold">{user.guardianName}{user.guardianPhone && ` · ${user.guardianPhone}`}</div>
        </div>
      )}
    </div>
  );
}
