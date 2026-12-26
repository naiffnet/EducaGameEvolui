import { useState } from 'react';
import { Printer } from 'lucide-react';
import type { TabId } from '../../config/tabs';
import { useAuth } from '../../context/AuthContext';
import { ManualHeader, Pillars } from './ManualHeader';
import { HowItWorks } from './HowItWorks';
import { RoleGuide } from './RoleGuide';
import { HeroesGuide } from './HeroesGuide';
import { RewardRules } from './RewardRules';
import { Faq } from './Faq';
import { PrintManual } from './PrintManual';
import { ROLE_GUIDES, guidesFor, type GuideId } from './roleGuides';

type Chapter = 'how' | 'steps' | 'heroes' | 'rewards' | 'faq';
const CHAPTERS: { id: Chapter; label: string }[] = [
  { id: 'how', label: 'Como funciona' },
  { id: 'steps', label: 'Passo a passo' },
  { id: 'heroes', label: 'Heróis e Mestres' },
  { id: 'rewards', label: 'XP e moedas' },
  { id: 'faq', label: 'Dúvidas' },
];

/** Manual: abre no guia de quem lê; a equipe e a família também podem ver os outros */
export function GamificationManual({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { currentUser } = useAuth();
  const [chosen, setChosen] = useState<GuideId | null>(null);
  const [chapter, setChapter] = useState<Chapter>('how');
  const [printing, setPrinting] = useState(false);
  if (!currentUser) return null;
  const guides = guidesFor(currentUser.role);
  const active = chosen && guides.includes(chosen) ? chosen : guides[0];

  return (
    <div style={{ maxWidth: 1000, margin: '0 auto', textAlign: 'left' }} role="region" aria-label="Manual da plataforma">
      <ManualHeader />
      <div className="flex justify-between items-end wrap gap-12 mb-14">
        {guides.length > 1 && (
          <label className="field-label" style={{ marginBottom: 0 }}>Manual para
            <select className="field-area" value={active} onChange={e => setChosen(e.target.value as GuideId)}>{guides.map(g => <option key={g} value={g}>{ROLE_GUIDES[g].label}</option>)}</select>
          </label>
        )}
        <button type="button" className="btn btn-secondary row gap-6" onClick={() => setPrinting(true)}><Printer size={16} /> Imprimir o manual</button>
      </div>
      <div role="group" aria-label="Capítulos do manual" className="flex wrap gap-8 mb-20">
        {CHAPTERS.map(c => <button key={c.id} type="button" aria-pressed={c.id === chapter} className={`btn btn-sm ${c.id === chapter ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setChapter(c.id)}>{c.label}</button>)}
      </div>

      {chapter === 'how' && <HowItWorks id={active} />}
      {chapter === 'steps' && <RoleGuide key={active} id={active} user={currentUser} onNavigate={onNavigate} />}
      {chapter === 'heroes' && <HeroesGuide id={active} />}
      {chapter === 'rewards' && <><Pillars /><RewardRules /></>}
      {chapter === 'faq' && <Faq key={active} guide={active} />}
      {printing && <PrintManual id={active} user={currentUser} onDone={() => setPrinting(false)} />}
    </div>
  );
}
