import { BookHeart, Compass, Dumbbell, Library, LifeBuoy, PlayCircle, RotateCcw, Swords, type LucideIcon } from 'lucide-react';
import type { Quest, QuestKind } from '../../../engine/DailyQuest';
import { formatDate } from '../../../lib/dates';

const KIND_META: Record<QuestKind, { label: string; action: string; icon: LucideIcon }> = {
  retry: { label: 'Nova tentativa', action: 'Tentar de novo', icon: RotateCcw },
  rescue: { label: 'Missão de Resgate', action: 'Tentar por outro caminho', icon: LifeBuoy },
  mission: { label: 'Missão', action: 'Ir para a missão', icon: Swords },
  training: { label: 'Treino', action: 'Treinar agora', icon: Dumbbell },
  lesson: { label: 'Aula', action: 'Continuar a aula', icon: PlayCircle },
  skill: { label: 'Habilidade', action: 'Ver a trilha', icon: Library },
  journal: { label: 'Reflexão', action: 'Abrir o diário', icon: BookHeart },
};

/** A quest do dia, com o botão principal da tela */
export function QuestCard({ quest, onStart }: { quest?: Quest; onStart: (quest: Quest) => void }) {
  if (!quest) {
    return (
      <section className="evolution-card p-20 text-center" aria-label="Quest do dia">
        <Compass size={32} className="text-brand" style={{ margin: '0 auto' }} />
        <h2 className="fs-18 text-main mt-8 mb-4">Tudo em dia por aqui!</h2>
        <p className="fs-lg text-soft m-0">Novas quests aparecem quando seus professores publicarem missões ou aulas.</p>
      </section>
    );
  }
  const { label, action, icon: Icon } = KIND_META[quest.kind];
  return (
    <section className="evolution-card quest-card p-20" aria-labelledby="quest-title">
      <div className="flex justify-between gap-8 fs-sm extrabold">
        <span className="row gap-6 text-brand"><Icon size={16} /> Quest do dia · {label}</span>
        {quest.xp ? <span className="text-main nowrap">+{quest.xp} XP</span> : null}
      </div>
      <h2 id="quest-title" className="fs-20 text-main mt-8 mb-6">{quest.title}</h2>
      <p className="quest-detail fs-lg text-soft mt-0 mb-12">{quest.detail}</p>
      {quest.dueAt && <p className="fs-sm text-soft mt-0 mb-12">Entregar até {formatDate(quest.dueAt)}</p>}
      <button type="button" className="btn btn-primary w-full quest-action" onClick={() => onStart(quest)}>{action}</button>
    </section>
  );
}

/** Outros caminhos: o aluno escolhe por onde seguir */
export function OtherQuests({ quests, onStart }: { quests: Quest[]; onStart: (quest: Quest) => void }) {
  if (quests.length === 0) return null;
  return (
    <section aria-labelledby="other-quests-title">
      <h2 id="other-quests-title" className="fs-16 text-main mt-0 mb-8">Ou escolha outro caminho</h2>
      <div className="stack gap-8">
        {quests.map(quest => {
          const { label, icon: Icon } = KIND_META[quest.kind];
          return (
            <button key={quest.kind} type="button" className="adventure-link" onClick={() => onStart(quest)}>
              <Icon size={20} className="text-brand no-shrink" />
              <span className="min-w-0 flex-1">
                <span className="block fs-xs bold text-soft">{label}</span>
                <span className="block fs-lg bold text-main">{quest.title}</span>
              </span>
              {quest.xp ? <span className="fs-sm bold text-main nowrap">+{quest.xp} XP</span> : null}
            </button>
          );
        })}
      </div>
    </section>
  );
}
