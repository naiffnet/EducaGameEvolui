import { useSystem } from '../../context/SystemContext';
import { XP_DAILY_GOAL, XP_WEEKLY_GOAL } from '../../engine/EvolutionEngine';
import { DEFAULT_STUDY_GOAL, describeStudyGoal } from '../../engine/StudyRhythm';
import { CalendarCheck, Swords, Sparkles, Clock, Coins, Dumbbell, Users } from 'lucide-react';

/** Regras de XP, meta de estudo, missões e moedas, com as palavras usadas com o aluno */
export function RewardRules() {
  const { config } = useSystem();
  const goal = config.studyGoal ?? DEFAULT_STUDY_GOAL;
  return (
    <div style={{ marginBottom: 36 }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 10 }}>
        <Sparkles size={26} className="text-brand" /> Como o Aluno Ganha XP e Moedas
      </h2>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(320px, 100%), 1fr))', gap: 20 }}>
        <div className="card" style={{ padding: 24, borderRadius: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 800, margin: '0 0 12px', display: 'flex', alignItems: 'center', gap: 8, color: 'var(--text-primary)' }}>
            <Clock size={20} className="text-brand" /> Presença na Aula
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            Cada presença confirmada pelo professor na chamada vale <strong>+20 XP</strong>, uma vez por dia.
          </p>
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
            <Swords size={20} style={{ color: '#3b82f6' }} /> Missões
          </h3>
          <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', margin: '0 0 12px', lineHeight: 1.5 }}>
            As missões são atividades da matéria, criadas pelo seu professor:
          </p>
          <ul style={{ margin: 0, paddingLeft: 18, fontSize: '0.88rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            <li><strong>Para quem é:</strong> a Comum é da turma toda, a Requisitada é para alguns alunos e a Blitz tem prazo curto. Também há desafios, projetos e questionários.</li>
            <li><strong>O que você ganha:</strong> XP, moedas e, em algumas, pontos de Força, Inteligência ou Destreza.</li>
            <li><strong>Quem pode fazer:</strong> algumas pedem um nível mínimo ou uma classe de herói.</li>
            <li><strong>Quando você recebe:</strong> depois que o professor lê a entrega e aprova.</li>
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
            <Coins size={20} style={{ color: '#f59e0b' }} /> Moedas e Loja
          </h3>
          <p className="fs-lg text-soft m-0 leading-snug">
            Você ganha moedas quando uma missão é aprovada e quando a turma vence o chefão. Elas não valem dinheiro.
          </p>
          <ul className="text-soft fs-lg mt-10 mb-0" style={{ paddingLeft: 18, lineHeight: 1.6 }}>
            <li><strong>Guarda-roupa:</strong> roupas, objetos, títulos e símbolos. Só mudam o visual do herói.</li>
            <li><strong>Ferramentas de estudo:</strong> cada uma é de uma habilidade e acende quando você acerta as perguntas dela.</li>
            <li><strong>Relíquias:</strong> não têm preço. Aparecem quando o professor confirma que você aprendeu.</li>
            <li><strong>Sem sorteio:</strong> você sempre sabe o que está comprando.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
