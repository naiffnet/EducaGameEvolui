import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSystem } from '../context/SystemContext';
import { db } from '../db/database';
import { SEED_DEMO_PASSWORD } from '../db/seedData';
import { Sparkles, LogIn, AlertCircle, GraduationCap } from 'lucide-react';
import { ACCESS_PROFILES, profileFromUrl } from '../config/accessProfiles';
import { PasswordField } from '../components/ui/PasswordField';

/** Atalhos de demonstração só no ambiente de desenvolvimento: em produção não há senha exposta na tela. */
const SHOW_DEMO_SHORTCUTS = import.meta.env.DEV;

export const Login: React.FC = () => {
  const { loginWithPassword, authError } = useAuth();
  const { config } = useSystem();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  // Vem dos botões de acesso do site. Só muda os textos: a conta e a senha decidem o que se abre
  const [profile, setProfile] = useState(() => profileFromUrl(window.location.search));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    void loginWithPassword(email, password).finally(() => setSubmitting(false));
  };

  const schoolName = config.schoolName || 'Colégio Evoluir & Saber';

  const getFirstName = (fullName?: string, fallback = '') => {
    if (!fullName) return fallback;
    return fullName.trim().split(' ')[0];
  };

  const studentUser = db.getUsers().find(u => u.role === 'STUDENT');
  const instructorUser = db.getUsers().find(u => u.role === 'INSTRUCTOR');
  const guardianUser = db.getUsers().find(u => u.role === 'GUARDIAN');
  const coordUser = db.getUsers().find(u => u.role === 'COORDINATOR' || u.role === 'DIRECTOR');
  const adminUser = db.getUsers().find(u => u.role === 'ADMIN' && !u.isMaster);

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      padding: '40px 20px', backgroundColor: 'var(--bg-primary)', color: 'var(--text-primary)',
    }}>
      <div className="row gap-14 mb-28">
        {config.schoolLogoUrl ? (
          <img
            src={config.schoolLogoUrl}
            alt={schoolName}
            style={{ height: 50, width: 'auto', borderRadius: 'var(--radius-md)', objectFit: 'contain' }}
          />
        ) : (
          <div style={{
            width: 48, height: 48, borderRadius: 'var(--radius-md)',
            background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.4rem', color: '#fff',
            boxShadow: 'var(--shadow-md)'
          }} aria-hidden="true" title={`Logomarca: ${schoolName}`}>
            <GraduationCap size={28} />
          </div>
        )}
        <div>
          <h1 style={{ fontSize: '1.45rem', margin: 0, fontWeight: 800, display: 'flex', alignItems: 'center', gap: '6px' }}>
            {schoolName} <Sparkles size={17} className="text-accent" />
          </h1>
          <p style={{ fontSize: '0.8rem', margin: '2px 0 0', color: 'var(--text-tertiary)' }}>Plataforma Educacional Gamificada · EducaGame Evolui</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        style={{
          width: '100%', maxWidth: '400px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-lg)', padding: '32px', boxShadow: 'var(--shadow-lg)',
          display: 'flex', flexDirection: 'column', gap: '16px',
        }}
      >
        <div>
          <h2 style={{ fontSize: '1.15rem', margin: 0, fontWeight: 700 }}>{profile ? ACCESS_PROFILES[profile].title : 'Entrar'}</h2>
          {profile && <>
            <p className="fs-13 text-soft mt-6 mb-0">{ACCESS_PROFILES[profile].hint}</p>
            <button
              type="button"
              style={{ minHeight: 44, padding: 0, border: 0, background: 'none', color: 'var(--primary)', font: 'inherit', fontSize: 13, fontWeight: 600, cursor: 'pointer' }}
              onClick={() => { setProfile(null); window.history.replaceState(null, '', window.location.pathname); }}
            >
              Não é este o seu perfil?
            </button>
          </>}
        </div>

        <div>
          <label htmlFor="login-email" className="block fs-md semibold mb-6">E-mail ou usuário</label>
          <input
            id="login-email"
            type="text"
            className="form-input"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="voce@escola.com"
            autoCapitalize="none"
            spellCheck={false}
            autoComplete="username"
            required
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="login-password" className="block fs-md semibold mb-6">Senha</label>
          <PasswordField
            id="login-password"
            className="form-input"
            value={password}
            onChange={e => setPassword(e.target.value)}
            placeholder="••••••••"
            autoComplete="current-password"
            required
          />
        </div>

        {authError && (
          <div role="alert" style={{
            display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px',
            background: 'var(--danger-glow)', border: '1px solid var(--danger)', borderRadius: 'var(--radius-md)',
            color: 'var(--danger)', fontSize: '0.85rem',
          }}>
            <AlertCircle size={16} /> {authError}
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary row justify-center gap-8 mt-4"
          disabled={submitting || !email.trim() || !password}
        >
          <LogIn size={16} /> Entrar
        </button>

        {SHOW_DEMO_SHORTCUTS && <div style={{
          marginTop: '12px', padding: '16px', background: 'var(--bg-tertiary)', border: '1px solid var(--border)',
          borderRadius: 'var(--radius-md)', fontSize: '0.8rem', display: 'flex', flexDirection: 'column', gap: 10,
        }}>
          <div className="bold text-soft">⚡ Atalhos de Acesso Rápido (Demonstração):</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(135px, 100%), 1fr))', gap: 8 }}>
            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '7px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}
              title={`Entrar como ${studentUser?.name || 'Ana Silva'}`}
              onClick={() => {
                const targetEmail = studentUser ? studentUser.email : 'ana.silva@escola.com';
                setEmail(targetEmail);
                setPassword(SEED_DEMO_PASSWORD);
                void loginWithPassword(targetEmail, SEED_DEMO_PASSWORD);
              }}
            >
              <span className="truncate">
                🎓 Estudante ({getFirstName(studentUser?.name, 'Ana')})
              </span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '7px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}
              title={`Entrar como ${instructorUser?.name || 'Prof. Marcos'}`}
              onClick={() => {
                const targetEmail = instructorUser ? instructorUser.email : 'marcos.paulo@escola.com';
                setEmail(targetEmail);
                setPassword(SEED_DEMO_PASSWORD);
                void loginWithPassword(targetEmail, SEED_DEMO_PASSWORD);
              }}
            >
              <span className="truncate">
                👨‍🏫 Professor ({getFirstName(instructorUser?.name, 'Marcos')})
              </span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '7px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}
              title={`Entrar como ${guardianUser?.name || 'Paulo Silva'}`}
              onClick={() => {
                const targetEmail = guardianUser ? guardianUser.email : 'paulo.silva@escola.com';
                setEmail(targetEmail);
                setPassword(SEED_DEMO_PASSWORD);
                void loginWithPassword(targetEmail, SEED_DEMO_PASSWORD);
              }}
            >
              <span className="truncate">
                👨‍👩‍👧 Responsável ({getFirstName(guardianUser?.name, 'Paulo')})
              </span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '7px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}
              title={`Entrar como ${adminUser?.name || 'Mariana Admin'}`}
              onClick={() => {
                const targetEmail = adminUser ? adminUser.email : 'mariana.admin@escola.com';
                setEmail(targetEmail);
                setPassword(SEED_DEMO_PASSWORD);
                void loginWithPassword(targetEmail, SEED_DEMO_PASSWORD);
              }}
            >
              <span className="truncate">
                👑 Admin ({getFirstName(adminUser?.name, 'Mariana')})
              </span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              style={{ fontSize: 12, padding: '7px 8px', display: 'flex', alignItems: 'center', justifyContent: 'center', minWidth: 0 }}
              title={`Entrar como ${coordUser?.name || 'Carla Coordenação'}`}
              onClick={() => {
                const targetEmail = coordUser ? coordUser.email : 'carla.coordenacao@escola.com';
                setEmail(targetEmail);
                setPassword(SEED_DEMO_PASSWORD);
                void loginWithPassword(targetEmail, SEED_DEMO_PASSWORD);
              }}
            >
              <span className="truncate">
                🏛️ Coordenação ({getFirstName(coordUser?.name, 'Carla')})
              </span>
            </button>
          </div>
          <div className="fs-11 text-faint mt-4">
            Senha padrão de demonstração: <code>{SEED_DEMO_PASSWORD}</code>
          </div>
        </div>}
      </form>
    </div>
  );
};
