import { ArrowRight, Gauge } from 'lucide-react';
import type { TabId } from '../../../config/tabs';
import { TAB_ICONS } from '../../../config/navigation';
import { AnnouncementBoard } from '../../../components/AnnouncementBoard';
import { brl } from '../../../lib/money';
import { DeviceDataNotice } from './DeviceDataNotice';
import { useManagerData } from './useManagerData';

/** Primeira tela da gestão: o que pede decisão hoje, os números da escola e todas as ferramentas */
export function ManagerPanel({ onNavigate }: { onNavigate: (tab: TabId) => void }) {
  const { user, school, students, classes, attendanceRate, atRisk, finance, alerts, areas } = useManagerData();
  if (!user) return null;

  return (
    <div className="mg-page">
      <header className="mg-title">
        <h2><Gauge size={28} className="text-brand" /> Painel do Gestor</h2>
        <p>{school}: pedagógico, administrativo e financeiro em um só lugar.</p>
      </header>
      <DeviceDataNotice />

      <div className="mg-kpis">
        <button type="button" className="card mg-kpi" onClick={() => onNavigate('user-management')}><span>Alunos matriculados</span><strong>{students}</strong><small>em {classes} {classes === 1 ? 'turma' : 'turmas'}</small></button>
        {attendanceRate !== undefined && (
          <button type="button" className="card mg-kpi" onClick={() => onNavigate('attendance-follow-up')}><span>Frequência</span><strong>{attendanceRate === null ? '—' : `${attendanceRate}%`}</strong><small>{atRisk} {atRisk === 1 ? 'aluno em risco' : 'alunos em risco'}</small></button>
        )}
        {finance && <>
          <button type="button" className="card mg-kpi" onClick={() => onNavigate('financial')}><span>Resultado do mês</span><strong className={finance.month.result < 0 ? 'mg-bad' : 'mg-good'}>{brl(finance.month.result)}</strong><small>{brl(finance.month.tuition + finance.month.otherIncome)} de entradas</small></button>
          <button type="button" className="card mg-kpi" onClick={() => onNavigate('financial')}><span>Inadimplência</span><strong className={finance.late.rate > 0 ? 'mg-bad' : 'mg-good'}>{String(finance.late.rate).replace('.', ',')}%</strong><small>{brl(finance.late.amount)} em atraso</small></button>
        </>}
      </div>

      <section className="card mg-section" aria-labelledby="mg-today">
        <h3 id="mg-today">O que pede a sua atenção</h3>
        {alerts.length === 0 ? <p className="text-soft m-0">Nada pendente agora.</p> : (
          <ul className="mg-alerts">
            {alerts.map(a => (
              <li key={a.id}><button type="button" data-level={a.level} onClick={() => onNavigate(a.tab)}><span>{a.level === 'HIGH' ? 'Agir hoje' : 'Acompanhar'}</span>{a.text}<ArrowRight size={16} aria-hidden="true" /></button></li>
            ))}
          </ul>
        )}
      </section>

      <div className="mg-areas">
        {areas.map(area => (
          <section key={area.title} className="card mg-section" aria-label={area.title}>
            <h3>{area.title}</h3>
            <ul>
              {area.items.map(([tab, label]) => {
                const { icon: Icon } = TAB_ICONS[tab];
                return <li key={tab}><button type="button" onClick={() => onNavigate(tab)}><Icon size={17} aria-hidden="true" />{label}</button></li>;
              })}
            </ul>
          </section>
        ))}
      </div>

      <AnnouncementBoard />
    </div>
  );
}
