import { useMemo } from 'react';
import { ArrowRight, ChevronDown, Lightbulb } from 'lucide-react';
import type { TabId } from '../../config/tabs';
import type { User } from '../../types';
import { useSystem } from '../../context/SystemContext';
import { ROLE_GUIDES, resolveGuide, type GuideId } from './roleGuides';

interface RoleGuideProps { id: GuideId; user: User; onNavigate: (tab: TabId) => void }

/** Passo a passo de um perfil, com atalho para cada tela */
export function RoleGuide({ id, user, onNavigate }: RoleGuideProps) {
  const { config } = useSystem();
  const guide = ROLE_GUIDES[id];
  const sections = useMemo(() => resolveGuide(id, user, config.enabledModules), [id, user, config.enabledModules]);

  return (
    <section className="card p-20 mb-28" aria-labelledby="role-guide-title">
      <h2 id="role-guide-title" className="fs-20 text-main mt-0 mb-6">Passo a passo: {guide.label}</h2>
      <p className="fs-lg text-soft mt-0 mb-16">{guide.intro}</p>

      {sections.map(s => (
        <div key={s.title} className="mb-16">
          <h3 className="fs-16 text-main mt-0 mb-8">{s.title}</h3>
          <div className="stack gap-8">
            {s.topics.map(t => (
              <details key={t.title} className="guide-topic">
                <summary>
                  <span className="min-w-0"><strong className="block fs-lg text-main">{t.title}</strong><span className="fs-12 text-soft">Menu: {t.menuLabel}</span></span>
                  <ChevronDown size={18} aria-hidden="true" className="no-shrink" />
                </summary>
                <ol className="fs-lg text-soft">{t.steps.map(step => <li key={step}>{step}</li>)}</ol>
                {t.tip && <p className="flex gap-8 fs-md text-soft mt-0 mb-12"><Lightbulb size={16} aria-hidden="true" className="text-warning no-shrink" /> <span>{t.tip}</span></p>}
                {t.canOpen && <button type="button" className="btn btn-secondary btn-sm row gap-6" onClick={() => onNavigate(t.tab)}>Abrir {t.menuLabel} <ArrowRight size={14} /></button>}
              </details>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
