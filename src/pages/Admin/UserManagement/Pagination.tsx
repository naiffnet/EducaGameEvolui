import type { Dispatch, SetStateAction } from 'react';
import type React from 'react';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  setCurrentPage: Dispatch<SetStateAction<number>>;
  totalPages: number;
  startIndex: number;
  itemsPerPage: number;
  total: number;
}

const buttonStyle = (disabled: boolean): React.CSSProperties => ({ padding: '4px 8px', fontSize: 12, opacity: disabled ? 0.4 : 1, cursor: disabled ? 'not-allowed' : 'pointer' });

export function Pagination({ currentPage, setCurrentPage, totalPages, startIndex, itemsPerPage, total }: PaginationProps) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 20px', background: 'var(--bg-tertiary)', borderTop: '1px solid var(--border)',
      flexWrap: 'wrap', gap: 12, fontSize: 13, color: 'var(--text-secondary)'
    }}>
      <div>
        Exibindo <strong style={{ color: 'var(--text-primary)' }}>{startIndex + 1}</strong> a <strong style={{ color: 'var(--text-primary)' }}>{Math.min(startIndex + itemsPerPage, total)}</strong> de <strong style={{ color: 'var(--text-primary)' }}>{total}</strong> usuários
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        <button
          onClick={() => setCurrentPage(1)}
          disabled={currentPage === 1}
          className="btn btn-secondary"
          style={buttonStyle(currentPage === 1)}
          title="Primeira Página"
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
          disabled={currentPage === 1}
          className="btn btn-secondary"
          style={buttonStyle(currentPage === 1)}
          title="Página Anterior"
        >
          <ChevronLeft size={16} />
        </button>

        <span style={{ padding: '0 8px', fontWeight: 600 }}>
          Página <strong style={{ color: 'var(--text-primary)' }}>{currentPage}</strong> de {totalPages}
        </span>

        <button
          onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
          disabled={currentPage === totalPages}
          className="btn btn-secondary"
          style={buttonStyle(currentPage === totalPages)}
          title="Próxima Página"
        >
          <ChevronRight size={16} />
        </button>
        <button
          onClick={() => setCurrentPage(totalPages)}
          disabled={currentPage === totalPages}
          className="btn btn-secondary"
          style={buttonStyle(currentPage === totalPages)}
          title="Última Página"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}
