import { useState } from 'react';
import { Coins, ShoppingBag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import { StudentGate } from '../../pages/Student/StudentGate';
import type { User } from '../../types';
import { WardrobePanel } from './WardrobePanel';
import { ToolsPanel } from './ToolsPanel';
import { RelicsPanel } from './RelicsPanel';
import { TradesPanel } from './TradesPanel';

const TABS = { wardrobe: 'Guarda-roupa', tools: 'Ferramentas de estudo', relics: 'Relíquias', trades: 'Trocas' };
type ShopTab = keyof typeof TABS;

/** O que cada painel recebe: o aluno, o inventário em dia e como avisar que algo mudou */
export interface ShopPanelProps {
  user: User;
  /** Refaz a leitura do que foi salvo e mostra uma mensagem */
  onChange: (message: string) => void;
}

/** Loja de Recompensas: roupas do herói, ferramentas de estudo e relíquias */
export function Shop() {
  const { currentUser } = useAuth();
  return <StudentGate>{currentUser && <ShopContent user={currentUser} />}</StudentGate>;
}

function ShopContent({ user }: { user: User }) {
  const { refreshUser } = useAuth();
  const { config } = useSystem();
  const [tab, setTab] = useState<ShopTab>('wardrobe');
  const [message, setMessage] = useState('');
  const change = (text: string) => { setMessage(text); refreshUser(); };
  const open = (id: ShopTab) => { setTab(id); setMessage(''); };
  const Panel = { wardrobe: WardrobePanel, tools: ToolsPanel, relics: RelicsPanel, trades: TradesPanel }[tab];
  // As trocas só aparecem se a gestão da escola ligou
  const tabs = (Object.keys(TABS) as ShopTab[]).filter(id => id !== 'trades' || config.toolTradesEnabled);

  return (
    <div className="stack gap-16" style={{ maxWidth: 960, margin: '0 auto', textAlign: 'left' }}>
      <div className="flex justify-between items-start wrap gap-12">
        <div className="flex-1" style={{ minWidth: 220 }}>
          <h1 className="row gap-8 fs-20 text-main mt-0 mb-6"><ShoppingBag size={22} className="text-accent" /> Loja de Recompensas</h1>
          <p className="fs-lg text-soft m-0">As moedas vêm das missões aprovadas e das vitórias sobre o chefão. Nada aqui muda nota ou XP.</p>
        </div>
        <strong className="row gap-6 fs-16 text-main p-12 bg-soft" style={{ borderRadius: 'var(--radius-md)' }}><Coins size={18} className="text-accent" /> {db.getUserInventory(user.id).coins} moedas</strong>
      </div>
      <div role="group" aria-label="Partes da loja" className="flex wrap gap-8">
        {tabs.map(id => <button key={id} type="button" aria-pressed={id === tab} className={`btn btn-sm ${id === tab ? 'btn-primary' : 'btn-secondary'}`} onClick={() => open(id)}>{TABS[id]}</button>)}
      </div>
      <p role="status" className="fs-lg bold text-success m-0" style={{ minHeight: '1.5em' }}>{message}</p>
      <Panel user={user} onChange={change} />
    </div>
  );
}
