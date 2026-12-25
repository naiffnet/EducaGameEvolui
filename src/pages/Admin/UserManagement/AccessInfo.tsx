import { ShieldCheck } from 'lucide-react';

const ROLE_ACCESS = [
  { label: 'Aluno', color: 'var(--primary)', desc: 'Catálogo, player de aulas, progresso, exercícios, histórico escolar.' },
  { label: 'Professor', color: 'var(--accent)', desc: 'Painel do instrutor, editor de cursos, diário de classe e missões.' },
  { label: 'Coordenação / Direção', color: '#ec4899', desc: 'Painel pedagógico, diagnósticos de engajamento e relatórios.' },
  { label: 'Responsável', color: '#10b981', desc: 'Portal da Família em modo leitura, boletins e extrato financeiro.' },
  { label: 'Administrador', color: 'var(--danger)', desc: 'Controle total: cursos, usuários, matrículas, notas e financeiro.' },
];

/** Resumo do que cada perfil pode fazer */
export function AccessInfo() {
  return (
    <div style={{ marginTop: 28, background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 16, padding: 24 }}>
      <h3 style={{ fontSize: '1rem', marginBottom: 14, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
        <ShieldCheck size={18} style={{ color: 'var(--success)' }} /> Controle de Acesso por Perfil (RBAC)
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(190px, 100%), 1fr))', gap: 14, fontSize: 13 }}>
        {ROLE_ACCESS.map(r => (
          <div key={r.label}>
            <strong style={{ color: r.color }}>{r.label}</strong>
            <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{r.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
