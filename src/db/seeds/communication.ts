import type { Announcement, DirectMessage } from '../../types';

export const INITIAL_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'anc-1',
    authorId: 'user-admin',
    authorName: 'Mariana Costa (Direção)',
    title: '🚀 Feira de Tecnologia e Gamificação Educacional 2026',
    body: 'Convidamos todos os alunos e familiares para nossa Feira de Tecnologia no próximo sábado, dia 10 de Agosto, a partir das 09h. Teremos apresentações dos projetos de React e Acessibilidade!',
    audience: 'SCHOOL',
    createdAt: '2026-07-18T10:00:00.000Z',
  },
  {
    id: 'anc-2',
    authorId: 'user-instructor',
    authorName: 'Prof. Marcos Paulo',
    title: '📢 Lembrete de Projeto para o 9º Ano A',
    body: 'Pessoal do 9º Ano A, lembrem-se de submeter o exercício do Botão Acessível WCAG até esta sexta-feira no Quadro de Missões para garantir os pontos de XP da semana!',
    audience: { schoolClass: '9º Ano A' },
    createdAt: '2026-07-20T14:30:00.000Z',
  },
];

export const INITIAL_DIRECT_MESSAGES: DirectMessage[] = [
  {
    id: 'msg-1',
    fromUserId: 'user-guardian-paulo',
    fromUserName: 'Paulo Silva (Pai)',
    toUserId: 'user-instructor',
    toUserName: 'Prof. Marcos Paulo',
    studentId: 'user-student',
    body: 'Olá Professor Marcos, tudo bem? Gostaria de saber como a Ana Silva está se adaptando às aulas de React deste semestre.',
    createdAt: '2026-07-21T09:15:00.000Z',
  },
  {
    id: 'msg-2',
    fromUserId: 'user-instructor',
    fromUserName: 'Prof. Marcos Paulo',
    toUserId: 'user-guardian-paulo',
    toUserName: 'Paulo Silva (Pai)',
    studentId: 'user-student',
    body: 'Olá Sr. Paulo! A Ana tem tido um desempenho excelente. Ela é muito caprichosa com os conceitos de Acessibilidade WCAG e seu personagem RPG já está no nível 2!',
    createdAt: '2026-07-21T11:40:00.000Z',
    readAt: '2026-07-21T12:00:00.000Z',
  },
];
