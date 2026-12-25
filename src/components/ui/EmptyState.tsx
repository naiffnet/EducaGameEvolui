import React from 'react';

interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

/** Aviso centralizado de lista vazia. */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, className, style, children }) => (
  <div className={className} style={{ padding: 32, textAlign: 'center', color: 'var(--text-tertiary)', ...style }}>
    {icon}
    {title && <h3 style={{ margin: icon ? '12px 0 0' : 0, color: 'var(--text-primary)' }}>{title}</h3>}
    {children && <p style={{ margin: icon || title ? '10px 0 0' : 0 }}>{children}</p>}
  </div>
);
