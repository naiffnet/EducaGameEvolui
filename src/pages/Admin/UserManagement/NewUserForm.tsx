import type { UserRole, RpgClass } from '../../../types';
import { UserPlus } from 'lucide-react';
import { PasswordField } from '../../../components/ui/PasswordField';
import type { NewUser } from './useNewUser';

export function NewUserForm({ form, set, submit, setOpen }: NewUser) {
  return (
    <div className="card" style={{ marginBottom: 28, borderLeft: '4px solid var(--primary)', borderRadius: 20, boxShadow: '0 8px 30px rgba(0,0,0,0.08)' }}>
      <h3 style={{ fontSize: '1.15rem', fontWeight: 800, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <UserPlus size={20} style={{ color: 'var(--primary)' }} /> Cadastrar Novo Usuário no Sistema
      </h3>
      <form onSubmit={submit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px, 100%), 1fr))', gap: 16 }}>
        <div>
          <label htmlFor="new-name" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Nome Completo</label>
          <input id="new-name" type="text" className="form-input" placeholder="Ex: João Souza"
            value={form.name} onChange={e => set({ name: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="new-email" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>E-mail de Acesso</label>
          <input id="new-email" type="email" className="form-input" placeholder="joao@escola.com"
            value={form.email} onChange={e => set({ email: e.target.value })} required />
        </div>
        <div>
          <label htmlFor="new-password" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Senha Padrão (mín. 4 chars)</label>
          <PasswordField id="new-password" className="form-input" placeholder="••••••••"
            value={form.password} onChange={e => set({ password: e.target.value })} required minLength={4} />
        </div>
        <div>
          <label htmlFor="new-role" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Perfil / Função</label>
          <select id="new-role" className="form-select" value={form.role} onChange={e => set({ role: e.target.value as UserRole })}>
            <option value="STUDENT">Aluno</option>
            <option value="INSTRUCTOR">Professor</option>
            <option value="COORDINATOR">Coordenação Pedagógica</option>
            <option value="DIRECTOR">Direção Escolar</option>
            <option value="GUARDIAN">Responsável (Família)</option>
            <option value="ADMIN">Administrador</option>
            <option value="MAINTENANCE">Suporte Técnico</option>
          </select>
        </div>
        {form.role === 'STUDENT' && (
          <div>
            <label htmlFor="new-school-class" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Turma</label>
            <input id="new-school-class" type="text" className="form-input" placeholder="Ex: 9º Ano A"
              value={form.schoolClass} onChange={e => set({ schoolClass: e.target.value })} />
          </div>
        )}
        {form.role === 'STUDENT' && (
          <div>
            <label htmlFor="new-class" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Classe RPG</label>
            <select id="new-class" className="form-select" value={form.rpgClass} onChange={e => set({ rpgClass: e.target.value as RpgClass })}>
              <option value="MAGE">🔮 Arcano</option>
              <option value="WARRIOR">🏅 Atleta</option>
              <option value="RANGER">🌲 Guarda-Florestal</option>
              <option value="NECROMANCER">✨ Mago das Estrelas</option>
              <option value="QUEEN">👑 Rainha</option>
              <option value="SCHOLAR">📚 Erudito</option>
              <option value="SMITH">🔨 Ferreiro Rúnico</option>
              <option value="PYROMANCER">🔥 Dobrador de Fogo</option>
              <option value="PIRATE">🧭 Navegador</option>
              <option value="JESTER">🎭 Bufão</option>
              <option value="CHAMPION">🏆 Campeão</option>
            </select>
          </div>
        )}
        {form.role === 'STUDENT' && (
          <>
            <div>
              <label htmlFor="new-registration-id" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Matrícula</label>
              <input id="new-registration-id" type="text" className="form-input" placeholder="Ex: 2026-0142"
                value={form.registrationId} onChange={e => set({ registrationId: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-birth-date" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Data de Nascimento</label>
              <input id="new-birth-date" type="date" className="form-input"
                value={form.birthDate} onChange={e => set({ birthDate: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-phone" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Telefone</label>
              <input id="new-phone" type="text" className="form-input" placeholder="(00) 00000-0000"
                value={form.phone} onChange={e => set({ phone: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-guardian-name" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Nome do Responsável</label>
              <input id="new-guardian-name" type="text" className="form-input" placeholder="Nome completo"
                value={form.guardianName} onChange={e => set({ guardianName: e.target.value })} />
            </div>
            <div>
              <label htmlFor="new-guardian-phone" style={{ display: 'block', fontWeight: 'bold', marginBottom: 6, fontSize: 13 }}>Telefone do Responsável</label>
              <input id="new-guardian-phone" type="text" className="form-input" placeholder="(00) 00000-0000"
                value={form.guardianPhone} onChange={e => set({ guardianPhone: e.target.value })} />
            </div>
          </>
        )}
        <div style={{ gridColumn: '1/-1', display: 'flex', gap: 10, marginTop: 8 }}>
          <button type="submit" className="btn btn-primary" style={{ padding: '10px 24px' }}>Cadastrar Usuário</button>
          <button type="button" className="btn btn-secondary" onClick={() => setOpen(false)}>Cancelar</button>
        </div>
      </form>
    </div>
  );
}
