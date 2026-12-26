import { useState, type ReactNode } from 'react';
import { CheckCircle2, Clock, HourglassIcon, LifeBuoy, Send, Sparkles, Swords, Users, Zap } from 'lucide-react';
import { MISSION_PATHS, type Guild, type Mission, type MissionSubmission, type User } from '../../types';
import { masterOrderOf } from '../../engine/MasterCatalog';
import { MasterPortrait } from '../MasterPortrait';
import { ReadAloud } from '../ReadAloud';
import { deadline } from '../../lib/dates';

const TYPE_META: Record<Mission['type'], { label: string; color: string; icon: ReactNode }> = {
  COMMON: { label: 'Missão Comum', color: 'var(--accent-blue, #3b82f6)', icon: <Users size={14} /> },
  REQUESTED: { label: 'Missão Requisitada', color: 'var(--accent)', icon: <Swords size={14} /> },
  BLITZ: { label: 'Blitz', color: 'var(--accent-coral, #ff7253)', icon: <Zap size={14} /> },
  CHALLENGE: { label: 'Desafio Prático', color: '#10b981', icon: <Swords size={14} /> },
  PROJECT: { label: 'Projeto de Curso', color: '#8b5cf6', icon: <Sparkles size={14} /> },
  QUIZ: { label: 'Quiz / Questionário', color: '#ec4899', icon: <Clock size={14} /> },
  BOSS_FIGHT: { label: 'Boss Fight (Chefão)', color: '#f59e0b', icon: <Zap size={14} /> },
};
const RESCUE_META = { label: 'Missão de Resgate', color: 'var(--success)', icon: <LifeBuoy size={14} /> };

function daysUntil(dueAt: string): string {
  const days = Math.ceil((deadline(dueAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days <= 0) return 'Vence hoje';
  return days === 1 ? '1 dia restante' : `${days} dias restantes`;
}

export interface Delivery { evidence?: string }

interface MissionCardProps {
  mission: Mission;
  /** Última tentativa do aluno, se houver */
  submission?: MissionSubmission;
  skillTitle?: string;
  /** Professor que deu a missão */
  master?: User;
  /** Guilda do aluno, para as missões em comum */
  guild?: Guild;
  justSubmitted: boolean;
  disabled: boolean;
  onDeliver: (delivery: Delivery) => void;
}

/** Uma missão do quadro, com a entrega que o professor pediu */
export function MissionCard({ mission, submission, skillTitle, master, guild, justSubmitted, disabled, onDeliver }: MissionCardProps) {
  const [evidence, setEvidence] = useState('');
  const meta = mission.rescue ? RESCUE_META : TYPE_META[mission.type];
  const how = mission.path && MISSION_PATHS[mission.path];
  const order = masterOrderOf(master?.masterAvatar);
  const needsGuild = !!mission.guild && !guild;
  const needsStory = !!mission.guild && !evidence.trim();

  return (
    <article className="evolution-card p-20" aria-label={mission.title}>
      <div className="flex justify-between items-start gap-12 mb-10">
        <div>
          <span className="inline-row gap-6 fs-xs bold mb-6" style={{ color: meta.color }}>{meta.icon} {meta.label}</span>
          <h3 className="m-0 text-main" style={{ fontSize: '1.05rem' }}>{mission.title}</h3>
          {skillTitle && <span className="block fs-xs bold text-success mt-4">📚 Vale habilidade: {skillTitle}</span>}
        </div>
        <span className="row gap-4 fs-md bold text-accent nowrap"><Zap size={14} /> +{mission.xpReward} XP</span>
      </div>
      <div className="row gap-10 mb-10">
        {master && <MasterPortrait user={master} size={44} />}
        <span className="fs-md text-soft">Missão de <strong className="text-main">{mission.instructorName}</strong>{order && master?.masterAvatar && <span className="block fs-xs">{order.name[master.masterAvatar.gender]}</span>}</span>
      </div>
      <p className="text-soft fs-lg mb-10">{mission.description}</p>
      {how && <p className="fs-md text-soft mt-0 mb-10">{how.emoji} <strong className="text-main">Como entregar: {how.label.toLowerCase()}</strong> ({how.hint})</p>}
      {submission?.status === 'REJECTED' && submission.reviewNote && (
        <p className="p-12 bg-soft fs-md text-main mt-0 mb-10" style={{ borderRadius: 'var(--radius-sm)' }}>💬 Seu professor comentou: {submission.reviewNote}</p>
      )}
      <div className="mb-10"><ReadAloud text={[mission.title, mission.description, ...(how ? [`Como entregar: ${how.label}, ${how.hint}`] : [])].join('. ')} /></div>
      <div className="row wrap gap-6 fs-sm text-soft mb-14">
        <Clock size={13} /> {daysUntil(mission.dueAt)}
        {mission.requiresValidation && <span>· Precisa de validação do instrutor</span>}
      </div>
      {mission.guild && (
        <p className="p-12 bg-soft fs-md text-main mt-0 mb-14" style={{ borderRadius: 'var(--radius-sm)' }}>
          {guild ? `${guild.emblem} Missão da guilda ${guild.name}: uma entrega vale para todos.` : 'Esta missão é em guilda. Peça ao professor para entrar em uma.'}
        </p>
      )}

      {submission?.status === 'PENDING' ? (
        <div className="row gap-6 fs-lg semibold text-warning"><HourglassIcon size={16} /> Aguardando validação do instrutor</div>
      ) : justSubmitted ? (
        <div className="row gap-6 fs-lg semibold text-success"><CheckCircle2 size={16} /> Enviada!</div>
      ) : (
        <>
          {(mission.requiresValidation || mission.guild) && (
            <textarea
              value={evidence}
              onChange={e => setEvidence(e.target.value)}
              aria-label={`O que você fez na missão ${mission.title}`}
              placeholder={mission.guild ? 'Conte o que cada um da guilda fez' : 'Conte o que você fez (opcional, mas ajuda o professor a validar)'}
              rows={2}
              className="field-area mb-10"
            />
          )}
          <button
            type="button"
            onClick={() => onDeliver({ evidence: evidence.trim() || undefined })}
            disabled={disabled || needsGuild || needsStory}
            className="btn btn-primary row gap-6"
          >
            <Send size={14} /> {needsStory && !needsGuild ? 'Conte o que cada um fez' : mission.guild ? 'Entregar pela guilda' : mission.type === 'BLITZ' ? 'Marcar como Concluída' : 'Entregar Missão'}
          </button>
        </>
      )}
    </article>
  );
}
