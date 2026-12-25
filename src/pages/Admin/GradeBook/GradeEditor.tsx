import { Save, X, Edit3 } from 'lucide-react';
import { FormModal } from '../../../components/ui/Modal';
import { CONCEPT_FOR_GRADE, GRADE_TEXT_COLOR, termLabel, type CellEditorState } from './grades';
import type { GradeBookState } from './useGradeBook';

/** Janela para lançar, editar ou remover uma nota */
export function GradeEditor({ editing, book }: { editing: CellEditorState; book: GradeBookState }) {
  const { term, students, courses, setEditing, saveGrade, removeGrade } = book;
  const student = students.find(s => s.id === editing.userId);
  const course = courses.find(c => c.id === editing.courseId);
  const gradeVal = parseFloat(editing.value);
  const isValid = !isNaN(gradeVal) && gradeVal >= 0 && gradeVal <= 10;
  const autoConceptPreview = isValid ? CONCEPT_FOR_GRADE(gradeVal) : null;
  return (
    <FormModal
      title={editing.existingId ? 'Editar Nota' : 'Lançar Nota'}
      subtitle={<>{student?.name} — {course?.title} · {termLabel(term)}</>}
      icon={<Edit3 size={18} />}
      width={420}
      onClose={() => setEditing(null)}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div>
          <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: 6 }}>Nota (0–10)</label>
          <input
            type="number"
            min={0} max={10} step={0.1}
            autoFocus
            value={editing.value}
            onChange={e => setEditing({ ...editing, value: e.target.value })}
            style={{
              width: '100%', padding: '12px 14px', boxSizing: 'border-box',
              background: 'rgba(255,255,255,0.08)', border: `1px solid ${isValid ? 'rgba(139,92,246,0.4)' : 'rgba(239,68,68,0.4)'}`,
              borderRadius: 10, color: '#fff', fontSize: 20, fontWeight: 700,
            }}
          />
          {autoConceptPreview && (
            <div style={{ marginTop: 6, fontSize: 13, color: GRADE_TEXT_COLOR(gradeVal), fontWeight: 600 }}>
              → {autoConceptPreview}
            </div>
          )}
        </div>

        <div>
          <label style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', display: 'block', marginBottom: 6 }}>Observação (opcional)</label>
          <textarea
            value={editing.observations}
            onChange={e => setEditing({ ...editing, observations: e.target.value })}
            rows={3}
            placeholder="Comentário sobre o desempenho..."
            style={{
              width: '100%', boxSizing: 'border-box', padding: '10px 14px',
              background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
              borderRadius: 10, color: '#fff', fontSize: 14, resize: 'vertical',
            }}
          />
        </div>
      </div>

      <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
        {editing.existingId && (
          <button
            onClick={() => { removeGrade(editing.userId, editing.courseId); setEditing(null); }}
            className="btn btn-danger"
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 16px' }}
          >
            <X size={15} /> Remover
          </button>
        )}
        <button
          onClick={() => setEditing(null)}
          className="btn btn-secondary"
          style={{ flex: 1 }}
        >
          Cancelar
        </button>
        <button
          onClick={saveGrade}
          disabled={!isValid}
          className="btn btn-primary"
          style={{ flex: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
        >
          <Save size={15} /> Salvar Nota
        </button>
      </div>
    </FormModal>
  );
}
