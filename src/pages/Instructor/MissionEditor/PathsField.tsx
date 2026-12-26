import { MISSION_PATHS, type MissionPath } from '../../../types';
import { labelStyle } from './styles';

/** Caminhos de entrega oferecidos ao aluno */
export function PathsField({ paths, onChange }: { paths: MissionPath[]; onChange: (paths: MissionPath[]) => void }) {
  return (
    <fieldset className="mb-16 p-14" style={{ border: '1px solid var(--border)', borderRadius: 8 }}>
      <legend style={{ ...labelStyle, marginBottom: 0, padding: '0 6px' }}>Caminhos à escolha do aluno (opcional)</legend>
      <div className="flex wrap gap-12">
        {(Object.keys(MISSION_PATHS) as MissionPath[]).map(id => (
          <label key={id} className="row gap-6 fs-13 text-main" title={MISSION_PATHS[id].hint}>
            <input type="checkbox" checked={paths.includes(id)} onChange={e => onChange(e.target.checked ? [...paths, id] : paths.filter(p => p !== id))} />
            {MISSION_PATHS[id].emoji} {MISSION_PATHS[id].label}
          </label>
        ))}
      </div>
      <span className="fs-12 text-faint">A habilidade e a nota são as mesmas; muda só o jeito de mostrar o que aprendeu. Todos funcionam sem celular.</span>
    </fieldset>
  );
}
