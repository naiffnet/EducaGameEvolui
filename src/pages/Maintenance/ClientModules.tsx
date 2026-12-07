import React, { useState } from 'react';
import { Building2, Check } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { PLATFORM_MODULES, MODULE_PRESETS, ALL_MODULE_IDS, type ModuleId, type PlatformModule } from '../../config/modules';

const card: React.CSSProperties = { border: '1px solid var(--border)', borderRadius: 14, background: 'var(--bg-secondary)', padding: 16 };
const CATEGORIES: PlatformModule['category'][] = ['Gamificação', 'Pedagógico', 'Gestão', 'Comunicação'];

/** Tela do fornecedor para moldar a plataforma ao cliente: identidade e módulos contratados. */
export const ClientModules: React.FC = () => {
  const { config, updateConfig } = useSystem();
  const [schoolName, setSchoolName] = useState(config.schoolName ?? '');
  const [enabled, setEnabled] = useState<ModuleId[]>(config.enabledModules ?? ALL_MODULE_IDS);
  const [presetId, setPresetId] = useState<string | undefined>(config.modulePresetId);
  const [saved, setSaved] = useState(false);

  const toggle = (id: ModuleId) => {
    setSaved(false);
    setPresetId(undefined);
    setEnabled(prev => (prev.includes(id) ? prev.filter(m => m !== id) : [...prev, id]));
  };

  const applyPreset = (id: string) => {
    const preset = MODULE_PRESETS.find(p => p.id === id);
    if (!preset) return;
    setSaved(false);
    setPresetId(id);
    setEnabled(preset.modules);
  };

  const save = () => {
    updateConfig({
      schoolName: schoolName.trim() || config.schoolName,
      enabledModules: ALL_MODULE_IDS.filter(id => enabled.includes(id)),
      modulePresetId: presetId,
    });
    setSaved(true);
  };

  return (
    <div style={{ maxWidth: 1100 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
        <Building2 size={28} color="var(--primary)" />
        <h1 style={{ margin: 0, color: 'var(--text-primary)' }}>Módulos do Cliente</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', marginBottom: 16, maxWidth: 780 }}>
        Molde a plataforma para cada instituição: escolha um pacote pronto ou ligue e desligue módulos um a um.
        Os módulos desligados somem do menu de todos os perfis e as telas deles ficam bloqueadas.
        Início, catálogo, perfil, gestão de usuários e manutenção ficam sempre disponíveis.
      </p>

      <section style={{ ...card, marginBottom: 12 }}>
        <label htmlFor="client-name" style={{ fontWeight: 800, color: 'var(--text-primary)', display: 'block', marginBottom: 6 }}>Nome da instituição</label>
        <input id="client-name" value={schoolName} onChange={e => { setSchoolName(e.target.value); setSaved(false); }}
          style={{ width: '100%', maxWidth: 420, padding: '8px 10px', borderRadius: 8, border: '1px solid var(--border)', background: 'var(--bg-primary)', color: 'var(--text-primary)' }} />
      </section>

      <section style={{ ...card, marginBottom: 12 }} aria-label="Pacotes prontos">
        <h2 style={{ margin: '0 0 10px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>Pacotes prontos</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(220px, 100%), 1fr))', gap: 10 }}>
          {MODULE_PRESETS.map(p => (
            <button key={p.id} type="button" aria-pressed={presetId === p.id} onClick={() => applyPreset(p.id)}
              style={{ textAlign: 'left', padding: 12, borderRadius: 10, cursor: 'pointer', color: 'var(--text-primary)',
                border: `2px solid ${presetId === p.id ? 'var(--primary)' : 'var(--border)'}`, background: presetId === p.id ? 'rgba(99,102,241,0.1)' : 'transparent' }}>
              <div style={{ fontWeight: 800 }}>{p.label}</div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{p.description}</div>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-tertiary)', marginTop: 4 }}>{p.modules.length} de {ALL_MODULE_IDS.length} módulos</div>
            </button>
          ))}
        </div>
      </section>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 12 }}>
        {CATEGORIES.map(cat => (
          <section key={cat} style={card} aria-label={`Módulos de ${cat}`}>
            <h2 style={{ margin: '0 0 8px', fontSize: '1.05rem', color: 'var(--text-primary)' }}>{cat}</h2>
            {PLATFORM_MODULES.filter(m => m.category === cat).map(m => (
              <label key={m.id} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', padding: '8px 0', borderTop: '1px solid var(--border)', cursor: 'pointer' }}>
                <input type="checkbox" checked={enabled.includes(m.id)} onChange={() => toggle(m.id)} style={{ marginTop: 4, width: 18, height: 18 }} />
                <span>
                  <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{m.label}</span>
                  <span style={{ display: 'block', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>{m.description}</span>
                </span>
              </label>
            ))}
          </section>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 16 }}>
        <button type="button" className="btn btn-primary" onClick={save}>Salvar configuração do cliente</button>
        <span style={{ color: 'var(--text-secondary)' }}>{enabled.length} de {ALL_MODULE_IDS.length} módulos ligados</span>
        {saved && <span role="status" style={{ color: 'var(--success)', fontWeight: 700 }}><Check size={16} style={{ verticalAlign: -3 }} /> Salvo</span>}
      </div>
    </div>
  );
};
