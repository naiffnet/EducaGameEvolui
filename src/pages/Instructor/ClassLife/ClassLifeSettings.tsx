import { useSystem } from '../../../context/SystemContext';

/** Escolhas da gestão. Salvam na hora */
export function ClassLifeSettings({ hasShop }: { hasShop: boolean }) {
  const { config, updateConfig } = useSystem();
  return (
    <section className="card p-20 stack gap-14" aria-labelledby="class-life-settings">
      <h2 id="class-life-settings" className="fs-18 text-main m-0">Escolhas da gestão</h2>
      {hasShop && (
        <label className="path-option">
          <input type="checkbox" checked={!!config.toolTradesEnabled} onChange={e => updateConfig({ toolTradesEnabled: e.target.checked })} />
          <span className="fs-md text-soft"><strong className="block fs-lg text-main">Permitir trocas de ferramentas entre colegas</strong> Uma por outra, na mesma turma, sem moedas. O colega aceita e o professor aprova. Começa desligado.</span>
        </label>
      )}
    </section>
  );
}
