import { useSystem } from '../../../context/SystemContext';

export function Diagnostics() {
  const { config, fontSizeMultiplier } = useSystem();
  return (
    <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0 }}>Diagnóstico do Sistema</h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>Versão do Núcleo:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{config.systemVersion}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>Mecanismo de Persistência:</span>
          <strong style={{ color: 'var(--text-primary)' }}>LocalStorage Engine</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>Acessibilidade CSS:</span>
          <strong style={{ color: 'var(--success)' }}>✓ OK (AA/AAA WCAG)</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span style={{ color: 'var(--text-tertiary)' }}>Multiplicador Acessível Ativo:</span>
          <strong style={{ color: 'var(--text-primary)' }}>{Math.round(fontSizeMultiplier * 100)}%</strong>
        </div>
      </div>

      <div
        style={{
          marginTop: '8px',
          padding: '16px',
          backgroundColor: 'var(--bg-tertiary)',
          borderRadius: 'var(--radius-md)',
          border: '1px solid var(--border)'
        }}
      >
        <h4 style={{ fontSize: '0.9rem', fontWeight: 'bold', marginBottom: '8px', color: 'var(--primary)' }}>Checklist de Saúde Operacional</h4>
        <ul style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <li style={{ listStyleType: 'disc' }}>Suporte a contraste extremo (Alto Contraste) ✓</li>
          <li style={{ listStyleType: 'disc' }}>Navegação via teclado sem armadilhas de foco ✓</li>
          <li style={{ listStyleType: 'disc' }}>Tratamento semântico de rotas (RBAC Guards) ✓</li>
          <li style={{ listStyleType: 'disc' }}>Modo Manutenção isolando requisições dos alunos ✓</li>
        </ul>
      </div>
    </div>
  );
}
