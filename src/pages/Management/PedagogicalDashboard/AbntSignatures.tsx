import type { SystemConfig } from '../../../types';

/** Seção 4: parecer final e assinaturas */
export function AbntSignatures({ config, now }: { config: SystemConfig; now: Date }) {
  const fullDateExtenso = now.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  return (
    <div style={{ marginTop: 40, pageBreakInside: 'avoid' }}>
      <p style={{ textAlign: 'justify', textIndent: '1.25cm', lineHeight: 1.5, fontSize: '11pt', margin: '0 0 30px' }}>
        Por ser expressão da verdade e para que produza os efeitos pedagógicos e administrativos cabíveis, lavrou-se o presente relatório institucional, assinado digitalmente e fisicamente pelos gestores educacionais competentes.
      </p>

      <p style={{ textAlign: 'right', fontSize: '11pt', margin: '0 0 50px', fontWeight: 'bold' }}>
        {config.schoolCity ? `${config.schoolCity}, ` : ''}{fullDateExtenso}.
      </p>

      {/* Assinaturas dos Gestores */}
      <div style={{ display: 'flex', justifyContent: 'space-between', textAlign: 'center', marginTop: 50 }}>
        <div style={{ borderTop: '1px solid #000', width: '42%', paddingTop: 6 }}>
          <strong style={{ fontSize: '10pt' }}>DIREÇÃO ESCOLAR EXECUTIVA</strong><br />
          <span style={{ fontSize: '9pt' }}>Carimbo e Registro de Gestão</span>
        </div>

        <div style={{ borderTop: '1px solid #000', width: '42%', paddingTop: 6 }}>
          <strong style={{ fontSize: '10pt' }}>COORDENAÇÃO PEDAGÓGICA</strong><br />
          <span style={{ fontSize: '9pt' }}>Assinatura e Reg. Profissional</span>
        </div>
      </div>
    </div>
  );
}
