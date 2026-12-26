import React, { useState } from 'react';
import type { User } from '../../../types';
import { Save, KeyRound } from 'lucide-react';
import { FormModal } from '../../../components/ui/Modal';
import { PasswordField } from '../../../components/ui/PasswordField';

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
      <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>Nova senha para <strong className="text-main">{user.name}</strong>.</p>
      <div className="stack gap-14">
        <div>
          <label className="field-label text-soft">Nova senha (mín. 4 caracteres)</label>
          <PasswordField className="form-input" value={password} onChange={e => setPassword(e.target.value)} autoFocus />
        </div>
        <div>
          <label className="field-label text-soft">Confirmar senha</label>
          <PasswordField className="form-input" value={confirm} onChange={e => setConfirm(e.target.value)} />
        </div>
        {password && confirm && password !== confirm && (
          <p className="tone-danger fs-12 m-0">As senhas não coincidem.</p>
        )}
      </div>
      <div className="flex gap-10 mt-24">
        <button onClick={onClose} className="btn btn-secondary flex-1">Cancelar</button>
        <button onClick={() => onSave(password)} disabled={!canSave} className="btn btn-primary" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Save size={15} /> Salvar Senha
        </button>
      </div>
    </FormModal>
  );
};
