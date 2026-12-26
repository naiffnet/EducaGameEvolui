import { useSystem } from '../../../context/SystemContext';
import { Building2 } from 'lucide-react';

/** Nome e logomarca da escola */
export function BrandingCard() {
  const { config, updateConfig } = useSystem();
  return (
    <div className="card">
      <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Building2 size={20} style={{ color: 'var(--primary)' }} /> Identidade Visual da Escola (White-Label)
      </h3>
      <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
        Personalize o nome da instituição de ensino contratante e a logomarca exibidos no cabeçalho de toda a plataforma.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const target = e.target as typeof e.target & {
            schoolName: { value: string };
            schoolLogoUrl: { value: string };
          };
          updateConfig({
            schoolName: target.schoolName.value.trim() || 'Instituição de Ensino',
            schoolLogoUrl: target.schoolLogoUrl.value.trim(),
          });
          alert('Identidade da escola atualizada com sucesso!');
        }}
        style={{ display: 'flex', flexDirection: 'column', gap: 12 }}
      >
        <div>
          <label htmlFor="cfg-school-name" style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>Nome da Escola / Colégio Contratante</label>
          <input
            id="cfg-school-name"
            name="schoolName"
            type="text"
            className="form-input"
            defaultValue={config.schoolName || 'Colégio Evoluir & Saber'}
            placeholder="Ex: Colégio Evoluir & Saber"
            required
          />
        </div>
        <div>
          <label htmlFor="cfg-school-logo" style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 4 }}>URL ou Caminho da Logomarca (Opcional)</label>
          <input
            id="cfg-school-logo"
            name="schoolLogoUrl"
            type="text"
            className="form-input"
            defaultValue={config.schoolLogoUrl || ''}
            placeholder="Ex: https://escola.com/logo.png ou /pixel_art/logo.png"
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: 13, alignSelf: 'flex-start' }}>
          Salvar Personalização da Escola
        </button>
      </form>
    </div>
  );
}
