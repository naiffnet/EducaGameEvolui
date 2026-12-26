import React, { useEffect, useId, useRef, useState } from 'react';
import { X } from 'lucide-react';

/** Janelas abertas; só a que está por cima responde ao teclado. */
interface OpenModal { zIndex: number; panel: HTMLElement }
const openModals: OpenModal[] = [];
const topModal = () => openModals.reduce<OpenModal | undefined>((top, m) => (!top || m.zIndex >= top.zIndex ? m : top), undefined);

const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex="0"]';

interface ModalProps {
  /** Nome da janela para leitores de tela: um texto ou o id do título */
  label?: string;
  labelledBy?: string;
  /** Chamada no Esc; sem ela, o Esc não fecha */
  onClose?: () => void;
  zIndex?: number;
  backdrop?: string;
  blur?: number;
  panelClassName?: string;
  panelStyle?: React.CSSProperties;
  children: React.ReactNode;
}

/** Janela sobre a tela: prende o foco, fecha no Esc e devolve o foco a quem a abriu. */
export const Modal: React.FC<ModalProps> = ({
  label, labelledBy, onClose, zIndex = 9999, backdrop = 'rgba(0,0,0,0.75)', blur = 6, panelClassName, panelStyle, children,
}) => {
  const panelRef = useRef<HTMLDivElement>(null);
  const [opener] = useState(() => document.activeElement as HTMLElement | null);
  const onCloseRef = useRef(onClose);
  useEffect(() => { onCloseRef.current = onClose; }, [onClose]);

  useEffect(() => {
    const panel = panelRef.current!;
    const entry = { zIndex, panel };
    openModals.push(entry);
    // Quem usa autoFocus já está com o foco aqui
    if (topModal() === entry && !panel.contains(document.activeElement)) panel.focus();

    const onKey = (e: KeyboardEvent) => {
      if (topModal() !== entry) return;
      if (e.key === 'Escape') {
        onCloseRef.current?.();
      } else if (e.key === 'Tab') {
        const items = [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
        const first = items[0];
        const last = items[items.length - 1];
        const active = document.activeElement;
        const inside = panel.contains(active);
        if (!first) {
          e.preventDefault();
        } else if (e.shiftKey && (!inside || active === first || active === panel)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (!inside || active === last)) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      openModals.splice(openModals.indexOf(entry), 1);
      // Espera a janela sair da tela: no modo de desenvolvimento o React desmonta e remonta o efeito
      setTimeout(() => {
        if (panel.isConnected) return;
        opener?.focus();
        const below = topModal()?.panel;
        if (below && !below.contains(document.activeElement)) below.focus();
      });
    };
  }, [zIndex, opener]);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex, background: backdrop, backdropFilter: blur ? `blur(${blur}px)` : undefined,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={panelClassName}
        style={{ maxWidth: '100%', outline: 'none', ...panelStyle }}
      >
        {children}
      </div>
    </div>
  );
};

interface FormModalProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  width?: number;
  onClose: () => void;
  children: React.ReactNode;
}

/** Janela de cadastro nas cores do tema: título, botão de fechar e conteúdo com rolagem. */
export const FormModal: React.FC<FormModalProps> = ({ title, subtitle, icon, width = 460, onClose, children }) => {
  const titleId = useId();
  return (
    <Modal
      labelledBy={titleId}
      onClose={onClose}
      panelStyle={{
        background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
        padding: 32, width, maxHeight: '85vh', overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.6)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 20 }}>
        <div>
          <h2 id={titleId} style={{ fontSize: 20, fontWeight: 800, color: 'var(--text-primary)', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
            {icon && <span aria-hidden="true" style={{ display: 'inline-flex', color: 'var(--primary)' }}>{icon}</span>}
            {title}
          </h2>
          {subtitle && <p style={{ color: 'var(--text-secondary)', margin: '8px 0 0', fontSize: 14 }}>{subtitle}</p>}
        </div>
        <button type="button" onClick={onClose} aria-label="Fechar" style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <X size={20} />
        </button>
      </div>
      {children}
    </Modal>
  );
};
