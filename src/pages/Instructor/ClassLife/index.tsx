import { useMemo, useState } from 'react';
import { Handshake } from 'lucide-react';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { isModuleEnabled } from '../../../config/modules';
import { isManager, isStaff } from '../../../engine/AccessCore';
import { EmptyState } from '../../../components/ui/EmptyState';
import { ClassLifeSettings } from './ClassLifeSettings';
import { ElectionPanel } from './ElectionPanel';
import { TradeReview } from './TradeReview';

/** Líderes e trocas da turma: o professor conduz; a gestão escolhe o que a escola usa */
export function ClassLife() {
  const { currentUser, allUsers } = useAuth();
  const { config } = useSystem();
  const classes = useMemo(() => [...new Set(allUsers.filter(u => u.role === 'STUDENT' && u.schoolClass).map(u => u.schoolClass!))].sort(), [allUsers]);
  const [chosen, setChosen] = useState('');
  const schoolClass = chosen || classes[0] || '';

  if (!currentUser || !isStaff(currentUser)) {
    return <EmptyState icon={<Handshake size={36} />}>Acesso restrito à equipe da escola.</EmptyState>;
  }
  const hasShop = isModuleEnabled(config.enabledModules, 'shop');

  return (
    <div className="stack gap-16" style={{ maxWidth: 860, margin: '0 auto', textAlign: 'left' }}>
      <div>
        <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><Handshake size={24} className="text-brand" /> Líderes e Trocas</h1>
        <p className="fs-lg text-soft m-0">Participação e cooperação na turma. Nada aqui vale nota, XP ou moedas.</p>
      </div>
      {isManager(currentUser) && <ClassLifeSettings hasShop={hasShop} />}
      {classes.length === 0 ? <EmptyState>Cadastre alunos com turma para começar.</EmptyState> : (
        <>
          <label className="field-label" style={{ marginBottom: 0, maxWidth: 320 }}>Turma
            <select className="field-area" value={schoolClass} onChange={e => setChosen(e.target.value)}>{classes.map(c => <option key={c}>{c}</option>)}</select>
          </label>
          <ElectionPanel key={`election-${schoolClass}`} schoolClass={schoolClass} user={currentUser} users={allUsers} />
          {hasShop && <TradeReview key={schoolClass} schoolClass={schoolClass} reviewer={currentUser} users={allUsers} enabled={!!config.toolTradesEnabled} />}
        </>
      )}
    </div>
  );
}
