import type { Course } from '../../types';

export const INITIAL_COURSES: Course[] = [
  {
    id: 'course-react',
    title: 'Desenvolvimento Web com React e TypeScript',
    description: 'Aprenda a construir aplicações web escaláveis, tipadas e performáticas com React e TypeScript partindo do absoluto zero.',
    instructorId: 'user-instructor',
    instructorName: 'Prof. Marcos Paulo',
    category: 'Programação',
    difficulty: 'Iniciante',
    image: 'https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800',
    modules: [
      {
        id: 'module-react-intro',
        title: 'Módulo 1: Introdução ao Ecossistema',
        lessons: [
          {
            id: 'lesson-react-1',
            title: '1.1 O que é o React e por que usar TypeScript?',
            type: 'video',
            duration: '15 min',
            content: 'Nesta aula vamos aprender as vantagens de tipar componentes React e como o TypeScript reduz erros em tempo de execução.',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          },
          {
            id: 'lesson-react-2',
            title: '1.2 Configurando o ambiente de trabalho',
            type: 'text',
            duration: '10 min',
            content: `<h3>Passo a passo de configuração</h3><p>Para programar em React com TypeScript, você precisará do Node.js instalado em sua máquina. Siga os passos a seguir:</p><ol><li>Instale o <b>Node.js LTS</b> (versão 18+ ou 20+ recomendada).</li><li>Abra o terminal e execute: <code>npx create-vite@latest meu-app --template react-ts</code>.</li><li>Navegue até a pasta do projeto: <code>cd meu-app</code>.</li><li>Instale as dependências: <code>npm install</code>.</li><li>Inicie o servidor de desenvolvimento: <code>npm run dev</code>.</li></ol>`,
          }
        ]
      },
      {
        id: 'module-react-exercises',
        title: 'Módulo 2: Exercícios Práticos',
        lessons: [
          {
            id: 'lesson-react-3',
            title: 'Exercício 2.1: Criando um Componente de Botão Otimizado',
            type: 'exercise',
            duration: '25 min',
            content: 'Crie um componente de botão acessível em React que aceite as propriedades padrão de botão do HTML e adicione suporte a variantes de cor e ícone.',
            problemContent: `// TODO: Implemente o componente Button abaixo\nimport React from 'react';\n\ninterface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary';\n  label: string;\n}\n\nexport const Button: React.FC<ButtonProps> = ({ variant = 'primary', label, ...props }) => {\n  // Escreva a implementação que garanta navegação acessível e foco visual\n  return (\n    <button className={\`btn btn-\${variant}\`} {...props}>\n      {label}\n    </button>\n  );\n};`,
            solutionContent: `import React from 'react';\n\ninterface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: 'primary' | 'secondary';\n  label: string;\n}\n\nexport const Button: React.FC<ButtonProps> = ({ variant = 'primary', label, ...props }) => {\n  return (\n    <button \n      className={\`btn btn-\${variant}\`} \n      style={{ padding: '10px 20px', borderRadius: '8px', cursor: 'pointer' }}\n      aria-label={label}\n      {...props}\n    >\n      {label}\n    </button>\n  );\n};`,
            explainerContent: '# O que faz um botão ser acessível?\n\n1. **Foco Visual**: Deve possuir `:focus-visible` bem definido para navegação via teclado.\n2. **Aria-Label**: Deve indicar claramente qual é a ação do botão se o texto for curto ou confuso.\n3. **Keyboard triggers**: Botões HTML nativos já suportam `Enter` e `Space` automaticamente.'
          }
        ]
      }
    ]
  },
  {
    id: 'course-ux',
    title: 'UX/UI Design: Criando Interfaces Inclusivas',
    description: 'Aprenda a criar interfaces focadas na acessibilidade, estudando regras de contraste, leitores de tela e padrões WCAG.',
    instructorId: 'user-instructor',
    instructorName: 'Prof. Marcos Paulo',
    category: 'Design',
    difficulty: 'Intermediário',
    image: 'https://images.unsplash.com/photo-1586717791821-3f44a563fa4c?auto=format&fit=crop&q=80&w=800',
    modules: [
      {
        id: 'module-ux-foundations',
        title: 'Módulo 1: Fundamentos de Acessibilidade Digital',
        lessons: [
          {
            id: 'lesson-ux-1',
            title: '1.1 O que é a WCAG?',
            type: 'text',
            duration: '12 min',
            content: '<h3>Diretrizes de Acessibilidade para Conteúdo Web (WCAG)</h3><p>As Diretrizes de Acessibilidade para Conteúdo Web (WCAG) explicam como tornar o conteúdo da Web mais acessível a pessoas com deficiência. A acessibilidade envolve uma ampla gama de deficiências, incluindo visual, auditiva, física, de fala, cognitiva, de linguagem, de aprendizagem e neurológica.</p><p>As diretrizes são divididas em 4 princípios fundamentais (POUR):</p><ul><li><b>Perceptível (Perceivable)</b>: A informação e os componentes da interface devem ser apresentados em formas que os usuários possam perceber.</li><li><b>Operável (Operable)</b>: Os componentes da interface e a navegação devem ser operáveis.</li><li><b>Compreensível (Understandable)</b>: A informação e a operação da interface devem ser compreensíveis.</li><li><b>Robusto (Robust)</b>: O conteúdo deve ser robusto o suficiente para ser interpretado de forma confiável por uma ampla variedade de agentes de usuário, incluindo tecnologias assistivas.</li></ul>',
          },
          {
            id: 'lesson-ux-2',
            title: '1.2 Contraste de Cores e Legibilidade',
            type: 'video',
            duration: '20 min',
            content: 'Nesta vídeo-aula vamos aprender como testar o contraste de cores das suas interfaces utilizando ferramentas do próprio navegador para atingir o nível AA e AAA da WCAG.',
            videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
          }
        ]
      }
    ]
  }
];
