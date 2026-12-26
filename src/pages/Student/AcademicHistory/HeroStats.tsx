import type { RpgCharacter } from '../../../types';

function RadarChart({ strength, intelligence, dexterity }: { strength: number; intelligence: number; dexterity: number }) {
  const max = 30;
  const cx = 80, cy = 80, r = 60;
  const angles = [-90, 30, 150]; // top, bottom-right, bottom-left
  const vals = [strength, intelligence, dexterity];
  const labels = ['Força', 'Inteligência', 'Destreza'];
  const toXY = (angle: number, val: number) => {
    const norm = (val / max) * r;
    const rad = (angle * Math.PI) / 180;
    return { x: cx + norm * Math.cos(rad), y: cy + norm * Math.sin(rad) };
  };
  const outerPts = angles.map(a => toXY(a, max));
  const valPts = angles.map((a, i) => toXY(a, vals[i]));
  const polyOuter = outerPts.map(p => `${p.x},${p.y}`).join(' ');
  const polyVal = valPts.map(p => `${p.x},${p.y}`).join(' ');

  return (
    <svg width={160} height={160} viewBox="0 0 160 160">
      <polygon points={polyOuter} fill="none" stroke="var(--border)" strokeWidth={1} />
      <polygon points={polyVal} fill="rgba(139,92,246,0.35)" stroke="#8b5cf6" strokeWidth={2} />
      {valPts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={4} fill="#8b5cf6" />
      ))}
      {outerPts.map((p, i) => (
        <text key={i} x={p.x} y={p.y + (angles[i] === -90 ? -8 : 16)} textAnchor="middle"
          fontSize={10} fill="var(--text-secondary)">{labels[i]}</text>
      ))}
    </svg>
  );
}

export function HeroStats({ hero: rpg }: { hero: RpgCharacter }) {
  return (
    <div style={{ background: 'rgba(139,92,246,0.08)', border: '1px solid rgba(139,92,246,0.2)', borderRadius: 20, padding: 24 }}>
      <h2 style={{ fontSize: 18, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 16px' }}>⚔️ Stats do Personagem</h2>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <RadarChart strength={rpg.stats.strength} intelligence={rpg.stats.intelligence} dexterity={rpg.stats.dexterity} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginTop: 8 }}>
        {([
          ['💪 Força', rpg.stats.strength],
          ['🧠 Intel.', rpg.stats.intelligence],
          ['🏃 Destr.', rpg.stats.dexterity],
        ] as [string, number][]).map(([label, val]) => (
          <div key={label} style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: '#8b5cf6' }}>{val}</div>
            <div style={{ fontSize: 11, color: 'var(--text-secondary)' }}>{label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
