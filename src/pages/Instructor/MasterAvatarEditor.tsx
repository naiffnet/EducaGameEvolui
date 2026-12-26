import { useState } from 'react';
import { Castle, MapPin, Save } from 'lucide-react';
import type { MasterAvatar, RpgGender, User } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useSystem } from '../../context/SystemContext';
import { db } from '../../db/database';
import { HAIR_COLORS, SKIN_TONES } from '../../engine/HeroCatalog';
import { MASTER_ORDERS, MASTER_TIER, masterOrderOf } from '../../engine/MasterCatalog';
import { MasterPortrait } from '../../components/MasterPortrait';
import { PixelHero } from '../../components/PixelHero';
import { SwatchRow } from '../../components/SwatchRow';
import { EmptyState } from '../../components/ui/EmptyState';

const FIGURES: { id: RpgGender; label: string }[] = [{ id: 'FEMALE', label: 'Mestra' }, { id: 'MALE', label: 'Mestre' }];

/** O professor escolhe como aparece para os alunos no reino da escola */
export function MasterAvatarEditor() {
  const { currentUser } = useAuth();
  if (currentUser?.role !== 'INSTRUCTOR') return <EmptyState icon={<Castle size={36} />}>Esta tela é dos professores.</EmptyState>;
  return <Editor user={currentUser} />;
}

function Editor({ user }: { user: User }) {
  const { refreshUser } = useAuth();
  const { config, addLog } = useSystem();
  const [avatar, setAvatar] = useState<MasterAvatar>(user.masterAvatar ?? { orderId: MASTER_ORDERS[0].id, gender: 'FEMALE', appearance: { skinTone: 2, hairColor: 0 } });
  const [saved, setSaved] = useState(false);
  const order = masterOrderOf(avatar) ?? MASTER_ORDERS[0];
  const change = (patch: Partial<MasterAvatar>) => { setAvatar(prev => ({ ...prev, ...patch })); setSaved(false); };
  const look = (patch: Partial<MasterAvatar['appearance']>) => change({ appearance: { ...avatar.appearance, ...patch } });

  const save = () => {
    db.updateUser({ ...user, masterAvatar: avatar });
    refreshUser();
    addLog('Avatar de Mestre', `Figura escolhida: ${order.name[avatar.gender]}.`);
    setSaved(true);
  };

  return (
    <div className="stack gap-16" style={{ maxWidth: 900, margin: '0 auto', textAlign: 'left' }}>
      <div>
        <h1 className="row gap-10 fs-20 text-main mt-0 mb-6"><Castle size={24} className="text-brand" /> Meu Avatar de Mestre</h1>
        <p className="fs-lg text-soft m-0">Para os alunos, {config.schoolName ?? 'a escola'} é um reino em que a magia é o conhecimento, e você é quem ensina e dá as missões. Escolha a sua figura.</p>
      </div>
      <section className="card p-20 flex wrap gap-24 items-center" aria-label="Sua figura">
        <MasterPortrait user={{ name: user.name, masterAvatar: avatar }} size={150} />
        <div className="stack gap-14 flex-1" style={{ minWidth: 240 }}>
          <div>
            <strong className="block fs-18 text-main">{order.name[avatar.gender]}</strong>
            <span className="row gap-4 fs-md text-soft"><MapPin size={14} aria-hidden="true" /> {order.place}</span>
            <p className="fs-md text-soft mt-6 mb-0">{order.motto}</p>
          </div>
          <div role="group" aria-label="Figura" className="row gap-8">
            {FIGURES.map(f => <button key={f.id} type="button" aria-pressed={avatar.gender === f.id} className={`btn btn-xs ${avatar.gender === f.id ? 'btn-primary' : 'btn-secondary'}`} onClick={() => change({ gender: f.id })}>{f.label}</button>)}
          </div>
          <SwatchRow title="Pele" label="Tom de pele" colors={SKIN_TONES} value={avatar.appearance.skinTone} onChange={skinTone => look({ skinTone })} />
          <SwatchRow title="Cabelo" label="Cor de cabelo" colors={HAIR_COLORS} value={avatar.appearance.hairColor} onChange={hairColor => look({ hairColor })} />
          <div className="row wrap gap-12">
            <button type="button" className="btn btn-primary row gap-6" onClick={save}><Save size={15} /> Salvar avatar</button>
            {saved && <span role="status" className="fs-13 bold text-success">Avatar salvo. Os alunos já veem você assim.</span>}
          </div>
        </div>
      </section>
      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="fs-16 text-main mt-0 mb-10">Quem é você no reino?</h2>
        <div className="master-grid">
          {MASTER_ORDERS.map(o => (
            <button key={o.id} type="button" aria-pressed={o.id === order.id} className={`master-option${o.id === order.id ? ' chosen' : ''}`} onClick={() => change({ orderId: o.id })}>
              <PixelHero spec={o} tier={MASTER_TIER} gender={avatar.gender} appearance={avatar.appearance} size={64} className="no-shrink" />
              <span className="min-w-0">
                <strong className="block fs-md text-main">{o.name[avatar.gender]}</strong>
                <span className="block fs-sm text-soft">{o.area}</span>
              </span>
            </button>
          ))}
        </div>
      </section>
      <p className="fs-sm text-soft m-0">A figura é só uma imagem: não tem nível nem XP e não muda nada no seu trabalho ou nas notas.</p>
    </div>
  );
}
