import { useMemo } from 'react';
import { canOpenTab } from '../../../config/navigation';
import { useAuth } from '../../../context/AuthContext';
import { useSystem } from '../../../context/SystemContext';
import { db } from '../../../db/database';
import type { User } from '../../../types';
import { ClassBossFight } from '../../../components/ClassBossFight';
import { StudentGate } from '../StudentGate';
import { GuildCard } from './GuildCard';
import { ClassMural } from './ClassMural';
import { KingdomMasters } from './KingdomMasters';

/** Turma do aluno: a guilda, os Mestres, o chefão e o mural de cooperação */
export function Team() {
  const { currentUser } = useAuth();
  return <StudentGate>{currentUser && <TeamContent user={currentUser} />}</StudentGate>;
}

function TeamContent({ user }: { user: User }) {
  const { config } = useSystem();
  // Relê a turma quando a conta muda (ex.: recompensa recebida)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const users = useMemo(() => db.getUsers(), [user]);
  return (
    <div className="stack gap-24" style={{ maxWidth: 960, margin: '0 auto', textAlign: 'left' }}>
      <h1 className="fs-20 text-main m-0">Minha Turma</h1>
      <GuildCard user={user} users={users} />
      {canOpenTab(user, config.enabledModules, 'master-avatar') && <KingdomMasters user={user} users={users} />}
      {canOpenTab(user, config.enabledModules, 'boss-fight') && <ClassBossFight />}
      <ClassMural user={user} users={users} />
    </div>
  );
}
