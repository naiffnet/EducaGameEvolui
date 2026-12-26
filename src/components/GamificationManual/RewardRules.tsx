import { Swords, Flame, Sparkles, Clock, Coins } from 'lucide-react';

/** Regras de XP, sequência, missões e moedas */
export function RewardRules() {
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Sparkles size={26} style={{ color: 'var(--primary)' }} /> Regras de Recompensa & Mecânicas de XP
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Clock size={20} style={{ color: 'var(--primary)' }} /> Presença na Aula (Chamada Diária)
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            Ir à aula é o hábito fundamental do estudante. Cada presença confirmada pelo professor concede **+20 XP** imediatamente no seu perfil (Marco Pessoal).
          </p>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)', background: 'var(--bg-tertiary)', padding: '8px 12px', borderRadius: 10 }}>
            💡 *Regra de Idempotência:* Registrar a presença no mesmo dia concede XP apenas 1x, evitando duplicações por engano.
          </div>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Flame size={20} style={{ color: '#ff7253' }} /> Sequência de Estudos (Streak)
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            Manter uma rotina contínua de acesso e realização de tarefas acumula dias de sequência (Streak).
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <li><strong>Streak de 7 Dias:</strong> Concede bônus especial de <strong>+200 XP</strong>.</li>
            <li><strong>Streak de 30 Dias:</strong> Concede bônus épico de <strong>+500 XP</strong>.</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Swords size={20} style={{ color: '#3b82f6' }} /> Estúdio de Missões, Desafios & Gestão BD
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            O instrutor possui controle total no Banco de Dados para criar, editar, clonar e gerenciar missões com todos os atributos pedagógicos e de RPG configuráveis:
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <li><strong>7 Tipos de Atividade:</strong> Comum da Turma, Requisitada Individual, Blitz Imediata, Desafio Prático, Projeto de Curso, Quiz e Boss Fight.</li>
            <li><strong>Atributos & Recompensas:</strong> Recompensa em XP, Moedas da Loja e Bônus diretos em Força (Lógica), Inteligência (Saber) e Destreza (Prática).</li>
            <li><strong>Requisitos de Desbloqueio:</strong> Nível mínimo do herói exigido e restrição por classe RPG específica.</li>
            <li><strong>Fila de Aprovação com Payout:</strong> O professor revisa a evidência entregue e aprova, creditando automaticamente o XP, moedas e marco na ficha do estudante.</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Coins size={20} style={{ color: '#f59e0b' }} /> Loja de Recompensas & Moedas
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
            Ao acumular presenças e boas notas no boletim, você ganha **Moedas de Estudo**. Elas podem ser trocadas na **Loja de Recompensas** por títulos honoríficos para seu perfil e avatares exclusivos.
          </p>
        </div>
      </div>
    </div>
  );
}
