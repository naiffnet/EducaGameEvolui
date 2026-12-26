import { useSystem } from '../../context/SystemContext';
import { XP_DAILY_GOAL, XP_WEEKLY_GOAL } from '../../engine/EvolutionEngine';
import { DEFAULT_STUDY_GOAL, describeStudyGoal } from '../../engine/StudyRhythm';
import { CalendarCheck, Swords, Sparkles, Clock, Coins, Dumbbell, Users } from 'lucide-react';

/** Regras de XP, meta de estudo, missões e moedas */
export function RewardRules() {
  const { config } = useSystem();
  const goal = config.studyGoal ?? DEFAULT_STUDY_GOAL;
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Sparkles size={26} className="text-brand" /> Regras de Recompensa & Mecânicas de XP
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Clock size={20} className="text-brand" /> Presença na Aula (Chamada Diária)
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            Ir à aula é o hábito fundamental do estudante. Cada presença confirmada pelo professor concede <strong>+20 XP</strong> imediatamente no seu perfil (Marco Pessoal).
          </p>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)', background: 'var(--bg-tertiary)', padding: '8px 12px', borderRadius: 10 }}>
            💡 <em>Regra de Idempotência:</em> Registrar a presença no mesmo dia concede XP apenas 1x, evitando duplicações por engano.
          </div>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <CalendarCheck size={20} style={{ color: '#ff7253' }} /> Meta de Estudo
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            A meta da sua escola é {describeStudyGoal(goal)}. Contam aulas, missões entregues, treinos e presença na escola.
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {goal.mode !== 'WEEKLY' && <li><strong>Meta do dia:</strong> <strong>+{XP_DAILY_GOAL} XP</strong>, uma vez por dia. Sábado e domingo são livres.</li>}
            {goal.mode !== 'DAILY' && <li><strong>Meta da semana:</strong> <strong>+{XP_WEEKLY_GOAL} XP</strong> e um marco, uma vez por semana.</li>}
            <li><strong>Descanso liberado:</strong> não há dias seguidos para manter, e nada se perde quando você para.</li>
            <li><strong>Só entrar não vale:</strong> abrir o aplicativo não dá XP.</li>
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
          <h3 className="row gap-8 text-main mt-0 mb-12" style={{ fontSize: '1.1rem' }}><Users size={20} className="text-success" /> Aprender Junto</h3>
          <ul className="text-soft fs-lg m-0" style={{ paddingLeft: 18, lineHeight: 1.6 }}>
            <li><strong>Mestres do Reino:</strong> são os seus professores. Na história, a escola é um reino em que a magia é o conhecimento. Quem define as missões é sempre o Mestre.</li>
            <li><strong>Guilda:</strong> grupo de 3 a 5 colegas. Cada um tem um papel, que muda toda segunda-feira, e uma entrega vale para todos.</li>
            <li><strong>Temporada:</strong> uma história ligada à matéria. Os capítulos abrem para a turma toda no mesmo dia.</li>
            <li><strong>Observação do Mestre:</strong> o professor conta algo bom que viu você fazer e sugere o próximo passo. Não vale nota.</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 className="row gap-8 text-main mt-0 mb-12" style={{ fontSize: '1.1rem' }}><Dumbbell size={20} className="text-brand" /> Sempre Dá Para Tentar de Novo</h3>
          <ul className="text-soft fs-lg m-0" style={{ paddingLeft: 18, lineHeight: 1.6 }}>
            <li><strong>Missão de Resgate:</strong> o que você ainda não dominou volta como missão nova. Nenhum XP ou nível é perdido.</li>
            <li><strong>Forma de entrega:</strong> o professor define se a missão é para escrever, apresentar ou construir.</li>
            <li><strong>Treino do Herói:</strong> até 5 perguntas por dia para lembrar o que aprendeu. O erro só faz a pergunta voltar no dia seguinte.</li>
          </ul>
        </div>

        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Coins size={20} style={{ color: '#f59e0b' }} /> Loja de Recompensas & Moedas
          </h3>
          <p className="fs-lg text-soft m-0 leading-snug">
            Ao acumular presenças e boas notas no boletim, você ganha <strong>Moedas de Estudo</strong>. Elas podem ser trocadas na <strong>Loja de Recompensas</strong> por títulos honoríficos para seu perfil e avatares exclusivos.
          </p>
        </div>
      </div>
    </div>
  );
}
