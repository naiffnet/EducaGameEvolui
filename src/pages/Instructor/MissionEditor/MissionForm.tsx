import { type User, type MissionType, type RpgClass, RPG_CLASS_NAMES, MISSION_TYPE_LABELS } from '../../../types';
import { Sparkles } from 'lucide-react';
import { inputStyle, labelStyle } from './styles';
import type { MissionData } from './useMissionData';
import type { MissionFormState } from './useMissionForm';
import { RewardFields } from './RewardFields';
import { PathsField } from './PathsField';
import { TargetStudents } from './TargetStudents';

interface MissionFormProps {
  state: MissionFormState;
  courseStudents: User[];
  skillLabel: MissionData['skillLabel'];
}

export function MissionForm({ state, courseStudents, skillLabel }: MissionFormProps) {
  const { form, set, editingMissionId, availableSchoolClasses, skillOptions, resetForm, handleSave } = state;
  const { title, description, type, category, minLevel, requiredClass, milestoneType, requiresValidation, schoolClassFilter, skillId, dueAt, targetStudentIds } = form;
  return (
    <div className="card" style={{ marginBottom: 32, border: '2px solid var(--primary)', padding: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, borderBottom: '1px solid var(--border)', paddingBottom: 12 }}>
        <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <Sparkles size={18} className="text-brand" />
          {editingMissionId ? 'Editar Atributos da Missão' : 'Configurar Nova Missão/Desafio no BD'}
        </h3>
        <button className="btn btn-secondary btn-xs" onClick={resetForm}>Fechar</button>
      </div>

      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Título da Missão *</label>
          <input value={title} onChange={e => set({ title: e.target.value })} style={inputStyle} placeholder="Ex: Desafio de Lógica e Componentes Reutilizáveis" />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label style={labelStyle}>Descrição Detalhada & Instruções de Entrega *</label>
          <textarea value={description} onChange={e => set({ description: e.target.value })} rows={3} style={{ ...inputStyle, resize: 'vertical' }} placeholder="Descreva os passos para o aluno cumprir a atividade..." />
        </div>

        <div>
          <label style={labelStyle}>Tipo de Atividade</label>
          <select value={type} onChange={e => set({ type: e.target.value as MissionType })} style={inputStyle}>
            {(Object.keys(MISSION_TYPE_LABELS) as MissionType[]).map(t => (
              <option key={t} value={t}>{MISSION_TYPE_LABELS[t]}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Categoria Pedagógica</label>
          <select value={category} onChange={e => set({ category: e.target.value })} style={inputStyle}>
            <option value="Prática">Prática / Exercício</option>
            <option value="Código">Código & Programação</option>
            <option value="Lógica">Lógica & Raciocínio</option>
            <option value="Teoria">Teoria & Leitura</option>
            <option value="Grupo">Trabalho em Grupo</option>
          </select>
        </div>
      </div>

      <RewardFields form={form} set={set} />

      {/* Section: Prerequisites & Audience Constraints */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(160px, 100%), 1fr))', gap: 14, marginBottom: 16 }}>
        <div>
          <label style={labelStyle}>Turma Alvo da Escola</label>
          <select value={schoolClassFilter} onChange={e => set({ schoolClassFilter: e.target.value })} style={inputStyle}>
            <option value="ALL">Todas as Turmas do Curso</option>
            {availableSchoolClasses.map(sc => (
              <option key={sc} value={sc}>{sc}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Nível Mínimo do Herói</label>
          <input type="number" min={1} value={minLevel} onChange={e => set({ minLevel: Math.max(1, parseInt(e.target.value) || 1) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Restrição por Classe</label>
          <select value={requiredClass} onChange={e => set({ requiredClass: e.target.value })} style={inputStyle}>
            <option value="ALL">Todas as Classes (Livre)</option>
            {Object.keys(RPG_CLASS_NAMES).map(cls => (
              <option key={cls} value={cls}>{RPG_CLASS_NAMES[cls as RpgClass]}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Data Limite de Entrega</label>
          <input type="date" value={dueAt} onChange={e => set({ dueAt: e.target.value })} style={inputStyle} />
        </div>
      </div>

      <div className="mb-16">
        <label htmlFor="mission-skill" style={labelStyle}>Habilidade por matéria avaliada (opcional)</label>
        <select id="mission-skill" disabled={form.guild} value={form.guild ? '' : skillId} onChange={e => set({ skillId: e.target.value })} style={inputStyle}>
          <option value="">Nenhuma: missão só de XP e moedas</option>
          {skillId && !skillOptions.some(s => s.id === skillId) && <option value={skillId}>{skillLabel(skillId) ?? skillId}</option>}
          {skillOptions.map(s => <option key={s.id} value={s.id}>{skillLabel(s.id)}</option>)}
        </select>
        <span className="fs-12 text-faint">
          Ao aprovar a entrega, você dá a nota (0–10) da habilidade. A nota entra no histórico do aluno e pode render domínio, superação e +1 no atributo da matéria.
        </span>
      </div>

      <div className="form-row" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
        <div>
          <label style={labelStyle}>Tipo de Marco Gerado</label>
          <select value={milestoneType} onChange={e => set({ milestoneType: e.target.value as 'PERSONAL' | 'HERO' })} style={inputStyle}>
            <option value="PERSONAL">Marco Pessoal</option>
            <option value="HERO">Marco de Herói (Alto Valor RPG)</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Validação Pedagógica</label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)', fontSize: 13, height: 40, cursor: 'pointer' }}>
            <input type="checkbox" checked={requiresValidation} disabled={milestoneType === 'HERO'} onChange={e => set({ requiresValidation: e.target.checked })} />
            Exige aprovação do professor{milestoneType === 'HERO' && ' (obrigatório para Herói)'}
          </label>
        </div>
      </div>

      <label className="row gap-8 fs-13 text-main mb-16">
        <input type="checkbox" checked={form.guild} onChange={e => set({ guild: e.target.checked })} />
        <span><strong>Missão de guilda</strong>: um aluno entrega e, com a sua aprovação, a recompensa vale para o grupo. Não dá nota de habilidade, que é individual.</span>
      </label>

      <PathsField paths={form.paths} onChange={paths => set({ paths })} />

      {type === 'REQUESTED' && (
        <TargetStudents students={courseStudents} selectedIds={targetStudentIds} onChange={ids => set({ targetStudentIds: ids })} />
      )}

      <div className="flex gap-10 justify-end mt-16">
        <button onClick={resetForm} className="btn btn-secondary">Cancelar</button>
        <button
          onClick={handleSave}
          className="btn btn-primary"
          disabled={!title.trim() || (type === 'REQUESTED' && targetStudentIds.length === 0)}
          style={{ padding: '10px 24px', fontWeight: 800 }}
        >
          {editingMissionId ? 'Salvar Alterações no BD' : 'Criar Missão no BD'}
        </button>
      </div>
    </div>
  );
}
