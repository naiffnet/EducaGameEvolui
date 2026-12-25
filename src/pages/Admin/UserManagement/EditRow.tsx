import React, { useState } from 'react';
import type { User, UserRole } from '../../../types';
import { Save, X } from 'lucide-react';
import { ROLE_LABELS } from '../../../config/roles';

interface EditRowProps {
  user: User;
  onSave: (updated: User) => void;
  onCancel: () => void;
}

/** Edição do cadastro básico na própria linha da tabela */
export const EditRow: React.FC<EditRowProps> = ({ user, onSave, onCancel }) => {
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [role, setRole] = useState<UserRole>(user.role);
  const [schoolClass, setSchoolClass] = useState(user.schoolClass || '');

  const handleSave = () => {
    if (!name.trim() || !email.trim()) return;
    onSave({ ...user, name: name.trim(), email: email.trim(), role, schoolClass: schoolClass.trim() || undefined });
  };

  const inputStyle: React.CSSProperties = {
    background: 'var(--bg-tertiary)', border: '1px solid var(--primary)',
    borderRadius: 8, padding: '6px 10px', color: 'var(--text-primary)', fontSize: 13, width: '100%',
  };

  return (
    <tr style={{ background: 'rgba(139,92,246,0.08)' }}>
      <td style={{ padding: '10px 16px' }}>
        <input style={inputStyle} value={name} onChange={e => setName(e.target.value)} />
        {role === 'STUDENT' && (
          <input
            style={{ ...inputStyle, marginTop: 6 }}
            value={schoolClass}
            onChange={e => setSchoolClass(e.target.value)}
            placeholder="Turma (ex: 9º Ano A)"
          />
        )}
      </td>
      <td style={{ padding: '10px 16px' }}><input style={inputStyle} value={email} onChange={e => setEmail(e.target.value)} type="email" /></td>
      <td style={{ padding: '10px 16px' }}>
        <select value={role} onChange={e => setRole(e.target.value as UserRole)}
          style={{ ...inputStyle, cursor: 'pointer' }}>
          {Object.entries(ROLE_LABELS).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      </td>
      <td style={{ padding: '10px 16px' }} colSpan={2}>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={handleSave} className="btn btn-primary" style={{ padding: '6px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <Save size={13} /> Salvar
          </button>
          <button onClick={onCancel} className="btn btn-secondary" style={{ padding: '6px 14px', fontSize: 12, display: 'flex', alignItems: 'center', gap: 4 }}>
            <X size={13} /> Cancelar
          </button>
        </div>
      </td>
    </tr>
  );
};
