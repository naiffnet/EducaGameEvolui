import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { Sun, Moon, Eye, ShieldAlert, Zap, LogOut, GraduationCap, SlidersHorizontal, Settings2, Menu, X } from 'lucide-react';
import { StreakIndicator } from './StreakIndicator';

interface HeaderProps {
  onProfileClick?: () => void;
  /** Celular/tablet: estado e botão da gaveta do menu */
  mobileNavOpen?: boolean;
  onToggleMobileNav?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onProfileClick, mobileNavOpen = false, onToggleMobileNav }) => {
  const { currentUser, allUsers, login, logout } = useAuth();
  const { theme, setTheme, fontSizeMultiplier, setFontSizeMultiplier, config } = useSystem();
  
  const [showSettings, setShowSettings] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setShowSettings(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleRoleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const selectedId = e.target.value;
    if (selectedId) {
      login(selectedId);
    }
  };

  const fontSizePercentage = Math.round(fontSizeMultiplier * 100);
  const schoolName = config.schoolName || 'Instituição de Ensino';

  return (
    <header className="header-wrapper" style={{ width: '100%', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)', boxShadow: 'var(--shadow-sm)', zIndex: 50 }}>
      {/* Main Header Content Bar */}
      <div className="header-bar">
        {/* Left Side: WHITE-LABEL SCHOOL BRANDING SLOT */}
        <div className="header-brand">
          {currentUser && onToggleMobileNav && (
            <button
              type="button"
              className="header-menu-button"
              onClick={onToggleMobileNav}
              aria-label={mobileNavOpen ? 'Fechar menu' : 'Abrir menu'}
              aria-expanded={mobileNavOpen}
              aria-controls="app-sidebar"
            >
              {mobileNavOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
          {config.schoolLogoUrl ? (
            <img
              className="header-logo"
              src={config.schoolLogoUrl}
              alt={schoolName}
              style={{ height: 42, width: 'auto', borderRadius: 'var(--radius-sm)', objectFit: 'contain' }}
            />
          ) : (
            <div
              className="header-logo"
              style={{
                width: 44, height: 44, borderRadius: 'var(--radius-md)', flexShrink: 0,
                background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
                color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontWeight: 800, fontSize: '1.2rem', boxShadow: 'var(--shadow-sm)',
              }}
              aria-hidden="true"
              title={`Logomarca da Instituição: ${schoolName}`}
            >
              <GraduationCap size={24} />
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
              <h2 className="header-school-name">
                {schoolName}
              </h2>
              <span className="badge badge-primary header-pro-badge" style={{ fontSize: 9, padding: '2px 6px', opacity: 0.9 }}>
                PRO
              </span>
            </div>
            <div className="header-tagline" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--text-tertiary)', fontWeight: 500 }}>
              <span>Plataforma Educacional Gamificada</span>
              <span>·</span>
              <span style={{ color: 'var(--primary)', fontWeight: 600 }}>EducaGame Evolui</span>
            </div>
          </div>
        </div>

        {/* Middle: RPG Student Stats */}
        {currentUser && currentUser.role === 'STUDENT' && currentUser.rpgCharacter && (
          <div className="header-student-stats" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <StreakIndicator dailyProgress={currentUser.rpgCharacter.dailyProgress} size="sm" />
            <div style={{
              display: 'flex', alignItems: 'center', gap: 4, padding: '5px 12px',
              borderRadius: 'var(--radius-full)', backgroundColor: 'var(--bg-tertiary)',
              border: '1px solid var(--border)', fontSize: '0.82rem', fontWeight: '800', color: 'var(--accent)',
            }}>
              <Zap size={14} /> +{currentUser.rpgCharacter.dailyProgress.xpGainedToday} XP Hoje
            </div>
          </div>
        )}

        {/* Right Side: Settings Icon Dropdown, User Profile & Session */}
        {currentUser && (() => {
          const roleBadgeStyle = (() => {
            switch (currentUser.role) {
              case 'STUDENT': return { background: 'var(--primary-glow)', color: 'var(--primary)', border: '1px solid var(--primary)' };
              case 'INSTRUCTOR': return { background: 'var(--accent-glow)', color: 'var(--accent)', border: '1px solid var(--accent)' };
              case 'ADMIN': return { background: 'var(--danger-glow)', color: 'var(--danger)', border: '1px solid var(--danger)' };
              case 'MAINTENANCE': return { background: 'var(--warning-glow)', color: 'var(--warning)', border: '1px solid var(--warning)' };
              case 'GUARDIAN': return { background: 'var(--success-glow)', color: 'var(--success)', border: '1px solid var(--success)' };
              default: return { background: 'var(--primary-glow)', color: 'var(--primary)', border: '1px solid var(--primary)' };
            }
          })();

          const avatarBg = (() => {
            switch (currentUser.role) {
              case 'ADMIN': return 'linear-gradient(135deg, #ff7253 0%, #e11d48 100%)';
              case 'INSTRUCTOR': return 'linear-gradient(135deg, #ffb727 0%, #d97706 100%)';
              case 'MAINTENANCE': return 'linear-gradient(135deg, #eab308 0%, #ca8a04 100%)';
              case 'GUARDIAN': return 'linear-gradient(135deg, #39db80 0%, #059669 100%)';
              case 'STUDENT': default: return 'linear-gradient(135deg, #5e3aee 0%, #4338ca 100%)';
            }
          })();

          const roleLabel = (() => {
            if (currentUser.isMaster) return 'Master';
            switch (currentUser.role) {
              case 'STUDENT': return 'Aluno';
              case 'INSTRUCTOR': return 'Professor';
              case 'ADMIN': return 'Administrador';
              case 'MAINTENANCE': return 'Suporte';
              case 'GUARDIAN': return 'Responsável';
              case 'COORDINATOR': return 'Coordenador';
              case 'DIRECTOR': return 'Diretor';
              default: return currentUser.role;
            }
          })();

          return (
            <div className="header-user-section">
              {/* Maintenance Warning Badge if Active */}
              {config.maintenanceMode && (
                <span
                  className="badge badge-maintenance"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: 11 }}
                  role="alert"
                >
                  <ShieldAlert size={13} /> Manutenção
                </span>
              )}

              {/* VISUAL & ACCESSIBILITY SETTINGS ICON BUTTON */}
              <div style={{ position: 'relative' }} ref={settingsRef}>
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className={`btn ${showSettings ? 'btn-primary' : 'btn-secondary'}`}
                  style={{ padding: '8px 14px', display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, borderRadius: 'var(--radius-full)' }}
                  title="Ajustes de Acessibilidade, Fonte e Tema"
                  aria-label="Ajustes de Acessibilidade e Tema"
                  aria-expanded={showSettings}
                >
                  <SlidersHorizontal size={16} />
                  <span className="header-settings-label" style={{ fontSize: 12, fontWeight: 700 }}>Ajustes</span>
                </button>

                {/* POPOVER MENU */}
                {showSettings && (
                  <div
                    className="header-settings-popover"
                    style={{
                      position: 'absolute', top: 'calc(100% + 10px)', right: 0, width: 290,
                      background: 'var(--bg-secondary)', border: '1px solid var(--border)',
                      borderRadius: 'var(--radius-md)', padding: 18, boxShadow: 'var(--shadow-lg)',
                      zIndex: 1000, display: 'flex', flexDirection: 'column', gap: 16,
                    }}
                    role="dialog"
                    aria-label="Painel de Ajustes de Exibição"
                  >
                    <div style={{ fontWeight: 800, fontSize: 13, color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8, borderBottom: '1px solid var(--border)', paddingBottom: 10 }}>
                      <Settings2 size={16} style={{ color: 'var(--primary)' }} /> Ajustes Visuais & Acessibilidade
                    </div>

                    {/* Text Size Section */}
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Tamanho do Texto (WCAG): <strong style={{ color: 'var(--primary)' }}>{fontSizePercentage}%</strong>
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4 }}>
                        {[1, 1.25, 1.5, 1.75, 2].map((scale) => (
                          <button
                            key={scale}
                            className={`btn ${fontSizeMultiplier === scale ? 'btn-primary' : 'btn-secondary'}`}
                            style={{ padding: '6px 0', fontSize: 10, fontWeight: 700 }}
                            onClick={() => setFontSizeMultiplier(scale)}
                          >
                            {Math.round(scale * 100)}%
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Theme Selector Section */}
                    <div>
                      <label style={{ display: 'block', fontSize: 11, fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                        Tema Visual:
                      </label>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                        <button
                          className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '6px 4px', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                          onClick={() => setTheme('light')}
                        >
                          <Sun size={12} /> Claro
                        </button>
                        <button
                          className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '6px 4px', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                          onClick={() => setTheme('dark')}
                        >
                          <Moon size={12} /> Escuro
                        </button>
                        <button
                          className={`btn ${theme === 'high-contrast' ? 'btn-primary' : 'btn-secondary'}`}
                          style={{ padding: '6px 4px', fontSize: 11, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}
                          onClick={() => setTheme('high-contrast')}
                        >
                          <Eye size={12} /> Contraste
                        </button>
                      </div>
                    </div>

                    {/* Admin Simulation Section */}
                    {currentUser.role === 'ADMIN' && (
                      <div style={{ paddingTop: 10, borderTop: '1px solid var(--border)' }}>
                        <label htmlFor="pop-sim-select" style={{ display: 'block', fontSize: 11, fontWeight: 800, color: 'var(--text-tertiary)', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                          Simular Perfil de Usuário:
                        </label>
                        <select
                          id="pop-sim-select"
                          className="form-select"
                          style={{ padding: '6px 10px', fontSize: 12 }}
                          value={currentUser.id}
                          onChange={handleRoleChange}
                        >
                          {allUsers.filter(u => !u.isMaster || currentUser.isMaster).map((u) => (
                            <option key={u.id} value={u.id}>
                              {u.name} ({u.role})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Vertical Divider */}
              <div className="header-divider" />

              {/* Unified User Profile Card */}
              <div
                className="user-header-card"
                onClick={onProfileClick}
                title="Acessar Meu Perfil"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onProfileClick?.();
                  }
                }}
              >
                <div className="user-header-info">
                  <span className="user-header-name">{currentUser.name}</span>
                  <span
                    className="user-header-role-badge"
                    style={roleBadgeStyle}
                  >
                    {roleLabel}
                  </span>
                </div>

                <div
                  className="user-header-avatar"
                  style={{ background: avatarBg }}
                >
                  {currentUser.name[0]}
                </div>
              </div>

              {/* Vertical Divider */}
              <div className="header-divider" />

              {/* Logout Button */}
              <button
                onClick={logout}
                className="user-header-logout"
                aria-label="Sair da conta"
                title="Sair da Plataforma"
              >
                <LogOut size={16} />
              </button>
            </div>
          );
        })()}
      </div>
    </header>
  );
};
