import { useState } from 'react';
import { Edit3, Save } from 'lucide-react';
import { panelStyle } from './styles';

interface GeneralObservationsProps {
  text: string;
  canEdit: boolean;
  onSave: (text: string) => void;
}

/** Observações da gestão sobre o aluno; sem texto, só aparece para quem pode escrever */
export function GeneralObservations({ text, canEdit, onSave }: GeneralObservationsProps) {
  const [draft, setDraft] = useState<string | null>(null);
  if (!text && !canEdit) return null;

  const save = () => {
    onSave((draft ?? '').trim());
    setDraft(null);
  };

  return (
    <div style={panelStyle}>
      <div className="row justify-between gap-12 mb-12">
        <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>📋 Observações Gerais</h2>
        {canEdit && draft === null && (
          <button className="btn btn-secondary btn-sm no-print" onClick={() => setDraft(text)}>
            <Edit3 size={14} /> {text ? 'Editar' : 'Escrever'}
          </button>
        )}
      </div>
      {draft === null ? (
        <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7, margin: 0, whiteSpace: 'pre-wrap' }}>
          {text || 'Nenhuma observação. O que for escrito aqui aparece no histórico do aluno.'}
        </p>
      ) : (
        <>
          <textarea
            className="form-textarea" rows={4} autoFocus aria-label="Observações gerais"
            value={draft} onChange={e => setDraft(e.target.value)} style={{ resize: 'vertical' }}
          />
          <div className="flex gap-8 justify-end mt-10">
            <button className="btn btn-secondary btn-sm" onClick={() => setDraft(null)}>Cancelar</button>
            <button className="btn btn-primary btn-sm" onClick={save}><Save size={14} /> Salvar</button>
          </div>
        </>
      )}
    </div>
  );
}
