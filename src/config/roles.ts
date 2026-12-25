import type { UserRole } from '../types';

/** Nome de cada perfil na tela, na ordem em que aparecem nas listas de escolha. */
export const ROLE_LABELS: Record<UserRole, string> = {
  STUDENT: 'Aluno',
  INSTRUCTOR: 'Professor',
  COORDINATOR: 'Coordenação',
  DIRECTOR: 'Direção',
  GUARDIAN: 'Responsável',
  ADMIN: 'Administrador',
  MAINTENANCE: 'Suporte',
};

const badge = (name: string) => ({ background: `var(--${name}-glow)`, color: `var(--${name})`, border: `1px solid var(--${name})` });

export const ROLE_BADGE_STYLE: Record<UserRole, { background: string; color: string; border: string }> = {
  STUDENT: badge('primary'),
  INSTRUCTOR: badge('accent'),
  COORDINATOR: badge('primary'),
  DIRECTOR: badge('primary'),
  GUARDIAN: badge('success'),
  ADMIN: badge('danger'),
  MAINTENANCE: badge('warning'),
};

const PRIMARY_GRADIENT = 'linear-gradient(135deg, #5e3aee 0%, #4338ca 100%)';

export const ROLE_AVATAR_GRADIENT: Record<UserRole, string> = {
  STUDENT: PRIMARY_GRADIENT,
  INSTRUCTOR: 'linear-gradient(135deg, #ffb727 0%, #d97706 100%)',
  COORDINATOR: PRIMARY_GRADIENT,
  DIRECTOR: PRIMARY_GRADIENT,
  GUARDIAN: 'linear-gradient(135deg, #39db80 0%, #059669 100%)',
  ADMIN: 'linear-gradient(135deg, #ff7253 0%, #e11d48 100%)',
  MAINTENANCE: 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)',
};
