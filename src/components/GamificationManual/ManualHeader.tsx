import { BookOpen, Zap, Target, Trophy } from 'lucide-react';

const PILLARS = [
  {
    icon: <Zap size={24} style={{ color: '#f59e0b' }} />,
    title: '1. Estudo Vira Recompensa (XP)',
    desc: 'O que você aprende vira Pontos de Experiência (XP), e seu herói evolui junto com você. As missões aprovadas também rendem moedas.'
  },
  {
    icon: <Target size={24} style={{ color: '#8b5cf6' }} />,
    title: '2. Um Herói do Seu Jeito',
    desc: 'Escolha o herói que mais combina com você. Todos aprendem as mesmas matérias e evoluem do mesmo jeito.'
  },
  {
    icon: <Trophy size={24} style={{ color: '#10b981' }} />,
    title: '3. Para a Vida Toda',
    desc: 'Persistir, trabalhar em grupo, argumentar e cuidar dos detalhes ajudam na escola e em qualquer profissão.'
  }
];

/** Apresentação do manual */
export function ManualHeader() {
  return (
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
          <div className="row gap-10 mb-8">
            <span style={{ background: 'var(--primary)', color: '#fff', fontSize: 11, fontWeight: 800, padding: '4px 10px', borderRadius: 20, letterSpacing: '0.5px' }}>
              MANUAL DA PLATAFORMA
            </span>
            <span className="text-faint fs-12">· Para alunos, professores, gestão e famílias</span>
          </div>

          <h1 style={{ fontSize: 'clamp(1.4rem, 6vw, 2.2rem)', fontWeight: 800, margin: '0 0 12px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 12 }}>
            <BookOpen size={34} className="text-brand" /> Manual Pedagógico
          </h1>

          <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', margin: 0, maxWidth: 880, lineHeight: 1.6 }}>
            Este é um <strong>sistema de ensino</strong>, não um jogo. A história do reino e os heróis servem para mostrar ao aluno o quanto ele
            avançou. Quem ensina, avalia e dá a nota é <strong>sempre o professor</strong>.
          </p>
        </div>
      </div>
  );
}

/** Os três pilares, para o aluno */
export function Pillars() {
  return (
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
            <p className="fs-lg text-soft m-0 leading-snug">{p.desc}</p>
          </div>
        ))}
      </div>
  );
}
