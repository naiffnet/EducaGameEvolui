import { useState } from 'react';
import { Crown } from 'lucide-react';
import type { RpgClass } from '../../types';
import { CLASS_GUIDES } from './classGuides';
import { ClassCard } from './ClassCard';

/** Escolha de uma classe e a ficha dela */
export function ClassExplorer() {
  const [selectedClassId, setSelectedClassId] = useState<RpgClass>('MAGE');
  const activeClassGuide = CLASS_GUIDES.find(c => c.id === selectedClassId)!;

  return (
    <div style={{ marginBottom: 36 }}>
      <div style={{ marginBottom: 20 }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 6px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <Crown size={26} style={{ color: '#f59e0b' }} /> Guia Completo dos 11 Arquétipos de Aprendizado (Classes RPG)
        </h2>
        <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', margin: 0 }}>
          Clique em cada classe abaixo para entender seu perfil pedagógico, atributos de base e preparação profissional para o futuro:
        </p>
      </div>

      {/* Class Selection Selector Bar */}
      <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 10, marginBottom: 20 }}>
        {CLASS_GUIDES.map(c => {
          const isSelected = selectedClassId === c.id;
          return (
            <button
              key={c.id}
              onClick={() => setSelectedClassId(c.id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                borderRadius: 14, fontSize: 13, fontWeight: 700, cursor: 'pointer',
                border: isSelected ? `2px solid ${c.color}` : '1px solid var(--border)',
                background: isSelected ? c.bgGlow : 'var(--bg-secondary)',
                color: isSelected ? 'var(--text-primary)' : 'var(--text-secondary)',
                transition: 'all 0.2s ease', whiteSpace: 'nowrap',
                boxShadow: isSelected ? `0 4px 14px ${c.color}33` : 'none'
              }}
            >
              <span style={{ fontSize: 16 }}>{c.symbol}</span>
              <span>{c.name}</span>
            </button>
          );
        })}
      </div>

      <ClassCard guide={activeClassGuide} />
    </div>
  );
}
