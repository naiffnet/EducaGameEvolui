import React, { useState } from 'react';
import type { RpgClass, RpgGender } from '../types';
import { getRpgClassName } from '../types';
import { RpgAvatar } from './RpgAvatar';
import { Sparkles, Trophy, User } from 'lucide-react';

interface CharacterCreatorProps {
  onSelectClass: (selectedClass: RpgClass, gender?: RpgGender) => void;
}

export const CharacterCreator: React.FC<CharacterCreatorProps> = ({ onSelectClass }) => {
  const [chosenClass, setChosenClass] = useState<RpgClass>('MAGE');
  const [chosenGender, setChosenGender] = useState<RpgGender>('MALE');

  const classesConfig = [
    { id: 'MAGE' as RpgClass, name: 'Mago Elemental', specialty: 'Mestre dos Elementos', desc: 'Curioso desde pequeno, o Mago Elemental estuda raios, ventos e tempestades. Cada pergunta que faz abre uma porta para um novo conhecimento.', strength: 8, intelligence: 30, dexterity: 14, color: '#7d62ff', bgGlow: 'rgba(125,98,255,0.15)', initialSkill: 'Faísca de Ideias' },
    { id: 'WARRIOR' as RpgClass, name: 'Atleta', specialty: 'Espírito Esportivo', desc: 'Cheio de energia e coragem, o Atleta treina todos os dias e não desiste no meio do caminho. Sabe ganhar, sabe perder e sempre volta mais forte.', strength: 30, intelligence: 10, dexterity: 16, color: '#ff7253', bgGlow: 'rgba(255,114,83,0.15)', initialSkill: 'Arrancada Final' },
    { id: 'RANGER' as RpgClass, name: 'Guarda-Florestal', specialty: 'Guardião das Matas', desc: 'Conhece cada trilha da floresta e cada pássaro pelo canto. O Guarda-Florestal observa com paciência e protege a natureza.', strength: 12, intelligence: 16, dexterity: 28, color: '#39db80', bgGlow: 'rgba(57,219,128,0.15)', initialSkill: 'Olhar de Águia' },
    { id: 'NECROMANCER' as RpgClass, name: 'Mago das Estrelas', specialty: 'Guardião do Cosmos', desc: 'Passa as noites mapeando constelações e sonhando com os mistérios do universo. O Mago das Estrelas transforma perguntas em descobertas.', strength: 10, intelligence: 28, dexterity: 14, color: '#b794f4', bgGlow: 'rgba(183,148,244,0.15)', initialSkill: 'Mapa Estelar' },
    { id: 'QUEEN' as RpgClass, name: 'Rainha', specialty: 'Rainha Encantada', desc: 'Governante de um reino além do horizonte, a Rainha une sabedoria e diálogo. Sua presença inspira o povo e sua palavra une as pessoas.', strength: 16, intelligence: 22, dexterity: 20, color: '#ffd700', bgGlow: 'rgba(255,215,0,0.15)', initialSkill: 'Aura Real' },
    { id: 'SCHOLAR' as RpgClass, name: 'Erudito', specialty: 'Guardião do Saber', desc: 'Passou décadas nos labirintos da Grande Biblioteca do Fim do Mundo. O Erudito conhece línguas antigas e fórmulas de eras passadas.', strength: 6, intelligence: 32, dexterity: 12, color: '#63b3ed', bgGlow: 'rgba(99,179,237,0.15)', initialSkill: 'Leitura Arcana' },
    { id: 'SMITH' as RpgClass, name: 'Ferreiro Rúnico', specialty: 'Mestre das Forjas', desc: 'Herdeiro de uma família de artesãos, o Ferreiro Rúnico transforma metal em ferramentas, pontes e máquinas que ajudam todo o reino.', strength: 26, intelligence: 14, dexterity: 20, color: '#f6ad55', bgGlow: 'rgba(246,173,85,0.15)', initialSkill: 'Forja Criativa' },
    { id: 'PYROMANCER' as RpgClass, name: 'Mago das Chamas', specialty: 'Mestre do Fogo', desc: 'Estuda a energia e o calor como ninguém. O Mago das Chamas é intenso e apaixonado: quando se dedica a algo, ilumina o caminho de todos.', strength: 20, intelligence: 20, dexterity: 12, color: '#ff9f43', bgGlow: 'rgba(255,159,67,0.15)', initialSkill: 'Chama da Curiosidade' },
    { id: 'PIRATE' as RpgClass, name: 'Navegador', specialty: 'Explorador dos Mares', desc: 'Navegou por sete mares em busca de ilhas desconhecidas. O Navegador lê mapas e estrelas, planeja cada rota e fala a língua das criaturas marinhas.', strength: 22, intelligence: 14, dexterity: 24, color: '#fbd38d', bgGlow: 'rgba(251,211,141,0.15)', initialSkill: 'Rota Secreta' },
    { id: 'JESTER' as RpgClass, name: 'Bufão', specialty: 'Mestre da Ilusão', desc: 'Mais esperto do que parece, o Bufão usa humor e criatividade para animar o grupo. Por trás da máscara vive um mestre do ilusionismo e das boas histórias.', strength: 8, intelligence: 22, dexterity: 30, color: '#f6e05e', bgGlow: 'rgba(246,224,94,0.15)', initialSkill: 'Ilusão Cômica' },
    { id: 'CHAMPION' as RpgClass, name: 'Campeão', specialty: 'Herói Lendário', desc: 'O escolhido pelas profecias antigas. O Campeão treina com disciplina e espírito esportivo e inspira todos à sua volta a darem o melhor de si.', strength: 24, intelligence: 22, dexterity: 22, color: '#c6a94b', bgGlow: 'rgba(198,169,75,0.15)', initialSkill: 'Brado do Herói' },
  ];

  const activeConfig = classesConfig.find(c => c.id === chosenClass)!;

  return (
    <div 
      style={{ 
        maxWidth: '850px', 
        margin: '0 auto', 
        textAlign: 'center', 
        padding: '30px 20px' 
      }}
      role="region"
      aria-label="Criador de Personagem RPG"
    >
      <div style={{ marginBottom: '32px' }}>
        <h2 style={{ fontSize: '2.2rem', fontWeight: '800', marginBottom: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
          Escolha seu Herói de Aprendizado! <Sparkles style={{ color: 'var(--accent)' }} />
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.05rem', maxWidth: '600px', margin: '0 auto 20px' }}>
          Toda jornada pedagógica é uma aventura. Escolha a classe que melhor se alinha com o seu estilo de estudo. Suas conquistas evoluirão seu herói!
        </p>

        {/* Gender Toggle Selector */}
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 10, background: 'var(--bg-secondary)', padding: '6px 14px', borderRadius: 20, border: '1px solid var(--border)' }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <User size={15} /> Gênero:
          </span>
          <button
            onClick={() => setChosenGender('MALE')}
            className={`btn ${chosenGender === 'MALE' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '4px 14px', fontSize: 12, borderRadius: 14 }}
          >
            ♂ Masculino
          </button>
          <button
            onClick={() => setChosenGender('FEMALE')}
            className={`btn ${chosenGender === 'FEMALE' ? 'btn-primary' : 'btn-secondary'}`}
            style={{ padding: '4px 14px', fontSize: 12, borderRadius: 14 }}
          >
            ♀ Feminino
          </button>
        </div>
      </div>

      {/* Class Selector Grid */}
      <div 
        style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(min(130px, 100%), 1fr))', 
          gap: '12px', 
          marginBottom: '36px' 
        }}
      >
        {classesConfig.map((cls) => {
          const isSelected = chosenClass === cls.id;
          
          return (
            <div
              key={cls.id}
              className="card"
              style={{
                cursor: 'pointer',
                borderColor: isSelected ? cls.color : 'var(--border)',
                borderWidth: isSelected ? '3px' : '1px',
                backgroundColor: isSelected ? cls.bgGlow : 'var(--bg-secondary)',
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '16px',
                transform: isSelected ? 'translateY(-4px)' : 'translateY(0)',
                boxShadow: isSelected ? 'var(--shadow-lg)' : 'var(--shadow-sm)',
                transition: 'all var(--transition-fast)'
              }}
              onClick={() => setChosenClass(cls.id)}
              role="radio"
              aria-checked={isSelected}
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  setChosenClass(cls.id);
                }
              }}
            >
              <RpgAvatar rpgClass={cls.id} level={1} size={72} gender={chosenGender} />
              
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '0.76rem', fontWeight: '800', color: isSelected ? cls.color : 'var(--text-primary)', lineHeight: 1.2, marginBottom: '2px' }}>
                  {getRpgClassName(cls.id, chosenGender)}
                </div>
                <div style={{ fontSize: '0.62rem', color: 'var(--text-tertiary)' }}>
                  {cls.specialty}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Class Detailed Stats & Description Box */}
      <div 
        className="card" 
        style={{ 
          borderLeft: `6px solid ${activeConfig.color}`, 
          textAlign: 'left', 
          padding: '28px',
          marginBottom: '32px',
          backgroundColor: 'var(--bg-secondary)'
        }}
      >
        <div style={{ display: 'flex', gap: '24px', alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <RpgAvatar rpgClass={activeConfig.id} level={2} size={100} gender={chosenGender} />
          <div style={{ flex: 1, minWidth: '240px' }}>
            <h3 style={{ fontSize: '1.3rem', fontWeight: '800', color: activeConfig.color, marginBottom: '4px' }}>
              {getRpgClassName(activeConfig.id, chosenGender)}
            </h3>
            <div style={{ fontSize: '0.78rem', fontWeight: 'bold', color: 'var(--text-tertiary)', marginBottom: '10px', textTransform: 'uppercase' }}>{activeConfig.specialty}</div>
            <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', marginBottom: '20px', lineHeight: '1.6' }}>
              {activeConfig.desc}
            </p>

            {/* Stats Grid with animated bars */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(180px, 100%), 1fr))', gap: '20px' }}>
              <div>
                <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase' }}>Atributos Iniciais:</span>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '10px' }}>
                  {[
                    { label: 'Forca (Logica)', val: activeConfig.strength, c: '#ff7253' },
                    { label: 'Inteligencia', val: activeConfig.intelligence, c: '#7d62ff' },
                    { label: 'Destreza', val: activeConfig.dexterity, c: '#39db80' },
                  ].map(s => (
                    <div key={s.label}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px', fontSize: '0.85rem' }}>
                        <span style={{ color: 'var(--text-secondary)' }}>{s.label}</span>
                        <strong style={{ color: s.c }}>{s.val}</strong>
                      </div>
                      <div style={{ height: '5px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)' }}>
                        <div style={{ width: `${Math.min(100,(s.val/32)*100)}%`, height: '100%', backgroundColor: s.c, borderRadius: 'var(--radius-full)', transition: 'width 0.4s ease' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', justifyContent: 'center' }}>
                <div style={{ padding: '16px', backgroundColor: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)', border: `1px solid ${activeConfig.color}40` }}>
                  <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-tertiary)', textTransform: 'uppercase', marginBottom: '4px' }}>
                    Habilidade Inicial Desbloqueada:
                  </div>
                  <strong style={{ fontSize: '1rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Trophy size={16} style={{ color: activeConfig.color }} /> {activeConfig.initialSkill}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Launch Adventure Button */}
      <button
        className="btn btn-primary"
        style={{ 
          fontSize: '1.1rem', 
          padding: '12px 36px', 
          backgroundColor: activeConfig.color, 
          borderColor: activeConfig.color, 
          boxShadow: `0 8px 24px ${activeConfig.color}40`,
          color: '#ffffff'
        }}
        onClick={() => onSelectClass(chosenClass, chosenGender)}
      >
        Iniciar Aventura como {getRpgClassName(activeConfig.id, chosenGender)}!
      </button>
    </div>
  );
};
