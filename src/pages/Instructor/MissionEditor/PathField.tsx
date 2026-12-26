import { MISSION_PATHS, type MissionPath } from '../../../types';
import { inputStyle, labelStyle } from './styles';

/** Forma de entrega: quem define é o professor, o aluno só cumpre */
export function PathField({ path, onChange }: { path?: MissionPath; onChange: (path?: MissionPath) => void }) {
  return (
    <div className="mb-16">
      <label htmlFor="mission-path" style={labelStyle}>Forma de entrega</label>
      <select id="mission-path" value={path ?? ''} onChange={e => onChange((e.target.value || undefined) as MissionPath | undefined)} style={inputStyle}>
        <option value="">Como está na descrição</option>
        {(Object.keys(MISSION_PATHS) as MissionPath[]).map(id => <option key={id} value={id}>{MISSION_PATHS[id].emoji} {MISSION_PATHS[id].label}: {MISSION_PATHS[id].hint}</option>)}
      </select>
      <span className="fs-12 text-faint">O aluno vê o que você pediu e não pode mudar. Todas as formas funcionam sem celular.</span>
    </div>
  );
}
