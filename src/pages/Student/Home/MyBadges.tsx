import { Trophy } from 'lucide-react';

export function MyBadges({ badges }: { badges: string[] }) {
  return (
    <div className="evolution-card">
      <h3 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0 }}>Medalhas de Escotismo</h3>
      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>
        Crachás de progressão conquistados ao concluir trilhas e módulos de estudo.
      </p>

      {badges.length === 0 ? (
        <p style={{ color: 'var(--text-tertiary)', fontSize: '0.85rem' }}>Conclua aulas e passe em exercícios para ganhar crachás!</p>
      ) : (
        <div className="badge-grid" style={{ marginTop: '16px' }}>
          {badges.map((badge, idx) => (
            <div key={idx} className="badge-item">
              <div
                className="badge-icon-wrapper"
                style={{
                  backgroundColor: idx === 0 ? 'var(--primary)' : idx === 1 ? 'var(--accent-coral)' : 'var(--accent)'
                }}
              >
                <Trophy size={20} />
              </div>
              <span style={{ fontSize: '0.75rem', fontWeight: '800', color: 'var(--text-primary)' }}>{badge}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
