import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';

const QUESTIONS = [
  {
    q: 'Posso trocar de classe durante o ano letivo?',
    a: 'Sim! No seu Perfil, você pode escolher uma nova classe a qualquer momento. Seu Nível e XP conquistados continuam preservados, mas seu arquétipo visual e bônus passarão a refletir a nova classe escolhida.'
  },
  {
    q: 'O que acontece se eu perder uma aula ou esquecer de logar num dia?',
    a: 'Se você faltar, não receberá o XP de presença daquele dia e a sua sequência (Streak) será reiniciada. Porém, você não perde o XP nem o Nível já conquistados anteriormente.'
  },
  {
    q: 'Como os responsáveis (pais) acompanham minha evolução?',
    a: 'Os responsáveis possuem acesso ao Portal da Família via vínculo de conta. Eles conseguem visualizar seu Nível RPG, histórico de presença nas aulas, notas do boletim e faturas financeiras em modo leitura.'
  },
  {
    q: 'Qual é a diferença entre Marco Pessoal e Marco de Herói?',
    a: 'Marco Pessoal é obtido em ações diárias individuais (assistir aulas, login). Marco de Herói é uma conquista de alto impacto (missões épicas ou projetos validados pelo professor) que fica registrada permanentemente na sua ficha escolar.'
  }
];

/** Perguntas frequentes: uma resposta aberta por vez */
export function Faq() {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div className="card" style={{ padding: 28, borderRadius: 20, marginBottom: 20 }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <HelpCircle size={22} style={{ color: 'var(--primary)' }} /> Perguntas Frequentes (FAQ)
      </h3>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {QUESTIONS.map((item, idx) => (
          <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
            <button
              onClick={() => toggleFaq(idx)}
              style={{
                width: '100%', padding: '14px 18px', background: 'var(--bg-tertiary)', border: 'none',
                display: 'flex', justifyContent: 'space-between', alignItems: 'center', cursor: 'pointer',
                fontWeight: 700, fontSize: '0.95rem', color: 'var(--text-primary)', textAlign: 'left'
              }}
            >
              <span>{item.q}</span>
              {expandedFaq === idx ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
            </button>
            {expandedFaq === idx && (
              <div style={{ padding: '14px 18px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, background: 'var(--bg-secondary)' }}>
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
