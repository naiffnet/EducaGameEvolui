import { Component, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';

interface ErrorBoundaryProps {
  /** Mudou (outra aba, outro curso): esquece o erro e tenta mostrar o conteúdo */
  resetKey?: string;
  children: ReactNode;
}

interface ErrorBoundaryState {
  failed: boolean;
  resetKey?: string;
}

/**
 * Mostra um aviso no lugar do conteúdo que falhou, sem derrubar o resto do app. Também cobre a tela que
 * não baixou: sem internet, ou site atualizado com o app aberto (os arquivos antigos deixam de existir).
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { failed: false, resetKey: this.props.resetKey };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  static getDerivedStateFromProps({ resetKey }: ErrorBoundaryProps, state: ErrorBoundaryState) {
    return resetKey === state.resetKey ? null : { failed: false, resetKey };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" style={{ padding: '48px 24px', textAlign: 'center', color: 'var(--text-secondary)' }}>
        <h2 style={{ color: 'var(--text-primary)', marginBottom: 12 }}>Não foi possível abrir esta tela</h2>
        <p style={{ marginBottom: 24 }}>Confira sua internet e recarregue a página. O que já estava salvo continua salvo.</p>
        <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
          <RefreshCw size={16} aria-hidden="true" /> Recarregar página
        </button>
      </div>
    );
  }
}
