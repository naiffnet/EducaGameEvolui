import React, { useState } from 'react';
import type { RpgCharacter } from '../types';
import { useSystem } from '../context/SystemContext';
import { describeStudyGoal } from '../engine/StudyRhythm';
import { RpgAvatar } from './RpgAvatar';
import { getSpecName, getTierTitle, getHeroTier, resolveHeroSpec } from '../engine/HeroCatalog';
import { Trophy, Map as MapIcon, Zap, ArrowRight, ArrowLeft, Check } from 'lucide-react';
import { Modal } from './ui/Modal';

interface OnboardingModalProps {
  studentName: string;
  character?: RpgCharacter | null;
  onClose: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({ studentName, character, onClose }) => {
  const [step, setStep] = useState<number>(1);
  const { config } = useSystem();
  const totalSteps = 4;
  const firstName = studentName.split(' ')[0];
  const spec = character ? resolveHeroSpec(character.heroSpecId, character.selectedClass) : undefined;
  const gender = character?.gender ?? 'MALE';
  const heroName = spec ? getSpecName(spec, gender) : null;
  const heroTitle = spec && character ? getTierTitle(spec, getHeroTier(character.level), gender) : null;

  return (
    <Modal label="Primeiros passos" onClose={onClose} blur={8} panelStyle={{
      background: 'var(--bg-secondary)',
      border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
      padding: '36px 32px', width: 520, color: 'var(--text-primary)',
      boxShadow: '0 25px 60px rgba(0,0,0,0.7)', position: 'relative', overflow: 'hidden'
    }}>
      {step < totalSteps && (
        <button onClick={onClose} style={{
          position: 'absolute', top: 14, right: 16, background: 'none', border: 'none', color: 'var(--text-secondary)',
          fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '6px 8px', borderRadius: 8,
        }}>
          Pular
        </button>
      )}

      {/* Step Indicator Pills */}
      <div aria-label={`Passo ${step} de ${totalSteps}`} role="img" style={{ display: 'flex', gap: 6, marginBottom: 24, justifyContent: 'center', marginTop: 8 }}>
        {Array.from({ length: totalSteps }).map((_, idx) => (
          <div
            key={idx}
            style={{
              height: 4, flex: 1, borderRadius: 2,
              background: idx + 1 <= step ? 'var(--primary)' : 'var(--border)',
              transition: 'background 0.3s'
            }}
          />
        ))}
      </div>

      {/* STEP 1: Boas-vindas & Personagem */}
      {step === 1 && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div className="mb-16">
            <RpgAvatar rpgClass={character?.selectedClass ?? null} level={character?.level ?? 1} size={110}
              gender={gender} heroSpecId={character?.heroSpecId} appearance={character?.appearance} />
          </div>
          <span style={{ fontSize: 11, fontWeight: 800, letterSpacing: '0.08em', color: 'var(--primary)', textTransform: 'uppercase', marginBottom: 6 }}>
            Primeiros passos
          </span>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 800, margin: '0 0 10px', color: 'var(--text-primary)' }}>
            Bem-vindo(a) à jornada, {firstName}!
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
            {heroName
              ? <>Seu herói é <strong style={{ color: 'var(--primary)' }}>{heroTitle}</strong> ({heroName}). </>
              : <>Seu herói está pronto para começar. </>}
            Aqui a escola é um reino em que a magia é o conhecimento, e os professores são os Mestres que dão as missões.
            Cada aula, exercício, missão e habilidade que você conquista dá pontos de experiência (XP), e o herói evolui com você.
            Quer outro herói? Troque quando quiser no <strong style={{ color: 'var(--primary)' }}>Salão dos Heróis</strong>.
          </p>
        </div>
      )}

      {/* STEP 2: Como Ganhar XP & Subir de Nível */}
      {step === 2 && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(234, 179, 8, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--warning)', marginBottom: 16 }}>
            <Zap size={32} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 10px', color: 'var(--text-primary)' }}>
            Como ganhar XP e subir de nível
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', textAlign: 'left', marginTop: 10 }}>
            <div style={{ padding: '12px 14px', background: 'var(--bg-tertiary)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="fs-18">📺</span>
              <div className="fs-13"><strong className="text-main">Aulas:</strong> conclua os vídeos e textos dos seus cursos.</div>
            </div>
            <div style={{ padding: '12px 14px', background: 'var(--bg-tertiary)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="fs-18">✏️</span>
              <div className="fs-13"><strong className="text-main">Missões e habilidades:</strong> entregue as missões e mostre ao professor o que aprendeu.</div>
            </div>
            <div style={{ padding: '12px 14px', background: 'var(--bg-tertiary)', borderRadius: 12, display: 'flex', alignItems: 'center', gap: 12 }}>
              <span className="fs-18">📅</span>
              <div className="fs-13"><strong className="text-main">No seu ritmo:</strong> a meta da escola é {describeStudyGoal(config.studyGoal)}. Descansar faz parte!</div>
            </div>
          </div>
        </div>
      )}

      {/* STEP 3: Marcos & Conquistas */}
      {step === 3 && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(168, 85, 247, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', marginBottom: 16 }}>
            <Trophy size={32} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 10px', color: 'var(--text-primary)' }}>
            Marcos e conquistas
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>
            Ao atingir feitos especiais na plataforma, você desbloqueará <strong style={{ color: 'var(--text-primary)' }}>Marcos</strong> que registram suas conquistas para sempre no seu perfil:
          </p>
          <div style={{ padding: 16, background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139,92,246,0.3)', borderRadius: 14, textAlign: 'left', width: '100%', fontSize: 13, color: 'var(--text-primary)' }}>
            🎖️ <strong>Marcos Heroicos:</strong> Conquistas de destaque pedagógico validadas pelos professores concedem bônus especiais de atributos e XP!
          </div>
        </div>
      )}

      {/* STEP 4: Primeira Missão de Boas-Vindas */}
      {step === 4 && (
        <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ width: 64, height: 64, borderRadius: 20, background: 'rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent-blue)', marginBottom: 16 }}>
            <MapIcon size={32} />
          </div>
          <h2 style={{ fontSize: '1.4rem', fontWeight: 800, margin: '0 0 10px', color: 'var(--text-primary)' }}>
            Sua primeira missão
          </h2>
          <p style={{ fontSize: 14, color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: 16 }}>
            Você recebeu uma <strong>Missão de Boas-Vindas</strong> no seu Quadro de Missões!
          </p>
          <div style={{ padding: 16, background: 'rgba(59, 130, 246, 0.15)', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 14, textAlign: 'left', width: '100%', marginBottom: 10 }}>
            <div style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: 14, marginBottom: 4 }}>
              🌟 Sua Primeira Missão de Boas-Vindas!
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Assista à sua primeira aula no catálogo de cursos para inaugurar seu histórico de evolução e ganhar <strong>+100 XP</strong>!
            </div>
          </div>
        </div>
      )}

      {/* Modal Controls Footer */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
        {step > 1 ? (
          <button
            onClick={() => setStep(step - 1)}
            className="btn btn-secondary row gap-6"
            style={{ padding: '10px 18px', fontSize: 13 }}
          >
            <ArrowLeft size={16} /> Voltar
          </button>
        ) : <div />}

        {step < totalSteps ? (
          <button
            onClick={() => setStep(step + 1)}
            className="btn btn-primary"
            style={{ padding: '8px 20px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}
          >
            Próximo <ArrowRight size={15} />
          </button>
        ) : (
          <button
            onClick={onClose}
            className="btn btn-primary"
            style={{ padding: '8px 24px', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg, #22c55e 0%, #16a34a 100%)', border: 'none' }}
          >
            <Check size={16} /> Começar Minha Jornada!
          </button>
        )}
      </div>
    </Modal>
  );
};
