import { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp } from 'lucide-react';
import { QUESTIONS } from './questions';
import type { GuideId } from './roleGuides';

/** Perguntas frequentes: uma resposta aberta por vez */
export function Faq({ guide }: { guide: GuideId }) {
  const [expandedFaq, setExpandedFaq] = useState<number | null>(0);

  const toggleFaq = (index: number) => {
    setExpandedFaq(expandedFaq === index ? null : index);
  };

  return (
    <div className="card" style={{ padding: 28, borderRadius: 20, marginBottom: 20 }}>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 800, margin: '0 0 20px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: 8 }}>
        <HelpCircle size={22} className="text-brand" /> Perguntas Frequentes
      </h3>

      <div className="stack gap-12">
        {QUESTIONS[guide].map((item, idx) => (
          <div key={idx} style={{ border: '1px solid var(--border)', borderRadius: 14, overflow: 'hidden' }}>
            <button
              type="button"
              aria-expanded={expandedFaq === idx}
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
