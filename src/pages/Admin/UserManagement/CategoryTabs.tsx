import type React from 'react';
import { GraduationCap, Users, UserCheck, ShieldAlert, Building2 } from 'lucide-react';
import type { CategoryTab } from './useUserList';

const CATEGORIES: { id: CategoryTab; label: string; icon: React.ReactNode }[] = [
  { id: 'ALL', label: 'Todos os Registros', icon: <Users size={16} /> },
  { id: 'STUDENT', label: 'Alunos', icon: <GraduationCap size={16} /> },
  { id: 'INSTRUCTOR', label: 'Professores', icon: <UserCheck size={16} /> },
  { id: 'GUARDIAN', label: 'Responsáveis', icon: <Users size={16} /> },
  { id: 'MANAGEMENT', label: 'Gestão & Coordenação', icon: <Building2 size={16} /> },
  { id: 'ADMIN', label: 'Admin & Suporte', icon: <ShieldAlert size={16} /> },
];

interface CategoryTabsProps {
  active: CategoryTab;
  counts: Record<CategoryTab, number>;
  onChange: (category: CategoryTab) => void;
}

export function CategoryTabs({ active, counts, onChange }: CategoryTabsProps) {
  return (
    <div style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}>
      {CATEGORIES.map(tab => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
              borderRadius: 14, fontSize: 13, fontWeight: 700, cursor: 'pointer',
              border: isActive ? '1px solid var(--primary)' : '1px solid var(--border)',
              background: isActive ? 'var(--primary)' : 'var(--bg-secondary)',
              color: isActive ? '#fff' : 'var(--text-secondary)',
              transition: 'all 0.2s ease', whiteSpace: 'nowrap',
              boxShadow: isActive ? '0 4px 14px rgba(139,92,246,0.3)' : 'none'
            }}
          >
            {tab.icon}
            <span>{tab.label}</span>
            <span style={{
              fontSize: 11, padding: '2px 8px', borderRadius: 10,
              background: isActive ? 'rgba(255,255,255,0.25)' : 'var(--bg-tertiary)',
              color: isActive ? '#fff' : 'var(--text-tertiary)', fontWeight: 800
            }}>
              {counts[tab.id]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
