import { Coins } from 'lucide-react';
import { inputStyle, labelStyle } from './styles';
import type { MissionFormState } from './useMissionForm';

/** XP, moedas e bônus de atributos */
export function RewardFields({ form, set }: Pick<MissionFormState, 'form' | 'set'>) {
  const { xpReward, coinsReward, bonusStrength, bonusIntelligence, bonusDexterity } = form;
  return (
    <div style={{ background: 'var(--bg-tertiary)', padding: 16, borderRadius: 'var(--radius-md)', border: '1px solid var(--border)', marginBottom: 16 }}>
      <h4 style={{ margin: '0 0 12px 0', fontSize: '0.9rem', fontWeight: 800, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 6 }}>
        <Coins size={16} style={{ color: 'var(--accent)' }} /> Recompensas RPG ao Concluir
      </h4>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))', gap: 12 }}>
        <div>
          <label style={labelStyle}>XP (Experiência)</label>
          <div style={{ position: 'relative' }}>
            <input type="number" min={10} value={xpReward} onChange={e => set({ xpReward: Math.max(10, parseInt(e.target.value) || 0) })} style={inputStyle} />
          </div>
        </div>

        <div>
          <label style={labelStyle}>Moedas da Loja</label>
          <input type="number" min={0} value={coinsReward} onChange={e => set({ coinsReward: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>+ Força (Lógica)</label>
          <input type="number" min={0} value={bonusStrength} onChange={e => set({ bonusStrength: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>+ Inteligência</label>
          <input type="number" min={0} value={bonusIntelligence} onChange={e => set({ bonusIntelligence: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>

        <div>
          <label style={labelStyle}>+ Destreza</label>
          <input type="number" min={0} value={bonusDexterity} onChange={e => set({ bonusDexterity: Math.max(0, parseInt(e.target.value) || 0) })} style={inputStyle} />
        </div>
      </div>
    </div>
  );
}
