import type React from 'react';
import { Edit3, Save, X } from 'lucide-react';
import type { BossFightsState } from './useBossFights';

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box', padding: '8px 12px', background: 'var(--bg-tertiary)',
  border: '1px solid var(--border)', borderRadius: 8, color: 'var(--text-primary)', fontSize: 13,
};
const labelStyle: React.CSSProperties = { display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 4, fontWeight: 700 };

/** Criação e edição de um chefão */
export function BossForm({ draft, set, editingBossId, availableSchoolClasses, resetForm, handleSaveBoss }: BossFightsState) {
  const { bossName, avatarSymbol, schoolClass, description, maxHp, currentHp, rewardXp, rewardCoins } = draft;
  return (
    <form onSubmit={handleSaveBoss} style={{ background: 'var(--bg-secondary)', padding: 20, borderRadius: 'var(--radius-md)', border: '2px solid var(--primary)', marginBottom: 24 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
        <h4 style={{ margin: 0, fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Edit3 size={16} style={{ color: 'var(--primary)' }} />
          {editingBossId ? `Editar Chefão: "${bossName}"` : 'Criar Novo Chefão para Turma'}
        </h4>
        <button type="button" className="btn btn-secondary" onClick={resetForm} style={{ padding: '3px 8px', fontSize: 12 }}>
          <X size={14} />
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: 12, marginBottom: 14 }}>
        <div>
          <label style={labelStyle}>Nome do Chefão *</label>
          <input type="text" value={bossName} onChange={e => set({ bossName: e.target.value })} style={inputStyle} placeholder="Ex: O Dragão dos Algoritmos" required />
        </div>

        <div>
          <label style={labelStyle}>Ícone / Emoji Avatar</label>
          <select value={avatarSymbol} onChange={e => set({ avatarSymbol: e.target.value })} style={inputStyle}>
            <option value="🐉">🐉 Dragão Épico</option>
            <option value="👾">👾 Monstro Pixel</option>
            <option value="👹">👹 Oculto das Sombras</option>
            <option value="🤖">🤖 Golem de Código</option>
            <option value="🦁">🦁 Leão Guardião</option>
            <option value="🌑">🌑 Eclipse da Distração</option>
            <option value="⚡">⚡ Elemental Elétrico</option>
            <option value="👑">👑 Titã Rúnico</option>
          </select>
        </div>

        <div>
          <label style={labelStyle}>Turma Alvo da Escola</label>
          <select value={schoolClass} onChange={e => set({ schoolClass: e.target.value })} style={inputStyle}>
            {availableSchoolClasses.map(sc => (
              <option key={sc} value={sc}>{sc}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={labelStyle}>Vida Máxima (HP)</label>
          <input type="number" min={100} value={maxHp} onChange={e => set({ maxHp: Math.max(100, parseInt(e.target.value) || 100) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Vida Atual (HP)</label>
          <input type="number" min={0} max={maxHp} value={currentHp} onChange={e => set({ currentHp: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Recompensa XP</label>
          <input type="number" min={10} value={rewardXp} onChange={e => set({ rewardXp: Math.max(10, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>Recompensa Moedas</label>
          <input type="number" min={0} value={rewardCoins} onChange={e => set({ rewardCoins: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={labelStyle}>Descrição do Desafio</label>
        <input type="text" value={description} onChange={e => set({ description: e.target.value })} style={inputStyle} placeholder="Instruções e lore do chefão..." />
      </div>

      <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
        <button type="button" className="btn btn-secondary" onClick={resetForm}>Cancelar</button>
        <button type="submit" className="btn btn-primary" style={{ fontWeight: 800 }}>
          <Save size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          {editingBossId ? 'Salvar Chefão no BD' : 'Criar Chefão no BD'}
        </button>
      </div>
    </form>
  );
}
