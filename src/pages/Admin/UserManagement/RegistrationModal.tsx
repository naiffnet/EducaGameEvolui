import React, { useState } from 'react';
import type { User, EmergencyContact } from '../../../types';
import { Save, X, IdCard } from 'lucide-react';
import { FormModal } from '../../../components/ui/Modal';

interface RegistrationModalProps {
  user: User;
  onClose: () => void;
  onSave: (updated: User) => void;
}

/** Cadastro estendido: matrícula, contatos e responsável */
export const RegistrationModal: React.FC<RegistrationModalProps> = ({ user, onClose, onSave }) => {
  const [registrationId, setRegistrationId] = useState(user.registrationId || '');
  const [birthDate, setBirthDate] = useState(user.birthDate || '');
  const [phoneNumber, setPhoneNumber] = useState(user.phoneNumber || '');
  const [guardianName, setGuardianName] = useState(user.guardianName || '');
  const [guardianPhone, setGuardianPhone] = useState(user.guardianPhone || '');
  const [address, setAddress] = useState(user.address || '');
  const [contacts, setContacts] = useState<EmergencyContact[]>(user.emergencyContacts ?? []);

  const handleSave = () => {
    onSave({
      ...user,
      registrationId: registrationId.trim() || undefined,
      birthDate: birthDate || undefined,
      phoneNumber: phoneNumber.trim() || undefined,
      guardianName: guardianName.trim() || undefined,
      guardianPhone: guardianPhone.trim() || undefined,
      address: address.trim() || undefined,
      emergencyContacts: (() => {
        const list = contacts.map(c => ({ name: c.name.trim(), relationship: c.relationship.trim(), phone: c.phone.trim() })).filter(c => c.name && c.phone);
        return list.length ? list : undefined;
      })(),
    });
  };

  return (
    <FormModal title={`Cadastro — ${user.name}`} icon={<IdCard size={18} />} width={460} onClose={onClose}>
      <div className="stack gap-14">
        <div>
          <label className="field-label text-soft">Matrícula</label>
          <input className="form-input" value={registrationId} onChange={e => setRegistrationId(e.target.value)} placeholder="Ex: 2026-0142" />
        </div>
        <div>
          <label className="field-label text-soft">Data de Nascimento</label>
          <input type="date" className="form-input" value={birthDate} onChange={e => setBirthDate(e.target.value)} />
        </div>
        <div>
          <label className="field-label text-soft">Telefone</label>
          <input className="form-input" value={phoneNumber} onChange={e => setPhoneNumber(e.target.value)} placeholder="(00) 00000-0000" />
        </div>
        <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
          <label className="field-label text-soft">Nome do Responsável</label>
          <input className="form-input" value={guardianName} onChange={e => setGuardianName(e.target.value)} placeholder="Nome completo" />
        </div>
        <div>
          <label className="field-label text-soft">Telefone do Responsável</label>
          <input className="form-input" value={guardianPhone} onChange={e => setGuardianPhone(e.target.value)} placeholder="(00) 00000-0000" />
        </div>
        {user.role === 'STUDENT' && (
          <>
            <div>
              <label className="field-label text-soft">Endereço da família</label>
              <input className="form-input" value={address} onChange={e => setAddress(e.target.value)} placeholder="Rua, número, bairro" />
            </div>
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
              <label className="field-label text-soft">Outros contatos (familiares, vizinhos, trabalho dos responsáveis)</label>
              <p style={{ fontSize: 11, color: 'var(--text-secondary)', margin: '0 0 8px' }}>
                Ajudam a escola a manter contato quando a família muda de endereço ou telefone (busca ativa).
              </p>
              {contacts.map((c, i) => (
                <div key={i} className="form-row" style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr 1.2fr auto', gap: 6, marginBottom: 6 }}>
                  <input aria-label="Nome do contato" className="form-input" value={c.name} placeholder="Nome" onChange={e => setContacts(contacts.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))} />
                  <input aria-label="Relação" className="form-input" value={c.relationship} placeholder="Avó, vizinho…" onChange={e => setContacts(contacts.map((x, j) => (j === i ? { ...x, relationship: e.target.value } : x)))} />
                  <input aria-label="Telefone do contato" className="form-input" value={c.phone} placeholder="Telefone" onChange={e => setContacts(contacts.map((x, j) => (j === i ? { ...x, phone: e.target.value } : x)))} />
                  <button type="button" aria-label="Remover contato" onClick={() => setContacts(contacts.filter((_, j) => j !== i))} style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}><X size={16} /></button>
                </div>
              ))}
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => setContacts([...contacts, { name: '', relationship: '', phone: '' }])}>
                + Adicionar contato
              </button>
            </div>
          </>
        )}
      </div>
      <div className="flex gap-10 mt-24">
        <button onClick={onClose} className="btn btn-secondary flex-1">Cancelar</button>
        <button onClick={handleSave} className="btn btn-primary" style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
          <Save size={15} /> Salvar Cadastro
        </button>
      </div>
    </FormModal>
  );
};
