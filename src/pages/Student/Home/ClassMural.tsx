import { useMemo } from 'react';
import { Users } from 'lucide-react';
import { getRpgClassName, type User } from '../../../types';
import { db } from '../../../db/database';
import { countLearning, studentsOfClass, type LearningCount } from '../../../engine/LearningMilestones';
import { startOfWeek } from '../../../lib/dates';
import { RpgAvatar } from '../../../components/RpgAvatar';
import { ProgressBar } from '../../../components/ui/ProgressBar';

const WEEK = 7 * 24 * 60 * 60 * 1000;

/** Meta coletiva da semana: em média, uma conquista por aluno */
function TeamGoal({ icon, label, done, goal }: { icon: string; label: string; done: number; goal: number }) {
  const reached = done >= goal;
  return (
    <div>
      <div className="flex gap-8 fs-md bold text-main mb-4" style={{ justifyContent: 'space-between' }}>
        <span>{icon} {label}</span>
        <span className={reached ? 'text-success' : 'text-soft'} style={{ flexShrink: 0 }}>{done} de {goal}{reached && ' 🎉'}</span>
      </div>
      <ProgressBar percent={Math.round((done / goal) * 100)} height={10} label={label} color={reached ? 'var(--success)' : 'var(--primary)'} />
    </div>
  );
}

const describe = ({ skills, missions }: LearningCount) =>
  `${skills} ${skills === 1 ? 'habilidade' : 'habilidades'} e ${missions} ${missions === 1 ? 'missão' : 'missões'}`;

/** Mural da turma: metas coletivas e a evolução do aluno comparada com ele mesmo, sem ranking */
export function ClassMural({ user, users }: { user: User; users: User[] }) {
  const classmates = useMemo(
    () => studentsOfClass(users, user.schoolClass).sort((a, b) => a.name.localeCompare(b.name, 'pt-BR')),
    [users, user.schoolClass]
  );
  const { team, mine, mineBefore } = useMemo(() => {
    const missions = db.getMissions();
    const week = startOfWeek();
    return {
      team: countLearning(classmates, missions, week),
      mine: countLearning([user], missions, week),
      mineBefore: countLearning([user], missions, new Date(week.getTime() - WEEK), week),
    };
  }, [classmates, user]);

  return (
    <div className="evolution-card">
      <h3 className="row gap-8 m-0 extrabold" style={{ fontSize: '1.25rem' }}>
        <Users size={20} className="text-accent" /> Mural da Turma{user.schoolClass && ` · ${user.schoolClass}`}
      </h3>

      {classmates.length === 0 ? (
        <p className="fs-md text-soft">Você ainda não está em uma turma. Quando a secretaria fizer a matrícula, seus colegas aparecem aqui.</p>
      ) : (
        <>
          <p className="fs-md text-soft">Metas desta semana: cada conquista sua ajuda a turma inteira.</p>
          <div className="stack gap-14 mb-20">
            <TeamGoal icon="📘" label="Habilidades dominadas" done={team.skills} goal={classmates.length} />
            <TeamGoal icon="⚔️" label="Missões aprovadas pelo professor" done={team.missions} goal={classmates.length} />
          </div>

          <h4 className="fs-lg text-main mb-8">Heróis da turma</h4>
          <ul className="grid gap-10 p-0 mt-0 mb-20" style={{ listStyle: 'none', gridTemplateColumns: 'repeat(auto-fill, minmax(min(190px, 100%), 1fr))' }}>
            {classmates.map(({ id, name, rpgCharacter: hero }) => (
              <li key={id} className="row gap-10 p-12" style={{ background: id === user.id ? 'var(--primary-glow)' : 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                <RpgAvatar rpgClass={hero?.selectedClass || null} level={hero?.level || 1} gender={hero?.gender || 'MALE'} heroSpecId={hero?.heroSpecId} appearance={hero?.appearance} size={40} />
                <div className="min-w-0">
                  <strong className="fs-md text-main">{name}{id === user.id && ' (você)'}</strong>
                  <div className="fs-xs text-soft">{getRpgClassName(hero?.selectedClass, hero?.gender)}</div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}

      <h4 className="fs-lg text-main mb-4">Sua evolução</h4>
      <p className="fs-md text-soft m-0">
        Nesta semana: <strong className="text-main">{describe(mine)}</strong>. Na semana passada: {describe(mineBefore)}.
      </p>
    </div>
  );
}
