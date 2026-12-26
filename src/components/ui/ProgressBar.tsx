import React from 'react';

interface ProgressBarProps {
  percent: number;
  color?: string;
  track?: string;
  height?: number;
  /** Nome para leitores de tela; sem ele a barra é só visual (o valor já está escrito ao lado) */
  label?: string;
  style?: React.CSSProperties;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  percent, color = 'var(--primary)', track = 'var(--bg-tertiary)', height = 6, label, style,
}) => (
  <div
    {...(label && { role: 'progressbar', 'aria-label': label, 'aria-valuemin': 0, 'aria-valuemax': 100, 'aria-valuenow': percent })}
    style={{ height, background: track, borderRadius: height, overflow: 'hidden', ...style }}
  >
    <div style={{ width: `${Math.min(100, percent)}%`, height: '100%', background: color, borderRadius: height, transition: 'width 0.5s ease' }} />
  </div>
);
