import { useSystem } from '../../../context/SystemContext';
import { useAuth } from '../../../context/AuthContext';
import { Trash2, Database } from 'lucide-react';

/** Volta os dados ao padrão de fábrica */
export function DatabaseCard() {
  const { resetSystem } = useSystem();
  const { refreshUser } = useAuth();

  const handleResetSystem = () => {
    if (window.confirm('Tem certeza de que deseja resetar todo o sistema? Isso excluirá todas as modificações em cursos, progresso e logs, restaurando as configurações de fábrica.')) {
      resetSystem();
      refreshUser();
      alert('Sistema restaurado com sucesso para os dados padrão!');
    }
  };

  return (
    <div className="card">
      <h3 style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
        <Database size={20} className="text-danger" /> Banco de Dados
      </h3>
      <p className="fs-md text-soft mb-20">
        Restaura o banco de dados simulado no LocalStorage para os valores sementes originais de fábrica. Isso apagará todo progresso de aulas concluídas e cursos editados.
      </p>
      <button
        className="btn btn-danger row gap-8"
        onClick={handleResetSystem}
      >
        <Trash2 size={16} /> Restaurar Padrão de Fábrica
      </button>
    </div>
  );
}
