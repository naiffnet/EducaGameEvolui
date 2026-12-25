export function HomeBanner({ onExplore }: { onExplore: () => void }) {
  return (
    <div className="hero-card" style={{ marginBottom: '32px' }}>
      <div style={{ maxWidth: '600px' }}>
        <span
          style={{
            backgroundColor: 'rgba(255, 255, 255, 0.2)',
            color: '#ffffff',
            padding: '6px 16px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.75rem',
            fontWeight: '800',
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginBottom: '16px',
            display: 'inline-block'
          }}
        >
          Acessibilidade & Acolhimento
        </span>
        <h2 style={{ fontSize: 'clamp(1.6rem, 6vw, 2.5rem)', color: '#ffffff', marginBottom: '16px', fontWeight: '800', lineHeight: '1.2' }}>
          Vamos Aprender com Muita Diversão!
        </h2>
        <p style={{ color: 'rgba(255, 255, 255, 0.85)', fontSize: '1.05rem', margin: 0 }}>
          Aprender com diversão e inclusão é o nosso lema. Explore novos conhecimentos de forma lúdica, responsiva e com total acessibilidade!
        </p>
      </div>

      {/* Big Yellow Interactive button from mockup */}
      <div>
        <button
          className="btn"
          style={{
            backgroundColor: 'var(--accent)',
            color: '#000000',
            width: '80px',
            height: '80px',
            borderRadius: 'var(--radius-full)',
            fontSize: '1.05rem',
            fontWeight: '800',
            border: 'none',
            boxShadow: '0 8px 20px rgba(255, 183, 39, 0.4)',
            cursor: 'pointer',
            transition: 'transform var(--transition-fast)'
          }}
          onClick={onExplore}
          aria-label="Ir para catálogo de cursos"
        >
          Explorar
        </button>
      </div>
    </div>
  );
}
