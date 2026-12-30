import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Search } from 'lucide-react';
import type { TabId } from '../../../config/tabs';
import type { Mission } from '../../../types';
import { islandImage, type Island, type IslandObject, type IslandPlace } from '../../../engine/Islands';
import { MASTER_ORDERS } from '../../../engine/MasterCatalog';
import { SUBJECTS, type SubjectProgress } from '../../../engine/SkillMasteryEngine';
import { FigureBust } from '../../../components/HeroFigure';
import { ReadAloud } from '../../../components/ReadAloud';
import { FormModal } from '../../../components/ui/Modal';

interface PlaceProps {
  island: Island;
  place: IslandPlace;
  missions: Mission[];
  /** Ausente se a escola não usa ou não cadastrou habilidades da matéria */
  progress?: SubjectProgress;
  onBack: () => void;
  onNavigate: (tab: TabId) => void;
}

const percent = (n: number) => `${Math.min(100, Math.max(0, n))}%`;
/** Centraliza o objeto na ampliação, que mostra 50% da largura e 42% da altura da imagem (.island-zoom) */
const zoomOn = ({ x, y }: IslandObject) => `${percent((x - 25) / 0.5)} ${percent((y - 21) / 0.58)}`;

/** Dentro do lugar de uma matéria: os objetos do ano, as missões abertas e o progresso */
export function Place({ island, place, missions, progress, onBack, onNavigate }: PlaceProps) {
  const [object, setObject] = useState<IslandObject | null>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const master = MASTER_ORDERS.find(m => m.id === place.masterId)!;
  const subject = SUBJECTS[place.subject].label;

  // Ao entrar, começa do topo e avisa o leitor de tela onde o aluno está
  useEffect(() => {
    window.scrollTo({ top: 0 });
    title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div className="island stack gap-16">
      <button type="button" className="btn btn-secondary btn-sm inline-row gap-6" style={{ alignSelf: 'flex-start' }} onClick={onBack}>
        <ArrowLeft size={16} /> Voltar para a ilha
      </button>
      <div className="row gap-12">
        <FigureBust spec={master} gender="FEMALE" size={64} ariaLabel="" />
        <div className="min-w-0">
          <h1 ref={title} tabIndex={-1} className="fs-20 text-main mt-0 mb-4" style={{ outline: 'none' }}>{place.name}</h1>
          <p className="fs-lg text-soft m-0">{subject} · {place.intro}</p>
        </div>
      </div>
      <div className="island-scene">
        <img src={islandImage(island, place)} alt="" width={1152} height={768} />
        {place.objects.map(o => (
          <button key={o.name} type="button" className="island-spot" style={{ left: `${o.x}%`, top: `${o.y}%` }} onClick={() => setObject(o)} aria-label={`Ver ${o.name}`}>
            <Search size={20} aria-hidden="true" />
          </button>
        ))}
      </div>
      <ul className="island-list">
        {place.objects.map(o => (
          <li key={o.name}>
            <button type="button" className="adventure-link" onClick={() => setObject(o)}>
              <Search size={18} className="text-brand no-shrink" aria-hidden="true" />
              <span className="fs-lg bold text-main">{o.name}</span>
            </button>
          </li>
        ))}
      </ul>
      {(missions.length > 0 || progress) && (
        <section className="card stack gap-12" aria-label={`${subject} na sua turma`}>
          {missions.length > 0 && (
            <div>
              <h2 className="fs-16 text-main mt-0 mb-4">Missões do seu professor</h2>
              <ul className="fs-lg text-soft mt-0 mb-10">{missions.map(m => <li key={m.id}>{m.title}</li>)}</ul>
              <button type="button" className="btn btn-primary" onClick={() => onNavigate('mission-board')}>Abrir o Quadro de Missões</button>
            </div>
          )}
          {progress && (
            <div className="row wrap gap-12 justify-between">
              <p className="fs-lg text-soft m-0">Você dominou <strong className="text-main">{progress.mastered} de {progress.total}</strong> habilidades de {subject} neste ano.</p>
              <button type="button" className="btn btn-secondary btn-sm" onClick={() => onNavigate('subject-skills')}>Ver habilidades</button>
            </div>
          )}
        </section>
      )}
      {object && (
        <FormModal title={object.name} subtitle={`${subject} · BNCC ${object.bncc}`} width={560} onClose={() => setObject(null)}>
          <div className="stack gap-12 fs-lg text-main island-object">
            <div className="island-zoom" style={{ backgroundImage: `url("${islandImage(island, place)}")`, backgroundPosition: zoomOn(object) }} />
            <p>{object.look}</p>
            <div><h3>Pense</h3><p>{object.think}</p></div>
            <div><h3>Experimente</h3><p>{object.tryIt}</p></div>
            <ReadAloud text={`${object.name}. ${object.look} Pense: ${object.think} Experimente: ${object.tryIt}`} />
          </div>
        </FormModal>
      )}
    </div>
  );
}
