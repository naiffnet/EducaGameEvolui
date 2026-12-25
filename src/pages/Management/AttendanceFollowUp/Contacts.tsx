import type { User } from '../../../types';
import { Phone } from 'lucide-react';
import { contactsOf } from './shared';

export function Contacts({ student }: { student?: User }) {
  const contacts = contactsOf(student);
  return (
    <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 6 }}>
      {contacts.length === 0 ? <em>Sem contatos cadastrados — atualize a ficha do aluno.</em> : contacts.map(c => (
        <div key={c.label}><Phone size={11} aria-hidden="true" /> {c.label}{c.phone ? ` · ${c.phone}` : ''}</div>
      ))}
      {student?.address && <div>Endereço: {student.address}</div>}
    </div>
  );
}
