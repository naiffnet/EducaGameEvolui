import { useSystem } from '../../../context/SystemContext';
import type { LeaderTerm } from '../../../types';
import { DEFAULT_LEADER_TERM, LEADER_TERMS } from '../../../engine/ClassElection';

/** Escolhas da gestão. Salvam na hora */
export function ClassLifeSettings({ hasShop }: { hasShop: boolean }) {
  const { config, updateConfig } = useSystem();
  return (
    <section className="card p-20 stack gap-14" aria-labelledby="class-life-settings">
      <h2 id="class-life-settings" className="fs-18 text-main m-0">Escolhas da gestão</h2>
      <label className="field-label" style={{ marginBottom: 0 }}>Mandato de líder e vice-líder
        <select className="field-area" style={{ maxWidth: 280 }} value={config.leaderTerm ?? DEFAULT_LEADER_TERM} onChange={e => updateConfig({ leaderTerm: e.target.value as LeaderTerm })}>
          {(Object.keys(LEADER_TERMS) as LeaderTerm[]).map(t => <option key={t} value={t}>{LEADER_TERMS[t]}</option>)}
        </select>
        <span className="fs-md text-soft" style={{ fontWeight: 400 }}>Vale para as próximas eleições.</span>
      </label>
      {hasShop && (
        <label className="path-option">
          <input type="checkbox" checked={!!config.toolTradesEnabled} onChange={e => updateConfig({ toolTradesEnabled: e.target.checked })} />
          <span className="fs-md text-soft"><strong className="block fs-lg text-main">Permitir trocas de ferramentas entre colegas</strong> Uma por outra, na mesma turma, sem moedas. O colega aceita e o professor aprova. Começa desligado.</span>
        </label>
      )}
    </section>
  );
}
