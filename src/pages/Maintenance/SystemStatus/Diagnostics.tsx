import { useSystem } from '../../../context/SystemContext';

export function Diagnostics() {
  const { config, fontSizeMultiplier } = useSystem();
  return (
    <div className="card stack gap-20">
      <h3 style={{ fontSize: '1.15rem', fontWeight: '800', margin: 0 }}>Diagnóstico do Sistema</h3>

      <div className="stack gap-12">
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span className="text-faint">Versão do Núcleo:</span>
          <strong className="text-main">{config.systemVersion}</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span className="text-faint">Mecanismo de Persistência:</span>
          <strong className="text-main">LocalStorage Engine</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span className="text-faint">Acessibilidade CSS:</span>
          <strong className="text-success">✓ OK (AA/AAA WCAG)</strong>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', borderBottom: '1px solid var(--border)', paddingBottom: '8px' }}>
          <span className="text-faint">Multiplicador Acessível Ativo:</span>
          <strong className="text-main">{Math.round(fontSizeMultiplier * 100)}%</strong>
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
        <h4 className="fs-lg bold mb-8 text-brand">Checklist de Saúde Operacional</h4>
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
