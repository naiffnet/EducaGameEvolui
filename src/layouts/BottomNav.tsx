import { canOpenTab, STUDENT_BOTTOM_NAV, TAB_ICONS } from '../config/navigation';
import type { TabId } from '../config/tabs';
import { useSystem } from '../context/SystemContext';
import type { User } from '../types';

interface BottomNavProps {
  user: User;
  activeTab: TabId;
  onSelect: (tab: TabId) => void;
}

/** Atalhos do aluno ao alcance do polegar (celular e tablet). O menu ☰ continua com tudo. */
export function BottomNav({ user, activeTab, onSelect }: BottomNavProps) {
  const { config } = useSystem();
  return (
    <nav className="bottom-nav" aria-label="Atalhos do aluno">
      {STUDENT_BOTTOM_NAV.filter(([tab]) => canOpenTab(user, config.enabledModules, tab)).map(([tab, label]) => {
        const { icon: Icon } = TAB_ICONS[tab];
        return (
          <button key={tab} type="button" onClick={() => onSelect(tab)} aria-current={activeTab === tab ? 'page' : undefined}>
            <Icon size={22} />
            {label}
          </button>
        );
      })}
    </nav>
  );
}
