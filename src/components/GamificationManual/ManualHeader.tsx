import { BookOpen, Zap, Target, Trophy } from 'lucide-react';

const PILLARS = [
  {
    icon: <Zap size={24} style={{ color: '#f59e0b' }} />,
    title: '1. Estudo Vira Recompensa (XP)',
    desc: 'Sua dedicação é convertida em Pontos de Experiência (XP) e Moedas de Estudo. Quanto mais frequente e focado você for, mais rápido seu personagem evolui.'
  },
  {
    icon: <Target size={24} style={{ color: '#8b5cf6' }} />,
    title: '2. Arquétipos & Habilidades',
    desc: 'Escolha um arquétipo de personagem (Mago, Atleta, Guarda-Florestal, etc.). Cada classe desenvolve habilidades cognitivas e comportamentais específicas.'
  },
  {
    icon: <Trophy size={24} style={{ color: '#10b981' }} />,
    title: '3. Preparação Profissional',
    desc: 'As competências treinadas aqui (resiliência, lógica, trabalho em equipe e atenção aos detalhes) são as mesmas exigidas em carreiras de tecnologia e inovação.'
  }
];

/** Apresentação do manual e os três pilares */
export function ManualHeader() {
  return (
    <>
      <div style={{
        background: 'linear-gradient(135deg, rgba(139,92,246,0.18) 0%, rgba(59,130,246,0.12) 100%)',
        border: '1px solid var(--primary)',
        borderRadius: 24,
        padding: '32px 36px',
        marginBottom: 28,
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{ position: 'relative', zIndex: 2 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 20, letterSpacing: '0.5px' }}>
              MANUAL PEDAGÓGICO OFICIAL
            </span>
            <span style={{ color: 'var(--text-tertiary)', fontSize: 12 }}>· Guia de Aprendizado & Recompensas</span>
          </div>

          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, margin: '0 0 12px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <BookOpen size={34} style={{ color: 'var(--primary)' }} /> Manual da Gamificação Pedagógica
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', margin: 0, maxWidth: 880, lineHeight: 1.6 }}>
            Na nossa plataforma, a gamificação não é apenas um jogo: é uma **metodologia de ensino por recompensas**.
            Cada aula assistida, presença em sala e missão cumprida desenvolve **competências reais do mundo do trabalho**,
            preparando você para desafios futuros nas grandes áreas do conhecimento.
          </p>
        </div>
      </div>

      {/* 3 Core Pillars Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: 20, marginBottom: 32 }}>
        {PILLARS.map((p, idx) => (
          <div key={idx} style={{
            background: 'var(--bg-secondary)',
            border: '1px solid var(--border)',
            borderRadius: 20,
            padding: 24,
            boxShadow: '0 4px 14px rgba(0,0,0,0.03)'
          }}>
            <div style={{ width: 48, height: 48, borderRadius: 14, background: 'var(--bg-tertiary)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
              {p.icon}
            </div>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 8px', color: 'var(--text-primary)' }}>{p.title}</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>{p.desc}</p>
          </div>
        ))}
      </div>
    </>
  );
}
