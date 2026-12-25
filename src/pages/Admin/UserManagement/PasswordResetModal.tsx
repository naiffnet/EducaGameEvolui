import React, { useState } from 'react';
import type { User } from '../../../types';
import { Save, KeyRound } from 'lucide-react';
import { FormModal } from '../../../components/ui/Modal';
import { PasswordField } from '../../../components/ui/PasswordField';
import { fieldStyle, labelStyle } from './modalStyles';

interface PasswordResetModalProps {
  user: User;
  onClose: () => void;
  onSave: (newPassword: string) => void;
}

export const PasswordResetModal: React.FC<PasswordResetModalProps> = ({ user, onClose, onSave }) => {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');

  const canSave = password.length >= 4 && password === confirm;

  return (
    <FormModal title="Redefinir Senha" icon={<KeyRound size={18} />} width={400} onClose={onClose}>
      <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, marginBottom: 16 }}>Nova senha para <strong style={{ color: '#fff' }}>{user.name}</strong>.</p>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label style={labelStyle}>Nova senha (mín. 4 caracteres)</label>
          <PasswordField toggleColor="#a78bfa" style={fieldStyle} value={password} onChange={e => setPassword(e.target.value)} autoFocus />
        </div>
        <div>
          <label style={labelStyle}>Confirmar senha</label>
          <PasswordField toggleColor="#a78bfa" style={fieldStyle} value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
        {password && confirm && password !== confirm && (
          <p style={{ color: '#ef4444', fontSize: 12, margin: 0 }}>As senhas não coincidem.</p>
        )}
      </div>
      <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
        <button onClick={onClose} className="btn btn-secondary" style={{ flex: 1 }}>Cancelar</button>
        <button onClick={() => onSave(password)} disabled={!canSave} className="btn btn-primary" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Save size={15} /> Salvar Senha
        </button>
      </div>
    </FormModal>
  );
};
