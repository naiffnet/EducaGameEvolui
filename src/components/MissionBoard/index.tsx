import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import type { Mission, MissionSubmission } from '../../types';
import { getMissionBoard, submitMission, getWeeklyCompletionBonus, getSubmissionForMission, getActiveCommonMissionsFor, canSubmitMission } from '../../engine/MissionEngine';
import { countStudyDay, grantXp } from '../../engine/EvolutionEngine';
import { parseSchoolYear } from '../../engine/SkillMasteryEngine';
import { heroEventForLevelUp, heroEventForMission } from '../../engine/HeroEvents';
import { getHeroTier, resolveHeroSpec } from '../../engine/HeroCatalog';
import { prefersReducedMotion } from '../../engine/heroImage';
import { HeroStage } from '../HeroStage';
import { HeroJournal } from '../HeroJournal';
import { Swords, CheckCircle2, HourglassIcon, XCircle, Sparkles } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { EmptyState } from '../ui/EmptyState';
import { MissionCard, type Delivery } from './MissionCard';

export const MissionBoard: React.FC = () => {
  const { currentUser, refreshUser } = useAuth();
  const { config } = useSystem();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [submissions, setSubmissions] = useState<MissionSubmission[]>([]);
  const [justSubmitted, setJustSubmitted] = useState<string | null>(null);
  const [bonusToast, setBonusToast] = useState<string | null>(null);
  /** Missão para a qual o herói está "viajando" (animação antes de enviar) */
  const [travel, setTravel] = useState<{ mission: Mission; delivery: Delivery } | null>(null);
  const travelDone = useRef(false);

  const load = useCallback(() => {
    setMissions(db.getMissions());
    if (currentUser) setSubmissions(db.getSubmissionsForStudent(currentUser.id));
  }, [currentUser]);

  useEffect(() => { load(); }, [load]);

  const guild = currentUser ? db.getGuildOf(currentUser.id) : undefined;

  const masters = useMemo(() => new Map(db.getUsers().filter(u => u.role === 'INSTRUCTOR').map(u => [u.id, u])), []);

  const skillTitles = useMemo(
    () => Object.fromEntries(db.getSubjectSkills().map(s => [s.id, s.title])) as Record<string, string>,
    []
  );

  const board = useMemo(() => {
    if (!currentUser) return [];
    return getMissionBoard(missions, submissions, currentUser);
  }, [missions, submissions, currentUser]);

  const activeCommonMissions = useMemo(() => {
    if (!currentUser) return [];
    return getActiveCommonMissionsFor(missions, currentUser);
  }, [missions, currentUser]);

  const myPastSubmissions = useMemo(() => {
    return submissions
      .map(s => ({ submission: s, mission: missions.find(m => m.id === s.missionId) }))
      .filter((x): x is { submission: MissionSubmission; mission: Mission } => !!x.mission)
      .sort((a, b) => b.submission.submittedAt.localeCompare(a.submission.submittedAt));
  }, [submissions, missions]);

  const handleSubmit = (mission: Mission, { evidence }: Delivery) => {
    if (!currentUser) return;
    // Evita envios duplicados (duplo clique ou aba desatualizada): só envia se a última tentativa foi recusada
    if (!canSubmitMission(mission.id, currentUser.id, db.getSubmissionsForStudent(currentUser.id))) {
      load();
      return;
    }
    const submission = submitMission(mission, currentUser.id, evidence, mission.guild ? guild?.memberIds : undefined);
    db.addMissionSubmission(submission);

    // Missões sem validação (tipicamente Blitz) já nascem aprovadas: concede XP na hora,
    // pelo mesmo EvolutionEngine usado em toda a plataforma.
    const schoolYear = parseSchoolYear(currentUser.schoolClass);
    // O dia do envio conta na meta de estudo, mesmo antes da aprovação
    const hero = currentUser.rpgCharacter && countStudyDay(currentUser.rpgCharacter, schoolYear, config.studyGoal);
    if (hero && submission.status !== 'APPROVED') db.updateUser({ ...currentUser, rpgCharacter: hero });
    if (submission.status === 'APPROVED' && currentUser.rpgCharacter && hero) {
      const result = grantXp(hero, 'mission_completed', {
        title: mission.title,
        description: mission.description,
        relatedEntityId: mission.id,
        xpOverride: mission.xpReward,
        milestoneTypeOverride: mission.milestoneType,
        schoolYear,
      });
      let finalCharacter = result.character;
      db.updateUser({ ...currentUser, rpgCharacter: finalCharacter });

      // Regra M3: só missões Comuns entram no bônus de conclusão total da semana
      if (mission.type === 'COMMON') {
        const freshSubmissions = db.getSubmissionsForStudent(currentUser.id);
        const bonusResult = getWeeklyCompletionBonus(activeCommonMissions, freshSubmissions, currentUser.id, finalCharacter, schoolYear);
        if (bonusResult) {
          finalCharacter = bonusResult.character;
          db.updateUser({ ...currentUser, rpgCharacter: finalCharacter });
          setBonusToast(`+${bonusResult.xpGained} XP de bônus! Todas as Missões Comuns concluídas!`);
          setTimeout(() => setBonusToast(null), 4000);
        }
      }

      // Animações: missão conquistada (só na primeira vez que rende XP) e subida de nível/evolução
      if (result.xpGained > 0) {
        const levelUp = heroEventForLevelUp(currentUser.id, currentUser.rpgCharacter.level, finalCharacter.level);
        db.pushHeroEvents([heroEventForMission(currentUser.id, mission.title, result.xpGained), ...(levelUp ? [levelUp] : [])]);
      }
    }

    setJustSubmitted(mission.id);
    setTimeout(() => setJustSubmitted(null), 2000);
    load();
    refreshUser();
  };

  /** O herói "viaja" de casa até a missão (animação curta) e então a entrega é enviada. */
  const startTravel = (mission: Mission, delivery: Delivery) => {
    travelDone.current = false;
    setTravel({ mission, delivery });
  };
  const finishTravel = useCallback(() => {
    if (!travel || travelDone.current) return;
    travelDone.current = true;
    setTravel(null);
    handleSubmit(travel.mission, travel.delivery);
    // handleSubmit é recriado a cada render; a viagem só precisa da missão atual
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [travel]);
  useEffect(() => {
    if (!travel) return;
    const t = window.setTimeout(finishTravel, prefersReducedMotion() ? 400 : 2000);
    return () => window.clearTimeout(t);
  }, [travel, finishTravel]);

  if (!currentUser) return null;
  const travelChar = currentUser.rpgCharacter;
  const travelSpec = travelChar ? resolveHeroSpec(travelChar.heroSpecId, travelChar.selectedClass) : undefined;

  return (
    <div style={{ maxWidth: '760px' }}>
      {travel && travelChar && travelSpec && (
        <Modal label="A caminho da missão" zIndex={1050} backdrop="rgba(10, 8, 20, .6)" blur={0}
          panelStyle={{ width: 460, borderRadius: 'var(--radius-lg)', overflow: 'hidden', background: 'var(--bg-secondary)', boxShadow: '0 20px 60px rgba(0,0,0,.5)' }}>
          <HeroStage
            spec={travelSpec}
            tier={getHeroTier(travelChar.level)}
            gender={travelChar.gender}
            appearance={travelChar.appearance}
            anim="walk"
            caption={<>🚶 A caminho da missão: {travel.mission.title}</>}
            height={230}
            heroSize={150}
          />
          <div className="p-12 text-center">
            <button className="btn btn-secondary" onClick={finishTravel} autoFocus>Pular e enviar agora</button>
          </div>
        </Modal>
      )}
      <div className="row gap-12 mb-8">
        <Swords size={28} color="var(--primary)" />
        <h1 className="m-0 text-main">Quadro de Missões</h1>
      </div>
      <p className="text-soft mb-24">
        Missões dadas pelos seus Mestres, os professores. Cumpra para aprender, ganhar XP e evoluir seu personagem.
      </p>

      {bonusToast && (
        <div className="evolution-card" style={{ padding: '14px 18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px', borderColor: 'var(--success)' }}>
          <Sparkles size={20} color="var(--success)" />
          <span className="text-main bold">{bonusToast}</span>
        </div>
      )}

      {board.length === 0 ? (
        <EmptyState className="evolution-card" icon={<Swords size={36} style={{ opacity: 0.3 }} />}>Nenhuma missão ativa no momento. Volte mais tarde!</EmptyState>
      ) : (
        <div className="stack gap-16 mb-32">
          {board.map(mission => (
            <MissionCard
              key={mission.id}
              mission={mission}
              submission={getSubmissionForMission(mission.id, currentUser.id, submissions)}
              skillTitle={mission.skillId && skillTitles[mission.skillId]}
              master={masters.get(mission.instructorId)}
              guild={guild}
              justSubmitted={justSubmitted === mission.id}
              disabled={!!travel}
              onDeliver={delivery => startTravel(mission, delivery)}
            />
          ))}
        </div>
      )}

      <HeroJournal user={currentUser} />

      {myPastSubmissions.length > 0 && (
        <div>
          <h2 style={{ fontSize: '1rem', color: 'var(--text-secondary)', marginBottom: '10px' }}>Entregas Anteriores</h2>
          <div className="stack gap-6">
            {myPastSubmissions.slice(0, 8).map(({ submission, mission }) => (
              <div key={submission.id} style={{
                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                padding: '10px 14px', borderRadius: '8px', background: 'var(--bg-tertiary)', fontSize: '0.85rem',
              }}>
                <span className="text-main">{mission.title}</span>
                {submission.status === 'APPROVED' && <span className="row text-success gap-4"><CheckCircle2 size={14} /> Aprovada</span>}
                {submission.status === 'PENDING' && <span className="row text-warning gap-4"><HourglassIcon size={14} /> Pendente</span>}
                {submission.status === 'REJECTED' && <span className="row text-danger gap-4"><XCircle size={14} /> Recusada</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
