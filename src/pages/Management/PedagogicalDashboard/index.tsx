import type React from 'react';
import { Building2, Printer } from 'lucide-react';
import { usePedagogicalData } from './usePedagogicalData';
import { PRINT_CSS } from './printStyles';
import { MetricCards } from './MetricCards';
import { ClassAttendance } from './ClassAttendance';
import { RiskRadar } from './RiskRadar';
import { AbntReport } from './AbntReport';

export const PedagogicalDashboard: React.FC = () => {
  const data = usePedagogicalData();
  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', textAlign: 'left' }}>
      {/* ── Screen Controls Header (Hidden in Print) ────────────────────── */}
      <div className="no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginBottom: 28 }}>
        <div>
          <h2 style={{ fontSize: '1.75rem', fontWeight: 800, margin: '0 0 6px', display: 'flex', alignItems: 'center', gap: 10, color: 'var(--text-primary)' }}>
            <Building2 size={28} style={{ color: 'var(--primary)' }} /> Painel de Gestão da Coordenação & Direção
          </h2>
          <p style={{ color: 'var(--text-secondary)', margin: 0, fontSize: '0.95rem' }}>
            Acompanhamento pedagógico executivo, controle de engajamento da escola e diagnóstico preventivo de frequência.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={() => window.print()}
            className="btn btn-primary"
            style={{ padding: '10px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, boxShadow: '0 4px 12px rgba(139,92,246,0.3)' }}
          >
            <Printer size={18} /> Imprimir / Exportar PDF (ABNT)
          </button>
        </div>
      </div>

      <MetricCards data={data} />

      <div className="no-print split-layout" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, alignItems: 'start' }}>
        <ClassAttendance classes={data.classes} />
        <RiskRadar studentsAtRisk={data.studentsAtRisk} />
      </div>

      <AbntReport data={data} />
      <style>{PRINT_CSS}</style>
    </div>
  );
};
