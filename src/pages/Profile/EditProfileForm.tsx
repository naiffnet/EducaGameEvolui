import type { ProfileState } from './useProfile';

export function EditProfileForm({ name, setName, email, setEmail, handleUpdateProfile }: ProfileState['form']) {
  return (
    <div className="card" style={{ marginBottom: '32px', borderLeft: '4px solid var(--primary)' }}>
      <h3 style={{ fontSize: '1.2rem', fontWeight: '800', marginBottom: '16px' }}>Atualizar Cadastro</h3>
      <form onSubmit={handleUpdateProfile} style={{ display: 'grid', gap: '16px', maxWidth: '400px' }}>
        <div>
          <label htmlFor="edit-name" style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>Nome Completo</label>
          <input
            id="edit-name"
            type="text"
            className="form-input"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="edit-email" style={{ display: 'block', fontWeight: 'bold', marginBottom: '6px' }}>Endereço de E-mail</label>
          <input
            id="edit-email"
            type="email"
            className="form-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>
        <button type="submit" className="btn btn-primary" style={{ width: 'fit-content' }}>Salvar Alterações</button>
      </form>
    </div>
  );
}
