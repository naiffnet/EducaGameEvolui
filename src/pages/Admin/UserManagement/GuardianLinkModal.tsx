import React, { useState } from 'react';
import { db } from '../../../db/database';
import type { User } from '../../../types';
import { UserPlus, Users } from 'lucide-react';
import { newId } from '../../../lib/ids';
import { FormModal } from '../../../components/ui/Modal';

interface GuardianLinkModalProps {
  user: User;
  allUsers: User[];
  onClose: () => void;
  onRefresh: () => void;
}

/** Vínculos entre aluno e responsáveis, a partir de qualquer um dos dois */
export const GuardianLinkModal: React.FC<GuardianLinkModalProps> = ({ user, allUsers, onClose, onRefresh }) => {
  const [relationship, setRelationship] = useState('Pai');
  const [selectedTargetId, setSelectedTargetId] = useState('');

  const isGuardian = user.role === 'GUARDIAN';
  const isStudent = user.role === 'STUDENT';

  const targetCandidates = allUsers.filter(u => isGuardian ? u.role === 'STUDENT' : u.role === 'GUARDIAN');
  const currentLinks = isGuardian ? db.getStudentsForGuardian(user.id) : db.getGuardiansForStudent(user.id);
  const rawLinks = db.getGuardianLinks();

  const handleAddLink = () => {
    if (!selectedTargetId) return;
    const guardianUserId = isGuardian ? user.id : selectedTargetId;
    const studentUserId = isStudent ? user.id : selectedTargetId;

    db.addGuardianLink({
      id: newId('link'),
      guardianUserId,
      studentUserId,
      relationship,
      createdAt: new Date().toISOString()
    });
    setSelectedTargetId('');
    onRefresh();
  };

  const handleRemoveLink = (linkId: string) => {
    db.removeGuardianLink(linkId);
    onRefresh();
  };

  return (
    <FormModal title={isGuardian ? `Dependentes de ${user.name}` : `Responsáveis de ${user.name}`} icon={<Users size={18} />} width={480} onClose={onClose}>

      <div className="mb-20">
        <h4 style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 10 }}>Vínculos Atuais:</h4>
        {isGuardian ? (
          (currentLinks as User[]).length === 0 ? (
            <p className="fs-12 text-soft">Nenhum estudante vinculado ainda.</p>
          ) : (
            <div className="stack gap-8">
              {(currentLinks as User[]).map(st => {
                const linkObj = rawLinks.find(l => l.guardianUserId === user.id && l.studentUserId === st.id);
                return (
                  <div key={st.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 10 }}>
                    <div>
                      <div className="text-main semibold fs-14">{st.name}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{st.email} · {st.schoolClass || 'Sem Turma'} ({linkObj?.relationship || 'Responsável'})</div>
                    </div>
                    {linkObj && (
                      <button onClick={() => handleRemoveLink(linkObj.id)} className="btn btn-secondary tone-danger" style={{ padding: '4px 8px', fontSize: 11 }}>
                        Desvincular
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )
        ) : (
          (currentLinks as { guardian: User; relationship: string; linkId: string }[]).length === 0 ? (
            <p className="fs-12 text-soft">Nenhum responsável vinculado ainda.</p>
          ) : (
            <div className="stack gap-8">
              {(currentLinks as { guardian: User; relationship: string; linkId: string }[]).map(g => (
                <div key={g.linkId} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 14px', background: 'var(--bg-tertiary)', borderRadius: 10 }}>
                  <div>
                    <div className="text-main semibold fs-14">{g.guardian.name}</div>
                    <div style={{ color: 'var(--text-secondary)', fontSize: 11 }}>{g.guardian.email} ({g.relationship})</div>
                  </div>
                  <button onClick={() => handleRemoveLink(g.linkId)} className="btn btn-secondary tone-danger" style={{ padding: '4px 8px', fontSize: 11 }}>
                    Desvincular
                  </button>
                </div>
              ))}
            </div>
          )
        )}
      </div>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16 }}>
        <h4 className="text-main fs-13 mb-12">Adicionar Novo Vínculo</h4>
        <div className="stack gap-12">
          <div>
            <label className="field-label text-soft">
              {isGuardian ? 'Selecionar Estudante' : 'Selecionar Responsável'}
            </label>
            <select
              value={selectedTargetId}
              onChange={e => setSelectedTargetId(e.target.value)}
              className="form-select"
            >
              <option value="">-- Selecionar --</option>
              {targetCandidates.map(tc => (
                <option key={tc.id} value={tc.id}>
                  {tc.name} ({tc.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="field-label text-soft">Grau de Parentesco / Relação</label>
            <input
              type="text"
              value={relationship}
              onChange={e => setRelationship(e.target.value)}
              placeholder="Ex: Pai, Mãe, Tutor Legal"
              className="form-input"
            />
          </div>
          <button
            onClick={handleAddLink}
            disabled={!selectedTargetId}
            className="btn btn-primary row mt-4 justify-center gap-6"
          >
            <UserPlus size={15} /> Vincular Conta
          </button>
        </div>
      </div>
    </FormModal>
  );
};
