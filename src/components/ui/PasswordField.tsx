import React, { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface PasswordFieldProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  toggleColor?: string;
}

/** Campo de senha com botão para revelar o que foi digitado. */
export const PasswordField: React.FC<PasswordFieldProps> = ({ toggleColor = 'var(--primary)', style, ...input }) => {
  const [visible, setVisible] = useState(false);
  const action = visible ? 'Ocultar senha' : 'Revelar senha';
  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input {...input} type={visible ? 'text' : 'password'} style={{ width: '100%', ...style, paddingRight: 40 }} />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        title={action}
        aria-label={action}
        style={{ position: 'absolute', right: 10, background: 'none', border: 'none', color: toggleColor, cursor: 'pointer', display: 'flex', alignItems: 'center', padding: 6 }}
      >
        {visible ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
};
